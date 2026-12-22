"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import type { Workshop } from "@/db";
import { BookButton } from "@/components/interactions/MicroInteractions";
import { useToast } from "@/components/interactions/Toast";
import { useDialog } from "@/components/useDialog";
import { CalendarDays, CheckCircle2, Clock, MapPin, Shapes, Ticket, X } from "lucide-react";

/** Caratteristiche del laboratorio mostrate nel popup prima dei campi. */
export function Caratteristiche({ w }: { w: Workshop }) {
  const d = new Date(w.dataOra);
  const righe = [
    {
      Icon: CalendarDays,
      label: "Giorno",
      value: d.toLocaleDateString("it-IT", { weekday: "long", day: "numeric", month: "long", year: "numeric" }),
    },
    { Icon: Clock, label: "Orario", value: d.toLocaleTimeString("it-IT", { hour: "2-digit", minute: "2-digit" }) },
    { Icon: MapPin, label: "Luogo", value: w.luogo },
    { Icon: Shapes, label: "Area", value: w.categoria },
    {
      Icon: Ticket,
      label: "Posti rimasti",
      value: w.postiDisponibili > 0 ? `${w.postiDisponibili} su ${w.postiTotali}` : "Esauriti — lista d'attesa",
    },
  ];
  return (
    <dl className="mt-4 grid grid-cols-2 gap-2">
      {righe.map(({ Icon, label, value }) => (
        <div key={label} className="rounded-[4px] border-2 border-inchiostro/10 bg-cielo/40 px-3 py-2">
          <dt className="flex items-center gap-1.5 text-[12px] font-extrabold uppercase tracking-wide text-inchiostro/70">
            <Icon className="h-4 w-4" aria-hidden /> {label}
          </dt>
          <dd className="mt-0.5 text-[15px] font-extrabold leading-snug">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Età ammesse: solo 10, 11, 12, 13, 14 anni (menù a tendina). */
export const ETA_OPZIONI = [10, 11, 12, 13, 14];
const MAX_EXTRA_INFO = 500;
/** Partecipanti massimi per singola prenotazione. */
export const MAX_PARTECIPANTI = 3;

type Partecipante = { firstName: string; lastName: string; age: string; extraInfo: string };

function emptyPartecipante(firstName = "", lastName = ""): Partecipante {
  return { firstName, lastName, age: "", extraInfo: "" };
}

/**
 * Modale di prenotazione: fino a 3 partecipanti (nome, cognome, età 10-14,
 * info in più opzionali). Nome e cognome del primo partecipante sono
 * precompilati con quelli dell'account, ma restano modificabili (es. un
 * genitore prenota per il figlio). In modalità "attesa" iscrive un solo
 * partecipante alla lista d'attesa del laboratorio esaurito.
 */
export default function BookingForm({
  workshop,
  defaultFirstName,
  defaultLastName,
  mode = "prenota",
  onClose,
  onSuccess,
}: {
  workshop: Workshop;
  defaultFirstName: string;
  defaultLastName: string;
  mode?: "prenota" | "attesa";
  onClose: () => void;
  /** Chiamato a prenotazione confermata, col titolo del laboratorio. */
  onSuccess: (titolo: string) => void;
}) {
  const toast = useToast();
  const [partecipanti, setPartecipanti] = useState<Partecipante[]>([
    emptyPartecipante(defaultFirstName, defaultLastName),
  ]);
  const [error, setError] = useState("");
  const [, setShakeKey] = useState(0);
  const [done, setDone] = useState(false);
  const [doneMsg, setDoneMsg] = useState("");
  const [consensoSalute, setConsensoSalute] = useState(false);

  // Se l'account cambia (o il modale si riapre), riprecompila nome/cognome.
  useEffect(() => {
    setPartecipanti([emptyPartecipante(defaultFirstName, defaultLastName)]);
  }, [defaultFirstName, defaultLastName]);

  // Popup accessibile: focus trap, Esc, ritorno focus, scroll bloccato.
  const chiudi = useCallback(onClose, [onClose]);
  const dialogRef = useDialog<HTMLDivElement>(chiudi);

  function setP(i: number, patch: Partial<Partecipante>) {
    setPartecipanti((list) => list.map((p, j) => (j === i ? { ...p, ...patch } : p)));
  }

  function fail(msg: string): false {
    setError(msg);
    setShakeKey((k) => k + 1);
    toast.err(msg);
    return false;
  }

  function validate(): boolean {
    for (let i = 0; i < partecipanti.length; i++) {
      const p = partecipanti[i];
      if (!p) return fail("Dati partecipante mancanti.");
      const n = i + 1;
      if (!p.firstName.trim()) return fail(`Partecipante ${n}: scrivi il nome.`);
      if (p.firstName.trim().length > 50) return fail(`Partecipante ${n}: il nome è troppo lungo (max 50 caratteri).`);
      if (!p.lastName.trim()) return fail(`Partecipante ${n}: scrivi il cognome.`);
      if (p.lastName.trim().length > 50) return fail(`Partecipante ${n}: il cognome è troppo lungo (max 50 caratteri).`);
      if (!p.age) return fail(`Partecipante ${n}: seleziona l'età dal menù (10-14 anni).`);
      const age = Number(p.age);
      if (!Number.isInteger(age) || age < 10 || age > 14) return fail(`Partecipante ${n}: l'età deve essere tra 10 e 14 anni.`);
      if (p.extraInfo.trim() && !consensoSalute)
        return fail("Per salvare le info in più (possibili dati sulla salute) serve il tuo consenso esplicito: spunta la casella sotto le info.");
      if (p.extraInfo.length > MAX_EXTRA_INFO)
        return fail(`Partecipante ${n}: le info in più sono troppo lunghe (max ${MAX_EXTRA_INFO} caratteri).`);
    }
    setError("");
    return true;
  }

  /** Chiamato dal BookButton: prenota davvero, con validazione e confetti. */
  async function submit(): Promise<boolean> {
    if (!validate()) return false;
    if (mode === "attesa") {
      const p = partecipanti[0];
      if (!p) return fail("Dati partecipante mancanti.");
      const res = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          workshopId: workshop.id,
          participantFirstName: p.firstName.trim(),
          participantLastName: p.lastName.trim(),
          participantAge: Number(p.age),
          extraInfo: p.extraInfo.trim() || null,
          healthConsent: consensoSalute,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) return fail(data.error ?? "Iscrizione alla lista d'attesa non riuscita.");
      setDoneMsg(data.message ?? "Sei in lista d'attesa. Ti avviseremo via email appena si libera un posto.");
      setDone(true);
      onSuccess(workshop.titolo);
      return true;
    }

    const res = await fetch("/api/bookings", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        workshopId: workshop.id,
        participants: partecipanti.map((p) => ({
          firstName: p.firstName.trim(),
          lastName: p.lastName.trim(),
          age: Number(p.age),
          extraInfo: p.extraInfo.trim() || null,
          healthConsent: consensoSalute,
        })),
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) return fail(data.error ?? "Prenotazione non riuscita.");
    const nomi = partecipanti.map((p) => `${p.firstName.trim()} ${p.lastName.trim()}`).join(", ");
    setDoneMsg(
      partecipanti.length > 1
        ? `Prenotazione confermata per ${nomi}! Ogni partecipante ha il suo QR personale: lo trovi in “Le mie prenotazioni”.`
        : `Prenotazione confermata per ${nomi}! Il tuo QR personale è in “Le mie prenotazioni”.`,
    );
    setDone(true);
    onSuccess(workshop.titolo);
    // Conferma visibile nel popup: chiude l'utente (o va alle prenotazioni).
    return true;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#123240]/60 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={mode === "attesa" ? `Lista d'attesa per ${workshop.titolo}` : `Prenota ${workshop.titolo}`}
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        className="card max-h-[100dvh] w-full max-w-lg overflow-y-auto rounded-b-none sm:max-h-[92vh] sm:rounded-b-[6px]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="poster text-3xl">
              {mode === "attesa" ? "Lista d'attesa" : "Prenota il laboratorio"}
            </h2>
            <p className="mt-1 text-lg font-extrabold leading-snug">{workshop.titolo}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Chiudi"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[4px] transition hover:bg-inchiostro/10"
          >
            <X className="h-6 w-6" aria-hidden />
          </button>
        </div>
        <Caratteristiche w={workshop} />
        {mode === "attesa" && (
          <p className="mt-3 rounded-[4px] bg-sole px-3 py-2 text-[15px] font-extrabold text-[#123240]">
            Posti esauriti: ti iscriviamo in lista d&apos;attesa e ti avvisiamo via email appena si libera un posto.
          </p>
        )}

        {/* 10. Error state shake a ogni errore di validazione */}
        <div className={error ? "mi-shake" : ""}>
          {error && (
            <p role="alert" className="mt-4 rounded-[4px] bg-sole px-4 py-3 font-extrabold text-[#123240]">
              {error}
            </p>
          )}
          {done ? (
            <div className="mt-4">
              <p className="tile flex items-start gap-3 bg-foglia-700 px-4 py-4 font-bold text-white" role="status">
                <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0" aria-hidden />
                <span>{doneMsg}</span>
              </p>
              <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
                <Link href="/mie-prenotazioni" className="btn-primary w-full">
                  Le mie prenotazioni
                </Link>
                <button type="button" className="btn-ghost w-full" onClick={onClose}>
                  Chiudi
                </button>
              </div>
            </div>
          ) : (
            <form
              className="mt-4 space-y-4"
              onSubmit={(e) => {
                e.preventDefault();
                void submit();
              }}
            >
              {partecipanti.map((p, i) => (
                <fieldset key={i} className="rounded-[4px] border-2 border-inchiostro/15 p-4">
                  <legend className="px-2 text-sm font-bold">
                    Partecipante {i + 1}
                    {partecipanti.length > 1 && (
                      <button
                        type="button"
                        className="ml-2 font-bold text-danger underline"
                        onClick={() => setPartecipanti((list) => list.filter((_, j) => j !== i))}
                      >
                        Rimuovi
                      </button>
                    )}
                  </legend>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <label>
                      <span className="label">Nome del partecipante *</span>
                      <input
                        className="input"
                        required
                        maxLength={50}
                        autoComplete="given-name"
                        value={p.firstName}
                        onChange={(e) => setP(i, { firstName: e.target.value })}
                        placeholder="Es. Giulia"
                      />
                    </label>
                    <label>
                      <span className="label">Cognome del partecipante *</span>
                      <input
                        className="input"
                        required
                        maxLength={50}
                        autoComplete="family-name"
                        value={p.lastName}
                        onChange={(e) => setP(i, { lastName: e.target.value })}
                        placeholder="Es. Rossi"
                      />
                    </label>
                  </div>

                  {/* Età: menù a tendina nativo con solo 10, 11, 12, 13, 14 anni */}
                  <label className="mt-4 block">
                    <span className="label">Età del partecipante *</span>
                    <select
                      className="input"
                      required
                      value={p.age}
                      onChange={(e) => setP(i, { age: e.target.value })}
                    >
                      <option value="">— Seleziona l&apos;età —</option>
                      {ETA_OPZIONI.map((n) => (
                        <option key={n} value={n}>{n} anni</option>
                      ))}
                    </select>
                  </label>

                  <label className="mt-4 block">
                    <span className="label">Info in più (opzionale)</span>
                    <textarea
                      className="input"
                      rows={3}
                      maxLength={MAX_EXTRA_INFO}
                      value={p.extraInfo}
                      onChange={(e) => setP(i, { extraInfo: e.target.value })}
                      placeholder="Es. allergie, intolleranze, esigenze particolari, note per gli organizzatori…"
                    />
                    <span className="mt-1 block text-xs text-inchiostro/70">
                      Scrivi solo ciò che serve per la sicurezza (es. allergie): sono dati sulla
                      salute, li vede solo lo staff autorizzato. Vedi informativa privacy.
                    </span>
                    <span className="mt-1 block text-right text-xs text-inchiostro/70">
                      {p.extraInfo.length}/{MAX_EXTRA_INFO}
                    </span>
                  </label>
                </fieldset>
              ))}

              {mode === "prenota" && partecipanti.length < MAX_PARTECIPANTI && (
                <button
                  type="button"
                  className="btn-ghost w-full"
                  onClick={() => setPartecipanti((list) => [...list, emptyPartecipante()])}
                >
                  + Aggiungi un altro partecipante (max {MAX_PARTECIPANTI})
                </button>
              )}
              <p className="-mt-1 text-xs text-inchiostro/70">
                Usiamo nome, cognome ed età solo per gestire questa prenotazione gratuita, i posti e il QR di accesso.
                Il festival è pensato per ragazze e ragazzi dai 10 ai 14 anni. Puoi prenotare fino a {MAX_PARTECIPANTI} partecipanti alla volta.
                Prenotando dichiari di essere il genitore/responsabile dei partecipanti (o di avere la sua autorizzazione) e accetti i{" "}
                <Link href="/termini" className="font-bold text-mare underline">termini e condizioni</Link>; vedi anche l&apos;
                <Link href="/privacy" className="font-bold text-mare underline">informativa privacy</Link>.
                I campi con * sono obbligatori.
              </p>
              {partecipanti.some((p) => p.extraInfo.trim()) && (
                <label className="flex items-start gap-3 text-sm">
                  <input type="checkbox" checked={consensoSalute} onChange={(e) => setConsensoSalute(e.target.checked)} className="mt-1 h-5 w-5 shrink-0 accent-[#0D7A86]" />
                  <span>Acconsento esplicitamente al trattamento delle info in più che ho scritto (possibili dati sulla salute, es. allergie) solo per la sicurezza dei partecipanti durante il laboratorio.</span>
                </label>
              )}

              {/* 3+4+7. Text state swaps + confetti + success check */}
              {mode === "attesa" ? (
                <button type="submit" className="btn-primary w-full">
                  Mettimi in lista d&apos;attesa
                </button>
              ) : (
                <BookButton
                  idleLabel={
                    partecipanti.length > 1
                      ? `Conferma la prenotazione gratuita (${partecipanti.length} partecipanti)`
                      : "Conferma la prenotazione gratuita"
                  }
                  disabled={workshop.postiDisponibili < partecipanti.length}
                  disabledLabel="Posti esauriti"
                  onBook={submit}
                />
              )}
              <button type="button" className="btn-ghost w-full" onClick={onClose}>
                Annulla
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
