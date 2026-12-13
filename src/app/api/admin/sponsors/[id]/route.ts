import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db, sponsors } from "@/db";
import { requireAdmin } from "@/lib/auth";

function idFrom(req: NextRequest): number | null {
  const parts = req.nextUrl.pathname.split("/");
  const n = Number(parts[parts.length - 1]);
  return Number.isInteger(n) ? n : null;
}

const PatchBody = z.object({
  nome: z.string().trim().min(2).max(120).optional(),
  tipo: z.enum(["sponsor", "patrocinio"]).optional(),
  descrizione: z.string().trim().max(1000).optional(),
  // Accetta URL assoluti (https://…) e percorsi locali (es. /sponsor-logos/….webp).
  logoUrl: z.string().trim().refine((v) => v === "" || (v.startsWith("/") && !v.startsWith("//")) || /^https?:\/\//i.test(v), { message: "Il logo deve essere un URL valido o un percorso che inizia con /." }).optional().nullable().or(z.literal("")),
  sitoUrl: z.string().trim().url().refine((v) => /^https?:\/\//i.test(v)).optional().nullable().or(z.literal("")),
  ordine: z.number().int().min(0).optional(),
});

/** PUT /api/admin/sponsors/:id — solo admin. */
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
      .update(sponsors)
      .set({
        ...d,
        logoUrl: d.logoUrl === "" ? null : d.logoUrl,
        sitoUrl: d.sitoUrl === "" ? null : d.sitoUrl,
      })
      .where(eq(sponsors.id, id))
      .returning();
    if (!updated[0]) return NextResponse.json({ error: "Sponsor non trovato." }, { status: 404 });
    return NextResponse.json({ sponsor: updated[0] });
  } catch (err) {
    if (err instanceof Error && err.message.includes("amministratori")) {
      return NextResponse.json({ error: "Accesso riservato agli amministratori." }, { status: 403 });
    }
    console.error("[admin sponsor PUT]", err);
    return NextResponse.json({ error: "Errore nell'aggiornamento." }, { status: 500 });
  }
}

/** DELETE /api/admin/sponsors/:id — solo admin. */
export async function DELETE(req: NextRequest) {
  try {
    await requireAdmin();
    const id = idFrom(req);
    if (id === null) return NextResponse.json({ error: "ID non valido." }, { status: 400 });
    const deleted = await db.delete(sponsors).where(eq(sponsors.id, id)).returning();
    if (!deleted[0]) return NextResponse.json({ error: "Sponsor non trovato." }, { status: 404 });
    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof Error && err.message.includes("amministratori")) {
      return NextResponse.json({ error: "Accesso riservato agli amministratori." }, { status: 403 });
    }
    console.error("[admin sponsor DELETE]", err);
    return NextResponse.json({ error: "Errore nell'eliminazione." }, { status: 500 });
  }
}
