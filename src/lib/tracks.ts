/**
 * Musica del festival — scelta di Manuel (2026-12-12): solo tracce NON troppo
 * spinte, 4 in tutto, da Mixkit (Mixkit License: gratuite, anche per uso
 * commerciale; attribuzione non richiesta, ma i crediti sono riportati nel
 * player comunque). File MP3 reali in public/audio/, scaricati dalle pagine
 * ufficiali Mixkit. Nessun autoplay: la riproduzione parte solo se l'utente
 * preme play sul pulsante Musica, presente su tutte le pagine.
 *
 * Traccia piano unificata (2026-12-13): Manuel ha detto "quella migliore"
 * tra "Classical 3" di Jonny S. (demo) e "Classical vibes 2" di Grigoriy
 * Nuzhny (sorgente). Scelta del coordinatore: "Classical vibes 2" ovunque
 * (sito, demo, app), perché l'mp3 è già pronto per l'upload e coerente con
 * le altre tre tracce Mixkit varie e non troppo spinte.
 */
export const AUDIO_TRACKS = [
  {
    n: 1,
    titolo: "Feeling Happy",
    autore: "Ahjay Stelino",
    file: "/audio/feeling-happy-ahjay-stelino.mp3",
    durata: "2:28",
    descrizione: "Pop allegro per bambini — la sigla dei laboratori.",
    fonte: "https://mixkit.co/free-stock-music/children/",
  },
  {
    n: 2,
    titolo: "Let's Play Africa",
    autore: "Michael Ramir C.",
    file: "/audio/lets-play-africa-michael-ramir.mp3",
    durata: "1:54",
    descrizione: "World, chitarra e ottoni — per danza, cucina e giochi.",
    fonte: "https://mixkit.co/free-stock-music/discover/africa/",
  },
  {
    n: 3,
    titolo: "One More Dance",
    autore: "Arulo",
    file: "/audio/one-more-dance-arulo.mp3",
    durata: "1:40",
    descrizione: "Pop dance moderato — per la festa e i momenti di movimento.",
    fonte: "https://mixkit.co/free-stock-music/pop/",
  },
  {
    n: 4,
    titolo: "Classical vibes 2",
    autore: "Grigoriy Nuzhny",
    file: "/audio/classical-vibes-2-grigoriy-nuzhny.mp3",
    durata: "1:53",
    descrizione: "Piano calmo e speranzoso — per lettura, teatro e la sera.",
    fonte: "https://mixkit.co/free-stock-music/discover/calm-piano/",
  },
] as const;

export type AudioTrack = (typeof AUDIO_TRACKS)[number];
