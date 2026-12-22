import { NextRequest, NextResponse } from "next/server";
import { and, desc, eq, sql } from "drizzle-orm";
import { z } from "zod";
import {
  db,
  bookings,
  workshops,
  waitlist,
  ETA_PARTECIPANTI,
  MAX_EXTRA_INFO,
  MAX_PARTECIPANTI_PER_PRENOTAZIONE,
} from "@/db";
import { requireUser } from "@/lib/auth";
import { sendBookingConfirmationEmail, type ParticipantInfo } from "@/lib/email";
import { getSiteSettings } from "@/lib/settings";
import { makeBookingCode, makeGroupCode } from "@/lib/codes";

// Dati del partecipante: nome e cognome obbligatori, età solo 10-14 anni
// (menù a tendina nel form), info in più opzionali, max 500 caratteri.
const Participant = z.object({
  firstName: z.string().trim().min(1, "Il nome del partecipante è obbligatorio.").max(50, "Il nome è troppo lungo (max 50 caratteri)."),
  lastName: z.string().trim().min(1, "Il cognome del partecipante è obbligatorio.").max(50, "Il cognome è troppo lungo (max 50 caratteri)."),
  age: z
    .number({ required_error: "Seleziona l'età dal menù (10-14 anni).", invalid_type_error: "Seleziona l'età dal menù (10-14 anni)." })
    .int("L'età deve essere un numero intero.")
    .min(10, "L'età deve essere tra 10 e 14 anni.")
    .max(14, "L'età deve essere tra 10 e 14 anni."),
  extraInfo: z.string().trim().max(MAX_EXTRA_INFO, `Le info in più sono troppo lunghe (max ${MAX_EXTRA_INFO} caratteri).`).optional().nullable(),
  healthConsent: z.boolean().optional(),
}).refine((p) => !p.extraInfo?.trim() || p.healthConsent === true, {
  message: "Per salvare le info in più (possibili dati sulla salute) serve il consenso esplicito del genitore/responsabile.",
});

const Body = z.object({
  workshopId: z.number().int().positive(),
  participants: z
    .array(Participant)
    .min(1, "Aggiungi almeno un partecipante.")
    .max(MAX_PARTECIPANTI_PER_PRENOTAZIONE, `Puoi prenotare fino a ${MAX_PARTECIPANTI_PER_PRENOTAZIONE} partecipanti alla volta.`),
});

/** GET /api/bookings — le prenotazioni confermate dell'utente corrente (con codice QR). */
export async function GET() {
  try {
    const user = await requireUser();
    const rows = await db
      .select({ booking: bookings, workshop: workshops })
      .from(bookings)
      .innerJoin(workshops, eq(bookings.workshopId, workshops.id))
      .where(and(eq(bookings.userId, user.id), eq(bookings.status, "confermata")))
      .orderBy(desc(workshops.dataOra));
    return NextResponse.json({
      bookings: rows.map((r) => ({ ...r.booking, workshop: r.workshop })),
    });
  } catch {
    return NextResponse.json({ error: "Devi accedere per vedere le prenotazioni." }, { status: 401 });
  }
}

/**
 * POST /api/bookings — prenota da 1 a 3 partecipanti.
 * Atomicità anti-overbooking: l'UPDATE decrementa posti_disponibili di N
 * SOLO se restano abbastanza posti, nella stessa transazione in cui si
 * creano le prenotazioni. Ogni partecipante ha il suo codice QR personale.
 */
