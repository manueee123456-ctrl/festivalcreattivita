"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useToast } from "@/components/interactions/Toast";

/**
 * Staff Radio: chat interna solo per admin, helper e controllori.
 * Aggiornamento con polling (ogni 5 secondi) e badge di notifica in navbar
 * (ultimo messaggio visto salvato in localStorage).
 */

type Messaggio = {
  id: number;
  testo: string;
  createdAt: string;
  userId: number;
  nome: string;
  cognome: string;
  role: string;
};

const VISTO_KEY = "creattivita_radio_visto";

export default function RadioPage() {
  const toast = useToast();
  const [messages, setMessages] = useState<Messaggio[]>([]);
  const [meId, setMeId] = useState<number | null>(null);
  const [testo, setTesto] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);

  const load = useCallback(async (segnaVisto = false) => {
    const res = await fetch("/api/radio");
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError(data.error ?? "Non siamo riusciti a caricare la Staff Radio.");
      return;
    }
    setMessages(Array.isArray(data.messages) ? data.messages : []);
    if (segnaVisto) {
      try {
        localStorage.setItem(VISTO_KEY, new Date().toISOString());
      } catch {
        /* localStorage non disponibile */
      }
    }
  }, []);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setMeId(d?.user?.id ?? null))
      .catch(() => {});
    load(true);
    const t = window.setInterval(() => load(false), 5000);
    return () => window.clearInterval(t);
  }, [load]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages.length]);

  async function invia(e: React.FormEvent) {
    e.preventDefault();
    if (!testo.trim()) return;
    setBusy(true);
    const res = await fetch("/api/radio", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ testo: testo.trim() }),
    });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) {
      toast.err(data.error ?? "Invio non riuscito.");
      return;
    }
    setTesto("");
    await load(true);
  }

  const ROLE_LABEL: Record<string, string> = {
    admin: "Admin",
    controllore: "Controllore",
    helper: "Helper",
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="poster text-5xl sm:text-6xl">Staff Radio</h1>
      <p className="mt-2 text-inchiostro/70">
        Chat interna dello staff (admin, helper e controllori): coordinamento, cambi di
        programma e avvisi rapidi durante il festival. I partecipanti non la vedono.
      </p>
      {error && <p role="alert" className="mt-4 rounded-2xl bg-red-100 px-4 py-3 text-sm font-bold text-red-700">{error}</p>}

      <div className="card mt-6 flex h-[55vh] flex-col !p-4">
        <div className="flex-1 space-y-3 overflow-y-auto pr-1">
          {messages.length === 0 ? (
            <p className="py-8 text-center text-sm text-inchiostro/70">
              Ancora nessun messaggio. Scrivi il primo per aprire la radio!             </p>
          ) : (
            messages.map((m) => {
              const mio = m.userId === meId;
              return (
                <div key={m.id} className={`flex ${mio ? "justify-end" : "justify-start"}`}>
                  <div
                    className={`max-w-[85%] rounded-3xl px-4 py-2.5 ${
                      mio ? "bg-mare text-white" : "bg-inchiostro/5"
                    }`}
                  >
                    <p className="text-xs font-bold opacity-70">
                      {m.nome} {m.cognome} · {ROLE_LABEL[m.role] ?? m.role} ·{" "}
                      {new Date(m.createdAt).toLocaleTimeString("it-IT", { hour: "2-digit", minute: "2-digit" })}
                    </p>
                    <p className="mt-0.5 whitespace-pre-wrap text-sm">{m.testo}</p>
                  </div>
                </div>
              );
            })
          )}
          <div ref={bottomRef} />
        </div>
        <form onSubmit={invia} className="mt-4 flex gap-2">
          <input
            className="input flex-1"
            value={testo}
            onChange={(e) => setTesto(e.target.value)}
            maxLength={500}
            placeholder="Scrivi un messaggio allo staff…"
            aria-label="Messaggio per lo staff"
          />
          <button className="btn-primary" disabled={busy || !testo.trim()}>
            {busy ? "…" : "Invia"}
          </button>
        </form>
      </div>
      <p className="mt-3 text-xs text-inchiostro/70">
        I messaggi si aggiornano da soli ogni 5 secondi. Massimo 500 caratteri per messaggio.
      </p>
    </div>
  );
}
