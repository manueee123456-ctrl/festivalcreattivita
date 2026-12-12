"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { formatDataOra } from "@/components/WorkshopCard";
import QrCode from "@/components/QrCode";
import { SkeletonGrid, SuccessCheck } from "@/components/interactions/MicroInteractions";
import { useToast } from "@/components/interactions/Toast";

type Prenotazione = {
  id: number;
  createdAt: string;
  code?: string | null;
  groupCode?: string | null;
  checkedInAt?: string | null;
  participantFirstName?: string | null;
  participantLastName?: string | null;
  participantAge?: number | null;
  extraInfo?: string | null;
  workshop: { id: number; titolo: string; categoria: string; luogo: string; dataOra: string };
};

type Attesa = {
  id: number;
  status: string;
  participantFirstName: string;
  participantLastName: string;
  participantAge: number;
  createdAt: string;
  workshop: { id: number; titolo: string; categoria: string; luogo: string; dataOra: string };
};

export default function MiePrenotazioniPage() {
  const toast = useToast();
  const [list, setList] = useState<Prenotazione[]>([]);
  const [attesa, setAttesa] = useState<Attesa[]>([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState("");
  const [cancelling, setCancelling] = useState<number | null>(null);
  const [justCancelled, setJustCancelled] = useState(false);

  async function load() {
    setLoading(true);
    const [b, w] = await Promise.all([
      fetch("/api/bookings").then((r) => r.json()).catch(() => ({})),
      fetch("/api/waitlist").then((r) => r.json()).catch(() => ({})),
    ]);
    setList(Array.isArray(b.bookings) ? b.bookings : []);
    setAttesa(
      Array.isArray(w.waitlist)
        ? w.waitlist.filter((x: Attesa) => x.status === "in_attesa" || x.status === "avvisato")
        : [],
    );
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function disdici(id: number, titolo: string) {
    if (!window.confirm(`Disdire la prenotazione per “${titolo}”? Il posto verrà liberato.`)) return;
    setCancelling(id);
    const res = await fetch(`/api/bookings/${id}`, { method: "DELETE" });
    const data = await res.json().catch(() => ({}));
    setCancelling(null);
    if (!res.ok) {
      const errMsg = data.error ?? "Disdetta non riuscita.";
      setMsg(errMsg);
      toast.err(errMsg);
      return;
    }
    setMsg("Prenotazione cancellata: il posto è stato liberato.");
    setJustCancelled(true);
    toast.ok("Disdetta fatta: il posto è di nuovo libero.");
    await load();
  }

  async function esciAttesa(id: number, titolo: string) {
    if (!window.confirm(`Uscire dalla lista d'attesa per “${titolo}”?`)) return;
    const res = await fetch(`/api/waitlist/${id}`, { method: "DELETE" });
    if (!res.ok) {
      toast.err("Non siamo riusciti a toglierti dalla lista d'attesa.");
      return;
    }
    toast.ok("Sei uscito/a dalla lista d'attesa.");
    await load();
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="font-display text-4xl font-bold">Le mie prenotazioni</h1>
      <p className="mt-2 text-inchiostro/70">Qui trovi i laboratori che hai prenotato e il QR personale di ogni partecipante, da mostrare all&apos;ingresso. Se non puoi venire, disdici: liberi il posto per qualcun altro.</p>
      {msg && (
        <p className="mt-6 flex items-center gap-3 rounded-2xl bg-green-100 px-4 py-3 font-bold text-green-800">
          {justCancelled && <SuccessCheck size={32} />}
          {msg}
        </p>
      )}
      {loading ? (
        <SkeletonGrid count={3} />
      ) : list.length === 0 && attesa.length === 0 ? (
        <div className="card mt-8 text-center">
          <p className="font-bold text-lg">Ancora nessuna prenotazione</p>
          <p className="text-inchiostro/70 mt-1">Sfoglia i laboratori e prenota il tuo posto: è gratis.</p>
          <Link href="/workshops" className="btn-primary mt-4">Sfoglia i laboratori →</Link>
        </div>
      ) : (
        <>
          <div className="mt-8 space-y-4">
            {list.map((b) => (
              <article key={b.id} className="card flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                <div className="flex-1">
                  <h2 className="font-display text-xl font-bold">{b.workshop.titolo}</h2>
                  <p className="text-sm text-inchiostro/70">{b.workshop.categoria} · {formatDataOra(b.workshop.dataOra)}</p>
                  <p className="text-sm text-inchiostro/70">📍 {b.workshop.luogo}</p>
                  {b.participantFirstName && (
                    <p className="text-sm font-bold">
                      👧👦 Partecipante: {b.participantFirstName} {b.participantLastName}
                      {b.participantAge ? ` · ${b.participantAge} anni` : ""}
                    </p>
                  )}
                  {b.extraInfo && (
                    <p className="text-sm text-inchiostro/70">📝 Info in più: {b.extraInfo}</p>
                  )}
                  {b.groupCode && (
                    <p className="text-xs text-inchiostro/50">Prenotazione di gruppo: {b.groupCode}</p>
                  )}
                  {b.checkedInAt ? (
                    <p className="mt-1 text-sm font-bold text-foglia">
                      ✅ Ingresso registrato alle {new Date(b.checkedInAt).toLocaleTimeString("it-IT", { hour: "2-digit", minute: "2-digit" })}
                    </p>
                  ) : (
                    <p className="mt-1 text-sm text-inchiostro/60">Ingresso non ancora registrato.</p>
                  )}
                </div>
                <div className="flex shrink-0 flex-col items-center gap-2">
                  {b.code && <QrCode value={b.code} size={140} />}
                  {b.code && <p className="font-mono text-sm font-bold">{b.code}</p>}
                  <button className="btn-ghost !text-red-700" disabled={cancelling === b.id} onClick={() => disdici(b.id, b.workshop.titolo)}>
                    {cancelling === b.id ? "Disdetta…" : "Disdici"}
                  </button>
                </div>
              </article>
            ))}
          </div>

          {attesa.length > 0 && (
            <section className="mt-10">
              <h2 className="font-display text-2xl font-bold">⏳ Lista d&apos;attesa</h2>
              <p className="mt-1 text-sm text-inchiostro/70">
                Sei in lista d&apos;attesa per questi laboratori: ti avviseremo via email appena si libera un posto.
              </p>
              <div className="mt-4 space-y-3">
                {attesa.map((a) => (
                  <article key={a.id} className="card flex flex-col gap-2 !p-4 md:flex-row md:items-center md:justify-between">
                    <div>
                      <h3 className="font-bold">{a.workshop.titolo}</h3>
                      <p className="text-sm text-inchiostro/70">
                        {a.participantFirstName} {a.participantLastName} · {a.participantAge} anni · {formatDataOra(a.workshop.dataOra)}
                      </p>
                      {a.status === "avvisato" && (
                        <p className="text-sm font-bold text-foglia">
                          🎉 Si è liberato un posto! Prenota subito da{" "}
                          <Link href={`/workshops?prenota=${a.workshop.id}`} className="underline">qui</Link>.
                        </p>
                      )}
                    </div>
                    <button className="btn-ghost !py-1.5 !px-3 text-sm" onClick={() => esciAttesa(a.id, a.workshop.titolo)}>
                      Esci dalla lista
                    </button>
                  </article>
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}
