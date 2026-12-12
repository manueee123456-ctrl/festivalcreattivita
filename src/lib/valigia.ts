/**
 * Valigia del partecipante: checklist di cosa portare, diversa per tema.
 * La spunta è salvata in localStorage (pagina /valigia).
 */

export type ValigiaItem = { id: string; testo: string };

export const VALIGIA_GENERALE: ValigiaItem[] = [
  { id: "acqua", testo: "Borraccia con acqua" },
  { id: "cappello", testo: "Cappellino per il sole" },
  { id: "crema", testo: "Crema solare" },
  { id: "merenda", testo: "Merenda (frutta o snack)" },
  { id: "zaino", testo: "Zainetto leggero" },
  { id: "scarpe", testo: "Scarpe comode per camminare e giocare" },
  { id: "kway", testo: "K-way o giacca leggera (se il tempo cambia)" },
  { id: "qr", testo: "QR del biglietto (sul telefono o stampato)" },
];

export const VALIGIA_PER_TEMA: Record<string, ValigiaItem[]> = {
  "Arte e Artigianato": [
    { id: "arte-grembiule", testo: "Grembiule o maglietta vecchia (ci si sporca!)" },
    { id: "arte-matita", testo: "Matita e quaderno per gli schizzi" },
    { id: "arte-sacchetto", testo: "Sacchetto per portare a casa il manufatto" },
  ],
  "Natura e Ambiente": [
    { id: "natura-binocolo", testo: "Binocolo (se ce l'hai)" },
    { id: "natura-lente", testo: "Lente d'ingrandimento" },
    { id: "natura-quaderno", testo: "Quaderno per appunti e disegni della natura" },
    { id: "natura-repellente", testo: "Repellente per zanzare" },
  ],
  Cucina: [
    { id: "cucina-grembiule", testo: "Grembiule da cucina" },
    { id: "cucina-capelli", testo: "Fascia o cuffia per i capelli" },
    { id: "cucina-contenitore", testo: "Contenitore con coperchio per portare a casa le preparazioni" },
    { id: "cucina-salvietta", testo: "Salvietta o strofinaccio" },
  ],
  "Teatro e Narrazione": [
    { id: "teatro-quaderno", testo: "Quaderno per scrivere la tua storia" },
    { id: "teatro-penna", testo: "Penna colorata preferita" },
    { id: "teatro-oggetto", testo: "Un piccolo oggetto che ti rappresenta (per i giochi teatrali)" },
  ],
  "Sport e Movimento": [
    { id: "sport-tuta", testo: "Tuta o abbigliamento sportivo" },
    { id: "sport-scarpe", testo: "Scarpe da ginnastica" },
    { id: "sport-asciugamano", testo: "Asciugamano piccolo" },
    { id: "sport-borraccia2", testo: "Borraccia grande (si suda!)" },
  ],
  "Evento speciale": [
    { id: "evento-coperta", testo: "Coperta o telo per sedersi sull'erba" },
    { id: "evento-felpa", testo: "Felpa per la sera" },
    { id: "evento-torcia", testo: "Torcia (per il rientro serale)" },
  ],
};

export const VALIGIA_TEMI = Object.keys(VALIGIA_PER_TEMA);
