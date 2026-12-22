import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Informativa privacy — Creattività, Miramare (Rimini)",
  description:
    "Informativa privacy del festival Creattività: titolare, dati di account e prenotazioni di minori 10–14 anni, fornitori Brevo/Turso, diritti GDPR. Niente analytics.",
};

/**
 * Informativa privacy (GDPR artt. 12–14). Sintesi informativa, non
 * consulenza legale. I punti tra [parentesi quadre] sono dati reali
 * ancora da confermare da parte degli organizzatori: non inventarli.
 * Cookie: pagina separata /cookie (Garante 10 giugno 2021).
 */
function DaCompletare({ children }: { children: React.ReactNode }) {
  return (
    <span className="rounded-[3px] bg-sole px-1.5 py-0.5 font-bold text-[#123240]">
      [Da completare: {children}]
    </span>
  );
}

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="poster text-5xl sm:text-6xl">Informativa privacy</h1>
      <p className="mt-2 text-[15px] font-bold text-mare">
        Ultimo aggiornamento: 19 dicembre 2026. Sintesi informativa, non consulenza legale.
        Per i cookie vedi la <Link href="/cookie" className="underline">cookie policy</Link>.
      </p>

      <section className="card mt-8 space-y-4 leading-relaxed">
        <h2 className="poster text-3xl">1. Chi tratta i tuoi dati (titolare)</h2>
        <p>
          Il festival Creattività — Festival della Didattica Creativa (2–4 settembre 2027,
          Miramare, Rimini) è organizzato dai volontari civici Ci.Vi.Vo. “Creattività” con la
          Scuola Secondaria di 1° grado Agostino Di Duccio, l&apos;Istituto Comprensivo, il
          Comune di Rimini e realtà locali. Il titolare del trattamento è{" "}
          <DaCompletare>denominazione esatta e forma giuridica del titolare, sede legale,
          codice fiscale/P.IVA se esiste</DaCompletare>. Contatto privacy:{" "}
          <DaCompletare>email privacy reale e monitorata — verificare se
          info@creattivita-miramare.it esiste davvero</DaCompletare>.{" "}
          <DaCompletare>referente privacy/DPO se nominato; ruoli di Scuola, Istituto
          Comprensivo e Comune (titolari congiunti o no)</DaCompletare>.
        </p>

        <h2 className="poster text-3xl">2. Minori 10–14 anni: account del genitore</h2>
        <p>
          In Italia l&apos;età per il consenso digitale autonomo è 14 anni (art. 8 GDPR e
          art. 2-quinquies Codice privacy). Per questo l&apos;account sul sito lo crea un{" "}
          <strong>genitore o chi ha la responsabilità genitoriale</strong> (o un maggiorenne
          autorizzato), che dichiara questa qualità in registrazione e prenota per i ragazzi
          di 10–14 anni. Non chiediamo ai minori di creare un account da soli.
        </p>

        <h2 className="poster text-3xl">3. Quali dati raccogliamo, perché, con quale base giuridica</h2>
        <ul className="list-disc space-y-2 pl-5">
          <li>
            <strong>Account del genitore/responsabile:</strong> nome, cognome, email, password
            (solo hash bcrypt, mai in chiaro). Finalità: accesso, prenotazioni, QR di ingresso,
            email di servizio. Base giuridica: esecuzione del servizio richiesto (art. 6.1.b GDPR).
          </li>
          <li>
            <strong>Verifica email e reset password:</strong> codice OTP di 6 cifre, valido 10
            minuti, salvato solo in forma di hash, con limiti anti-abuso.
          </li>
          <li>
            <strong>Prenotazioni e lista d&apos;attesa:</strong> per ogni partecipante nome,
            cognome ed età (solo 10–14 anni, da menù). Finalità: organizzare i laboratori,
            gestire i posti in modo sicuro, controllo accessi con QR personale. Base giuridica:
            esecuzione del servizio richiesto dal genitore (art. 6.1.b).
          </li>
          <li>
            <strong>Info in più facoltative</strong> (es. allergie, intolleranze, esigenze
            particolari): possono essere dati sulla salute, categoria particolare (art. 9 GDPR).
            Scrivile solo se servono per la sicurezza; le vede solo lo staff autorizzato{" "}
            <DaCompletare>chi esattamente accede a prenotazioni e info allergie</DaCompletare>{" "}
            e vanno cancellate rapidamente dopo il festival. Base giuridica: consenso esplicito
            del genitore che le fornisce (art. 9.2.a).
          </li>
          <li>
            <strong>Email di servizio</strong> (verifica, conferma prenotazione, lista
            d&apos;attesa, avvisi del festival): inviate tramite Brevo (vedi §5). Niente
            newsletter di marketing senza un consenso separato.
          </li>
          <li>
            <strong>Diario, valigia, backstage, tema, animazioni:</strong> restano solo sul tuo
            dispositivo (localStorage), non arrivano ai nostri server. Vedi{" "}
            <Link href="/cookie" className="font-bold text-mare underline">cookie policy</Link>.
          </li>
          <li>
            <strong>Staff Radio:</strong> chat interna visibile solo allo staff autorizzato
            (admin, helper, controllori).
          </li>
          <li>
            <strong>Foto e video al festival:</strong>{" "}
            <DaCompletare>se e come verranno scattate foto/video, liberatorie dei genitori,
            dove saranno pubblicate</DaCompletare>.
          </li>
          <li>
            <strong>Controllo accessi:</strong> codice QR personale e ora di ingresso
            (checked-in), per sicurezza e gestione dei posti. La fotocamera dello staff per
            scansionare il QR non registra né invia immagini.
          </li>
          <li>
            <strong>“Mi piace / Sono entusiasta” (hype):</strong> voto di interesse legato al tuo
            account, un voto per laboratorio, mostrato solo come conteggio. Non è una recensione.
          </li>
          <li>
            <strong>Ruoli staff e Staff Radio:</strong> alcuni account hanno ruoli (admin,
            controllore, helper); i messaggi della radio interna restano visibili solo allo staff
            autorizzato e non devono contenere dati dei minori.
          </li>
          <li>
            <strong>Log tecnici e anti-abuso:</strong> indirizzo IP usato temporaneamente per
            limitare tentativi di accesso/OTP e log del fornitore di hosting, per sicurezza.
          </li>
          <li>
            <strong>Corrispondenza:</strong> se ci scrivi per assistenza o sponsorizzazioni,
            trattiamo email e contenuto del messaggio per risponderti.
          </li>
          <li>
            <strong>Link esterni:</strong> “Indicazioni stradali” apre Google Maps e i link
            sponsor aprono siti di terzi: da quel momento valgono le loro informative.
          </li>
        </ul>
        <p>
          Non usiamo Google Analytics né altri strumenti di analytics, profilazione o
          pubblicità. L&apos;indicizzazione su Google (SEO/Search Console) non è tracciamento
          degli utenti e non installa cookie. OpenStreetMap, per le tile della mappa caricate
          solo col tuo consenso, agisce come titolare autonomo per quei dati tecnici.
        </p>

        <h2 className="poster text-3xl">4. Per quanto li conserviamo</h2>
        <p>
          Account e prenotazioni servono per organizzare il festival e gestire richieste
          successive; poi vanno cancellati o anonimizzati. I tempi precisi sono{" "}
          <DaCompletare>tempi di conservazione decisi dagli organizzatori, es. cancellazione
          account/prenotazioni entro X mesi dalla fine del festival; info allergie cancellate
          subito dopo</DaCompletare>. Puoi chiedere in ogni momento la cancellazione del tuo
          account (vedi §6).
        </p>

        <h2 className="poster text-3xl">5. Fornitori e trasferimenti</h2>
        <p>
          I dati non vengono venduti né ceduti per marketing. Li trattano, come responsabili
          del trattamento (art. 28 GDPR), i fornitori tecnici necessari:
        </p>
        <ul className="list-disc space-y-2 pl-5">
          <li><strong>Netlify</strong> — hosting del sito. <DaCompletare>regione hosting/funzioni e DPA</DaCompletare>.</li>
          <li><strong>Turso</strong> — database (account, prenotazioni). <DaCompletare>regione del database e DPA</DaCompletare>.</li>
          <li>
            <strong>Brevo</strong> — email transazionali (OTP, conferme).{" "}
            <DaCompletare>DPA accettato? Tracciamento aperture/click disattivato per le email
            alle famiglie?</DaCompletare> Brevo può usare sub-responsabili anche fuori dallo
            Spazio economico europeo con garanzie GDPR (clausole contrattuali standard/DPF).
          </li>
          <li>
            <strong>OpenStreetMap</strong> — tile della mappa, solo con il tuo consenso alla categoria “Funzionalità” (vedi cookie policy): il tuo browser contatta tile.openstreetmap.org; per quei dati tecnici OpenStreetMap è titolare autonomo, non nostro responsabile.
          </li>
        </ul>
        <p>
          <DaCompletare>trasferimenti extra-UE effettivi di ciascun fornitore e garanzie
          applicate, da verificare nei rispettivi DPA</DaCompletare>.
        </p>

        <h2 className="poster text-3xl">6. I tuoi diritti</h2>
        <p>
          Hai diritto di accesso, rettifica, cancellazione, limitazione, opposizione e
          portabilità dei tuoi dati (artt. 15–22 GDPR), e di revocare in ogni momento un
          consenso dato, senza pregiudicare la liceità del trattamento precedente. Per
          esercitarli scrivi al contatto privacy del §1: rispondiamo entro un mese. Hai anche
          diritto di reclamo al Garante per la protezione dei dati personali
          (www.garanteprivacy.it).
        </p>

        <h2 className="poster text-3xl">7. Sicurezza</h2>
        <p>
          Password solo come hash bcrypt; sessione con cookie HTTP-only; codici OTP brevi,
          hashati e con limiti di tentativi; decremento dei posti atomico anti-overbooking;
          intestazioni di sicurezza HTTP. Nessun sistema è perfetto: se noti un problema,
          segnalacelo al contatto privacy.
        </p>

        <h2 className="poster text-3xl">8. Modifiche</h2>
        <p>
          Se cambiamo in modo rilevante questa informativa o gli strumenti usati, aggiorniamo
          questa pagina (e, per i cookie, riproponiamo la scelta). La data in alto indica
          l&apos;ultima versione.
        </p>
      </section>
    </div>
  );
}
