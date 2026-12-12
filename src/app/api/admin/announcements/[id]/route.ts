import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db, announcements } from "@/db";
import { requireAdmin } from "@/lib/auth";

function idFrom(req: NextRequest): number | null {
  const parts = req.nextUrl.pathname.split("/");
  const n = Number(parts[parts.length - 1]);
  return Number.isInteger(n) ? n : null;
}

const PatchBody = z.object({
  titolo: z.string().trim().min(3).max(120).optional(),
  testo: z.string().trim().min(3).max(2000).optional(),
  badge: z.enum(["info", "avviso", "ok"]).optional(),
  imageUrl: z.string().trim().url().optional().nullable().or(z.literal("")),
});

/** PUT /api/admin/announcements/:id — solo admin. */
export async function PUT(req: NextRequest) {
  try {
    await requireAdmin();
    const id = idFrom(req);
    if (id === null) return NextResponse.json({ error: "ID non valido." }, { status: 400 });
    const parsed = PatchBody.safeParse(await req.json().catch(() => null));
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Dati non validi." }, { status: 400 });
    }
    const d = parsed.data;
    const updated = await db
      .update(announcements)
      .set({ ...d, imageUrl: d.imageUrl === "" ? null : d.imageUrl })
      .where(eq(announcements.id, id))
      .returning();
    if (!updated[0]) return NextResponse.json({ error: "Annuncio non trovato." }, { status: 404 });
    return NextResponse.json({ announcement: updated[0] });
  } catch (err) {
    if (err instanceof Error && err.message.includes("amministratori")) {
      return NextResponse.json({ error: "Accesso riservato agli amministratori." }, { status: 403 });
    }
    console.error("[admin announcement PUT]", err);
    return NextResponse.json({ error: "Errore nell'aggiornamento." }, { status: 500 });
  }
}

/** DELETE /api/admin/announcements/:id — solo admin. */
export async function DELETE(req: NextRequest) {
  try {
    await requireAdmin();
    const id = idFrom(req);
    if (id === null) return NextResponse.json({ error: "ID non valido." }, { status: 400 });
    const deleted = await db.delete(announcements).where(eq(announcements.id, id)).returning();
    if (!deleted[0]) return NextResponse.json({ error: "Annuncio non trovato." }, { status: 404 });
    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof Error && err.message.includes("amministratori")) {
      return NextResponse.json({ error: "Accesso riservato agli amministratori." }, { status: 403 });
    }
    console.error("[admin announcement DELETE]", err);
    return NextResponse.json({ error: "Errore nell'eliminazione." }, { status: 500 });
  }
}
