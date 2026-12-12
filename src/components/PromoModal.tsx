"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

/**
 * Promo all'accesso al sito: Backstage segreto + Diario del festival.
 * - Si mostra al primo accesso (finché non si sceglie "Non mostrare più").
 * - "Chiudi" lo nasconde solo per questa visita (sessionStorage).
 * - "Non mostrare più" è persistente (localStorage) e non riappare.
 */
const HIDE_KEY = "creattivita_promo_nascondi";
const SESSION_KEY = "creattivita_promo_chiuso";

export default function PromoModal() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      if (localStorage.getItem(HIDE_KEY) === "1") return;
      if (sessionStorage.getItem(SESSION_KEY) === "1") return;
    } catch {
      return;
    }
    const t = window.setTimeout(() => setVisible(true), 900);
    return () => window.clearTimeout(t);
  }, []);

  if (!visible) return null;

  function chiudi() {
    try {
      sessionStorage.setItem(SESSION_KEY, "1");
    } catch {
      /* sessionStorage non disponibile */
    }
    setVisible(false);
  }

  function nonMostrarePiu() {
    try {
      localStorage.setItem(HIDE_KEY, "1");
    } catch {
      /* localStorage non disponibile */
    }
    setVisible(false);
  }

  return (
    <div
      className="fixed inset-0 z-[60] flex items-end justify-center bg-inchiostro/50 p-4 sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-label="Scopri il backstage e il diario del festival"
      onClick={chiudi}
    >
      <div className="card w-full max-w-lg" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between gap-3">
          <h2 className="font-display text-2xl font-bold">Due cose da non perdere 🎒</h2>
          <button
            type="button"
            onClick={chiudi}
            aria-label="Chiudi"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-inchiostro/50 transition hover:bg-inchiostro/10"
          >
            ✕
          </button>
        </div>
        <div className="mt-4 space-y-3">
          <Link href="/backstage" onClick={chiudi} className="block rounded-3xl border-2 border-mare/20 bg-mare/5 p-4 transition hover:border-mare/50">
            <p className="font-bold">🔐 Backstage segreto</p>
            <p className="text-sm text-inchiostro/70">
              Un enigma in 5 passaggi nascosto nel festival. Risolvilo e sblocca il dietro le quinte di Creattività.
            </p>
          </Link>
          <Link href="/diario" onClick={chiudi} className="block rounded-3xl border-2 border-sole/50 bg-sole/10 p-4 transition hover:border-sole">
            <p className="font-bold">📖 Diario del festival</p>
            <p className="text-sm text-inchiostro/70">
              Segna le attività che hai fatto, scrivi le tue note e portati a casa il ricordo del festival: puoi anche esportarlo.
            </p>
          </Link>
        </div>
        <div className="mt-4 flex flex-col gap-2 sm:flex-row">
          <button type="button" className="btn-primary flex-1" onClick={chiudi}>
            Va bene, chiudi
          </button>
          <button type="button" className="btn-ghost flex-1" onClick={nonMostrarePiu}>
            Non mostrare più
          </button>
        </div>
      </div>
    </div>
  );
}
