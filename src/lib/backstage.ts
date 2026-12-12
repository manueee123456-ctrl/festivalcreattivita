/**
 * Backstage segreto: enigma a 5 passaggi (pagina /backstage).
 * Le risposte sono normalizzate (minuscole, senza accenti e spazi extra).
 * È un gioco, non una misura di sicurezza: le risposte sono nel codice.
 */

export type EnigmaStep = {
  domanda: string;
  suggerimento: string;
  risposte: string[]; // risposte accettate (già normalizzate)
};

function norm(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9 ]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function checkRisposta(step: EnigmaStep, risposta: string): boolean {
  return step.risposte.includes(norm(risposta));
}

export const ENIGMA_STEPS: EnigmaStep[] = [
  {
    domanda:
      "Sono gialla come il sole di Miramare, si mangia arrotolata con squacquerone e rucola. Cosa sono?",
    suggerimento: "Si prepara nei laboratori di cucina romagnola del festival.",
    risposte: ["piadina", "la piadina", "piada"],
  },
  {
    domanda: "Quanti giorni dura il festival Creattività?",
    suggerimento: "Dal 2 al 4 settembre 2027.",
    risposte: ["3", "tre"],
  },
  {
    domanda: "Quale mare bagna la spiaggia di Miramare?",
    suggerimento: "È il mare della costa romagnola.",
    risposte: ["adriatico", "mare adriatico", "l adriatico"],
  },
  {
    domanda:
      "Con tante piccole tessere colorate si compone un'opera: come si chiama questa arte antica, protagonista di un laboratorio del festival?",
    suggerimento: "Ogni partecipante realizza la propria tessera.",
    risposte: ["mosaico", "il mosaico"],
  },
  {
    domanda: "Completa il motto del festival: «Imparare…»",
    suggerimento: "È scritto a caratteri cubitali sulla home del sito.",
    risposte: ["facendo", "imparare facendo"],
  },
];

export const BACKSTAGE_SEGRETTO = {
  titolo: "🎉 Backstage sbloccato!",
  testo: "Complimenti, hai risolto l'enigma! Ecco il dietro le quinte di Creattività: il festival nasce dai volontari civici Ci.Vi.Vo., dalla Scuola Di Duccio e dagli artigiani di Miramare, che per mesi preparano materiali, prove e sorprese. Il 4 settembre, dopo il Flash Mob per la pace, tutto lo staff si ritrova al Parco del Mare per un saluto collettivo: sei invitato/a anche tu. Grazie per aver giocato — ora goditi il festival da protagonista!",
};
