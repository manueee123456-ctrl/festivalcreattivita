import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getSiteSettings, getThemeSettings, setSetting } from "@/lib/settings";
import { requireAdmin } from "@/lib/auth";

const SiteBody = z.object({
  titolo: z.string().trim().min(3).optional(),
  sottotitolo: z.string().trim().optional(),
  dateTesto: z.string().trim().optional(),
  heroTitolo: z.string().trim().optional(),
  heroTesto: z.string().trim().optional(),
  chiSiamo: z.string().trim().optional(),
  emailAssistenza: z.string().trim().email().optional(),
  telefonoAssistenza: z.string().trim().optional(),
  prenotazioniInPausa: z.boolean().optional(),
  categorie: z.array(z.string().trim().min(1)).min(1).optional(),
  luoghi: z.array(z.string().trim().min(1)).min(1).optional(),
});

const ThemeBody = z.object({
  sole: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(),
  corallo: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(),
  mare: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(),
  turchese: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(),
  foglia: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(),
  crema: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(),
  inchiostro: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(),
  sabbia: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(),
});

/** PUT /api/admin/settings — solo admin: aggiorna testi/date/categorie/luoghi/pausa o tema. */
export async function PUT(req: NextRequest) {
  try {
    await requireAdmin();
    const json = await req.json().catch(() => null);
    if (!json || typeof json !== "object") {
      return NextResponse.json({ error: "Dati non validi." }, { status: 400 });
    }
    if ("site" in json) {
      const parsed = SiteBody.safeParse(json.site);
      if (!parsed.success) {
        return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Dati sito non validi." }, { status: 400 });
      }
      const current = await getSiteSettings();
      await setSetting("site", { ...current, ...parsed.data });
    }
    if ("theme" in json) {
      const parsed = ThemeBody.safeParse(json.theme);
      if (!parsed.success) {
        return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Colori non validi." }, { status: 400 });
      }
      const current = await getThemeSettings();
      await setSetting("theme", { ...current, ...parsed.data });
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof Error && err.message.includes("amministratori")) {
      return NextResponse.json({ error: "Accesso riservato agli amministratori." }, { status: 403 });
    }
    console.error("[admin settings PUT]", err);
    return NextResponse.json({ error: "Errore nel salvataggio delle impostazioni." }, { status: 500 });
  }
}
