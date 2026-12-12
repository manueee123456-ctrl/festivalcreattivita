"use client";

import { useEffect, useState } from "react";
import type { Workshop } from "@/db";
import { formatDataOra } from "@/components/WorkshopCard";
import { BookButton, DropdownMorph } from "@/components/interactions/MicroInteractions";
import { useToast } from "@/components/interactions/Toast";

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
  const [shakeKey, setShakeKey] = useState(0);
  const [done, setDone] = useState(false);
  const [doneMsg, setDoneMsg] = useState("");

  // Se l'account cambia (o il modale si riapre), riprecompila nome/cognome.
  useEffect(() => {
    setPartecipanti([emptyPartecipante(defaultFirstName, defaultLastName)]);
  }, [defaultFirstName, defaultLastName]);

  // Chiudi con Esc.
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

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
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) return fail(data.error ?? "Iscrizione alla lista d'attesa non riuscita.");
      setDoneMsg(data.message ?? "Sei in lista d'attesa. Ti avviseremo via email appena si libera un posto.");
      setDone(true);
      onSuccess(workshop.titolo);
      window.setTimeout(onClose, 1800);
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
    // Lascia vedere check + coriandoli, poi chiudi il modale.
    window.setTimeout(onClose, 1500);
    return true;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-inchiostro/50 p-4 sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-label={mode === "attesa" ? `Lista d'attesa per ${workshop.titolo}` : `Prenota ${workshop.titolo}`}
      onClick={onClose}
    >
      <div
        className="card max-h-[90vh] w-full max-w-lg overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-bold">
              {mode === "attesa" ? "Lista d'attesa" : "Prenota il laboratorio"}
            </h2>
            <p className="mt-1 text-sm font-bold">{workshop.titolo}</p>
            <p className="text-sm text-inchiostro/70">
              🗓️ {formatDataOra(workshop.dataOra)} · 📍 {workshop.luogo}
            </p>
            {mode === "attesa" && (
              <p className="mt-2 rounded-2xl bg-sole/20 px-3 py-2 text-sm font-bold">
                Posti esauriti: ti iscriviamo in lista d&apos;attesa e ti avvisiamo via email appena si libera un posto.
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Chiudi"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-inchiostro/50 transition hover:bg-inchiostro/10"
          >
            ✕
          </button>
        </div>

        {/* 10. Error state shake a ogni errore di validazione */}
        <div key={shakeKey} className={error ? "mi-shake" : ""}>
          {error && (
            <p role="alert" className="mt-4 rounded-2xl bg-red-100 px-4 py-3 font-bold text-red-700">
              {error}
            </p>
          )}
          {done ? (
            <p className="mt-4 rounded-2xl bg-green-100 px-4 py-3 font-bold text-green-800">{doneMsg}</p>
          ) : (
            <form
              className="mt-4 space-y-4"
              onSubmit={(e) => {
                e.preventDefault();
                void submit();
              }}
            >
              {partecipanti.map((p, i) => (
                <fieldset key={i} className="rounded-3xl border-2 border-inchiostro/10 p-4">
                  <legend className="px-2 text-sm font-bold">
                    Partecipante {i + 1}
                    {partecipanti.length > 1 && (
                      <button
                        type="button"
                        className="ml-2 font-bold text-red-700 underline"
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

                  {/* Età: menù a tendina con solo 10, 11, 12, 13, 14 anni */}
                  <div className="mt-4">
                    <DropdownMorph
                      label="Età del partecipante *"
                      placeholder="— Seleziona l'età —"
                      value={p.age}
                      onChange={(v) => setP(i, { age: v })}
                      options={ETA_OPZIONI.map((n) => ({ value: String(n), label: `${n} anni` }))}
                    />
                  </div>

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
                    <span className="mt-1 block text-right text-xs text-inchiostro/50">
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
              <p className="-mt-1 text-xs text-inchiostro/60">
                Il festival è pensato per ragazze e ragazzi dai 10 ai 14 anni. Puoi prenotare fino a {MAX_PARTECIPANTI} partecipanti alla volta.
              </p>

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
