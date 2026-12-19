"use client";

/**
 * Tasto "Prenota" di ogni laboratorio (home e /workshops).
 * Manuel 19/12: niente sezione prenotazione separata — il click apre
 * direttamente il POPUP di prenotazione per quel laboratorio, con le
 * sue caratteristiche e i campi partecipante (BookingForm).
 * Se non sei loggato, il popup guida ad accedere/iscriverti nel popup
 * auth (header/Prenota, Manuel 19/12 sera) senza perdere il laboratorio:
 * dopo login/registrazione OTP il popup prenotazione si riapre da solo
 * sulla stessa pagina. Le rotte /login e /register restano fallback.
 * Posti esauriti: lo stesso popup gestisce la lista d'attesa.
 */
import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import type { Workshop } from "@/db";
import BookingForm, { Caratteristiche } from "@/components/BookingForm";
import { useDialog } from "@/components/useDialog";
import { useToast } from "@/components/interactions/Toast";
import { X } from "lucide-react";
import { useAuthDialog, type AuthUser } from "@/components/AuthDialog";

type Me = { nome: string; cognome: string };

/** Popup guida per chi non è loggato: non perde il laboratorio scelto. */
export function GuidaLoginPopup({ workshop, onClose, onAuth }: { workshop: Workshop; onClose: () => void; onAuth: (user: AuthUser) => void }) {
  const close = useCallback(onClose, [onClose]);
  const ref = useDialog<HTMLDivElement>(close);
  const openAuth = useAuthDialog();
  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#123240]/60 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`Accedi per prenotare ${workshop.titolo}`}
      onClick={onClose}
    >
      <div
        ref={ref}
        className="card max-h-[100dvh] w-full max-w-lg overflow-y-auto rounded-b-none sm:max-h-[90vh] sm:rounded-b-[6px]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="poster text-3xl">Prenota il laboratorio</h2>
            <p className="mt-1 text-lg font-extrabold leading-snug">{workshop.titolo}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Chiudi"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[4px] hover:bg-inchiostro/10"
          >
            <X className="h-6 w-6" aria-hidden />
          </button>
        </div>
        <Caratteristiche w={workshop} />
        <p className="mt-4 text-[15px] leading-relaxed text-inchiostro/80">
          Per prenotare serve un account gratuito: così ricevi la conferma via email e il
          QR personale per l&apos;ingresso. Il laboratorio scelto resta salvato: dopo
          l&apos;accesso il popup di prenotazione si riapre da solo.
        </p>
        <div className="mt-5 grid grid-cols-1 gap-2 sm:grid-cols-2">
          <button type="button" className="btn-primary w-full" onClick={() => { onClose(); openAuth("login", onAuth); }}>
            Accedi e prenota
          </button>
          <button type="button" className="btn-secondary w-full" onClick={() => { onClose(); openAuth("register", onAuth); }}>
            Iscriviti gratis
          </button>
        </div>
        <button type="button" className="btn-ghost mt-2 w-full" onClick={onClose}>
          Torna ai laboratori
        </button>
      </div>
    </div>
  );
}

export default function PrenotaButton({
  workshop,
  label,
  className = "btn-primary w-full sm:w-auto",
  onBooked,
}: {
  workshop: Workshop;
  label?: string;
  className?: string;
  onBooked?: (titolo: string) => void;
}) {
  const toast = useToast();
  const router = useRouter();
  const [aperto, setAperto] = useState(false);
  const [guida, setGuida] = useState(false);
  const [me, setMe] = useState<Me | null>(null);
  const [busy, setBusy] = useState(false);

  async function apri() {
    if (workshop.phoneOnly) {
      toast.err(`Per “${workshop.titolo}” la prenotazione è solo telefonica: contatta l'assistenza del festival.`);
      return;
    }
    setBusy(true);
    try {
      const [meRes, setRes] = await Promise.all([
        fetch("/api/auth/me"),
        fetch("/api/settings").catch(() => null),
      ]);
      const settings = setRes && setRes.ok ? await setRes.json().catch(() => null) : null;
      if (settings?.site?.prenotazioniInPausa) {
        toast.err("Le prenotazioni sono in pausa. Riprova più tardi.");
        return;
      }
      const data = meRes.ok ? await meRes.json().catch(() => null) : null;
      if (!data?.user) {
        setGuida(true);
        return;
      }
      setMe({ nome: data.user.nome, cognome: data.user.cognome });
      setAperto(true);
    } catch {
      setGuida(true);
    } finally {
      setBusy(false);
    }
  }

  const testo =
    label ??
    (workshop.phoneOnly
      ? "Solo telefono"
      : workshop.postiDisponibili <= 0
        ? "Lista d'attesa"
        : "Prenota gratis");

  return (
    <>
      <button type="button" className={className} onClick={() => void apri()} disabled={busy}>
        {busy ? "Un attimo…" : testo}
      </button>
      {guida && (
        <GuidaLoginPopup
          workshop={workshop}
          onClose={() => setGuida(false)}
          onAuth={(user) => { setMe({ nome: user.nome, cognome: user.cognome }); setAperto(true); }}
        />
      )}
      {aperto && me && (
        <BookingForm
          workshop={workshop}
          defaultFirstName={me.nome}
          defaultLastName={me.cognome}
          mode={workshop.postiDisponibili <= 0 ? "attesa" : "prenota"}
          onClose={() => setAperto(false)}
          onSuccess={(titolo) => {
            onBooked?.(titolo);
            router.refresh(); // posti rimasti aggiornati anche in home
          }}
        />
      )}
    </>
  );
}
