import { NextRequest, NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { db, waitlist } from "@/db";
import { requireUser } from "@/lib/auth";

function idFrom(req: NextRequest): number | null {
  const n = Number(req.nextUrl.pathname.split("/").pop());
  return Number.isInteger(n) ? n : null;
}

/** DELETE /api/waitlist/:id — esci dalla lista d'attesa. */
export async function DELETE(req: NextRequest) {
  try {
    const user = await requireUser();
    const id = idFrom(req);
    if (id === null) return NextResponse.json({ error: "ID non valido." }, { status: 400 });
    const updated = await db
      .update(waitlist)
      .set({ status: "uscita" })
      .where(
        and(
          eq(waitlist.id, id),
          eq(waitlist.userId, user.id),
          eq(waitlist.status, "in_attesa"),
        ),
      )
      .returning();
    // Se era già "avvisato" si può uscire comunque.
    if (!updated[0]) {
      const updated2 = await db
        .update(waitlist)
        .set({ status: "uscita" })
        .where(and(eq(waitlist.id, id), eq(waitlist.userId, user.id), eq(waitlist.status, "avvisato")))
        .returning();
      if (!updated2[0]) return NextResponse.json({ error: "Voce non trovata." }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof Error && err.message === "Non autenticato") {
      return NextResponse.json({ error: "Devi accedere." }, { status: 401 });
    }
    console.error("[waitlist DELETE]", err);
    return NextResponse.json({ error: "Errore." }, { status: 500 });
  }
}
