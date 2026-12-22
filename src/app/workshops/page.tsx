"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import type { Workshop } from "@/db";
import BookingForm from "@/components/BookingForm";
import { GuidaLoginPopup } from "@/components/PrenotaButton";
import Reveal from "@/components/Reveal";
import HypeMeter from "@/components/HypeMeter";
import { CATEGORIA_COLORI } from "@/components/WorkshopCard";
import {
  ClearableInput,
  SuccessCheck,
} from "@/components/interactions/MicroInteractions";
import { MapPin, PauseCircle, Phone, X } from "lucide-react";
import { useToast } from "@/components/interactions/Toast";

// Costanti duplicate qui (e non importate da "@/db"): questa è una Client
// Component e "@/db" crea il client Turso, che non deve finire nel bundle browser.
const CATEGORIE = ["Arte e Artigianato", "Natura e Ambiente", "Cucina", "Teatro e Narrazione", "Sport e Movimento", "Evento speciale"];

/* Filtri giorno a tessere (preview approvata): numero poster + giorno.
   Unico select rimasto: l'area (categoria). Il luogo si legge nella riga. */
const GIORNI = [
  { value: "", numero: "2–4", label: "Tutti i giorni" },
  { value: "2027-09-02", numero: "2", label: "Giovedì set" },
  { value: "2027-09-03", numero: "3", label: "Venerdì set" },
  { value: "2027-09-04", numero: "4", label: "Sabato set" },
];

function ora(iso: string): string {
  return new Date(iso).toLocaleTimeString("it-IT", { hour: "2-digit", minute: "2-digit" });
}
function capitolo(iso: string): { chiave: string; numero: string; titolo: string } {
  const d = new Date(iso);
  const chiave = iso.slice(0, 10);
  const titolo = d.toLocaleDateString("it-IT", { weekday: "long", day: "numeric", month: "long" });
  return { chiave, numero: String(d.getDate()), titolo: titolo.charAt(0).toUpperCase() + titolo.slice(1) };
}

