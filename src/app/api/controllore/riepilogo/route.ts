import { NextResponse } from "next/server";
import { count, eq, sql } from "drizzle-orm";
import { db, bookings, waitlist, workshops } from "@/db";
import { requireController } from "@/lib/auth";

/**
 * GET /api/controllore/riepilogo — riepilogo affollamento per attività:
 * posti totali, occupati, ingressi registrati e lista d'attesa.
 * Solo admin e controllori.
 */
export async function GET() {
  try {
    await requireController();
    const ws = await db.select().from(workshops).orderBy(workshops.dataOra);
    const out = [];
    for (const w of ws) {
      // Conteggio preciso: confermate e ingressi registrati.
      const [confermate] = await db
        .select({ n: count() })
        .from(bookings)
        .where(sql`${bookings.workshopId} = ${w.id} AND ${bookings.status} = 'confermata'`);
      const [ingressi] = await db
        .select({ n: count() })
        .from(bookings)
        .where(sql`${bookings.workshopId} = ${w.id} AND ${bookings.status} = 'confermata' AND ${bookings.checkedInAt} IS NOT NULL`);
      const [attesa] = await db
        .select({ n: count() })
        .from(waitlist)
        .where(sql`${waitlist.workshopId} = ${w.id} AND ${waitlist.status} = 'in_attesa'`);
      out.push({
        id: w.id,
        titolo: w.titolo,
        categoria: w.categoria,
        luogo: w.luogo,
        dataOra: w.dataOra,
        postiTotali: w.postiTotali,
        postiDisponibili: w.postiDisponibili,
        occupati: Number(confermate?.n ?? 0),
        ingressi: Number(ingressi?.n ?? 0),
        inAttesa: Number(attesa?.n ?? 0),
        riempimento: w.postiTotali > 0 ? Math.round(((w.postiTotali - w.postiDisponibili) / w.postiTotali) * 100) : 0,
      });
    }
    return NextResponse.json({ riepilogo: out });
  } catch (err) {
    if (err instanceof Error && err.message.includes("riservato")) {
      return NextResponse.json({ error: "Accesso riservato a amministratori e controllori." }, { status: 403 });
    }
    console.error("[controllore riepilogo]", err);
    return NextResponse.json({ error: "Errore nel caricamento del riepilogo." }, { status: 500 });
  }
}
