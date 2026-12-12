"use client";

import { useEffect, useState } from "react";
import {
  applyDarkMode,
  applyNoAnim,
  isDarkMode,
  isNoAnim,
} from "@/components/ThemeProvider";

/**
 * Pulsanti in navbar: modalità scura e disattiva animazioni.
 * Le scelte sono persistenti (localStorage) e rispettano anche
 * prefers-reduced-motion di sistema all'avvio (vedi script in layout).
 */
export default function ThemeToggles() {
  const [scuro, setScuro] = useState(false);
  const [noAnim, setNoAnim] = useState(false);

  useEffect(() => {
    setScuro(isDarkMode());
    setNoAnim(isNoAnim());
    const onTema = (e: Event) => setScuro((e as CustomEvent).detail?.scuro ?? isDarkMode());
    const onAnim = (e: Event) => setNoAnim((e as CustomEvent).detail?.disattivate ?? isNoAnim());
    window.addEventListener("creattivita:tema", onTema);
    window.addEventListener("creattivita:animazioni", onAnim);
    return () => {
      window.removeEventListener("creattivita:tema", onTema);
      window.removeEventListener("creattivita:animazioni", onAnim);
    };
  }, []);

  return (
    <span className="flex items-center gap-1">
      <button
        type="button"
        className="flex h-11 w-11 items-center justify-center rounded-full text-lg font-bold hover:bg-white/70 dark:hover:bg-white/10"
        onClick={() => applyDarkMode(!scuro)}
        aria-label={scuro ? "Passa alla modalità chiara" : "Passa alla modalità scura"}
        title={scuro ? "Modalità chiara" : "Modalità scura"}
      >
        {scuro ? "☀️" : "🌙"}
      </button>
      <button
        type="button"
        className="flex h-11 min-w-11 items-center justify-center rounded-full px-2 text-sm font-bold hover:bg-white/70 dark:hover:bg-white/10"
        onClick={() => applyNoAnim(!noAnim)}
        aria-pressed={noAnim}
        aria-label={noAnim ? "Riattiva le animazioni" : "Disattiva le animazioni"}
        title={noAnim ? "Riattiva le animazioni" : "Disattiva le animazioni"}
      >
        {noAnim ? "▶️ Animazioni" : "⏸️ Animazioni"}
      </button>
    </span>
  );
}
