"use client";

import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from "react";

/**
 * 17. Toast open/close — notifiche di conferma ed errore.
 * useToast() è disponibile in tutte le pagine (il provider è nel layout).
 * Apertura: slide-in + pop; chiusura: fade/slide-out, anche con la X.
 * Con prefers-reduced-motion le animazioni sono annullate dal CSS globale.
 */
export type ToastKind = "ok" | "err" | "info";

type ToastItem = { id: number; kind: ToastKind; text: string; closing: boolean };

type ToastApi = {
  toast: (text: string, kind?: ToastKind) => void;
  ok: (text: string) => void;
  err: (text: string) => void;
};

const ToastContext = createContext<ToastApi | null>(null);

export function useToast(): ToastApi {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast va usato dentro <ToastProvider>");
  return ctx;
}

const KIND_STYLE: Record<ToastKind, string> = {
  ok: "bg-foglia text-white",
  err: "bg-danger text-white",
  info: "bg-mare text-white",
};

const KIND_ICON: Record<ToastKind, string> = { ok: "", err: "!", info: "i" };

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const nextId = useRef(1);

  const dismiss = useCallback((id: number) => {
    setToasts((list) => list.map((t) => (t.id === id ? { ...t, closing: true } : t)));
    window.setTimeout(() => setToasts((list) => list.filter((t) => t.id !== id)), 240);
  }, []);

  const toast = useCallback(
    (text: string, kind: ToastKind = "info") => {
      const id = nextId.current++;
      setToasts((list) => [...list.slice(-2), { id, kind, text, closing: false }]);
      window.setTimeout(() => dismiss(id), 4200);
    },
    [dismiss]
  );

  const api: ToastApi = {
    toast,
    ok: (text: string) => toast(text, "ok"),
    err: (text: string) => toast(text, "err"),
  };

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div
        className="pointer-events-none fixed bottom-4 left-1/2 z-[100] flex w-[calc(100%-2rem)] max-w-md -translate-x-1/2 flex-col items-center gap-2"
        aria-live="polite"
      >
        {toasts.map((t) => (
          <div
            key={t.id}
            role="status"
            className={`pointer-events-auto flex w-full items-center gap-3 rounded-2xl px-4 py-3 font-bold shadow-xl ${
              t.closing ? "mi-toast-out" : "mi-toast-in"
            } ${KIND_STYLE[t.kind]}`}
          >
            <span
              aria-hidden
              className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/25 text-sm"
            >
              {KIND_ICON[t.kind]}
            </span>
            <span className="flex-1 text-sm leading-snug">{t.text}</span>
            <button
              type="button"
              onClick={() => dismiss(t.id)}
              aria-label="Chiudi notifica"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-lg font-extrabold text-white hover:bg-white/20"
            >
              <span aria-hidden="true">×</span>
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
