import { NextRequest, NextResponse } from "next/server";
import { and, eq, sql } from "drizzle-orm";
import { db, bookings, workshops } from "@/db";
import { requireUser } from "@/lib/auth";
import { sendBookingCancellationEmail } from "@/lib/email";
import { notifyWaitlist } from "@/lib/waitlist";

function idFrom(req: NextRequest): number | null {
  const n = Number(req.nextUrl.pathname.split("/").pop());
  return Number.isInteger(n) ? n : null;
}

/**
 * DELETE /api/bookings/:id — disdetta: la prenotazione passa a "cancellata"
 * e il posto viene liberato (posti_disponibili + 1) nella stessa transazione.
 * Se c'è una lista d'attesa, il primo in lista viene avvisato via email.
 */
export async function DELETE(req: NextRequest) {
  try {
    const user = await requireUser();
    const id = idFrom(req);
    if (id === null) return NextResponse.json({ error: "ID non valido." }, { status: 400 });

    const result = await db.transaction(async (tx) => {
      const rows = await tx
        .select()
        .from(bookings)
        .where(and(eq(bookings.id, id), eq(bookings.userId, user.id), eq(bookings.status, "confermata")))
        .limit(1);
      const booking = rows[0];
      if (!booking) return null;
      if (booking.checkedInAt) return "checked-in" as const;
      await tx.update(bookings).set({ status: "cancellata" }).where(eq(bookings.id, id));
      await tx.run(sql`UPDATE workshops SET posti_disponibili = MIN(posti_totali, posti_disponibili + 1) WHERE id = ${booking.workshopId}`);
      const ws = await tx.select().from(workshops).where(eq(workshops.id, booking.workshopId)).limit(1);
      return ws[0] ?? null;
    });

    if (result === "checked-in") {
      return NextResponse.json({ error: "Ingresso già registrato: la prenotazione non è più disdicibile." }, { status: 400 });
    }
    if (!result) {
      return NextResponse.json({ error: "Prenotazione non trovata." }, { status: 404 });
    }
    await sendBookingCancellationEmail(user.email, user.nome, result).catch((e) =>
      console.error("[bookings DELETE] email:", e),
    );
    // Posto liberato: avvisa via email il primo in lista d'attesa (se c'è).
    await notifyWaitlist(result.id, 1).catch((e) => console.error("[bookings DELETE] waitlist:", e));
    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof Error && err.message === "Non autenticato") {
      return NextResponse.json({ error: "Devi accedere." }, { status: 401 });
    }
    console.error("[bookings DELETE]", err);
    return NextResponse.json({ error: "Errore nella disdetta." }, { status: 500 });
  }
}
