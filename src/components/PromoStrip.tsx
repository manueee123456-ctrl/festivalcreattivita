"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { BookOpen, KeyRound, X } from "lucide-react";
import { readConsent } from "@/components/consent";

/**
 * Promo Diario/Backstage come striscia in flusso (non modale):
 * non copre mai contenuto né CTA, compare solo DOPO la scelta cookie
 * e la X la nasconde per sempre (localStorage).
 */
const HIDE_KEY = "creattivita_promo_nascondi";

export default function PromoStrip() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const check = () => {
      try {
        if (localStorage.getItem(HIDE_KEY) === "1") return setVisible(false);
      } catch {
        return;
      }
      // Prima la scelta cookie: mai due elementi fissi insieme.
      setVisible(readConsent() !== null);
    };
    check();
    window.addEventListener("creattivita:consenso", check);
    const t = window.setInterval(check, 1500);
    return () => {
      window.removeEventListener("creattivita:consenso", check);
      window.clearInterval(t);
    };
  }, []);

  if (!visible) return null;

  function nascondi() {
    try {
      localStorage.setItem(HIDE_KEY, "1");
    } catch {
      /* storage non disponibile */
    }
    setVisible(false);
  }

  return (
    <div className="border-b-2 border-inchiostro/20 bg-sole text-[#123240]">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-4 gap-y-1 px-4 py-2 text-sm font-bold">
        <span className="inline-flex items-center gap-2">
          <KeyRound className="h-4 w-4" aria-hidden /> Backstage segreto e Diario del festival ti aspettano:
        </span>
        <Link href="/backstage" className="inline-flex min-h-[44px] items-center underline underline-offset-2">Backstage</Link>
        <Link href="/diario" className="inline-flex min-h-[44px] items-center gap-1.5 underline underline-offset-2">
          <BookOpen className="h-4 w-4" aria-hidden /> Diario
        </Link>
        <button
          type="button"
          onClick={nascondi}
          aria-label="Non mostrare più questa promo"
          className="ml-auto flex h-11 w-11 items-center justify-center rounded-[4px] hover:bg-[#123240]/10"
        >
          <X className="h-5 w-5" aria-hidden />
        </button>
      </div>
    </div>
  );
}
