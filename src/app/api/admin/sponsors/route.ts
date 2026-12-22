import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db, sponsors } from "@/db";
import { requireAdmin } from "@/lib/auth";

const Body = z.object({
  nome: z.string().trim().min(2, "Il nome è obbligatorio.").max(120),
  tipo: z.enum(["sponsor", "patrocinio"]).default("sponsor"),
  descrizione: z.string().trim().max(1000).default(""),
  // Accetta URL assoluti (https://…) e percorsi locali (es. /sponsor-logos/….webp).
  logoUrl: z.string().trim().refine((v) => v === "" || (v.startsWith("/") && !v.startsWith("//")), { message: "Solo loghi locali del sito (percorso che inizia con /): niente URL esterni, per diritti e privacy." }).optional().nullable().or(z.literal("")),
  sitoUrl: z.string().trim().url("Il sito deve essere un URL valido.").refine((v) => /^https?:\/\//i.test(v), { message: "Il sito deve iniziare con http:// o https://." }).optional().nullable().or(z.literal("")),
  ordine: z.number().int().min(0).default(0),
});

/** POST /api/admin/sponsors — solo admin: aggiunge sponsor o patrocinio. */
export async function POST(req: NextRequest) {
  try {
    await requireAdmin();
    const parsed = Body.safeParse(await req.json().catch(() => null));
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Dati non validi." }, { status: 400 });
    }
    const d = parsed.data;
    const inserted = await db
      .insert(sponsors)
      .values({
        nome: d.nome,
        tipo: d.tipo,
        descrizione: d.descrizione,
        logoUrl: d.logoUrl ? d.logoUrl : null,
        sitoUrl: d.sitoUrl ? d.sitoUrl : null,
        ordine: d.ordine,
      })
      .returning();
    return NextResponse.json({ sponsor: inserted[0] }, { status: 201 });
  } catch (err) {
    if (err instanceof Error && err.message.includes("amministratori")) {
      return NextResponse.json({ error: "Accesso riservato agli amministratori." }, { status: 403 });
    }
    console.error("[admin sponsors POST]", err);
    return NextResponse.json({ error: "Errore nel salvataggio." }, { status: 500 });
  }
}
