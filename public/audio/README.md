# Tracce audio del festival

Scelta di Manuel (2026-12-12): solo tracce NON troppo spinte, 4 in tutto,
da Mixkit (Mixkit License: gratuite, anche per uso commerciale; attribuzione
non richiesta, ma i crediti sono riportati nel player). File reali, scaricati
dalle pagine ufficiali Mixkit (asset `assets.mixkit.co` indicati nelle
schede delle tracce):

- `feeling-happy-ahjay-stelino.mp3` — "Feeling Happy" di Ahjay Stelino, 2:28
  (pop allegro per bambini) — https://mixkit.co/free-stock-music/children/
- `lets-play-africa-michael-ramir.mp3` — "Let's Play Africa" di Michael Ramir C., 1:54
  (world) — https://mixkit.co/free-stock-music/discover/africa/
- `one-more-dance-arulo.mp3` — "One More Dance" di Arulo, 1:40
  (pop dance moderato) — https://mixkit.co/free-stock-music/pop/
- `classical-vibes-2-grigoriy-nuzhny.mp3` — "Classical vibes 2" di Grigoriy Nuzhny, 1:53
  (piano calmo e speranzoso) — https://mixkit.co/free-stock-music/discover/calm-piano/

Durate verificate con ffprobe: 2:28, 1:54, 1:40, 1:53 — corrispondono ai
dati Mixkit.

Traccia piano unificata (2026-12-13): Manuel ha detto "quella migliore"
tra "Classical 3" di Jonny S. (demo) e "Classical vibes 2" di Grigoriy
Nuzhny (sorgente). Scelta del coordinatore: "Classical vibes 2" ovunque
(sito, demo, app), mp3 già pronto e coerente con le altre tre tracce.

Player unico per tutto il sito (`src/components/MusicProvider.tsx`, nel
layout): pulsante "Musica" accendi/spegni nella barra fissa, presente su
tutte le pagine, senza coprire contenuti o CTA. La sezione musica della
home (`src/components/AudioPlayer.tsx`) usa lo stesso player: una sola
traccia alla volta, a fine traccia passa alla successiva, volume condiviso,
voce "Crediti musicali". Navigando tra le pagine la musica non si resetta.
Nessun autoplay: la riproduzione parte solo se l'utente preme play.
Se un mp3 non è ancora sul sito live, il player si ferma con grazia e
segnala "File audio non disponibile al momento".

I 4 mp3 sono binari: sul sito live vanno caricati da GitHub web in
`public/audio/` con questi nomi esatti, perché il push snapshot del
coordinatore accetta solo file di testo.
