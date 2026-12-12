"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { formatDataOra } from "@/components/WorkshopCard";
import { useToast } from "@/components/interactions/Toast";

/**
 * Pannello controllore (admin e controllori QR):
 * - controllo accessi: scansione QR con fotocamera (BarcodeDetector, se
 *   supportato) oppure inserimento manuale del codice; esito
 *   "accesso consentito" / "accesso negato" / "già registrato";
 * - elenco prenotazioni per laboratorio, con stato di ingresso;
 * - riepilogo affollamento per attività.
 */

type Riepilogo = {
  id: number;
  titolo: string;
  categoria: string;
  luogo: string;
  dataOra: string;
  postiTotali: number;
  postiDisponibili: number;
  occupati: number;
  ingressi: number;
  inAttesa: number;
  riempimento: number;
};

type Prenotazione = {
  bookingId: number;
  code: string;
  status: string;
  checkedInAt: string | null;
  prenotatoIl: string;
  nome: string;
  cognome: string;
  email: string;
  participantFirstName: string | null;
  participantLastName: string | null;
  participantAge: number | null;
  extraInfo: string | null;
};

type Esito = { tipo: "consentito" | "negato" | "gia_registrato"; message: string; partecipante?: string; workshop?: { titolo: string } } | null;

export default function ControllorePage() {
  const toast = useToast();
  const [tab, setTab] = useState<"checkin" | "elenco" | "riepilogo">("checkin");
  const [riepilogo, setRiepilogo] = useState<Riepilogo[]>([]);
  const [wsId, setWsId] = useState<number | "">("");
  const [elenco, setElenco] = useState<Prenotazione[]>([]);
  const [elencoTitolo, setElencoTitolo] = useState("");
  const [code, setCode] = useState("");
  const [esito, setEsito] = useState<Esito>(null);
  const [busy, setBusy] = useState(false);
  const [cameraAttiva, setCameraAttiva] = useState(false);
  const [cameraSupportata, setCameraSupportata] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const scanningRef = useRef(false);

  const loadRiepilogo = useCallback(async () => {
    const res = await fetch("/api/controllore/riepilogo");
    const data = await res.json().catch(() => ({}));
    if (res.ok && Array.isArray(data.riepilogo)) setRiepilogo(data.riepilogo);
  }, []);

  useEffect(() => {
    loadRiepilogo();
    // BarcodeDetector è disponibile in Chrome/Edge su HTTPS e localhost.
    setCameraSupportata(typeof window !== "undefined" && "BarcodeDetector" in window);
  }, [loadRiepilogo]);

  async function loadElenco(id: number) {
    const res = await fetch(`/api/checkin?workshopId=${id}`);
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      toast.err(data.error ?? "Errore nel caricamento dell'elenco.");
      return;
    }
    setElenco(data.prenotazioni ?? []);
    setElencoTitolo(data.workshop?.titolo ?? "");
  }

  async function verificaCodice(codice: string) {
    const c = codice.trim().toUpperCase();
    if (!c) return;
    setBusy(true);
    const res = await fetch("/api/checkin", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ code: c }),
    });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    const tipo = data.esito === "consentito" ? "consentito" : data.esito === "gia_registrato" ? "gia_registrato" : "negato";
    setEsito({ tipo, message: data.message ?? data.error ?? "Esito sconosciuto.", partecipante: data.partecipante, workshop: data.workshop });
    if (tipo === "consentito") toast.ok("Accesso consentito.");
    if (tipo === "negato") toast.err("Accesso negato.");
    await loadRiepilogo();
    if (wsId) await loadElenco(wsId);
  }

  async function avviaCamera() {
    if (!cameraSupportata) {
      toast.err("Scansione con fotocamera non supportata da questo browser: usa l'inserimento manuale.");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setCameraAttiva(true);
      scanningRef.current = true;
      scansiona();
    } catch {
      toast.err("Non siamo riusciti ad accedere alla fotocamera. Controlla i permessi del browser.");
    }
  }

  function fermaCamera() {
    scanningRef.current = false;
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setCameraAttiva(false);
  }

  useEffect(() => () => fermaCamera(), []);

  async function scansiona() {
    const Detector = (window as unknown as { BarcodeDetector?: new (opts: { formats: string[] }) => { detect: (v: HTMLVideoElement) => Promise<{ rawValue: string }[]> } }).BarcodeDetector;
    if (!Detector || !videoRef.current) return;
    const detector = new Detector({ formats: ["qr_code"] });
    while (scanningRef.current && videoRef.current) {
      try {
        const codici = await detector.detect(videoRef.current);
        const primo = codici[0]?.rawValue;
        if (primo) {
          scanningRef.current = false;
          fermaCamera();
          setCode(primo);
          await verificaCodice(primo);
          return;
        }
      } catch {
        /* frame non leggibile: riprova */
      }
      await new Promise((r) => window.setTimeout(r, 400));
    }
  }

  const tabBtn = (t: typeof tab, label: string) =>
    `btn ${tab === t ? "btn-primary" : "btn-ghost"} !px-4 !py-2`;

  const esitoColor =
    esito?.tipo === "consentito"
      ? "bg-green-100 text-green-800 border-green-400"
      : esito?.tipo === "gia_registrato"
        ? "bg-sole/30 text-inchiostro border-sole"
        : "bg-red-100 text-red-700 border-red-400";

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <h1 className="font-display text-4xl font-bold">🎫 Controllo accessi</h1>
      <p className="mt-2 text-inchiostro/70">
        Scansiona il QR del biglietto con la fotocamera oppure inserisci il codice a mano.
        L&apos;esito è immediato: accesso consentito o negato.
      </p>

      <div className="mt-6 flex flex-wrap gap-2">
        <button className={tabBtn("checkin", "Check-in")} onClick={() => setTab("checkin")}>🎫 Check-in</button>
        <button className={tabBtn("elenco", "Elenco prenotazioni")} onClick={() => setTab("elenco")}>👥 Elenco prenotazioni</button>
        <button className={tabBtn("riepilogo", "Riepilogo affollamento")} onClick={() => setTab("riepilogo")}>📊 Affollamento</button>
      </div>

      {tab === "checkin" && (
        <div className="card mt-6">
          <h2 className="font-bold text-lg">Verifica un biglietto</h2>

          {esito && (
            <div className={`mt-4 rounded-2xl border-2 px-4 py-4 ${esitoColor}`} role="status">
              <p className="font-display text-2xl font-bold">
                {esito.tipo === "consentito" ? "✅ Accesso consentito" : esito.tipo === "gia_registrato" ? "⚠️ Già registrato" : "⛔ Accesso negato"}
              </p>
              <p className="mt-1 font-bold">{esito.message}</p>
              {esito.partecipante && <p className="text-sm">Partecipante: {esito.partecipante}</p>}
              {esito.workshop && <p className="text-sm">Laboratorio: {esito.workshop.titolo}</p>}
            </div>
          )}

          <form
            className="mt-4 flex flex-col gap-2 sm:flex-row"
            onSubmit={(e) => {
              e.preventDefault();
              void verificaCodice(code);
            }}
          >
            <input
              className="input flex-1 font-mono uppercase"
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              placeholder="Codice biglietto, es. CR-AB12CD"
              aria-label="Codice del biglietto"
              autoComplete="off"
            />
            <button className="btn-primary" disabled={busy || !code.trim()}>
              {busy ? "Verifica…" : "Verifica accesso"}
            </button>
          </form>

          <div className="mt-6">
            <h3 className="font-bold">Scansione con fotocamera</h3>
            {cameraSupportata ? (
              cameraAttiva ? (
                <div>
                  <video ref={videoRef} className="mt-3 max-h-80 w-full rounded-3xl bg-black object-cover" playsInline muted />
                  <button type="button" className="btn-ghost mt-3" onClick={fermaCamera}>
                    Ferma la fotocamera
                  </button>
                </div>
              ) : (
                <button type="button" className="btn-secondary mt-3" onClick={avviaCamera}>
                  📷 Avvia la scansione QR
                </button>
              )
            ) : (
              <p className="mt-2 text-sm text-inchiostro/70">
                Questo browser non supporta la scansione QR diretta: usa l&apos;inserimento manuale del codice qui sopra.
              </p>
            )}
            {/* Il video resta montato anche quando la camera è spenta, per poterla riavviare. */}
            {!cameraAttiva && <video ref={videoRef} className="hidden" playsInline muted />}
          </div>
        </div>
      )}

      {tab === "elenco" && (
        <div className="mt-6">
          <label>
            <span className="label">Laboratorio</span>
            <select
              className="input max-w-xl"
              value={wsId}
              onChange={(e) => {
                const id = Number(e.target.value);
                setWsId(id);
                if (id) loadElenco(id);
              }}
            >
              <option value="">— Seleziona un laboratorio —</option>
              {riepilogo.map((w) => (
                <option key={w.id} value={w.id}>{w.titolo} — {formatDataOra(w.dataOra)}</option>
              ))}
            </select>
          </label>
          {elencoTitolo && (
            <div className="card mt-4">
              <h2 className="font-bold text-lg">
                {elencoTitolo} ({elenco.length} prenotazioni · {elenco.filter((p) => p.checkedInAt).length} ingressi)
              </h2>
              {elenco.length === 0 ? (
                <p className="mt-2 text-sm text-inchiostro/70">Ancora nessuna prenotazione.</p>
              ) : (
                <div className="mt-3 overflow-x-auto">
                  <table className="w-full min-w-[640px] text-sm">
                    <thead>
                      <tr className="border-b text-left">
                        <th className="py-2">Partecipante</th>
                        <th>Codice</th>
                        <th>Ingresso</th>
                        <th>Info in più</th>
                      </tr>
                    </thead>
                    <tbody>
                      {elenco.map((p) => (
                        <tr key={p.bookingId} className="border-b align-top last:border-0">
                          <td className="py-2 pr-2 font-bold">
                            {p.participantFirstName ? `${p.participantLastName ?? ""} ${p.participantFirstName}`.trim() : `${p.cognome} ${p.nome}`}
                            {p.participantAge ? <span className="block text-xs font-normal text-inchiostro/50">{p.participantAge} anni · {p.email}</span> : <span className="block text-xs font-normal text-inchiostro/50">{p.email}</span>}
                          </td>
                          <td className="py-2 pr-2 font-mono">{p.code}</td>
                          <td className="py-2 pr-2">
                            {p.checkedInAt ? (
                              <span className="font-bold text-foglia">✅ {new Date(p.checkedInAt).toLocaleTimeString("it-IT", { hour: "2-digit", minute: "2-digit" })}</span>
                            ) : p.status === "cancellata" ? (
                              <span className="text-red-700">Cancellata</span>
                            ) : (
                              <span className="text-inchiostro/50">—</span>
                            )}
                          </td>
                          <td className="py-2 break-words">{p.extraInfo || "—"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {tab === "riepilogo" && (
        <div className="mt-6 space-y-3">
          {riepilogo.map((w) => (
            <article key={w.id} className="card !p-4">
              <div className="flex flex-wrap justify-between gap-2">
                <h3 className="font-bold">{w.titolo}</h3>
                <span className="text-sm font-bold">{w.occupati}/{w.postiTotali} · {w.riempimento}%</span>
              </div>
              <p className="text-sm text-inchiostro/70">{w.categoria} · {formatDataOra(w.dataOra)} · {w.luogo}</p>
              <div className="mt-2 h-3 overflow-hidden rounded-full bg-inchiostro/10">
                <div className="h-full bg-sole" style={{ width: `${w.riempimento}%` }} />
              </div>
              <p className="mt-2 text-sm">
                ✅ Ingressi registrati: <strong>{w.ingressi}</strong> · ⏳ In lista d&apos;attesa: <strong>{w.inAttesa}</strong> · Posti liberi: <strong>{w.postiDisponibili}</strong>
              </p>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
