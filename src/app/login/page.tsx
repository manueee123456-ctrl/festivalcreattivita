"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { SuccessCheck } from "@/components/interactions/MicroInteractions";
import { useToast } from "@/components/interactions/Toast";

export default function LoginPage() {
  const router = useRouter();
  const toast = useToast();
  // Letto da window.location (non useSearchParams) per evitare il Suspense boundary richiesto in build.
  const [next, setNext] = useState("/");
  useEffect(() => {
    const n = new URLSearchParams(window.location.search).get("next");
    if (n && n.startsWith("/") && !n.startsWith("//")) setNext(n);
  }, []);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [success, setSuccess] = useState(false);
  const [shakeKey, setShakeKey] = useState(0);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) {
      const msg = data.error ?? "Accesso non riuscito.";
      setError(msg);
      setShakeKey((k) => k + 1);
      toast.err(msg);
      return;
    }
    // 7. Success check animato prima del redirect.
    setSuccess(true);
    toast.ok("Accesso riuscito! Bentornato/a.");
    setTimeout(() => {
      if (next !== "/") {
        router.push(next);
      } else if (data.user?.role === "admin") {
        router.push("/admin");
      } else if (data.user?.role === "controllore") {
        router.push("/controllore");
      } else if (data.user?.role === "helper") {
        router.push("/radio");
      } else {
        router.push("/");
      }
      router.refresh();
    }, 900);
  }

  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <div className="sea-bar mb-0 h-2 w-full rounded-t-[4px]" aria-hidden="true" />
      {/* 10. Error state shake: la card trema a ogni errore */}
      <div key={shakeKey} className={`card ${error ? "mi-shake" : ""}`}>
        {success ? (
          <div className="flex flex-col items-center py-8 text-center">
            <SuccessCheck size={72} label="Accesso riuscito!" />
            <p className="mt-3 text-sm text-inchiostro/70">Ti stiamo portando dentro…</p>
          </div>
        ) : (
          <>
            <h1 className="poster text-4xl sm:text-5xl">Accedi</h1>
            <p className="mt-1 text-sm text-inchiostro/70">Bentornato/a a Creattività.</p>
            {error && <p className="mt-4 rounded-2xl bg-red-100 px-4 py-3 text-sm font-bold text-red-700">{error}</p>}
            <form onSubmit={submit} className="mt-6 space-y-4">
              <label>
                <span className="label">Email</span>
                <input className="input" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" placeholder="nome@email.it" />
              </label>
              <label>
                <span className="label">Password</span>
                <input className="input" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" />
              </label>
              <button className="btn-primary w-full" disabled={busy}>{busy ? "Accesso…" : "Accedi"}</button>
            </form>
            <p className="mt-4 text-sm text-center">
              <Link href="/forgot-password" className="font-bold text-mare underline">Password dimenticata?</Link>
            </p>
            <p className="mt-2 text-sm text-center text-inchiostro/70">
              Non hai un account? <Link href="/register" className="font-bold text-mare underline">Iscriviti gratis</Link>
            </p>
          </>
        )}
      </div>
    </div>
  );
}
