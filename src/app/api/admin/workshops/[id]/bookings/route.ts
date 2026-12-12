import { NextRequest, NextResponse } from "next/server";
import { and, asc, eq } from "drizzle-orm";
import { db, bookings, users, workshops } from "@/db";
import { requireAdmin } from "@/lib/auth";

function idFrom(req: NextRequest): number | null {
  // .../api/admin/workshops/:id/bookings
  const parts = req.nextUrl.pathname.split("/");
  const n = Number(parts[parts.length - 2]);
  return Number.isInteger(n) ? n : null;
}

/** GET /api/admin/workshops/:id/bookings — elenco completo degli iscritti a un laboratorio. */
export async function GET(req: NextRequest) {
  try {
    await requireAdmin();
    const id = idFrom(req);
    if (id === null) return NextResponse.json({ error: "ID non valido." }, { status: 400 });

    const ws = await db.select().from(workshops).where(eq(workshops.id, id)).limit(1);
    if (!ws[0]) return NextResponse.json({ error: "Laboratorio non trovato." }, { status: 404 });

    const rows = await db
      .select({
        bookingId: bookings.id,
        status: bookings.status,
        prenotatoIl: bookings.createdAt,
        userId: users.id,
        nome: users.nome,
        cognome: users.cognome,
        email: users.email,
        // Dati del partecipante (10-14 anni) inseriti al momento della prenotazione.
        participantFirstName: bookings.participantFirstName,
        participantLastName: bookings.participantLastName,
        participantAge: bookings.participantAge,
        extraInfo: bookings.extraInfo,
      })
      .from(bookings)
      .innerJoin(users, eq(bookings.userId, users.id))
      .where(and(eq(bookings.workshopId, id), eq(bookings.status, "confermata")))
      .orderBy(asc(users.cognome), asc(users.nome));

    return NextResponse.json({ workshop: ws[0], iscritti: rows });
  } catch (err) {
    if (err instanceof Error && (err.message.includes("amministratori") || err.message === "Non autenticato")) {
      return NextResponse.json({ error: "Accesso riservato agli amministratori." }, { status: 403 });
    }
    console.error("[admin workshop bookings]", err);
    return NextResponse.json({ error: "Errore nel caricamento degli iscritti." }, { status: 500 });
  }
}
