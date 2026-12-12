import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Informativa privacy e cookie — Creattività, Miramare (Rimini)",
  description:
    "Informativa privacy e cookie del festival Creattività (GDPR e linee guida del Garante Privacy 10 giugno 2021).",
};

/**
 * Informativa privacy e cookie — sintesi informativa, non consulenza legale.
 * Regole applicate (Garante Privacy, linee guida 10 giugno 2021):
 * niente traccianti non tecnici prima del consenso; X = rifiuto; Accetta e
 * Rifiuta ugualmente visibili; granulare tutto disattivato di default;
 * niente scroll-consent, niente cookie wall; scelta ricordata 6 mesi;
 * cambio scelta in ogni momento dal footer. Niente analytics.
 */
export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="font-display text-4xl font-bold">Informativa privacy e cookie</h1>
      <p className="mt-2 text-sm font-bold text-mare">
        Sintesi informativa, non consulenza legale. Per dubbi o richieste sui tuoi dati
        scrivi a <a className="underline" href="mailto:info@creattivita-miramare.it">info@creattivita-miramare.it</a>.
      </p>

      <section className="card mt-8 space-y-4 leading-relaxed">
        <h2 className="font-display text-2xl font-bold">1. Chi tratta i tuoi dati</h2>
        <p>
          Il titolare del trattamento è il gruppo di volontari civici Ci.Vi.Vo. “Creattività”
          (Miramare, Rimini), organizzatore del festival Creattività — Festival della Didattica
          Creativa (2–4 settembre 2027), insieme alla Scuola Secondaria di 1° grado Agostino
          Di Duccio e all&apos;Istituto Comprensivo. Contatto:{" "}
          <a className="font-bold text-mare underline" href="mailto:info@creattivita-miramare.it">
            info@creattivita-miramare.it
          </a>
          .
        </p>

        <h2 className="font-display text-2xl font-bold">2. Quali dati raccogliamo e perché</h2>
        <ul className="list-disc space-y-2 pl-5">
          <li>
            <strong>Account:</strong> nome, cognome, email e password (memorizzata solo in forma
            cifrata, hash bcrypt) per gestire accesso, prenotazioni e comunicazioni del festival.
          </li>
          <li>
            <strong>Prenotazioni:</strong> nome, cognome ed età (10–14 anni) del partecipante e
            info in più facoltative (es. allergie) per organizzare i laboratori in sicurezza.
          </li>
          <li>
            <strong>Lista d&apos;attesa:</strong> gli stessi dati del partecipante, per avvisarti
            via email quando si libera un posto.
          </li>
          <li>
            <strong>Diario del festival e valigia:</strong> restano solo sul tuo dispositivo
            (localStorage del browser) e non vengono inviati ai nostri server.
          </li>
          <li>
            <strong>Staff Radio:</strong> i messaggi della chat interna sono visibili solo allo
            staff (admin, helper, controllori).
          </li>
        </ul>
        <p>
          Base giuridica: esecuzione del servizio richiesto (iscrizione e prenotazioni) e
          consenso per le comunicazioni via email. I dati dei minori sono forniti dal genitore
          o da chi ne ha la responsabilità, che prenota per loro.
        </p>

        <h2 className="font-display text-2xl font-bold">3. Per quanto li conserviamo</h2>
        <p>
          I dati di account e prenotazioni sono conservati per la durata del festival e per il
          tempo necessario a gestire eventuali richieste successive, poi cancellati o anonimizzati.
          Puoi chiedere in ogni momento la cancellazione del tuo account scrivendo a{" "}
          <a className="font-bold text-mare underline" href="mailto:info@creattivita-miramare.it">
            info@creattivita-miramare.it
          </a>
          .
        </p>

        <h2 className="font-display text-2xl font-bold">4. Con chi li condividiamo</h2>
        <p>
          I dati non vengono venduti né ceduti a terzi per finalità di marketing. Sono
          trattati dai fornitori tecnici necessari al funzionamento del sito (hosting, database
          Turso, invio email transazionali via Brevo) con le garanzie previste dal GDPR.
          Non usiamo strumenti di analytics né di profilazione pubblicitaria.
        </p>

        <h2 className="font-display text-2xl font-bold">5. I tuoi diritti</h2>
        <p>
          Hai diritto di accedere ai tuoi dati, rettificarli, cancellarli, limitarne il
          trattamento, opporti al trattamento e riceverne copia (portabilità), e di revocare
          il consenso in ogni momento senza pregiudicare la liceità del trattamento svolto
          prima della revoca. Hai inoltre diritto di proporre reclamo al Garante per la
          protezione dei dati personali (www.garanteprivacy.it).
        </p>

        <h2 className="font-display text-2xl font-bold">6. Cookie: cosa usiamo</h2>
        <p>
          Questo sito usa <strong>solo cookie tecnici</strong> e, se lo consenti, funzionalità
          di terze parti <strong>non analitiche</strong>. Non installiamo cookie di profilazione
          e non usiamo Google Analytics né altri strumenti di analytics o tracciamento.
        </p>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b text-left">
              <th className="py-2 pr-2">Categoria</th>
              <th className="py-2 pr-2">Cosa fa</th>
              <th className="py-2">Consenso</th>
            </tr>
          </thead>
          <tbody>
            <tr className="border-b align-top">
              <td className="py-2 pr-2 font-bold">Tecnici (sempre attivi)</td>
              <td className="py-2 pr-2">Sessione di accesso (cookie HTTP-only), sicurezza del sito.</td>
              <td className="py-2">Non richiesto: sono necessari al funzionamento.</td>
            </tr>
            <tr className="border-b align-top">
              <td className="py-2 pr-2 font-bold">Funzionalità di terze parti</td>
              <td className="py-2 pr-2">Mappa interattiva (tile OpenStreetMap via Leaflet): carica contenuti da server esterni.</td>
              <td className="py-2">Richiesto: disattivata di default, si attiva solo con il tuo consenso.</td>
            </tr>
          </tbody>
        </table>

        <h2 className="font-display text-2xl font-bold">7. Come funziona il banner cookie</h2>
        <ul className="list-disc space-y-2 pl-5">
          <li>Il banner appare al primo accesso: puoi <strong>accettare</strong>, <strong>rifiutare</strong> o <strong>personalizzare</strong> per finalità.</li>
          <li>Chiudere il banner con la <strong>X</strong> equivale a un <strong>rifiuto</strong>: si continua senza funzionalità non tecniche.</li>
          <li>Le caselle della scelta granulare sono <strong>tutte disattivate di default</strong>: nulla si attiva se non lo scegli tu.</li>
          <li>Niente consenso da scroll e niente cookie wall: puoi usare il sito anche rifiutando tutto.</li>
          <li>La tua scelta è ricordata per <strong>6 mesi</strong> e non ti verrà riproposto il banner prima.</li>
          <li>Puoi cambiare la scelta in ogni momento dal link <strong>“Gestisci cookie”</strong> nel footer di ogni pagina.</li>
        </ul>
        <p>
          Per cambiare la scelta adesso:{" "}
          <Link href="/" className="font-bold text-mare underline">
            torna alla home
          </Link>{" "}
          e usa “Gestisci cookie” nel footer.
        </p>

        <h2 className="font-display text-2xl font-bold">8. Sicurezza</h2>
        <p>
          Le password sono memorizzate solo come hash, le sessioni usano cookie HTTP-only e i
          codici di verifica (OTP) sono validi 10 minuti e salvati solo in forma di hash.
        </p>
      </section>
    </div>
  );
}
