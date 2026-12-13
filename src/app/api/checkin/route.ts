import { NextRequest, NextResponse } from "next/server";
import { and, asc, eq, isNull } from "drizzle-orm";
import { z } from "zod";
import { db, bookings, users, workshops } from "@/db";
import { requireController } from "@/lib/auth";

const Body = z.object({
  /** Codice del biglietto (contenuto del QR), es. CR-AB12CD. */
  code: z.string().trim().min(3, "Inserisci il codice del biglietto.").max(20),
});

/**
 * GET /api/checkin?workshopId= — elenco prenotazioni con stato di ingresso
 * (per il pannello controllore). Solo admin e controllori.
 */
export async function GET(req: NextRequest) {
  try {
    await requireController();
    const workshopId = Number(req.nextUrl.searchParams.get("workshopId"));
    if (!Number.isInteger(workshopId)) {
      return NextResponse.json({ error: "workshopId non valido." }, { status: 400 });
    }
    const rows = await db
      .select({
        bookingId: bookings.id,
        code: bookings.code,
        status: bookings.status,
        checkedInAt: bookings.checkedInAt,
        prenotatoIl: bookings.createdAt,
        nome: users.nome,
        cognome: users.cognome,
        email: users.email,
        participantFirstName: bookings.participantFirstName,
        participantLastName: bookings.participantLastName,
        participantAge: bookings.participantAge,
        extraInfo: bookings.extraInfo,
      })
      .from(bookings)
      .innerJoin(users, eq(bookings.userId, users.id))
      .where(eq(bookings.workshopId, workshopId))
      .orderBy(asc(users.cognome), asc(users.nome));
    const ws = await db.select().from(workshops).where(eq(workshops.id, workshopId)).limit(1);
    return NextResponse.json({ workshop: ws[0] ?? null, prenotazioni: rows });
  } catch (err) {
    if (err instanceof Error && err.message.includes("riservato")) {
      return NextResponse.json({ error: "Accesso riservato a amministratori e controllori." }, { status: 403 });
    }
    console.error("[checkin GET]", err);
    return NextResponse.json({ error: "Errore nel caricamento." }, { status: 500 });
  }
}

/**
 * POST /api/checkin — registra un ingresso da codice QR (o inserito a mano).
 * Esiti: "accesso consentito" (prima registrazione), "già registrato" (il
 * codice è già stato usato) oppure "accesso negato" (codice sconosciuto o
 * prenotazione cancellata). Solo admin e controllori.
 */
export async function POST(req: NextRequest) {
  try {
    const staff = await requireController();
    const parsed = Body.safeParse(await req.json().catch(() => null));
    if (!parsed.success) {
      return NextResponse.json({ error: "Inserisci il codice del biglietto.", esito: "negato" }, { status: 400 });
    }
    const code = parsed.data.code.trim().toUpperCase();

    const rows = await db
      .select({ booking: bookings, workshop: workshops, user: users })
      .from(bookings)
      .innerJoin(workshops, eq(bookings.workshopId, workshops.id))
      .innerJoin(users, eq(bookings.userId, users.id))
      .where(eq(bookings.code, code))
      .limit(1);
    const found = rows[0];
    if (!found) {
      return NextResponse.json(
        { esito: "negato", message: "Accesso negato: codice non riconosciuto." },
        { status: 404 },
      );
    }
    if (found.booking.status !== "confermata") {
      return NextResponse.json(
        {
          esito: "negato",
          message: "Accesso negato: prenotazione cancellata.",
          booking: found.booking,
          workshop: found.workshop,
        },
        { status: 403 },
      );
    }
    if (found.booking.checkedInAt) {
      return NextResponse.json({
        esito: "gia_registrato",
        message: `Accesso già registrato alle ${new Date(found.booking.checkedInAt).toLocaleTimeString("it-IT", { hour: "2-digit", minute: "2-digit" })}.`,
        booking: found.booking,
        workshop: found.workshop,
        registratoDa: staff.nome,
      });
    }
    const now = new Date().toISOString();
    // Update condizionato atomico: solo la prima scansione vince.
    const updated = await db
      .update(bookings)
      .set({ checkedInAt: now })
      .where(and(eq(bookings.id, found.booking.id), isNull(bookings.checkedInAt), eq(bookings.status, "confermata")))
      .returning({ id: bookings.id });
    if (updated.length === 0) {
      const fresh = await db.select().from(bookings).where(eq(bookings.id, found.booking.id)).limit(1);
      return NextResponse.json({
        esito: "gia_registrato",
        message: "Accesso già registrato.",
        booking: fresh[0] ?? found.booking,
        workshop: found.workshop,
        registratoDa: staff.nome,
      });
    }
    return NextResponse.json({
      esito: "consentito",
      message: "Accesso consentito. Buon festival!",
      booking: { ...found.booking, checkedInAt: now },
      workshop: found.workshop,
      partecipante: `${found.booking.participantFirstName ?? found.user.nome} ${found.booking.participantLastName ?? found.user.cognome}`,
    });
  } catch (err) {
    if (err instanceof Error && err.message.includes("riservato")) {
      return NextResponse.json({ error: "Accesso riservato a amministratori e controllori.", esito: "negato" }, { status: 403 });
    }
    console.error("[checkin POST]", err);
    return NextResponse.json({ error: "Errore nel controllo accessi.", esito: "negato" }, { status: 500 });
  }
}
