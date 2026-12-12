/**
 * Consenso cookie (client-side, localStorage).
 * Regole Garante 10 giugno 2021: scelta ricordata 6 mesi, niente consenso
 * da scroll, niente cookie wall, granulare tutto disattivato di default.
 * Questo sito NON usa analytics né profilazione: le uniche categorie sono
 * i cookie tecnici (sempre attivi: sessione di login) e le funzionalità di
 * terze parti non analitiche (es. la mappa OpenStreetMap).
 */

export const CONSENT_KEY = "creattivita_consenso_v1";
/** La scelta viene ricordata per 6 mesi. */
export const CONSENT_VALID_MONTHS = 6;

export type ConsentChoices = {
  /** Funzionalità di terze parti non analitiche (mappa OpenStreetMap). */
  funzionalita: boolean;
};

export type StoredConsent = {
  v: 1;
  scelte: ConsentChoices;
  data: string; // ISO
  scadenza: string; // ISO
};

export function readConsent(): StoredConsent | null {
  try {
    const raw = localStorage.getItem(CONSENT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StoredConsent;
    if (!parsed || parsed.v !== 1 || !parsed.scadenza) return null;
    if (new Date(parsed.scadenza).getTime() < Date.now()) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function saveConsent(scelte: ConsentChoices): StoredConsent {
  const now = new Date();
  const scadenza = new Date(now);
  scadenza.setMonth(scadenza.getMonth() + CONSENT_VALID_MONTHS);
  const stored: StoredConsent = {
    v: 1,
    scelte,
    data: now.toISOString(),
    scadenza: scadenza.toISOString(),
  };
  try {
    localStorage.setItem(CONSENT_KEY, JSON.stringify(stored));
  } catch {
    /* localStorage non disponibile */
  }
  window.dispatchEvent(new CustomEvent("creattivita:consenso", { detail: stored }));
  return stored;
}

export function hasConsent(kind: keyof ConsentChoices): boolean {
  const c = readConsent();
  return c?.scelte[kind] === true;
}

/** Riapre il banner (dal link "Gestisci cookie" nel footer). */
export function openCookieBanner() {
  window.dispatchEvent(new CustomEvent("creattivita:apri-cookie"));
}
