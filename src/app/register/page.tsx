"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { SuccessCheck } from "@/components/interactions/MicroInteractions";
import { useToast } from "@/components/interactions/Toast";

/**
 * Registrazione in due passi:
 * 1) dati anagrafici + password → invio di un codice OTP via email (10 minuti);
 * 2) inserimento del codice → creazione dell'account e login.
 */
export default function RegisterPage() {
  const router = useRouter();
  const toast = useToast();
  const [form, setForm] = useState({ nome: "", cognome: "", email: "", password: "" });
  const [consenso, setConsenso] = useState(false);
  const [genitore, setGenitore] = useState(false);
  const [step, setStep] = useState<1 | 2>(1);
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [busy, setBusy] = useState(false);
  const [success, setSuccess] = useState(false);
  const [, setShakeKey] = useState(0);
  // Ritorno al laboratorio scelto dopo iscrizione (popup Prenota):
  // solo percorsi interni, niente open redirect.
  const [next, setNext] = useState("/workshops");
  useEffect(() => {
    const n = new URLSearchParams(window.location.search).get("next");
    if (n && n.startsWith("/") && !n.startsWith("//")) setNext(n);
  }, []);

  function set(k: keyof typeof form, v: string) {
    setForm((f) => ({ ...f, [k]: v }));
  }

  function fail(msg: string) {
    setError(msg);
    setShakeKey((k) => k + 1);
    toast.err(msg);
  }

  async function submitStep1(e: React.FormEvent) {
    e.preventDefault();
    if (!genitore) {
      fail("L'account va creato da un genitore/responsabile o da un maggiorenne: conferma la dichiarazione.");
      return;
    }
    if (!consenso) {
      fail("Per iscriverti devi confermare di aver letto privacy e cookie policy e accettare i termini.");
      return;
    }
    setError("");
    setInfo("");
    setBusy(true);
    const res = await fetch("/api/auth/register-request", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ ...form, parentDeclaration: genitore, privacyAck: consenso }),
    });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) {
      fail(data.error ?? "Registrazione non riuscita.");
      return;
    }
    setInfo(data.message ?? "Ti abbiamo inviato un codice di verifica via email.");
    toast.ok("Codice inviato! Controlla la tua email.");
    setStep(2);
  }

  async function submitStep2(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);
    const res = await fetch("/api/auth/register-verify", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email: form.email, code }),
    });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) {
      fail(data.error ?? "Verifica non riuscita.");
      return;
    }
    // 7. Success check animato prima del redirect.
    setSuccess(true);
    toast.ok("Account creato! Benvenuto/a a Creattività.");
    setTimeout(() => {
      router.push(next);
      router.refresh();
    }, 1100);
  }

  async function reinvia() {
    setError("");
    setInfo("");
    setBusy(true);
    const res = await fetch("/api/auth/register-request", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ ...form, parentDeclaration: genitore, privacyAck: consenso }),
    });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) {
      fail(data.error ?? "Invio non riuscito.");
      return;
    }
    setInfo("Nuovo codice inviato: controlla la tua email (valido 10 minuti).");
    toast.ok("Nuovo codice inviato.");
  }

  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <div className="sea-bar mb-0 h-2 w-full rounded-t-[4px]" aria-hidden="true" />
      {/* 10. Error state shake: la card trema a ogni errore */}
      <div className={`card ${error ? "mi-shake" : ""}`}>
        {success ? (
          <div className="flex flex-col items-center py-8 text-center">
            <SuccessCheck size={72} label="Account creato!" />
            <p className="mt-3 text-sm text-inchiostro/70">Ti stiamo portando ai laboratori…</p>
          </div>
        ) : step === 1 ? (
          <>
            <h1 className="poster text-4xl sm:text-5xl">Iscriviti gratis</h1>
            <p className="mt-1 text-sm text-inchiostro/70">Un account per prenotare i laboratori del festival. Ti mandiamo un codice di verifica via email e un&apos;email di benvenuto.</p>
            {error && <p role="alert" className="mt-4 rounded-2xl bg-red-100 px-4 py-3 text-sm font-bold text-red-700">{error}</p>}
            <form onSubmit={submitStep1} className="mt-6 space-y-4">
              <div className="grid grid-cols-1 gap-3 min-[400px]:grid-cols-2">
                <label>
                  <span className="label">Nome</span>
                  <input className="input" required minLength={2} value={form.nome} onChange={(e) => set("nome", e.target.value)} autoComplete="given-name" />
                </label>
                <label>
                  <span className="label">Cognome</span>
                  <input className="input" required minLength={2} value={form.cognome} onChange={(e) => set("cognome", e.target.value)} autoComplete="family-name" />
                </label>
              </div>
              <label>
                <span className="label">Email</span>
                <input className="input" type="email" required value={form.email} onChange={(e) => set("email", e.target.value)} autoComplete="email" placeholder="nome@email.it" />
              </label>
              <label>
                <span className="label">Password</span>
                <input className="input" type="password" required minLength={8} value={form.password} onChange={(e) => set("password", e.target.value)} autoComplete="new-password" />
                <span className="text-xs text-inchiostro/70">Minimo 8 caratteri, con una maiuscola, un numero e un carattere speciale.</span>
              </label>
              <label className="flex items-start gap-3 text-sm">
                <input type="checkbox" checked={genitore} onChange={(e) => setGenitore(e.target.checked)} required className="mt-1 h-5 w-5 shrink-0 accent-[#0D7A86]" />
                <span>Sono un genitore/responsabile (o un maggiorenne) e creo l&apos;account per prenotare per ragazzi di 10–14 anni.</span>
              </label>
              <label className="flex items-start gap-3 text-sm">
                <input type="checkbox" checked={consenso} onChange={(e) => setConsenso(e.target.checked)} required className="mt-1 h-5 w-5 shrink-0 accent-[#0D7A86]" />
                <span>Ho letto l&apos;<Link href="/privacy" className="font-bold text-mare underline">informativa privacy</Link> e la <Link href="/cookie" className="font-bold text-mare underline">cookie policy</Link> e accetto i <Link href="/termini" className="font-bold text-mare underline">termini e condizioni</Link>. I dati dell&apos;account servono per accesso, prenotazioni gratuite e QR di ingresso.</span>
              </label>
              <button className="btn-primary w-full" disabled={busy}>{busy ? "Invio del codice…" : "Continua: invia il codice"}</button>
            </form>
            <p className="mt-4 text-sm text-center text-inchiostro/70">
              Hai già un account? <Link href="/login" className="font-bold text-mare underline">Accedi</Link>
            </p>
          </>
        ) : (
          <>
            <h1 className="poster text-4xl sm:text-5xl">Verifica la tua email</h1>
            <p className="mt-1 text-sm text-inchiostro/70">
              Abbiamo inviato un codice di 6 cifre a <strong>{form.email}</strong>. È valido per 10 minuti.
            </p>
            {info && <p className="mt-4 rounded-2xl bg-green-100 px-4 py-3 text-sm font-bold text-green-800">{info}</p>}
            {error && <p role="alert" className="mt-4 rounded-2xl bg-red-100 px-4 py-3 text-sm font-bold text-red-700">{error}</p>}
            <form onSubmit={submitStep2} className="mt-6 space-y-4">
              <label>
                <span className="label">Codice di verifica (6 cifre)</span>
                <input
                  className="input text-center text-2xl font-bold tracking-[0.5em]"
                  required
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                  placeholder="••••••"
                />
              </label>
              <button className="btn-primary w-full" disabled={busy || code.length !== 6}>
                {busy ? "Verifica…" : "Verifica e crea l'account"}
              </button>
              <button type="button" className="btn-ghost w-full" disabled={busy} onClick={reinvia}>
                Non è arrivato? Reinvia il codice
              </button>
              <button type="button" className="w-full text-sm font-bold text-mare underline" onClick={() => { setStep(1); setError(""); }}>
                ← Torna indietro e correggi i dati
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
