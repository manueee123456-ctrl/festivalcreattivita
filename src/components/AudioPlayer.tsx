"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play, Volume2 } from "lucide-react";

/**
 * Musica del festival — scelta di Manuel (2026-12-12): solo tracce NON troppo
 * spinte, 4 in tutto, da Mixkit (Mixkit License: gratuite, anche per uso
 * commerciale; attribuzione non richiesta, ma i crediti sono riportati qui
 * sotto comunque). File MP3 reali in public/audio/, scaricati dalle pagine
 * ufficiali Mixkit. Nessun autoplay: la riproduzione parte solo se l'utente
 * preme play.
 *
 * 1. "Feeling Happy" — Ahjay Stelino, 2:28
 *    https://mixkit.co/free-stock-music/children/
 * 2. "Let's Play Africa" — Michael Ramir C., 1:54
 *    https://mixkit.co/free-stock-music/discover/africa/
 * 3. "One More Dance" — Arulo, 1:40
 *    https://mixkit.co/free-stock-music/pop/
 * 4. "Classical vibes 2" — Grigoriy Nuzhny, 1:53 (piano calmo e speranzoso)
 *    https://mixkit.co/free-stock-music/discover/calm-piano/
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
];

function Track({
  track,
  inRiproduzione,
  onPlay,
  onStop,
}: {
  track: (typeof AUDIO_TRACKS)[number];
  inRiproduzione: boolean;
  onPlay: () => void;
  onStop: () => void;
}) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [volume, setVolume] = useState(0.7);
  const [mancante, setMancante] = useState(false);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = volume;
    if (inRiproduzione) {
      audio.play().catch(() => onStop());
    } else {
      audio.pause();
    }
  }, [inRiproduzione, volume, onStop]);

  return (
    <div className="card !p-4">
      <p className="font-bold">
        {track.titolo} <span className="font-normal text-inchiostro/70">· {track.durata}</span>
      </p>
      <p className="mt-1 text-sm text-inchiostro/70">
        di {track.autore} — {track.descrizione}
      </p>
      {mancante ? (
        <p className="mt-3 rounded-2xl bg-sole/20 px-3 py-2 text-sm font-bold text-inchiostro/70">
          File audio non disponibile al momento.
        </p>
      ) : (
        <div className="mt-3 flex items-center gap-3">
          <audio ref={audioRef} preload="none" src={track.file} onError={() => setMancante(true)} onEnded={onStop} />
          <button
            type="button"
            onClick={inRiproduzione ? onStop : onPlay}
            aria-label={inRiproduzione ? `Metti in pausa ${track.titolo}` : `Ascolta ${track.titolo}`}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-danger text-xl text-white transition-transform duration-150 hover:scale-105"
          >
            {inRiproduzione ? <Pause className="h-5 w-5" aria-hidden /> : <Play className="h-5 w-5" aria-hidden />}
          </button>
          <label className="flex flex-1 items-center gap-2 text-sm font-bold text-inchiostro/70">
            <Volume2 className="h-5 w-5 shrink-0" aria-hidden />
            <span className="sr-only">Volume di {track.titolo}</span>
            <input
              type="range"
              min={0}
              max={100}
              value={Math.round(volume * 100)}
              onChange={(e) => setVolume(Number(e.target.value) / 100)}
              className="w-full accent-[#0D7A86]"
              aria-label={`Volume di ${track.titolo}`}
            />
          </label>
        </div>
      )}
    </div>
  );
}

export default function AudioPlayer() {
  const [inRiproduzione, setInRiproduzione] = useState<number | null>(null);

  return (
    <div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {AUDIO_TRACKS.map((t) => (
          <Track
            key={t.n}
            track={t}
            inRiproduzione={inRiproduzione === t.n}
            onPlay={() => setInRiproduzione(t.n)}
            onStop={() => setInRiproduzione((corrente) => (corrente === t.n ? null : corrente))}
          />
        ))}
      </div>
      <details className="mt-4 rounded-2xl bg-sabbia/40 px-4 py-3 text-sm">
        <summary className="cursor-pointer font-bold">Crediti musicali</summary>
        <ul className="mt-2 space-y-1 text-inchiostro/80">
          {AUDIO_TRACKS.map((t) => (
            <li key={t.n}>
              “{t.titolo}” — {t.autore} ({t.durata}), da{" "}
              <a href={t.fonte} target="_blank" rel="noopener noreferrer" className="underline">
                Mixkit
              </a>
              . Licenza Mixkit (gratuita, anche per uso commerciale; attribuzione non richiesta).
            </li>
          ))}
        </ul>
      </details>
    </div>
  );
}
