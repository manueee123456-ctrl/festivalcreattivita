"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { BACKSTAGE_SEGRETTO, ENIGMA_STEPS, checkRisposta } from "@/lib/backstage";
import { useToast } from "@/components/interactions/Toast";

const STORAGE_KEY = "creattivita_backstage_sbloccato";

/**
 * Backstage segreto: enigma a 5 passaggi. Ogni risposta corretta sblocca
 * il passaggio successivo; alla fine si rivela il dietro le quinte.
 * Lo sblocco è ricordato in localStorage.
 */
export default function BackstagePage() {
  const toast = useToast();
  const [step, setStep] = useState(0);
  const [risposta, setRisposta] = useState("");
  const [errore, setErrore] = useState("");
  const [sbloccato, setSbloccato] = useState(false);
  const [mostraSuggerimento, setMostraSuggerimento] = useState(false);

  useEffect(() => {
    try {
      if (localStorage.getItem(STORAGE_KEY) === "1") setSbloccato(true);
    } catch {
      /* localStorage non disponibile */
    }
  }, []);

  function verifica(e: React.FormEvent) {
    e.preventDefault();
    const corrente = ENIGMA_STEPS[step];
    if (!corrente) return;
    if (!checkRisposta(corrente, risposta)) {
      setErrore("Non è la risposta giusta: riprova!");
      toast.err("Risposta sbagliata, riprova.");
      return;
    }
    setErrore("");
    setRisposta("");
    setMostraSuggerimento(false);
    if (step + 1 >= ENIGMA_STEPS.length) {
      setSbloccato(true);
      try {
        localStorage.setItem(STORAGE_KEY, "1");
      } catch {
        /* localStorage non disponibile */
      }
      toast.ok("Enigma risolto! Backstage sbloccato.");
    } else {
      setStep(step + 1);
      toast.ok(`Passaggio ${step + 1} superato!`);
    }
  }

  const corrente = ENIGMA_STEPS[step];

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <h1 className="font-display text-4xl font-bold">Backstage segreto</h1>
      <p className="mt-2 text-inchiostro/70">
        Dietro le quinte del festival c&apos;è un mondo da scoprire. Per entrare devi risolvere
        un enigma in 5 passaggi: ogni risposta corretta ti avvicina al segreto.
      </p>

      {sbloccato ? (
        <div className="card mt-8 !bg-sole/20">
          <h2 className="font-display text-2xl font-bold">{BACKSTAGE_SEGRETTO.titolo}</h2>
          <p className="mt-2 leading-relaxed">{BACKSTAGE_SEGRETTO.testo}</p>
          <p className="mt-4 text-sm text-inchiostro/70">
            Hai sbloccato il backstage: non dovrai risolvere di nuovo l&apos;enigma.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link href="/diario" className="btn-primary">Raccontalo nel diario →</Link>
            <Link href="/workshops" className="btn-ghost">Sfoglia i laboratori →</Link>
          </div>
        </div>
      ) : (
        <div className="card mt-8">
          <p className="text-sm font-bold text-mare">
            Passaggio {step + 1} di {ENIGMA_STEPS.length}
          </p>
          <div className="mt-2 h-3 overflow-hidden rounded-full bg-inchiostro/10">
            <div
              className="h-full bg-sole transition-[transform,opacity,background-color,border-color] duration-200"
              style={{ width: `${(step / ENIGMA_STEPS.length) * 100}%` }}
            />
          </div>
          {corrente && (
            <>
              <p className="mt-4 text-lg font-bold leading-relaxed">{corrente.domanda}</p>
              {errore && <p className="mt-3 rounded-2xl bg-red-100 px-4 py-3 text-sm font-bold text-red-700">{errore}</p>}
              <form onSubmit={verifica} className="mt-4 space-y-3">
                <label>
                  <span className="label">La tua risposta</span>
                  <input
                    className="input"
                    required
                    value={risposta}
                    onChange={(e) => setRisposta(e.target.value)}
                    placeholder="Scrivi la risposta…"
                    autoComplete="off"
                  />
                </label>
                <button className="btn-primary w-full">Verifica la risposta</button>
              </form>
              <button
                type="button"
                className="mt-3 text-sm font-bold text-mare underline"
                onClick={() => setMostraSuggerimento(!mostraSuggerimento)}
              >
                {mostraSuggerimento ? "Nascondi il suggerimento" : "Hai bisogno di un suggerimento?"}
              </button>
              {mostraSuggerimento && <p className="mt-2 text-sm text-inchiostro/70">{corrente.suggerimento}</p>}
            </>
          )}
        </div>
      )}
    </div>
  );
}
