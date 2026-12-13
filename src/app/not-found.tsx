import Link from "next/link";
import { Compass } from "lucide-react";

/** Pagina 404 personalizzata. */
export default function NotFound() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-16 text-center">
      <Compass className="mx-auto h-16 w-16 text-mare" aria-hidden />
      <h1 className="mt-4 font-display text-4xl font-bold">Pagina non trovata</h1>
      <p className="mt-2 text-inchiostro/70">
        Questa pagina non esiste (o è stata spostata). Forse stavi cercando un laboratorio,
        la mappa o il diario del festival?
      </p>
      <div className="mt-6 flex flex-col justify-center gap-2 sm:flex-row">
        <Link href="/" className="btn-primary">Torna alla home →</Link>
        <Link href="/workshops" className="btn-ghost">Sfoglia i laboratori</Link>
        <Link href="/mappa" className="btn-ghost">Mappa e indicazioni</Link>
      </div>
    </div>
  );
}
