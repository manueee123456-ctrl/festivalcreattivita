"use client";

import { useEffect } from "react";

/**
 * Applica tema personalizzato (colori dall'admin), modalità scura e
 * disattivazione animazioni. Le preferenze vivono in localStorage:
 * - creattivita_tema: "chiaro" | "scuro" (default: chiaro, o la preferenza di sistema)
 * - creattivita_noanim: "1" se le animazioni sono disattivate
 * I colori personalizzati arrivano da /api/settings (tab Aspetto dell'admin).
 */

export const THEME_STORAGE_KEY = "creattivita_tema";
export const NOANIM_STORAGE_KEY = "creattivita_noanim";

function hexToRgbTriplet(hex: string): string | null {
  const m = /^#([0-9a-fA-F]{6})$/.exec(hex.trim());
  if (!m || !m[1]) return null;
  const n = parseInt(m[1], 16);
  return `${(n >> 16) & 255} ${(n >> 8) & 255} ${n & 255}`;
}

export function applyThemeVars(theme: Record<string, string>) {
  const root = document.documentElement;
  const map: Record<string, string> = {
    sole: "--c-sole",
    corallo: "--c-corallo",
    mare: "--c-mare",
    turchese: "--c-turchese",
    foglia: "--c-foglia",
    crema: "--c-crema",
    inchiostro: "--c-inchiostro",
    sabbia: "--c-sabbia",
  };
  for (const [key, cssVar] of Object.entries(map)) {
    const triplet = theme[key] ? hexToRgbTriplet(theme[key]) : null;
    if (triplet) root.style.setProperty(cssVar, triplet);
  }
}

export function applyDarkMode(on: boolean) {
  document.documentElement.classList.toggle("dark", on);
  try {
    localStorage.setItem(THEME_STORAGE_KEY, on ? "scuro" : "chiaro");
  } catch {
    /* localStorage non disponibile */
  }
  window.dispatchEvent(new CustomEvent("creattivita:tema", { detail: { scuro: on } }));
}

export function applyNoAnim(on: boolean) {
  document.documentElement.classList.toggle("no-anim", on);
  try {
    localStorage.setItem(NOANIM_STORAGE_KEY, on ? "1" : "0");
  } catch {
    /* localStorage non disponibile */
  }
  window.dispatchEvent(new CustomEvent("creattivita:animazioni", { detail: { disattivate: on } }));
}

export function isDarkMode(): boolean {
  return document.documentElement.classList.contains("dark");
}

export function isNoAnim(): boolean {
  return document.documentElement.classList.contains("no-anim");
}

export default function ThemeProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    // Colori personalizzati dall'admin (se impostati).
    fetch("/api/settings")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.theme) applyThemeVars(d.theme as Record<string, string>);
      })
      .catch(() => {});
  }, []);

  return <>{children}</>;
}
