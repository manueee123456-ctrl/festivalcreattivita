"use client";

import { useEffect, useRef } from "react";

/**
 * Accessibilità dei popup (prenotazione / guida login):
 * - focus iniziale dentro il popup;
 * - focus trap con Tab/Shift+Tab;
 * - Esc chiude;
 * - alla chiusura il focus torna all'elemento che ha aperto il popup;
 * - scroll della pagina bloccato mentre il popup è aperto.
 * Click fuori: gestito dal contenitore (onClick sull'overlay).
 */
export function useDialog<T extends HTMLElement>(onClose: () => void) {
  const ref = useRef<T | null>(null);

  useEffect(() => {
    const precedente = document.activeElement as HTMLElement | null;
    const el = ref.current;
    const focusables = () =>
      el
        ? Array.from(
            el.querySelectorAll<HTMLElement>(
              'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
            )
          ).filter((n) => n.offsetParent !== null || n === document.activeElement)
        : [];
    // Focus iniziale: primo campo utile, altrimenti il pulsante di chiusura.
    const primo = focusables().find((n) => n.tagName === "INPUT" || n.tagName === "SELECT") ?? focusables()[0];
    primo?.focus();

    const overflowPrima = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key !== "Tab") return;
      const items = focusables();
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last?.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first?.focus();
      }
    }
    document.addEventListener("keydown", onKey, true);
    return () => {
      document.removeEventListener("keydown", onKey, true);
      document.body.style.overflow = overflowPrima;
      precedente?.focus?.();
    };
    // onClose è stabile lato chiamante (setState); effetto solo al mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return ref;
}
