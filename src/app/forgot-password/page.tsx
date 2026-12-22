"use client";

import { useState } from "react";
import Link from "next/link";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);
    const res = await fetch("/api/auth/forgot-password", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email }),
    });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) {
      setError(data.error ?? "Richiesta non riuscita.");
      return;
    }
    setDone(true);
  }

  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <div className="sea-bar mb-0 h-2 w-full rounded-t-[4px]" aria-hidden="true" />
      <div className="card">
        <h1 className="poster text-4xl sm:text-5xl">Password dimenticata?</h1>
        {done ? (
          <>
            <p className="mt-3 rounded-2xl bg-green-100 px-4 py-3 text-sm font-bold text-green-800">
              Se l&apos;email è registrata, riceverai un codice di 6 cifre per reimpostare la password (valido 10 minuti).
            </p>
            <p className="mt-4 text-center">
              <Link href={`/reset-password?email=${encodeURIComponent(email)}`} className="btn-primary">
                Inserisci il codice →
              </Link>
            </p>
            <p className="mt-4 text-sm text-center"><Link href="/login" className="font-bold text-mare underline">Torna al login</Link></p>
          </>
        ) : (
          <>
            <p className="mt-1 text-sm text-inchiostro/70">Inserisci l&apos;email del tuo account: ti mandiamo un codice di 6 cifre per crearne una nuova.</p>
            {error && <p role="alert" className="mt-4 rounded-2xl bg-red-100 px-4 py-3 text-sm font-bold text-red-700">{error}</p>}
            <form onSubmit={submit} className="mt-6 space-y-4">
              <label>
                <span className="label">Email</span>
                <input className="input" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
              </label>
              <button className="btn-primary w-full" disabled={busy}>{busy ? "Invio…" : "Invia il codice di reset"}</button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
