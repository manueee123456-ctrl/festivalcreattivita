"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";

/**
 * Banner assistenza via email (punto 27): visibile su tutte le pagine,
 * con l'email di assistenza (modificabile dall'admin in Impostazioni).
 * Chiudibile per la sessione corrente. Nessuna modalità offline.
 */
export default function SupportBanner() {
  const [email, setEmail] = useState("info@creattivita-miramare.it");
  const [telefono, setTelefono] = useState("");
  const [chiuso, setChiuso] = useState(false);

  useEffect(() => {
    try {
      if (sessionStorage.getItem("creattivita_supporto_chiuso") === "1") setChiuso(true);
    } catch {
      /* sessionStorage non disponibile */
    }
    fetch("/api/settings")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.site?.emailAssistenza) setEmail(d.site.emailAssistenza);
        if (d?.site?.telefonoAssistenza) setTelefono(d.site.telefonoAssistenza);
      })
      .catch(() => {});
  }, []);

  if (chiuso) return null;

  function chiudi() {
    try {
      sessionStorage.setItem("creattivita_supporto_chiuso", "1");
    } catch {
      /* sessionStorage non disponibile */
    }
    setChiuso(true);
  }

  return (
    <div className="border-t-2 border-inchiostro/15 bg-sabbia px-4 py-3">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-4 gap-y-1 text-center text-sm">
        <p>
          <strong>Hai bisogno di aiuto?</strong> Scrivici:{" "}
          <a className="font-bold text-mare underline" href={`mailto:${email}`}>
            {email}
          </a>
          {telefono ? (
            <>
              {" "}· oppure chiamaci:{" "}
              <a className="font-bold text-mare underline" href={`tel:${telefono.replace(/\s/g, "")}`}>
                {telefono}
              </a>
            </>
          ) : null}{" "}
          Ti risponderemo al più presto.
        </p>
        <button
          type="button"
          onClick={chiudi}
          aria-label="Chiudi il banner di assistenza"
          className="flex h-11 w-11 items-center justify-center rounded-[4px] text-inchiostro/70 hover:bg-inchiostro/10"
        >
          <X className="h-5 w-5" aria-hidden />
        </button>
      </div>
    </div>
  );
}
