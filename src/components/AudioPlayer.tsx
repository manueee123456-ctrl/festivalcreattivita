"use client";

import { Pause, Play, Volume2 } from "lucide-react";
import { AUDIO_TRACKS, type AudioTrack } from "@/lib/tracks";
import { useMusic } from "@/components/MusicProvider";

export { AUDIO_TRACKS };

/**
 * Sezione musica della home: stesse tracce del pulsante Musica presente su
 * tutte le pagine (MusicProvider nel layout). Un solo audio per tutto il
 * sito: avviare una traccia qui e navigare altrove non la interrompe, e il
 * pulsante nella barra fissa la mette in pausa ovunque. Nessun autoplay.
 * Traccia piano unificata: "Classical vibes 2" di Grigoriy Nuzhny.
 */
function Track({ track }: { track: AudioTrack }) {
  const { tracciaCorrente, inRiproduzione, errore, volume, playTrack, pause, setVolume } = useMusic();
  const attiva = tracciaCorrente === track.n && inRiproduzione;
  const mancante = tracciaCorrente === track.n && errore;

  return (
    <div className="card !p-4">
      <p className="font-bold">
        {track.titolo} <span className="font-normal text-inchiostro/70">· {track.durata}</span>
      </p>
      <p className="mt-1 text-sm text-inchiostro/70">
        di {track.autore} — {track.descrizione}
      </p>
      {mancante ? (
        <p className="mt-3 rounded-[4px] bg-sole/30 px-3 py-2 text-sm font-bold text-[#123240]" role="status">
          File audio non disponibile al momento.
        </p>
      ) : (
        <div className="mt-3 flex items-center gap-3">
          <button
            type="button"
            onClick={attiva ? pause : () => playTrack(track.n)}
            aria-label={attiva ? `Metti in pausa ${track.titolo}` : `Ascolta ${track.titolo}`}
            aria-pressed={attiva}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[4px] bg-danger text-xl text-white shadow-[3px_3px_0_rgba(18,50,64,0.35)] transition-transform duration-150 hover:scale-105"
          >
            {attiva ? <Pause className="h-5 w-5" aria-hidden /> : <Play className="h-5 w-5" aria-hidden />}
          </button>
          <label className="flex flex-1 items-center gap-2 text-sm font-bold text-inchiostro/70">
            <Volume2 className="h-5 w-5 shrink-0" aria-hidden />
            <span className="sr-only">Volume musica</span>
            <input
              type="range"
              min={0}
              max={100}
              value={Math.round(volume * 100)}
              onChange={(e) => setVolume(Number(e.target.value) / 100)}
              className="w-full accent-[#0D7A86]"
              aria-label="Volume musica"
            />
          </label>
        </div>
      )}
    </div>
  );
}

export default function AudioPlayer() {
  return (
    <div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {AUDIO_TRACKS.map((t) => (
          <Track key={t.n} track={t} />
        ))}
      </div>
      <details className="mt-4 rounded-[4px] border-2 border-inchiostro/10 bg-surface-raised px-4 py-3 text-sm">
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
