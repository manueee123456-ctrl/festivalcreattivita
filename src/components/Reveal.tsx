import type { ReactNode } from "react";

/**
 * Reveal — segnaposto per l'animazione allo scroll del redesign poster.
 * Non nasconde nulla da solo: il contenuto è visibile senza JS e senza
 * GSAP. È PosterAnimations (GSAP + ScrollTrigger, montato nel layout)
 * a far entrare gli elementi [data-gsap-reveal] con y+opacity, una volta
 * sola, rispettando prefers-reduced-motion.
 */
export default function Reveal({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
  /** Compatibilità con le vecchie chiamate (stagger ora gestito da GSAP). */
  delay?: 0 | 1 | 2 | 3;
}) {
  return (
    <div data-gsap-reveal className={className}>
      {children}
    </div>
  );
}
