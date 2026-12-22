import { NextRequest, NextResponse } from "next/server";
import { and, desc, eq } from "drizzle-orm";
import { z } from "zod";
import { db, waitlist, workshops, ETA_PARTECIPANTI, MAX_EXTRA_INFO } from "@/db";
import { requireUser } from "@/lib/auth";

const Body = z.object({
  workshopId: z.number().int().positive(),
  participantFirstName: z.string().trim().min(1).max(50),
  participantLastName: z.string().trim().min(1).max(50),
  participantAge: z.number().int().min(10).max(14),
  extraInfo: z.string().trim().max(MAX_EXTRA_INFO).optional().nullable(),
  healthConsent: z.boolean().optional(),
}).refine((d) => !d.extraInfo?.trim() || d.healthConsent === true, {
  message: "Per salvare le info in più (possibili dati sulla salute) serve il consenso esplicito del genitore/responsabile.",
});

/** GET /api/waitlist — le voci in lista d'attesa dell'utente corrente. */
export async function GET() {
  try {
    const user = await requireUser();
    const rows = await db
      .select({ entry: waitlist, workshop: workshops })
      .from(waitlist)
      .innerJoin(workshops, eq(waitlist.workshopId, workshops.id))
      .where(eq(waitlist.userId, user.id))
      .orderBy(desc(waitlist.createdAt));
    return NextResponse.json({
      waitlist: rows.map((r) => ({ ...r.entry, workshop: r.workshop })),
    });
  } catch {
    return NextResponse.json({ error: "Devi accedere." }, { status: 401 });
  }
}

/**
 * POST /api/waitlist — entra in lista d'attesa quando un'attività è piena.
 * Se ci sono ancora posti liberi, la lista d'attesa non serve: si prenota.
 */
export async function POST(req: NextRequest) {
  try {
    const user = await requireUser();
    const parsed = Body.safeParse(await req.json().catch(() => null));
    if (!parsed.success) {
      return NextResponse.json({ error: "Dati partecipante non validi." }, { status: 400 });
    }
    const d = parsed.data;
    if (!(ETA_PARTECIPANTI as readonly number[]).includes(d.participantAge)) {
      return NextResponse.json({ error: "L'età deve essere tra 10 e 14 anni." }, { status: 400 });
    }
    const ws = await db.select().from(workshops).where(eq(workshops.id, d.workshopId)).limit(1);
    const workshop = ws[0];
    if (!workshop) return NextResponse.json({ error: "Laboratorio non trovato." }, { status: 404 });
    if (new Date(workshop.dataOra).getTime() <= Date.now()) {
      return NextResponse.json({ error: "Questo laboratorio è già passato." }, { status: 400 });
    }
    if (workshop.postiDisponibili > 0) {
      return NextResponse.json(
        { error: "Ci sono ancora posti liberi: prenota direttamente.", postiDisponibili: workshop.postiDisponibili },
        { status: 409 },
      );
    }
    const existing = await db
      .select()
      .from(waitlist)
      .where(
        and(
          eq(waitlist.userId, user.id),
          eq(waitlist.workshopId, d.workshopId),
          eq(waitlist.status, "in_attesa"),
        ),
      )
      .limit(1);
    if (existing.length > 0) {
      return NextResponse.json({ error: "Sei già in lista d'attesa per questo laboratorio." }, { status: 409 });
    }
    const inserted = await db
      .insert(waitlist)
      .values({
        userId: user.id,
        workshopId: d.workshopId,
        participantFirstName: d.participantFirstName,
        participantLastName: d.participantLastName,
        participantAge: d.participantAge,
        extraInfo: d.extraInfo?.trim() ? d.extraInfo.trim() : null,
        healthConsentAt: d.extraInfo?.trim() ? new Date().toISOString() : null,
        status: "in_attesa",
      })
      .returning();
    return NextResponse.json(
      { entry: inserted[0], message: "Sei in lista d'attesa. Ti avviseremo via email appena si libera un posto." },
      { status: 201 },
    );
  } catch (err) {
    if (err instanceof Error && err.message === "Non autenticato") {
      return NextResponse.json({ error: "Devi accedere." }, { status: 401 });
    }
    console.error("[waitlist POST]", err);
    return NextResponse.json({ error: "Errore nell'iscrizione alla lista d'attesa." }, { status: 500 });
  }
}
