import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db, workshops } from "@/db";
import { requireAdmin } from "@/lib/auth";

const PatchBody = z.object({
  titolo: z.string().trim().min(3).optional(),
  descrizione: z.string().trim().optional(),
  categoria: z.string().trim().min(2).optional(),
  luogo: z.string().trim().min(2).optional(),
  dataOra: z.string().min(10).refine((v) => !Number.isNaN(Date.parse(v))).optional(),
  postiTotali: z.number().int().min(1).optional(),
  postiDisponibili: z.number().int().min(0).optional(),
  phoneOnly: z.boolean().optional(),
});

function idFrom(req: NextRequest): number | null {
  const id = req.nextUrl.pathname.split("/").pop();
  const n = Number(id);
  return Number.isInteger(n) ? n : null;
}

export async function GET(req: NextRequest) {
  const id = idFrom(req);
  if (id === null) return NextResponse.json({ error: "ID non valido." }, { status: 400 });
  const rows = await db.select().from(workshops).where(eq(workshops.id, id)).limit(1);
  if (!rows[0]) return NextResponse.json({ error: "Laboratorio non trovato." }, { status: 404 });
  return NextResponse.json({ workshop: rows[0] });
}

export async function PUT(req: NextRequest) {
  try {
    await requireAdmin();
    const id = idFrom(req);
    if (id === null) return NextResponse.json({ error: "ID non valido." }, { status: 400 });
    const parsed = PatchBody.safeParse(await req.json().catch(() => null));
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Dati non validi." }, { status: 400 });
    }
    const current = await db.select().from(workshops).where(eq(workshops.id, id)).limit(1);
    if (!current[0]) return NextResponse.json({ error: "Laboratorio non trovato." }, { status: 404 });
    const totali = parsed.data.postiTotali ?? current[0].postiTotali;
    const disponibili = parsed.data.postiDisponibili ?? current[0].postiDisponibili;
    if (disponibili > totali) {
      return NextResponse.json({ error: "I posti disponibili non possono superare i posti totali." }, { status: 400 });
    }
    const updated = await db.update(workshops).set(parsed.data).where(eq(workshops.id, id)).returning();
    if (!updated[0]) return NextResponse.json({ error: "Laboratorio non trovato." }, { status: 404 });
    return NextResponse.json({ workshop: updated[0] });
  } catch (err) {
    if (err instanceof Error && err.message.includes("amministratori")) {
      return NextResponse.json({ error: "Accesso riservato agli amministratori." }, { status: 403 });
    }
    console.error("[workshop PUT]", err);
    return NextResponse.json({ error: "Errore nell'aggiornamento." }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    await requireAdmin();
    const id = idFrom(req);
    if (id === null) return NextResponse.json({ error: "ID non valido." }, { status: 400 });
    const deleted = await db.delete(workshops).where(eq(workshops.id, id)).returning();
    if (!deleted[0]) return NextResponse.json({ error: "Laboratorio non trovato." }, { status: 404 });
    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof Error && err.message.includes("amministratori")) {
      return NextResponse.json({ error: "Accesso riservato agli amministratori." }, { status: 403 });
    }
    console.error("[workshop DELETE]", err);
    return NextResponse.json({ error: "Errore nell'eliminazione." }, { status: 500 });
  }
}
