import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Termini e condizioni — Creattività, Miramare (Rimini)",
  description:
    "Termini e condizioni del festival Creattività: ingresso e prenotazioni gratuiti, account del genitore, QR di accesso, cancellazioni, modifiche al programma.",
};

/**
 * Termini e condizioni (audit pre-lancio 22/12/2026).
 * Il festival è gratuito: non si vende nulla sul sito, quindi non
 * esistono prezzi, pagamenti o rimborsi. Sintesi informativa, non
 * consulenza legale. I punti [Da completare] sono dati reali ancora
 * da confermare dagli organizzatori: non inventarli.
 */
function DaCompletare({ children }: { children: React.ReactNode }) {
  return (
    <span className="rounded-[3px] bg-sole px-1.5 py-0.5 font-bold text-[#123240]">
      [Da completare: {children}]
    </span>
  );
}

export default function TerminiPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="poster text-5xl sm:text-6xl">Termini e condizioni</h1>
      <p className="mt-2 text-[15px] font-bold text-mare">
        Ultimo aggiornamento: 22 dicembre 2026. Sintesi informativa, non consulenza legale.
        Vedi anche <Link href="/privacy" className="underline">informativa privacy</Link> e{" "}
        <Link href="/cookie" className="underline">cookie policy</Link>.
      </p>

      <section className="card mt-8 space-y-4 leading-relaxed">
        <h2 className="poster text-3xl">1. Cos&apos;è Creattività</h2>
        <p>
          Creattività — Festival della Didattica Creativa è un festival gratuito di laboratori
          pratici a Miramare (Rimini), pensato soprattutto per ragazze e ragazzi dai 10 ai 14
          anni e per le famiglie. L&apos;edizione indicata sul sito è il 2–4 settembre 2027;
          date, orari, luoghi e programma definitivi sono quelli confermati dagli organizzatori
          sui canali ufficiali. Organizzatore:{" "}
          <DaCompletare>denominazione esatta, forma giuridica e sede dell&apos;organizzatore</DaCompletare>.
          Contatto: <DaCompletare>email di contatto reale e monitorata</DaCompletare>.
        </p>

        <h2 className="poster text-3xl">2. Ingresso e prenotazioni: tutto gratuito</h2>
        <p>
          L&apos;ingresso al festival e la prenotazione dei laboratori sono <strong>gratuiti</strong>.
          Sul sito non si vende nulla: non ci sono prezzi, pagamenti online, abbonamenti o
          acquisti, quindi non si applicano politiche di rimborso. Se in futuro fossero introdotte
          attività a pagamento, questi termini verranno aggiornati prima, con prezzi, modalità di
          pagamento e diritto di recesso indicati chiaramente.
        </p>

        <h2 className="poster text-3xl">3. Account del genitore e partecipanti 10–14 anni</h2>
        <p>
          L&apos;account lo crea un genitore, chi ha la responsabilità genitoriale o un maggiorenne
          autorizzato, che dichiara questa qualità in registrazione. In Italia l&apos;età per il
          consenso digitale autonomo è 14 anni. Ogni prenotazione può includere fino a 3
          partecipanti di età compresa tra 10 e 14 anni; per ciascuno servono nome, cognome ed età.
          Le “info in più” sono facoltative: scrivi solo ciò che serve per la sicurezza (es.
          allergie), perché possono essere dati sulla salute — vedi l&apos;
          <Link href="/privacy" className="font-bold text-mare underline">informativa privacy</Link>.
        </p>

        <h2 className="poster text-3xl">4. Posti, QR di accesso e lista d&apos;attesa</h2>
        <p>
          I posti di ogni laboratorio sono limitati e assegnati in ordine di prenotazione
          confermata. Ogni partecipante prenotato riceve un QR personale da mostrare
          all&apos;ingresso; il QR è personale, non cedibile, e può essere usato una sola volta
          per quel laboratorio. Se un laboratorio è esaurito puoi iscriverti alla lista
          d&apos;attesa: se si libera un posto ti avvisiamo via email, ma il posto non è riservato:
          chi prenota per primo dopo l&apos;avviso lo ottiene. Ogni account può avere una sola
          prenotazione attiva per laboratorio (fino a 3 partecipanti insieme). Gli organizzatori possono rifiutare l&apos;accesso a chi non ha una
          prenotazione valida o si presenta con dati non corrispondenti.
        </p>

        <h2 className="poster text-3xl">5. Cancellazione della prenotazione</h2>
        <p>
          Puoi cancellare gratuitamente una prenotazione fino al controllo accessi dalla sezione
          “Le mie prenotazioni”: il posto torna disponibile per altri. Se non puoi venire,
          cancellare è importante per non togliere il posto a un altro ragazzo o ragazza.
        </p>

        <h2 className="poster text-3xl">6. Modifiche e annullamenti del programma</h2>
        <p>
          Orari, luoghi, laboratori e attività possono cambiare per motivi organizzativi, meteo
          o sicurezza. Le modifiche importanti verranno comunicate sul sito (bacheca annunci) e,
          per i laboratori prenotati, via email all&apos;indirizzo dell&apos;account. In caso di
          annullamento di un laboratorio la prenotazione decade senza costi per te, perché è
          gratuita.
        </p>

        <h2 className="poster text-3xl">7. Comportamento e sicurezza</h2>
        <p>
          I partecipanti devono seguire le indicazioni dello staff e le regole di sicurezza di
          ogni laboratorio e luogo. I genitori/responsabili restano responsabili dei minori al di
          fuori delle attività laboratoriali e devono essere raggiungibili durante il festival.{" "}
          <DaCompletare>regole specifiche su accompagnamento, ritiro dei minori, responsabilità
          e assicurazione, da confermare con gli organizzatori</DaCompletare>.
        </p>

        <h2 className="poster text-3xl">8. Foto e video</h2>
        <p>
          Gli organizzatori non scattano foto dei partecipanti per il sito e il sito non
          raccoglie o pubblica foto o video degli utenti. Resta fermo il rispetto della
          privacy altrui per eventuali foto personali scattate dai partecipanti.
        </p>

        <h2 className="poster text-3xl">9. Uso del sito e dell&apos;account</h2>
        <p>
          Sei responsabile delle credenziali del tuo account e delle prenotazioni fatte con esso.
          Non è consentito usare il sito per prenotazioni false o in massa, tentare di accedere ad
          aree riservate (admin e controllori) o disturbare il servizio. Gli
          organizzatori possono sospendere account usati in modo scorretto.
        </p>

        <h2 className="poster text-3xl">10. Contenuti e marchi</h2>
        <p>
          Testi, logo e grafica del festival appartengono ai rispettivi titolari. I loghi di
          sponsor e patrocini sono dei rispettivi proprietari e sono mostrati, con
          autorizzazione confermata dagli organizzatori, per indicare il loro sostegno al
          festival. La proiezione cinematografica in programma avviene con licenza di
          proiezione pubblica degli organizzatori. Programma e laboratori mostrati sul sito prima della
          conferma ufficiale possono essere esempi in aggiornamento: fa fede la conferma degli
          organizzatori.
        </p>

        <h2 className="poster text-3xl">11. Modifiche a questi termini</h2>
        <p>
          Questi termini possono essere aggiornati; la versione valida è quella pubblicata su
          questa pagina, con la data di aggiornamento indicata in alto. Per domande scrivi a{" "}
          <DaCompletare>email di contatto reale e monitorata</DaCompletare>.
        </p>
      </section>
    </div>
  );
}
