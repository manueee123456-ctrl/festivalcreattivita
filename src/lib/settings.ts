import { eq } from "drizzle-orm";
import { db, settings } from "@/db";
import { CATEGORIE, LUOGHI } from "@/db";

/**
 * Impostazioni del festival modificabili dall'admin (pannello /admin →
 * Impostazioni / Aspetto) senza toccare il codice. Chiave → valore JSON.
 */

export type SiteSettings = {
  /** Titolo e testi della home (l'admin li modifica dal pannello). */
  titolo: string;
  sottotitolo: string;
  dateTesto: string;
  heroTitolo: string;
  heroTesto: string;
  chiSiamo: string;
  /** Email pubblica di assistenza (banner assistenza + footer). */
  emailAssistenza: string;
  telefonoAssistenza: string;
  /** Pausa prenotazioni: se true, nessuna nuova prenotazione online. */
  prenotazioniInPausa: boolean;
  /** Categorie e luoghi usati nei filtri e nei form (modificabili dall'admin). */
  categorie: string[];
  luoghi: string[];
};

export type ThemeSettings = {
  sole: string;
  corallo: string;
  mare: string;
  turchese: string;
  foglia: string;
  crema: string;
  inchiostro: string;
  sabbia: string;
};

export const DEFAULT_SITE: SiteSettings = {
  titolo: "Creattività — Festival della Didattica Creativa",
  sottotitolo: "Miramare (Rimini) · 2–4 settembre 2027 · Gratuito · 10–14 anni",
  dateTesto: "2–4 settembre 2027",
  heroTitolo: "Imparare facendo. Creare insieme.",
  heroTesto:
    "Creattività è il festival gratuito che ribalta la scuola tradizionale: tre giorni di laboratori pratici, creatività e aggregazione per ragazze e ragazzi dai 10 ai 14 anni e per tutta la famiglia, in un festival diffuso a Miramare.",
  chiSiamo:
    "Organizzato dai volontari civici Ci.Vi.Vo. “Creattività”, dalla Scuola Agostino Di Duccio, dall'Istituto Comprensivo, dal Comune di Rimini e da artigiani e realtà locali.",
  emailAssistenza: "info@creattivita-miramare.it",
  telefonoAssistenza: "",
  prenotazioniInPausa: false,
  categorie: [...CATEGORIE],
  luoghi: [...LUOGHI],
};

/** Palette mediterranea/adriatica di default (niente arcobaleno). */
export const DEFAULT_THEME: ThemeSettings = {
  sole: "#FFC53D",
  corallo: "#FF6B4A",
  mare: "#0B4F6C",
  turchese: "#14919B",
  foglia: "#4A7C59",
  crema: "#FFF8E7",
  inchiostro: "#123240",
  sabbia: "#F2E7D5",
};

export async function getSetting<T>(key: string, fallback: T): Promise<T> {
  try {
    const rows = await db.select().from(settings).where(eq(settings.key, key)).limit(1);
    if (!rows[0]) return fallback;
    return { ...fallback, ...(JSON.parse(rows[0].value) as Partial<T>) } as T;
  } catch (err) {
    // Fail-closed per la pausa prenotazioni: se il DB non risponde non
    // riapriamo le prenotazioni in silenzio.
    console.error("[settings] Lettura impostazioni fallita:", err instanceof Error ? err.name : "errore");
    if (key === "site") return { ...fallback, prenotazioniInPausa: true } as T;
    return fallback;
  }
}

export async function getSiteSettings(): Promise<SiteSettings> {
  return getSetting<SiteSettings>("site", DEFAULT_SITE);
}

export async function getThemeSettings(): Promise<ThemeSettings> {
  return getSetting<ThemeSettings>("theme", DEFAULT_THEME);
}

export async function setSetting(key: string, value: unknown): Promise<void> {
  const json = JSON.stringify(value);
  const existing = await db.select().from(settings).where(eq(settings.key, key)).limit(1);
  if (existing[0]) {
    await db
      .update(settings)
      .set({ value: json, updatedAt: new Date().toISOString() })
      .where(eq(settings.key, key));
  } else {
    await db.insert(settings).values({ key, value: json });
  }
}
