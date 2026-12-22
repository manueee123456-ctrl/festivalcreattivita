"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { readConsent, saveConsent, type ConsentChoices } from "@/components/consent";
import { X } from "lucide-react";

/**
 * Banner cookie secondo le linee guida del Garante Privacy (10 giugno 2021):
 * - X in alto a destra ben visibile: chiudere con la X = rifiuto;
 * - "Accetta" e "Rifiuta" ugualmente facili e visibili;
 * - scelta granulare per finalità, tutto disattivato di default;
 * - niente consenso da scroll, niente cookie wall, niente caselle pre-spuntate;
 * - scelta ricordata 6 mesi; cambio scelta in ogni momento dal footer.
 * Questo sito NON usa analytics né profilazione: niente tracciamento.
 */
export default function CookieBanner() {
  const [visible, setVisible] = useState(false);
  const [personalizza, setPersonalizza] = useState(false);
  const [funzionalita, setFunzionalita] = useState(false);
  const bannerRef = useRef<HTMLDivElement>(null);

  const check = useCallback(() => {
    setVisible(readConsent() === null);
  }, []);

  useEffect(() => {
    check();
    const apri = () => {
      const c = readConsent();
      setFunzionalita(c?.scelte.funzionalita ?? false);
      setPersonalizza(true);
      setVisible(true);
    };
    window.addEventListener("creattivita:apri-cookie", apri);
    return () => window.removeEventListener("creattivita:apri-cookie", apri);
  }, [check]);

  useEffect(() => {
    if (!visible) return;
    bannerRef.current?.querySelector<HTMLElement>("h2")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") scegli({ funzionalita: false });
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible]);

  function scegli(scelte: ConsentChoices) {
    saveConsent(scelte);
    setVisible(false);
    setPersonalizza(false);
  }

  if (!visible) return null;

  return (
    <div
      ref={bannerRef}
      className="fixed inset-x-0 bottom-0 z-[70] px-3 pb-3 sm:px-6 sm:pb-6"
      role="dialog"
      aria-label="Informativa cookie e privacy"
      aria-live="polite"
    >
      <div className="card mx-auto flex max-h-[calc(100dvh-1.5rem)] max-w-3xl flex-col !p-4 shadow-2xl sm:!p-5">
        <div className="flex items-start justify-between gap-3">
          <h2 tabIndex={-1} className="poster text-2xl outline-none">Cookie e privacy</h2>
          {/* La X = rifiuto: si continua senza traccianti non tecnici. */}
          <button
            type="button"
            onClick={() => scegli({ funzionalita: false })}
            aria-label="Chiudi e rifiuta i cookie non tecnici"
            title="Chiudi: rifiuta i cookie non tecnici"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[4px] text-xl font-bold hover:bg-inchiostro/10"
          >
            <X className="h-5 w-5" aria-hidden />
          </button>
        </div>
        <div className="min-h-0 overflow-y-auto pr-1"><p className="mt-1 text-sm text-inchiostro/80">
          Usiamo solo cookie tecnici (necessari per l&apos;accesso e le prenotazioni) e, se lo
          consenti, funzionalità di terze parti non analitiche come la mappa.{" "}
          <strong>Non usiamo cookie di profilazione né strumenti di analytics.</strong>{" "}
          Puoi accettare, rifiutare o scegliere per finalità: la scelta vale 6 mesi e puoi
          cambiarla in ogni momento dal link “Preferenze cookie” nel footer. Chiudendo con la X continui senza funzionalità di terze parti.{" "}
          <Link href="/privacy" className="font-bold text-mare underline">Informativa privacy</Link>
          {" · "}
          <Link href="/cookie" className="font-bold text-mare underline">Cookie policy</Link>
        </p>

        {personalizza && (
          <fieldset className="mt-4 space-y-3 rounded-[4px] border-2 border-inchiostro/15 p-4">
            <legend className="px-2 text-sm font-bold">Scegli per finalità</legend>
            <label className="flex items-start gap-3 text-sm">
              <input type="checkbox" checked disabled className="mt-1 h-5 w-5 accent-[#0D7A86]" />
              <span>
                <strong>Cookie tecnici (sempre attivi)</strong>
                <span className="block text-inchiostro/70">
                  Sessione di accesso, sicurezza e preferenze essenziali. Senza di essi il sito non funziona.
                </span>
              </span>
            </label>
            <label className="flex items-start gap-3 text-sm">
              <input
                type="checkbox"
                checked={funzionalita}
                onChange={(e) => setFunzionalita(e.target.checked)}
                className="mt-1 h-5 w-5 accent-[#0D7A86]"
              />
              <span>
                <strong>Funzionalità di terze parti (mappa)</strong>
                <span className="block text-inchiostro/70">
                  Mappa interattiva OpenStreetMap/Leaflet: carica contenuti da server esterni
                  (tile.openstreetmap.org). Nessun tracciamento analitico.
                </span>
              </span>
            </label>
            <p className="text-xs text-inchiostro/70">
              Nessuna casella è pre-spuntata: le funzionalità extra sono disattivate finché non le attivi tu.
            </p>
          </fieldset>
        )}

        </div>
        <div className="sticky bottom-0 mt-4 flex flex-col gap-2 bg-surface-raised pb-1 pt-2 sm:flex-row sm:flex-wrap">
          {personalizza ? (
            <>
              <button type="button" className="btn-primary flex-1" onClick={() => scegli({ funzionalita })}>
                Salva le mie scelte
              </button>
              <button type="button" className="btn-ghost flex-1" onClick={() => setPersonalizza(false)}>
                Indietro
              </button>
            </>
          ) : (
            <>
              {/* Garante 2021: Accetta/Rifiuta/Personalizza pari livello,
                  stessa dimensione e stesso peso grafico (anche mobile). */}
              <button type="button" className="btn-secondary flex-1" onClick={() => scegli({ funzionalita: true })}>
                Accetta
              </button>
              <button type="button" className="btn-secondary flex-1" onClick={() => scegli({ funzionalita: false })}>
                Rifiuta
              </button>
              <button type="button" className="btn-secondary flex-1" onClick={() => setPersonalizza(true)}>
                Personalizza
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
