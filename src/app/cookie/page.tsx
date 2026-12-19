import type { Metadata } from "next";
import Link from "next/link";
import CookiePreferencesButton from "@/components/CookiePreferencesButton";

export const metadata: Metadata = {
  title: "Cookie policy — Creattività, Miramare (Rimini)",
  description:
    "Cookie policy del festival Creattività secondo le linee guida del Garante Privacy (10 giugno 2021): solo cookie tecnici e mappa OpenStreetMap con consenso. Niente analytics né profilazione.",
};

/**
 * Cookie policy separata dall'informativa privacy (Garante 10/06/2021):
 * elenco reale di cookie/localStorage dal codice, banner con X=rifiuto,
 * Accetta/Rifiuta pari livello, granulare spento di default, scelta
 * ricordata 6 mesi, Preferenze sempre nel footer. Niente analytics.
 */
const RIGHE: [string, string, string, string][] = [
  ["creattivita_token", "Cookie tecnico HTTP-only", "Sessione di accesso (login)", "7 giorni"],
  ["creattivita_consenso_v1", "localStorage tecnico", "Ricorda la scelta cookie (Accetta/Rifiuta/Personalizza)", "6 mesi"],
  ["creattivita_tema / creattivita_noanim", "localStorage tecnico", "Preferenze tema chiaro/scuro e animazioni", "Finché non le cambi/cancelli"],
  ["creattivita_diario_v1 / creattivita_valigia_v1 / creattivita_backstage_sbloccato", "localStorage tecnico", "Diario, checklist valigia e progresso backstage: restano sul tuo dispositivo", "Finché non li cancelli"],
  ["creattivita_promo_nascondi / creattivita_supporto_chiuso / creattivita_radio_visto", "local/sessionStorage tecnico", "Non riproporre avvisi chiusi; ultima visita Staff Radio (solo staff)", "Sessione o finché non cancelli"],
  ["Tile OpenStreetMap (tile.openstreetmap.org)", "Funzionalità di terze parti — solo con consenso", "Mappa interattiva Leaflet: il browser carica immagini mappa da OpenStreetMap", "Secondo le regole di OpenStreetMap"],
];

export default function CookiePage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="poster text-5xl sm:text-6xl">Cookie policy</h1>
      <p className="mt-2 text-[15px] font-bold text-mare">
        Ultimo aggiornamento: 19 dicembre 2026. Per il trattamento dei dati personali vedi
        l&apos;<Link href="/privacy" className="underline">informativa privacy</Link>.
      </p>

      <section className="card mt-8 space-y-4 leading-relaxed">
        <h2 className="poster text-3xl">In breve</h2>
        <p>
          Usiamo <strong>solo cookie tecnici</strong> (necessari per accesso e prenotazioni) e,
          <strong> solo se lo consenti</strong>, la funzionalità mappa di OpenStreetMap.{" "}
          <strong>Non usiamo cookie di profilazione, Google Analytics né altri strumenti di
          analytics o tracciamento pubblicitario.</strong> Prima del tuo consenso nessuna
          funzionalità di terze parti viene caricata (la mappa resta ferma).
        </p>
        <p>
          <CookiePreferencesButton className="btn-primary" />
        </p>

        <h2 className="poster text-3xl">Elenco cookie e archiviazione locale</h2>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] text-sm">
            <thead>
              <tr className="border-b-2 text-left">
                <th className="py-2 pr-2">Nome</th>
                <th className="py-2 pr-2">Tipo</th>
                <th className="py-2 pr-2">A cosa serve</th>
                <th className="py-2">Durata</th>
              </tr>
            </thead>
            <tbody>
              {RIGHE.map(([nome, tipo, uso, durata]) => (
                <tr key={nome} className="border-b align-top">
                  <td className="py-2 pr-2 font-bold">{nome}</td>
                  <td className="py-2 pr-2">{tipo}</td>
                  <td className="py-2 pr-2">{uso}</td>
                  <td className="py-2">{durata}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-sm text-inchiostro/75">
          I cookie tecnici non richiedono consenso (art. 122 Codice privacy). La mappa richiede
          consenso perché carica contenuti da server di terze parti.
        </p>

        <h2 className="poster text-3xl">Come funziona il banner</h2>
        <ul className="list-disc space-y-2 pl-5">
          <li>Al primo accesso puoi <strong>Accettare</strong>, <strong>Rifiutare</strong> o <strong>Personalizzare</strong>: i tre comandi sono allo stesso livello, con la stessa facilità.</li>
          <li>Chiudere il banner con la <strong>X</strong> in alto a destra equivale a <strong>rifiutare</strong> le funzionalità non tecniche.</li>
          <li>La scelta granulare è <strong>tutta disattivata di default</strong>: nessuna casella pre-spuntata.</li>
          <li>Niente consenso da scroll e niente cookie wall: il sito funziona anche rifiutando tutto (solo la mappa interattiva resta ferma, le indicazioni testuali restano).</li>
          <li>La scelta è ricordata per <strong>6 mesi</strong>: il banner non viene riproposto prima, salvo cambiamenti rilevanti o cancellazione da parte tua.</li>
          <li>Puoi cambiare idea in ogni momento dal link <strong>“Preferenze cookie”</strong> nel footer di ogni pagina, o dal pulsante qui sopra.</li>
        </ul>

        <h2 className="poster text-3xl">Cancellare cookie e dati locali</h2>
        <p>
          Puoi cancellare cookie e localStorage dalle impostazioni del browser (privacy/
          cronologia): al prossimo accesso il banner ricomparirà e dovrai accedere di nuovo.
          Diario e valigia, che vivono solo sul tuo dispositivo, andrebbero persi: esportali
          prima se ti servono.
        </p>
      </section>
    </div>
  );
}
