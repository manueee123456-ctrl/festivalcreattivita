"use client";

/**
 * Animazioni del redesign "manifesto sul lungomare" (GSAP + ScrollTrigger).
 *
 * Regole (skill gsap-core / gsap-scrolltrigger / gsap-performance / gsap-react,
 * applicate a mano, script delle skill mai eseguiti):
 * - contenuto visibile senza JS: nel CSS niente opacity:0 di base; lo stato
 *   iniziale lo imposta GSAP solo dopo il mount, solo sugli elementi sotto
 *   la piega, e il cleanup (gsap.context().revert()) lo rimuove;
 * - solo transform/opacity, reveal sobri una volta sola (once), stagger
 *   per gruppi con ScrollTrigger.batch;
 * - apertura: le tessere del mosaico si compongono, la tessera corallo
 *   ruotata arriva per ultima (la scuola ribaltata);
 * - percorso luoghi: la linea corallo si disegna allo scroll (scrub leggero,
 *   scaleY su mobile / scaleX su desktop), i pin entrano in ordine;
 * - prefers-reduced-motion o pulsante "disattiva animazioni" (html.no-anim):
 *   nessuna animazione, tutto diretto allo stato finale;
 * - hover: niente GSAP, solo CSS con (hover:hover) and (pointer:fine).
 */
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

export default function PosterAnimations() {
  const pathname = usePathname();

  useEffect(() => {
    if (typeof window === "undefined") return;
    const ridotte =
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      document.documentElement.classList.contains("no-anim");
    if (ridotte) return; // stato finale immediato, niente da animare

    gsap.registerPlugin(ScrollTrigger);
    const main = document.querySelector("main");
    if (!main) return;

    const ctx = gsap.context(() => {
      /* --- Apertura mosaico: tessere in sequenza, corallo per ultima --- */
      const tessere = gsap.utils.toArray<HTMLElement>("[data-mosaic-tile]");
      if (tessere.length > 0) {
        gsap.from(tessere, {
          y: 18,
          opacity: 0,
          duration: 0.55,
          stagger: 0.06,
          ease: "power3.out",
          clearProps: "opacity,transform",
        });
      }
      const corallo = gsap.utils.toArray<HTMLElement>("[data-coral-tile]");
      if (corallo.length > 0) {
        gsap.from(corallo, {
          rotation: -16,
          scale: 0.75,
          opacity: 0,
          duration: 0.6,
          delay: 0.35,
          ease: "back.out(1.6)",
          // clearProps: a fine animazione torna la rotazione CSS della tessera
          clearProps: "opacity,transform",
        });
      }

      /* --- Reveal allo scroll: solo elementi sotto la piega partono
             nascosti (impostati da JS, mai dal CSS), una volta sola --- */
      const reveals = gsap.utils
        .toArray<HTMLElement>("[data-gsap-reveal]")
        .filter((el) => el.getBoundingClientRect().top > window.innerHeight * 0.92);
      if (reveals.length > 0) {
        gsap.set(reveals, { y: 24, opacity: 0 });
        ScrollTrigger.batch(reveals, {
          start: "top 92%",
          once: true,
          onEnter: (batch) =>
            gsap.to(batch, {
              y: 0,
              opacity: 1,
              duration: 0.55,
              stagger: 0.07,
              ease: "power3.out",
              overwrite: true,
              clearProps: "opacity,transform",
            }),
        });
      }

      /* --- Percorso luoghi: linea corallo che si disegna + pin in ordine --- */
      gsap.utils.toArray<HTMLElement>("[data-path]").forEach((wrap) => {
        const linea = wrap.querySelector<HTMLElement>("[data-path-line]");
        const pin = wrap.querySelectorAll<HTMLElement>("[data-path-pin]");
        if (pin.length > 0) {
          gsap.from(pin, {
            scale: 0.6,
            opacity: 0,
            duration: 0.45,
            stagger: 0.12,
            ease: "back.out(1.8)",
            clearProps: "opacity,transform",
            scrollTrigger: { trigger: wrap, start: "top 78%", once: true },
          });
        }
        if (!linea) return;
        const mm = gsap.matchMedia();
        mm.add("(max-width: 767px)", () => {
          gsap.fromTo(
            linea,
            { scaleY: 0 },
            {
              scaleY: 1,
              transformOrigin: "top center",
              ease: "none",
              scrollTrigger: { trigger: wrap, start: "top 78%", end: "bottom 60%", scrub: 0.4 },
            }
          );
        });
        mm.add("(min-width: 768px)", () => {
          gsap.fromTo(
            linea,
            { scaleX: 0 },
            {
              scaleX: 1,
              transformOrigin: "left center",
              ease: "none",
              scrollTrigger: { trigger: wrap, start: "top 78%", end: "bottom 55%", scrub: 0.4 },
            }
          );
        });
      });
    }, main);

    return () => ctx.revert();
  }, [pathname]);

  return null;
}
