import type { NewWorkshop } from "../db";

/**
 * Laboratori ed eventi di esempio del festival, 2–4 settembre 2027.
 * Anno di riferimento: 2027 (2 settembre 2027 = giovedì).
 * Date in ISO con fuso orario Europe/Rome (+02:00, ora legale).
 */
export const SEED_WORKSHOPS: NewWorkshop[] = [
  {
    titolo: "Mosaico: la mia tessera di Miramare",
    descrizione:
      "Creiamo insieme un mosaico collettivo con tessere colorate: ogni partecipante realizza la propria tessera e la unisce a quelle degli altri. Un'opera da zero, come gli antichi artigiani.",
    categoria: "Arte e Artigianato",
    luogo: "Parco Spina Verde",
    dataOra: "2027-09-02T10:00:00+02:00",
    postiTotali: 20,
    postiDisponibili: 20,
  },
  {
    titolo: "Antichi mestieri: il vasaio",
    descrizione:
      "Mani in argilla con un artigiano locale: tornio, forme e decorazioni. Ogni ragazzo porta a casa il proprio manufatto.",
    categoria: "Arte e Artigianato",
    luogo: "Scuola Agostino Di Duccio (Viale Parigi)",
    dataOra: "2027-09-02T15:00:00+02:00",
    postiTotali: 16,
    postiDisponibili: 16,
  },
  {
    titolo: "Esploratori del verde: il Parco Spina Verde",
    descrizione:
      "Esplorazione guidata del parco: piante, insetti e tracce degli animali. Impariamo a leggere il territorio osservandolo da vicino.",
    categoria: "Natura e Ambiente",
    luogo: "Parco Spina Verde",
    dataOra: "2027-09-02T10:30:00+02:00",
    postiTotali: 25,
    postiDisponibili: 25,
  },
  {
    titolo: "Orto in cassetta: seminiamo insieme",
    descrizione:
      "Ecologia pratica: seminiamo ortaggi e aromatiche in una cassetta di legno da portare a casa e curare. Compost, acqua e pazienza.",
    categoria: "Natura e Ambiente",
    luogo: "Parco Spina Verde",
    dataOra: "2027-09-03T10:00:00+02:00",
    postiTotali: 20,
    postiDisponibili: 20,
  },
  {
    titolo: "Mani in pasta: piadina e cappelletti",
    descrizione:
      "Laboratorio di cucina romagnola: impastiamo, tiriamo la sfoglia e prepariamo piadina e cappelletti. E alla fine si assaggia, ovviamente.",
    categoria: "Cucina",
    luogo: "Scuola Agostino Di Duccio (Viale Parigi)",
    dataOra: "2027-09-03T11:00:00+02:00",
    postiTotali: 18,
    postiDisponibili: 18,
  },
  {
    titolo: "Dolci di fine estate: biscotti decorati",
    descrizione:
      "Biscotti da decorare con glassa e fantasia: un laboratorio goloso per imparare dosi, tempi e un po' di pazienza in cucina.",
    categoria: "Cucina",
    luogo: "Scuola Agostino Di Duccio (Viale Parigi)",
    dataOra: "2027-09-04T10:00:00+02:00",
    postiTotali: 18,
    postiDisponibili: 18,
  },
  {
    titolo: "Teatro in piazza: raccontiamoci",
    descrizione:
      "Giochi teatrali, improvvisazione e narrazione di gruppo: ognuno porta una storia e insieme ne facciamo uno spettacolo.",
    categoria: "Teatro e Narrazione",
    luogo: "Parco Spina Verde",
    dataOra: "2027-09-03T16:00:00+02:00",
    postiTotali: 30,
    postiDisponibili: 30,
  },
  {
    titolo: "Storie di mare: laboratorio di narrazione",
    descrizione:
      "Il mare di Miramare diventa racconto: scriviamo e mettiamo in scena brevi storie nate dalle voci del quartiere.",
    categoria: "Teatro e Narrazione",
    luogo: "Parco del Mare (Lungomare)",
    dataOra: "2027-09-04T16:00:00+02:00",
    postiTotali: 25,
    postiDisponibili: 25,
  },
  {
    titolo: "Giochi di una volta in parco",
    descrizione:
      "Corsa nei sacchi, tiro alla fune, giochi di squadra: riscopriamo i giochi all'aperto di una volta, tutti insieme.",
    categoria: "Sport e Movimento",
    luogo: "Parco Spina Verde",
    dataOra: "2027-09-02T17:00:00+02:00",
    postiTotali: 40,
    postiDisponibili: 40,
  },
  {
    titolo: "Orienteering a Miramare",
    descrizione:
      "Una caccia al tesoro con mappa e bussola tra parco e lungomare: orientamento, squadra e gambe in movimento.",
    categoria: "Sport e Movimento",
    luogo: "Parco Spina Verde",
    dataOra: "2027-09-04T10:30:00+02:00",
    postiTotali: 30,
    postiDisponibili: 30,
  },
  {
    titolo: "Cinema sotto le stelle: «Solo cose belle»",
    descrizione:
      "Proiezione serale all'aperto del film «Solo cose belle». Porta una coperta e siediti sull'erba: il cinema è gratis per tutti.",
    categoria: "Evento speciale",
    luogo: "Parco del Mare (Lungomare)",
    dataOra: "2027-09-03T21:00:00+02:00",
    postiTotali: 200,
    postiDisponibili: 200,
  },
  {
    titolo: "Flash Mob per la pace",
    descrizione:
      "Camminata collettiva aperta a tutto il quartiere, dal Parco Spina Verde fino al Parco del Mare, con musica, cartelli e un grande abbraccio finale. Nessuna prenotazione obbligatoria, ma iscriviti per ricevere gli aggiornamenti.",
    categoria: "Evento speciale",
    luogo: "Parco Spina Verde",
    dataOra: "2027-09-04T18:00:00+02:00",
    postiTotali: 300,
    postiDisponibili: 300,
  },
];

export const ADMIN_EMAIL = "manuel.magnani29@gmail.com";
// Niente password in chiaro qui: la password admin arriva solo da
// ADMIN_PASSWORD in .env.local (obbligatoria per lo script di seed).
export const ADMIN_NOME = "Manuel";
export const ADMIN_COGNOME = "Magnani";
