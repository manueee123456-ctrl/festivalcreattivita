import { NextRequest, NextResponse } from "next/server";
import { desc, eq, lt } from "drizzle-orm";
import { z } from "zod";
import { db, radioMessages, users } from "@/db";
import { requireStaff } from "@/lib/auth";

const Body = z.object({
  testo: z.string().trim().min(1, "Scrivi un messaggio.").max(500, "Il messaggio è troppo lungo (max 500 caratteri)."),
});

/**
 * GET /api/radio — ultimi messaggi della Staff Radio (solo staff).
 * ?latest=1 → solo l'orario dell'ultimo messaggio (per il badge di notifica).
 */
export async function GET(req: NextRequest) {
  try {
    await requireStaff();
    if (req.nextUrl.searchParams.get("latest") === "1") {
      const rows = await db.select().from(radioMessages).orderBy(desc(radioMessages.id)).limit(1);
      return NextResponse.json({ latestAt: rows[0]?.createdAt ?? null, count: rows.length });
    }
    // Ultimi 200 messaggi (o quelli prima di ?before=<id> per lo storico):
    // si legge dal più recente e si ribalta in ordine cronologico.
    const before = Number(req.nextUrl.searchParams.get("before"));
    const rowsDesc = await db
      .select({
        id: radioMessages.id,
        testo: radioMessages.testo,
        createdAt: radioMessages.createdAt,
        userId: radioMessages.userId,
        nome: users.nome,
        cognome: users.cognome,
        role: users.role,
      })
      .from(radioMessages)
      .innerJoin(users, eq(radioMessages.userId, users.id))
      .orderBy(desc(radioMessages.id))
      .limit(200);
    const rows = rowsDesc.reverse();
    return NextResponse.json({ messages: rows, hasMore: rowsDesc.length === 200 });
  } catch (err) {
    if (err instanceof Error && err.message.includes("riservato")) {
      return NextResponse.json({ error: "Accesso riservato allo staff." }, { status: 403 });
    }
    console.error("[radio GET]", err);
    return NextResponse.json({ error: "Errore nel caricamento dei messaggi." }, { status: 500 });
  }
}

/** POST /api/radio — invia un messaggio alla Staff Radio (solo staff). */
export async function POST(req: NextRequest) {
  try {
    const user = await requireStaff();
    const parsed = Body.safeParse(await req.json().catch(() => null));
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Messaggio non valido." }, { status: 400 });
    }
    const inserted = await db
      .insert(radioMessages)
      .values({ userId: user.id, testo: parsed.data.testo })
      .returning();
    return NextResponse.json({ message: inserted[0] }, { status: 201 });
  } catch (err) {
    if (err instanceof Error && err.message.includes("riservato")) {
      return NextResponse.json({ error: "Accesso riservato allo staff." }, { status: 403 });
    }
    console.error("[radio POST]", err);
    return NextResponse.json({ error: "Errore nell'invio." }, { status: 500 });
  }
}
