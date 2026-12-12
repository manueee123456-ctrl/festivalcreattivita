"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/**
 * Reveal — animazione leggera allo scorrimento (fade + slide up).
 * Usa IntersectionObserver: l'elemento resta visibile anche senza JS
 * (se l'observer non è disponibile viene mostrato subito).
 * Con prefers-reduced-motion il CSS in globals.css annulla l'effetto.
 */
export default function Reveal({
  children,
  className = "",
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  /** Stagger: 0, 1, 2 o 3 (ritardo crescente). */
  delay?: 0 | 1 | 2 | 3;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const delayClass = delay === 0 ? "" : ` reveal-delay-${delay}`;
  return (
    <div ref={ref} className={`reveal${visible ? " is-visible" : ""}${delayClass} ${className}`}>
      {children}
    </div>
  );
}
