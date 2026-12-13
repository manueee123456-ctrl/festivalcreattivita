"use client";

import { useEffect, useState } from "react";
import { Moon, Pause, Play, Sun } from "lucide-react";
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
        className="flex h-11 w-11 items-center justify-center rounded-full font-bold hover:bg-surface-raised"
        onClick={() => applyDarkMode(!scuro)}
        aria-label={scuro ? "Passa alla modalità chiara" : "Passa alla modalità scura"}
        title={scuro ? "Modalità chiara" : "Modalità scura"}
      >
        {scuro ? <Sun className="h-5 w-5" aria-hidden /> : <Moon className="h-5 w-5" aria-hidden />}
      </button>
      <button
        type="button"
        className="flex h-11 w-11 items-center justify-center rounded-full font-bold hover:bg-surface-raised"
        onClick={() => applyNoAnim(!noAnim)}
        aria-pressed={noAnim}
        aria-label={noAnim ? "Riattiva le animazioni" : "Disattiva le animazioni"}
        title={noAnim ? "Riattiva le animazioni" : "Disattiva le animazioni"}
      >
        {noAnim ? <Play className="h-5 w-5" aria-hidden /> : <Pause className="h-5 w-5" aria-hidden />}
      </button>
    </span>
  );
}
