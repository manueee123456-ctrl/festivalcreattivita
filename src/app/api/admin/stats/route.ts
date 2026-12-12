import { NextResponse } from "next/server";
import { count, eq, sql } from "drizzle-orm";
import { db, bookings, users, waitlist, workshops } from "@/db";
import { requireAdmin } from "@/lib/auth";

/** GET /api/admin/stats — panoramica: utenti, prenotazioni, riempimento laboratori. */
export async function GET() {
  try {
    await requireAdmin();
    const [userCount] = await db.select({ n: count() }).from(users);
    const [bookingCount] = await db
      .select({ n: count() })
      .from(bookings)
      .where(eq(bookings.status, "confermata"));
    const [seatTotals] = await db
      .select({
        totali: sql<number>`coalesce(sum(${workshops.postiTotali}), 0)`,
        disponibili: sql<number>`coalesce(sum(${workshops.postiDisponibili}), 0)`,
      })
      .from(workshops);
    const [workshopCount] = await db.select({ n: count() }).from(workshops);

    const totali = Number(seatTotals?.totali ?? 0);
    const disponibili = Number(seatTotals?.disponibili ?? 0);
    const occupati = totali - disponibili;

    const perWorkshop = await db
      .select({
        id: workshops.id,
        titolo: workshops.titolo,
        dataOra: workshops.dataOra,
        postiTotali: workshops.postiTotali,
        postiDisponibili: workshops.postiDisponibili,
      })
      .from(workshops)
      .orderBy(workshops.dataOra);

    const inAttesa = await db
      .select({
        workshopId: waitlist.workshopId,
        n: sql<number>`count(*)`,
      })
      .from(waitlist)
      .where(eq(waitlist.status, "in_attesa"))
      .groupBy(waitlist.workshopId);
    const attesaMap = new Map(inAttesa.map((r) => [r.workshopId, Number(r.n)]));

    return NextResponse.json({
      utenti: Number(userCount?.n ?? 0),
      prenotazioni: Number(bookingCount?.n ?? 0),
      laboratori: Number(workshopCount?.n ?? 0),
      postiTotali: totali,
      postiOccupati: occupati,
      tassoRiempimento: totali > 0 ? Math.round((occupati / totali) * 100) : 0,
      perWorkshop: perWorkshop.map((w) => ({
        ...w,
        occupati: w.postiTotali - w.postiDisponibili,
        riempimento: w.postiTotali > 0 ? Math.round(((w.postiTotali - w.postiDisponibili) / w.postiTotali) * 100) : 0,
        inAttesa: attesaMap.get(w.id) ?? 0,
      })),
    });
  } catch (err) {
    if (err instanceof Error && (err.message.includes("amministratori") || err.message === "Non autenticato")) {
      return NextResponse.json({ error: "Accesso riservato agli amministratori." }, { status: 403 });
    }
    console.error("[admin stats]", err);
    return NextResponse.json({ error: "Errore nel caricamento delle statistiche." }, { status: 500 });
  }
}
