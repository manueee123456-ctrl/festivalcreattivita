import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Pagina non trovata — Creattività" };
import { Compass } from "lucide-react";

/** Pagina 404 personalizzata. */
export default function NotFound() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-16 text-center">
      <span className="tile mx-auto flex h-20 w-20 rotate-[8deg] items-center justify-center bg-corallo" aria-hidden="true">
        <Compass className="h-10 w-10 text-[#123240]" />
      </span>
      <p className="poster mt-6 text-7xl text-danger">404</p>
      <h1 className="poster mt-4 text-5xl sm:text-6xl">Pagina non trovata</h1>
      <p className="mt-2 text-inchiostro/75">
        Questa pagina non esiste (o è stata spostata). Forse stavi cercando un laboratorio,
        la mappa o i laboratori del festival?
      </p>
      <div className="mt-6 flex flex-col justify-center gap-2 sm:flex-row">
        <Link href="/" className="btn-primary">Torna alla home →</Link>
        <Link href="/workshops" className="btn-ghost">Sfoglia i laboratori</Link>
        <Link href="/mappa" className="btn-ghost">Mappa e indicazioni</Link>
        <Link href="/workshops" className="btn-secondary">Prenota un laboratorio</Link>
      </div>
    </div>
  );
}
