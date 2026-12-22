import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db, announcements } from "@/db";
import { requireAdmin } from "@/lib/auth";

const Body = z.object({
  titolo: z.string().trim().min(3, "Il titolo è obbligatorio.").max(120),
  testo: z.string().trim().min(3, "Il testo è obbligatorio.").max(2000),
  badge: z.enum(["info", "avviso", "ok"]).default("info"),
  imageUrl: z.string().trim().refine((v) => v === "" || (v.startsWith("/") && !v.startsWith("//")), { message: "Solo immagini locali del sito (percorso che inizia con /): niente URL esterni, per diritti e privacy." }).optional().nullable().or(z.literal("")),
});

/** POST /api/admin/announcements — solo admin: pubblica un annuncio. */
export async function POST(req: NextRequest) {
  try {
    await requireAdmin();
    const parsed = Body.safeParse(await req.json().catch(() => null));
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Dati non validi." }, { status: 400 });
    }
    const d = parsed.data;
    const inserted = await db
      .insert(announcements)
      .values({
        titolo: d.titolo,
        testo: d.testo,
        badge: d.badge,
        imageUrl: d.imageUrl ? d.imageUrl : null,
        // Nessun autore salvato: minimizzazione, solo contenuto pubblico.
        createdBy: null,
      })
      .returning();
    return NextResponse.json({ announcement: inserted[0] }, { status: 201 });
  } catch (err) {
    if (err instanceof Error && err.message.includes("amministratori")) {
      return NextResponse.json({ error: "Accesso riservato agli amministratori." }, { status: 403 });
    }
    console.error("[admin announcements POST]", err);
    return NextResponse.json({ error: "Errore nella pubblicazione." }, { status: 500 });
  }
}