export async function POST(req: NextRequest) {
  try {
    const user = await requireUser();
    const parsed = Body.safeParse(await req.json().catch(() => null));
    if (!parsed.success) {
      const first = parsed.error.issues[0];
      return NextResponse.json(
        {
          error:
            first?.message ??
            "Dati partecipanti non validi: nome, cognome ed età (10-14 anni) sono obbligatori.",
        },
        { status: 400 },
      );
    }
    const { workshopId, participants } = parsed.data;
    for (const p of participants) {
      if (!(ETA_PARTECIPANTI as readonly number[]).includes(p.age)) {
        return NextResponse.json({ error: "L'età deve essere tra 10 e 14 anni." }, { status: 400 });
      }
    }

    // Pausa prenotazioni (impostata dall'admin): nessuna nuova prenotazione online.
    const site = await getSiteSettings();
    if (site.prenotazioniInPausa) {
      return NextResponse.json(
        { error: "Le prenotazioni sono in pausa. Riprova più tardi." },
        { status: 503 },
      );
    }

    const n = participants.length;
    const groupCode = n > 1 ? makeGroupCode() : null;

    const result = await db.transaction(async (tx) => {
      const ws = await tx.select().from(workshops).where(eq(workshops.id, workshopId)).limit(1);
      const workshop = ws[0];
      if (!workshop) return { error: "Laboratorio non trovato.", status: 404 as const };
      if (new Date(workshop.dataOra).getTime() <= Date.now()) {
        return { error: "Questo laboratorio è già passato: non è più prenotabile.", status: 400 as const };
      }
      if (workshop.phoneOnly) {
        return {
          error: "Per questo laboratorio la prenotazione è solo telefonica: contatta l'assistenza.",
          status: 400 as const,
        };
      }

      const already = await tx
        .select()
        .from(bookings)
        .where(
          and(
            eq(bookings.userId, user.id),
            eq(bookings.workshopId, workshopId),
            eq(bookings.status, "confermata"),
          ),
        )
        .limit(1);
      if (already.length > 0) {
        return { error: "Hai già prenotato questo laboratorio.", status: 409 as const };
      }

      // Decremento atomico condizionato di N posti: nessuna riga aggiornata = posti insufficienti.
      const updated = await tx.run(
        sql`UPDATE workshops SET posti_disponibili = posti_disponibili - ${n} WHERE id = ${workshopId} AND posti_disponibili >= ${n}`,
      );
      if (updated.rowsAffected === 0) {
        const fresh = await tx.select().from(workshops).where(eq(workshops.id, workshopId)).limit(1);
        return {
          error: "Posti esauriti per questo laboratorio.",
          status: 409 as const,
          postiDisponibili: fresh[0]?.postiDisponibili ?? 0,
          inListaAttesa: true,
        };
      }

      const created = [];
      for (const p of participants) {
        const inserted = await tx
          .insert(bookings)
          .values({
            userId: user.id,
            workshopId,
            status: "confermata",
            participantFirstName: p.firstName,
            participantLastName: p.lastName,
            participantAge: p.age,
            extraInfo: p.extraInfo?.trim() ? p.extraInfo.trim() : null,
            healthConsentAt: p.extraInfo?.trim() ? new Date().toISOString() : null,
            code: makeBookingCode(),
            groupCode,
          })
          .returning();
        if (inserted[0]) created.push(inserted[0]);
      }

      // Se l'utente era in lista d'attesa per questo laboratorio, la prenotazione la converte.
      await tx
        .update(waitlist)
        .set({ status: "convertita" })
        .where(
          and(
            eq(waitlist.userId, user.id),
            eq(waitlist.workshopId, workshopId),
            eq(waitlist.status, "in_attesa"),
          ),
        );
      await tx
        .update(waitlist)
        .set({ status: "convertita" })
        .where(
          and(
            eq(waitlist.userId, user.id),
            eq(waitlist.workshopId, workshopId),
            eq(waitlist.status, "avvisato"),
          ),
        );

      return { bookings: created, workshop };
    });

    if ("error" in result && result.error) {
      return NextResponse.json(
        { error: result.error, postiDisponibili: result.postiDisponibili, inListaAttesa: result.inListaAttesa },
        { status: result.status },
      );
    }
    if (!("bookings" in result) || !result.bookings) {
      return NextResponse.json({ error: "Prenotazione non riuscita." }, { status: 500 });
    }

    const emailParticipants: ParticipantInfo[] = result.bookings.map((b) => ({
      firstName: b.participantFirstName ?? "",
      lastName: b.participantLastName ?? "",
      age: b.participantAge ?? 0,
      // extraInfo (possibili dati salute) NON va nell email di conferma (minimizzazione).
      code: b.code,
    }));
    await sendBookingConfirmationEmail(user.email, user.nome, result.workshop, undefined, emailParticipants).catch(
      (e) => console.error("[bookings] email conferma:", e),
    );
    return NextResponse.json({ bookings: result.bookings, workshop: result.workshop }, { status: 201 });
  } catch (err) {
    if (err instanceof Error && err.message === "Non autenticato") {
      return NextResponse.json({ error: "Devi accedere per prenotare." }, { status: 401 });
    }
    console.error("[bookings POST]", err);
    return NextResponse.json({ error: "Errore nella prenotazione. Riprova." }, { status: 500 });
  }
}
