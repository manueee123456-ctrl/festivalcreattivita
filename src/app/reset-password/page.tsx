"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

export default function ResetPasswordPage() {
  // Letto da window.location (non useSearchParams) per evitare il Suspense boundary richiesto in build.
  const [email, setEmail] = useState("");
  useEffect(() => {
    setEmail(new URLSearchParams(window.location.search).get("email") ?? "");
  }, []);
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (password !== confirm) {
      setError("Le due password non coincidono.");
      return;
    }
    setBusy(true);
    const res = await fetch("/api/auth/reset-password", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email, code, password }),
    });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) {
      setError(data.error ?? "Reset non riuscito.");
      return;
    }
    setDone(true);
  }

  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <div className="sea-bar mb-0 h-2 w-full rounded-t-[4px]" aria-hidden="true" />
      <div className="card">
        <h1 className="poster text-4xl sm:text-5xl">Crea una nuova password</h1>
        {done ? (
          <>
            <p className="mt-3 rounded-2xl bg-green-100 px-4 py-3 text-sm font-bold text-green-800">Password aggiornata. Ora puoi accedere.</p>
            <p className="mt-4 text-center"><Link href="/login" className="btn-primary">Vai al login →</Link></p>
          </>
        ) : (
          <>
            <p className="mt-1 text-sm text-inchiostro/70">
              Inserisci il codice di 6 cifre ricevuto via email (valido 10 minuti) e la nuova password.
            </p>
            {error && <p role="alert" className="mt-4 rounded-2xl bg-red-100 px-4 py-3 text-sm font-bold text-red-700">{error}</p>}
            <form onSubmit={submit} className="mt-6 space-y-4">
              <label>
                <span className="label">Email</span>
                <input className="input" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
              </label>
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
              <label>
                <span className="label">Nuova password</span>
                <input className="input" type="password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" />
                <span className="text-xs text-inchiostro/70">Minimo 8 caratteri, con una maiuscola, un numero e un carattere speciale.</span>
              </label>
              <label>
                <span className="label">Ripeti la nuova password</span>
                <input className="input" type="password" required value={confirm} onChange={(e) => setConfirm(e.target.value)} autoComplete="new-password" />
              </label>
              <button className="btn-primary w-full" disabled={busy}>{busy ? "Aggiornamento…" : "Reimposta la password"}</button>
            </form>
            <p className="mt-4 text-sm text-center text-inchiostro/70">
              Non hai ricevuto il codice? <Link href="/forgot-password" className="font-bold text-mare underline">Richiedine uno nuovo</Link>
            </p>
          </>
        )}
      </div>
    </div>
  );
}