export default function WorkshopsPage() {
  const toast = useToast();
  // Letto da window.location (non useSearchParams) per evitare il Suspense boundary richiesto in build.
  const [prenotaId, setPrenotaId] = useState<string | null>(null);
  useEffect(() => {
    setPrenotaId(new URLSearchParams(window.location.search).get("prenota"));
  }, []);
  const [list, setList] = useState<Workshop[]>([]);
  const [giorno, setGiorno] = useState("");
  const [categoria, setCategoria] = useState("");
  const [ricerca, setRicerca] = useState("");
  const [loading, setLoading] = useState(true);
  const [bookedTitle, setBookedTitle] = useState<string | null>(null);
  // Modale di prenotazione: nome, cognome, età 10-14, info in più (fino a 3 partecipanti).
  const [bookingWorkshop, setBookingWorkshop] = useState<Workshop | null>(null);
  const [bookingMode, setBookingMode] = useState<"prenota" | "attesa">("prenota");
  // Pausa prenotazioni (impostata dall'admin) + email di assistenza per i laboratori solo telefono.
  const [prenotazioniInPausa, setPrenotazioniInPausa] = useState(false);
  const [emailAssistenza, setEmailAssistenza] = useState("info@creattivita-miramare.it");
  useEffect(() => {
    fetch("/api/settings")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.site?.prenotazioniInPausa) setPrenotazioniInPausa(true);
        if (d?.site?.emailAssistenza) setEmailAssistenza(d.site.emailAssistenza);
      })
      .catch(() => {});
  }, []);
  // Nome/cognome dell'account, per precompilare il form (modificabili).
  const [me, setMe] = useState<{ nome: string; cognome: string } | null>(null);
  const [meLoaded, setMeLoaded] = useState(false);
  // Popup guida login (laboratorio scelto non perso) e auto-apertura
  // del popup Prenota al ritorno da login/registrazione (?prenota=<id>).
  const [guidaWorkshop, setGuidaWorkshop] = useState<Workshop | null>(null);
  const [autoAperto, setAutoAperto] = useState(false);
  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.user) setMe({ nome: d.user.nome, cognome: d.user.cognome });
      })
      .catch(() => {})
      .finally(() => setMeLoaded(true));
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    const q = new URLSearchParams();
    if (giorno) q.set("giorno", giorno);
    if (categoria) q.set("categoria", categoria);
    const res = await fetch(`/api/workshops?${q.toString()}`);
    const data = await res.json().catch(() => ({}));
    setList(Array.isArray(data.workshops) ? data.workshops : []);
    setLoading(false);
  }, [giorno, categoria]);

  useEffect(() => {
    load();
  }, [load]);

  // 11. Ricerca con clear che dissolve il testo (filtra in locale sul titolo).
  const filtrati = useMemo(() => {
    const q = ricerca.trim().toLowerCase();
    if (!q) return list;
    return list.filter((w) => w.titolo.toLowerCase().includes(q) || w.descrizione.toLowerCase().includes(q));
  }, [list, ricerca]);

  /** Apre il modale di prenotazione (fino a 3 partecipanti) o la lista d'attesa se esaurito. */
  function openBooking(w: Workshop) {
    if (w.phoneOnly) {
      toast.err(`Per “${w.titolo}” la prenotazione è solo telefonica: scrivi a ${emailAssistenza}.`);
      return;
    }
    if (prenotazioniInPausa) {
      toast.err("Le prenotazioni sono in pausa. Riprova più tardi.");
      return;
    }
    if (!me) {
      // Popup guida: accedi/iscriviti senza perdere il laboratorio scelto.
      setGuidaWorkshop(w);
      return;
    }
    if (w.postiDisponibili <= 0) {
      setBookingMode("attesa");
      setBookingWorkshop(w);
      return;
    }
    setBookingMode("prenota");
    setBookingWorkshop(w);
  }

  /** A prenotazione confermata (dal modale): banner + toast + ricarica posti. */
  async function onBooked(titolo: string) {
    setBookedTitle(titolo);
    toast.ok(`Prenotazione confermata per “${titolo}”! Ti abbiamo mandato un'email riepilogativa.`);
    await load();
  }


  /* Indice-orario compatto per capitoli-giorno (gio 2 / ven 3 / sab 4). */
  const capitoli = useMemo(() => {
    const ordinati = [...filtrati].sort((a, b) => a.dataOra.localeCompare(b.dataOra));
    const gruppi: { chiave: string; numero: string; titolo: string; righe: Workshop[] }[] = [];
    for (const w of ordinati) {
      const c = capitolo(w.dataOra);
      const g = gruppi.find((x) => x.chiave === c.chiave);
      if (g) g.righe.push(w);
      else gruppi.push({ ...c, righe: [w] });
    }
    return gruppi;
  }, [filtrati]);

  useEffect(() => {
    if (autoAperto || !prenotaId || !meLoaded || loading || list.length === 0) return;
    const w = list.find((x) => x.id === Number(prenotaId));
    if (!w) return;
    setAutoAperto(true);
    if (w.phoneOnly || prenotazioniInPausa) return;
    if (!me) setGuidaWorkshop(w);
    else {
      setBookingMode(w.postiDisponibili <= 0 ? "attesa" : "prenota");
      setBookingWorkshop(w);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoAperto, prenotaId, meLoaded, loading, list]);

  return (
    <div className="overflow-x-clip">
    <div className="px-4 pb-2 pt-8 sm:pt-12">
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <p className="inline-block rounded-[3px] bg-corallo px-3 py-1.5 text-[15px] font-extrabold uppercase tracking-wide text-[#123240]">
            2–4 settembre 2027 · Miramare · Gratuito
          </p>
          <h1 className="poster mt-4 text-6xl sm:text-7xl">Laboratori ed eventi</h1>
          <p className="mt-3 max-w-2xl text-lg text-inchiostro/75">
            Tutti gratuiti, per ragazze e ragazzi dai 10 ai 14 anni e famiglie.
            Scegli il giorno, filtra per area e prenota il tuo posto.
          </p>
          <p className="mt-3 max-w-2xl rounded-[4px] border-2 border-inchiostro/15 bg-cielo/40 px-4 py-3 text-[15px] font-bold">
            Programma in aggiornamento: laboratori, orari e posti possono cambiare fino alla
            conferma ufficiale degli organizzatori. Se hai prenotato e qualcosa cambia, ti
            avvisiamo via email.
          </p>
        </Reveal>
      </div>
    </div>
    <div className="mx-auto max-w-6xl px-4 pb-14 pt-6">

      {bookedTitle && (
        <div className="tile mt-2 flex items-center gap-4 bg-foglia-700 px-4 py-3 text-white">
          <SuccessCheck size={44} />
          <p className="font-bold">
            Prenotazione confermata per “{bookedTitle}”!{" "}
            <Link href="/mie-prenotazioni" className="underline underline-offset-2">Vedi le mie prenotazioni →</Link>
          </p>
          <button type="button" onClick={() => setBookedTitle(null)} aria-label="Chiudi conferma" className="ml-auto flex h-11 w-11 shrink-0 items-center justify-center rounded-[4px] hover:bg-white/15">
            <X className="h-5 w-5" aria-hidden />
          </button>
        </div>
      )}

      {prenotazioniInPausa && (
        <p className="tile mt-6 flex items-center gap-3 bg-sole px-4 py-3 font-extrabold text-[#123240]">
          <PauseCircle className="h-6 w-6 shrink-0" aria-hidden />
          Le prenotazioni sono in pausa: gli organizzatori le riattiveranno presto. Intanto puoi sfogliare i laboratori.
        </p>
      )}

      {/* Filtri giorno a tessere + unico select area + ricerca */}
      <div className="mt-8 grid grid-cols-4 gap-2 sm:gap-3" role="group" aria-label="Filtra per giorno">
        {GIORNI.map((g) => {
          const attivo = giorno === g.value;
          return (
            <button
              key={g.value || "tutti"}
              type="button"
              aria-pressed={attivo}
              onClick={() => setGiorno(g.value)}
              className={`tile min-h-[76px] px-2 py-3 text-center transition-transform duration-150 ${
                attivo
                  ? "bg-mare text-white"
                  : "bg-surface-raised text-inchiostro hover:bg-cielo/50"
              }`}
            >
              <span className={`poster block text-3xl sm:text-4xl ${attivo ? "text-sole" : "text-danger"}`}>{g.numero}</span>
              <span className="mt-0.5 block text-[13px] font-extrabold uppercase tracking-wide sm:text-sm">{g.label}</span>
            </button>
          );
        })}
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <label>
          <span className="label">Area</span>
          <select className="input" value={categoria} onChange={(e) => setCategoria(e.target.value)}>
            <option value="">Tutte le aree</option>
            {CATEGORIE.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </label>
        <ClearableInput
          label="Cerca un laboratorio"
          placeholder="Cerca per titolo o parola chiave… (es. mosaico)"
          value={ricerca}
          onChange={setRicerca}
        />
      </div>

      {/* Indice-orario per capitoli-giorno */}
      {loading ? (
        <div className="mt-10 space-y-3" aria-label="Caricamento laboratori">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-20 animate-pulse rounded-[4px] bg-sabbia" />
          ))}
        </div>
      ) : filtrati.length === 0 ? (
        <p className="card mt-10">Nessun laboratorio per questi filtri. Prova a cambiare giorno o area.</p>
      ) : (
        capitoli.map((cap) => (
          <section key={cap.chiave} className="mt-12" aria-label={cap.titolo}>
            <div className="flex items-center gap-4">
              <span className="tile flex h-16 w-16 shrink-0 items-center justify-center bg-corallo sm:h-20 sm:w-20" aria-hidden="true">
                <span className="poster text-4xl text-[#123240] sm:text-5xl">{cap.numero}</span>
              </span>
              <div>
                <h2 className="poster text-4xl sm:text-5xl">{cap.titolo}</h2>
                <p className="text-[15px] font-bold text-inchiostro/70">
                  {cap.righe.length} {cap.righe.length === 1 ? "appuntamento" : "appuntamenti"} · ingresso gratuito
                </p>
              </div>
            </div>
            <div className="mt-5">
              {cap.righe.map((w) => {
                const esaurito = w.postiDisponibili <= 0;
                const passato = new Date(w.dataOra).getTime() <= Date.now();
                return (
                  <article key={w.id} className="index-row grid grid-cols-[64px_1fr] items-start gap-x-4 gap-y-3 px-2 py-4 sm:grid-cols-[96px_1fr_auto] sm:px-3">
                    <p className="poster pt-0.5 text-2xl text-mare sm:text-[32px]">{ora(w.dataOra)}</p>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-lg font-extrabold leading-snug">{w.titolo}</h3>
                        <span className={`badge ${CATEGORIA_COLORI[w.categoria] ?? "bg-mare text-white"}`}>{w.categoria}</span>
                      </div>
                      <p className="mt-1 line-clamp-2 max-w-2xl text-[15px] leading-relaxed text-inchiostro/75">{w.descrizione}</p>
                      <p className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[15px] font-bold text-inchiostro/70">
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-4 w-4" aria-hidden /> {w.luogo}
                        </span>
                        <span>
                          {w.phoneOnly
                            ? "Prenotazione solo telefonica"
                            : passato
                              ? "Già svolto"
                              : esaurito
                                ? "Esaurito"
                                : w.postiDisponibili <= 5
                                  ? `Ultimi ${w.postiDisponibili} posti`
                                  : `${w.postiDisponibili} / ${w.postiTotali} posti liberi`}
                        </span>
                      </p>
                      <div className="mt-2">
                        <HypeMeter workshopId={w.id} />
                      </div>
                    </div>
                    <div className="col-span-2 sm:col-span-1 sm:pt-1">
                      {passato ? (
                        <span className="btn-ghost w-full sm:w-auto" aria-disabled="true">Già svolto</span>
                      ) : (
                        <button type="button" className="btn-primary w-full sm:w-auto" onClick={() => openBooking(w)}>
                          {w.phoneOnly ? (
                            <><Phone className="h-4 w-4" aria-hidden /> Solo telefono</>
                          ) : prenotazioniInPausa ? (
                            "Prenotazioni in pausa"
                          ) : esaurito ? (
                            "Lista d'attesa"
                          ) : (
                            "Prenota gratis"
                          )}
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        ))
      )}
    </div>

    {/* Popup guida login: il laboratorio scelto resta salvato nel ritorno */}
    {guidaWorkshop && (
      <GuidaLoginPopup
        workshop={guidaWorkshop}
        onClose={() => setGuidaWorkshop(null)}
        onAuth={(user) => {
          // Dopo login/OTP nel popup: riapri subito Prenota per questo lab.
          setMe({ nome: user.nome, cognome: user.cognome });
          setBookingMode(guidaWorkshop.postiDisponibili <= 0 ? "attesa" : "prenota");
          setBookingWorkshop(guidaWorkshop);
          setGuidaWorkshop(null);
        }}
      />
    )}

    {/* Popup prenotazione: caratteristiche + fino a 3 partecipanti (nome, cognome, età 10-14, info in più) o lista d'attesa */}
    {bookingWorkshop && me && (
      <BookingForm
        workshop={bookingWorkshop}
        defaultFirstName={me.nome}
        defaultLastName={me.cognome}
        mode={bookingMode}
        onClose={() => setBookingWorkshop(null)}
        onSuccess={(titolo) => void onBooked(titolo)}
      />
    )}
    </div>
  );
}
