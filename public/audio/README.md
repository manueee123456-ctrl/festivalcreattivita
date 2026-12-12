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

Il player (`src/components/AudioPlayer.tsx`) ha play/pausa e volume per ogni
traccia, una sola traccia alla volta, e la voce "Crediti musicali".
Nessun autoplay: la riproduzione parte solo se l'utente preme play.
