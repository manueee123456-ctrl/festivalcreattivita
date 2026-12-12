import { NextRequest, NextResponse } from "next/server";
import { and, eq, sql } from "drizzle-orm";
import { z } from "zod";
import { db, hype, workshops } from "@/db";
import { getCurrentUser, requireUser } from "@/lib/auth";

const Body = z.object({
  level: z.enum(["mi_piace", "entusiasta"]),
});

/**
 * GET /api/workshops/:id/hype — conteggi "mi piace" / "entusiasta" e
 * voto dell'utente corrente (se autenticato).
 */
export async function GET(req: NextRequest) {
  const id = Number(req.nextUrl.pathname.split("/")[3]);
  if (!Number.isInteger(id)) return NextResponse.json({ error: "ID non valido." }, { status: 400 });
  const rows = await db
    .select({ level: hype.level, n: sql<number>`count(*)` })
    .from(hype)
    .where(eq(hype.workshopId, id))
    .groupBy(hype.level);
  const counts = { mi_piace: 0, entusiasta: 0 };
  for (const r of rows) counts[r.level as keyof typeof counts] = Number(r.n);
  let mine: string | null = null;
  const me = await getCurrentUser().catch(() => null);
  if (me) {
    const mineRows = await db
      .select()
      .from(hype)
      .where(and(eq(hype.userId, me.id), eq(hype.workshopId, id)))
      .limit(1);
    mine = mineRows[0]?.level ?? null;
  }
  return NextResponse.json({ ...counts, totale: counts.mi_piace + counts.entusiasta, mine });
}

/**
 * POST /api/workshops/:id/hype — vota (o cambia voto / toglie voto).
 * Stesso livello = rimuove il voto (toggle). Solo utenti autenticati.
 */
export async function POST(req: NextRequest) {
  try {
    const user = await requireUser();
    const id = Number(req.nextUrl.pathname.split("/")[3]);
    if (!Number.isInteger(id)) return NextResponse.json({ error: "ID non valido." }, { status: 400 });
    const parsed = Body.safeParse(await req.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ error: "Livello non valido." }, { status: 400 });
    const ws = await db.select().from(workshops).where(eq(workshops.id, id)).limit(1);
    if (!ws[0]) return NextResponse.json({ error: "Laboratorio non trovato." }, { status: 404 });

    const existing = await db
      .select()
      .from(hype)
      .where(and(eq(hype.userId, user.id), eq(hype.workshopId, id)))
      .limit(1);
    if (existing[0]?.level === parsed.data.level) {
      await db.delete(hype).where(eq(hype.id, existing[0].id));
      return NextResponse.json({ mine: null, rimosso: true });
    }
    if (existing[0]) {
      await db.update(hype).set({ level: parsed.data.level }).where(eq(hype.id, existing[0].id));
    } else {
      await db.insert(hype).values({ userId: user.id, workshopId: id, level: parsed.data.level });
    }
    return NextResponse.json({ mine: parsed.data.level });
  } catch (err) {
    if (err instanceof Error && err.message === "Non autenticato") {
      return NextResponse.json({ error: "Devi accedere per votare." }, { status: 401 });
    }
    console.error("[hype POST]", err);
    return NextResponse.json({ error: "Errore nel voto." }, { status: 500 });
  }
}
