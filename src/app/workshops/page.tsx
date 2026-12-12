"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import type { Workshop } from "@/db";
import WorkshopCard from "@/components/WorkshopCard";
import BookingForm from "@/components/BookingForm";
import { FloatingShapes } from "@/components/FestivalArt";
import Reveal from "@/components/Reveal";
import {
  ClearableInput,
  DropdownMorph,
  GooeyPlus,
  SkeletonGrid,
  SuccessCheck,
} from "@/components/interactions/MicroInteractions";
import { useToast } from "@/components/interactions/Toast";

// Costanti duplicate qui (e non importate da "@/db"): questa è una Client
// Component e "@/db" crea il client Turso, che non deve finire nel bundle browser.
const CATEGORIE = ["Arte e Artigianato", "Natura e Ambiente", "Cucina", "Teatro e Narrazione", "Sport e Movimento", "Evento speciale"];
const LUOGHI = ["Scuola Agostino Di Duccio (Viale Parigi)", "Parco Spina Verde", "Parco del Mare (Lungomare)"];

const GIORNI = [
  { value: "", label: "Tutti i giorni" },
  { value: "2027-09-02", label: "Gio 2 settembre" },
  { value: "2027-09-03", label: "Ven 3 settembre" },
  { value: "2027-09-04", label: "Sab 4 settembre" },
];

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
  const [luogo, setLuogo] = useState("");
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
  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.user) setMe({ nome: d.user.nome, cognome: d.user.cognome });
      })
      .catch(() => {});
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    const q = new URLSearchParams();
    if (giorno) q.set("giorno", giorno);
    if (categoria) q.set("categoria", categoria);
    if (luogo) q.set("luogo", luogo);
    const res = await fetch(`/api/workshops?${q.toString()}`);
    const data = await res.json().catch(() => ({}));
    setList(Array.isArray(data.workshops) ? data.workshops : []);
    setLoading(false);
  }, [giorno, categoria, luogo]);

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
      toast.err("Per prenotare devi accedere. Ti portiamo al login…");
      setTimeout(() => (window.location.href = "/login?next=/workshops"), 1200);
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

  const inEvidenza = prenotaId ? list.find((w) => w.id === Number(prenotaId)) : null;

  return (
    <div className="overflow-x-clip">
    <div className="hero-mare relative overflow-hidden px-4 py-8 sm:py-10">
      <FloatingShapes variant="soft" />
      <div className="relative mx-auto max-w-6xl">
        <Reveal>
          <h1 className="font-display text-3xl font-bold sm:text-4xl">Laboratori ed eventi</h1>
          <p className="mt-2 text-inchiostro/70">Tutti gratuiti. Filtra per giorno, categoria o luogo e prenota il tuo posto.</p>
        </Reveal>
        {/* 5. Gooey plus reveal: azioni rapide che spuntano dal + */}
        <div className="mt-4">
          <GooeyPlus
            label="Azioni rapide"
            actions={[
              { label: "Tutti i laboratori", icon: "🎨", onClick: () => { setGiorno(""); setCategoria(""); setLuogo(""); setRicerca(""); } },
              { label: "Solo oggi: Gio 2", icon: "📅", onClick: () => setGiorno("2027-09-02") },
              { label: "Eventi speciali", icon: "🌟", onClick: () => setCategoria("Evento speciale") },
            ]}
          />
        </div>
      </div>
    </div>
    <div className="mx-auto max-w-6xl px-4 py-10 pt-6">

      {/* 7. Success check dopo una prenotazione andata a buon fine */}
      {bookedTitle && (
        <div className="mt-6 flex items-center gap-4 rounded-3xl bg-foglia/15 border-2 border-foglia/40 px-4 py-3">
          <SuccessCheck size={44} />
          <p className="font-bold text-foglia">
            Prenotazione confermata per “{bookedTitle}”!{" "}
            <Link href="/mie-prenotazioni" className="underline">Vedi le mie prenotazioni →</Link>
          </p>
          <button type="button" onClick={() => setBookedTitle(null)} aria-label="Chiudi conferma" className="ml-auto rounded-full px-2 py-1 text-inchiostro/50 hover:bg-inchiostro/10">✕</button>
        </div>
      )}

      {inEvidenza && (
        <div className="card mt-6 !bg-sole/20">
          <p className="font-bold">Hai scelto: {inEvidenza.titolo}</p>
          <p className="text-sm text-inchiostro/70 mt-1">{inEvidenza.descrizione}</p>
          {inEvidenza.phoneOnly ? (
            <p className="mt-2 text-sm font-bold">
              📞 Per questo laboratorio la prenotazione è solo telefonica: scrivi a{" "}
              <a className="text-mare underline" href={`mailto:${emailAssistenza}`}>{emailAssistenza}</a>.
            </p>
          ) : (
            <div className="mt-4 max-w-sm">
              <button
                type="button"
                className="btn-secondary w-full"
                onClick={() => openBooking(inEvidenza)}
              >
                {prenotazioniInPausa
                  ? "Prenotazioni in pausa"
                  : inEvidenza.postiDisponibili <= 0
                    ? "Posti esauriti: mettiti in lista d'attesa"
                    : "Conferma la prenotazione gratuita"}
              </button>
            </div>
          )}
        </div>
      )}

      {prenotazioniInPausa && (
        <p className="mt-6 rounded-2xl bg-sole/30 px-4 py-3 font-bold">
          ⏸️ Le prenotazioni sono in pausa: gli organizzatori le riattiveranno presto. Intanto puoi sfogliare i laboratori.
        </p>
      )}

      <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <label>
          <span className="label">Giorno</span>
          <select className="input" value={giorno} onChange={(e) => setGiorno(e.target.value)}>
            {GIORNI.map((g) => <option key={g.value} value={g.value}>{g.label}</option>)}
          </select>
        </label>
        {/* 16. Dropdown menu morph al posto del select categoria */}
        <DropdownMorph
          label="Categoria"
          placeholder="Tutte le categorie"
          value={categoria}
          onChange={setCategoria}
          options={CATEGORIE.map((c) => ({ value: c, label: c }))}
        />
        <label>
          <span className="label">Luogo</span>
          <select className="input" value={luogo} onChange={(e) => setLuogo(e.target.value)}>
            <option value="">Tutti i luoghi</option>
            {LUOGHI.map((l) => <option key={l} value={l}>{l}</option>)}
          </select>
        </label>
      </div>

      {/* 11. Ricerca con clear che dissolve il testo */}
      <div className="mt-3">
        <ClearableInput
          label="Cerca un laboratorio"
          placeholder="Cerca per titolo o parola chiave… (es. mosaico)"
          value={ricerca}
          onChange={setRicerca}
        />
      </div>

      {/* 12. Skeleton loader and reveal durante il caricamento */}
      {loading ? (
        <SkeletonGrid count={6} />
      ) : filtrati.length === 0 ? (
        <p className="card mt-8">Nessun laboratorio per questi filtri. Prova a cambiare giorno, categoria o luogo.</p>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtrati.map((w, i) => (
            <Reveal key={w.id} delay={(i % 3) as 0 | 1 | 2 | 3} className="h-full">
              <div className="flex h-full flex-col">
                <WorkshopCard w={w} />
                {/* Apre il modale di prenotazione (nome, cognome, età, info). */}
                <div className="mt-2">
                  <button
                    type="button"
                    className="btn-secondary w-full"
                    onClick={() => openBooking(w)}
                  >
                    {w.phoneOnly
                      ? "Solo telefono 📞"
                      : prenotazioniInPausa
                        ? "Prenotazioni in pausa"
                        : w.postiDisponibili <= 0
                          ? "Posti esauriti: lista d'attesa"
                          : "Prenota questo laboratorio"}
                  </button>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      )}
    </div>

    {/* Modale di prenotazione: fino a 3 partecipanti (nome, cognome, età 10-14, info in più) o lista d'attesa */}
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
