"use client";

import { createContext, useCallback, useContext, useRef, useState } from "react";
import { AUDIO_TRACKS } from "@/lib/tracks";

/**
 * Player musicale unico per tutto il sito (richiesta Manuel 2026-12-13:
 * musica attiva/disponibile con pulsante accendi/spegni dappertutto).
 * Vive nel layout: navigando tra le pagine la musica non si resetta.
 * Nessun autoplay: parte solo al tocco dell'utente sul pulsante Musica
 * nella barra fissa o su una traccia nella sezione musica della home.
 * A fine traccia passa alla successiva della playlist; se un file non è
 * disponibile (mp3 non ancora caricati sul sito live) si ferma con grazia
 * e segnala l'errore, senza rompere la pagina.
 */
interface MusicState {
  /** Numero traccia corrente (1-4), null se mai avviata. */
  tracciaCorrente: number | null;
  inRiproduzione: boolean;
  /** True se l'ultimo file richiesto non era disponibile. */
  errore: boolean;
  volume: number;
  /** Accendi/spegni: avvia la playlist o mette in pausa. */
  toggle: () => void;
  playTrack: (n: number) => void;
  pause: () => void;
  setVolume: (v: number) => void;
}

const MusicContext = createContext<MusicState | null>(null);

export function useMusic(): MusicState {
  const ctx = useContext(MusicContext);
  if (!ctx) throw new Error("useMusic va usato dentro MusicProvider");
  return ctx;
}

export default function MusicProvider({ children }: { children: React.ReactNode }) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [tracciaCorrente, setTracciaCorrente] = useState<number | null>(null);
  const [inRiproduzione, setInRiproduzione] = useState(false);
  const [errore, setErrore] = useState(false);
  const [volume, setVolumeState] = useState(0.7);

  const playTrack = useCallback((n: number) => {
    const audio = audioRef.current;
    const track = AUDIO_TRACKS.find((t) => t.n === n) ?? AUDIO_TRACKS[0];
    if (!audio) return;
    setErrore(false);
    if (audio.dataset.track !== String(track.n)) {
      audio.src = track.file;
      audio.dataset.track = String(track.n);
    }
    setTracciaCorrente(track.n);
    audio
      .play()
      .then(() => setInRiproduzione(true))
      .catch(() => {
        setInRiproduzione(false);
        setErrore(true);
      });
  }, []);

  const pause = useCallback(() => {
    audioRef.current?.pause();
    setInRiproduzione(false);
  }, []);

  const toggle = useCallback(() => {
    if (inRiproduzione) pause();
    else playTrack(tracciaCorrente ?? AUDIO_TRACKS[0].n);
  }, [inRiproduzione, pause, playTrack, tracciaCorrente]);

  const setVolume = useCallback((v: number) => {
    setVolumeState(v);
    if (audioRef.current) audioRef.current.volume = v;
  }, []);

  const onEnded = useCallback(() => {
    const idx = AUDIO_TRACKS.findIndex((t) => t.n === tracciaCorrente);
    const next = AUDIO_TRACKS[(idx + 1) % AUDIO_TRACKS.length];
    playTrack(next.n);
  }, [playTrack, tracciaCorrente]);

  return (
    <MusicContext.Provider
      value={{ tracciaCorrente, inRiproduzione, errore, volume, toggle, playTrack, pause, setVolume }}
    >
      {children}
      <audio
        ref={audioRef}
        preload="none"
        onEnded={onEnded}
        onError={() => {
          setInRiproduzione(false);
          setErrore(true);
        }}
        aria-hidden="true"
      />
    </MusicContext.Provider>
  );
}
