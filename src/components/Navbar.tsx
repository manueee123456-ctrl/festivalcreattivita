"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { LOGO_FESTIVAL_DATA_URI } from "@/lib/logo-data";
import ThemeToggles from "@/components/ThemeToggles";
import { useMusic } from "@/components/MusicProvider";
import { Menu, Music, Pause, Play, Radio, X } from "lucide-react";
import { useAuthDialog } from "@/components/AuthDialog";

type Role = "user" | "admin" | "controllore" | "helper";
type Me = { id: number; nome: string; cognome: string; email: string; role: Role };

const STAFF: Role[] = ["admin", "controllore", "helper"];

export default function Navbar() {
  const [me, setMe] = useState<Me | null>(null);
  const [open, setOpen] = useState(false);
  const [radioNuovi, setRadioNuovi] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const musica = useMusic();
  const openAuth = useAuthDialog();

  useEffect(() => {
    const onAuth = () => {
      fetch("/api/auth/me").then((r) => (r.ok ? r.json() : null))
        .then((d) => setMe(d?.user ?? null)).catch(() => {});
    };
    window.addEventListener("creattivita:auth", onAuth);
    return () => window.removeEventListener("creattivita:auth", onAuth);
  }, []);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setMe(d?.user ?? null))
      .catch(() => setMe(null));
  }, [pathname]);

  // Notifica Staff Radio: se c'è un messaggio più recente dell'ultima visita alla radio.
  useEffect(() => {
    if (!me || !STAFF.includes(me.role)) {
      setRadioNuovi(false);
      return;
    }
    let stop = false;
    async function check() {
      try {
        const res = await fetch("/api/radio?latest=1");
        if (!res.ok) return;
        const data = await res.json();
        if (stop || !data.latestAt) return;
        const visto = localStorage.getItem("creattivita_radio_visto");
        setRadioNuovi(!visto || new Date(data.latestAt).getTime() > new Date(visto).getTime());
      } catch {
        /* radio non disponibile */
      }
    }
    check();
    const t = window.setInterval(check, 30000);
    return () => {
      stop = true;
      window.clearInterval(t);
    };
  }, [me, pathname]);

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setMe(null);
    router.push("/");
    router.refresh();
  }

  const link = "px-3 py-2.5 rounded-[4px] font-bold hover:bg-cielo/50 min-h-[44px] inline-flex items-center";
  const close = () => setOpen(false);
  const isStaff = me ? STAFF.includes(me.role) : false;
  const isController = me?.role === "admin" || me?.role === "controllore";
  return (
    <header className="sticky top-0 z-50 bg-crema/95 backdrop-blur border-b-2 border-inchiostro/15">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-3">
        <Link href="/" className="flex min-w-0 items-center gap-2" onClick={close}>
          <img src={LOGO_FESTIVAL_DATA_URI} alt="" width={40} height={40} className="h-11 w-11 shrink-0 rounded-[4px] bg-white object-contain" />
          <span className="min-w-0 leading-tight">
            <span className="poster block truncate text-[22px] sm:text-2xl">
              Festival <span className="text-danger">Creattività</span>
            </span>
            <span className="block truncate text-[11px] font-bold text-mare sm:text-xs">Miramare · Rimini · 2–4 settembre 2027</span>
          </span>
        </Link>

        <div className="flex items-center gap-1">
          {/* Musica accendi/spegni: presente su tutte le pagine, nella barra
              fissa, senza coprire contenuti o CTA. Niente autoplay. */}
          <button
            type="button"
            onClick={musica.toggle}
            aria-pressed={musica.inRiproduzione}
            aria-label={musica.inRiproduzione ? "Spegni la musica del festival" : "Accendi la musica del festival"}
            title={musica.errore ? "Musica non disponibile al momento" : musica.inRiproduzione ? "Musica accesa: tocca per spegnere" : "Musica spenta: tocca per accendere"}
            className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-[4px] px-3 py-2 text-sm font-extrabold transition-colors duration-150 ${
              musica.inRiproduzione ? "bg-danger text-white" : "bg-surface-raised text-inchiostro hover:bg-sabbia/60"
            }`}
          >
            <Music className="h-4 w-4 shrink-0" aria-hidden />
            <span className="hidden sm:inline">Musica</span>
            {musica.inRiproduzione ? <Pause className="h-4 w-4 shrink-0" aria-hidden /> : <Play className="h-4 w-4 shrink-0" aria-hidden />}
          </button>
          <ThemeToggles />
          <button
            className="btn-ghost !min-h-[44px] !min-w-[44px] !px-3 !py-2 lg:hidden"
            onClick={() => setOpen(!open)}
            aria-label={open ? "Chiudi menu" : "Apri menu"}
            aria-expanded={open}
          >
            {/* 6. Icon swap: l'icona del menu cambia con un pop */}
            <span key={open ? "chiudi" : "apri"} className="mi-pop-in inline-flex">
              {open ? <X className="h-5 w-5" aria-hidden /> : <Menu className="h-5 w-5" aria-hidden />}
            </span>
          </button>
        </div>

        <nav className={`${open ? "flex" : "hidden"} absolute left-0 right-0 top-full max-h-[calc(100dvh-64px)] flex-col items-stretch gap-1 overflow-y-auto border-b border-inchiostro/10 bg-crema p-4 shadow-lg lg:static lg:flex lg:max-h-none lg:flex-row lg:items-center lg:gap-1 lg:overflow-visible lg:border-0 lg:bg-transparent lg:p-0 lg:shadow-none`}>
          <Link className={link} href="/workshops" onClick={close}>Laboratori</Link>
          <Link className={link} href="/mappa" onClick={close}>Mappa</Link>
          <Link className={link} href="/#luoghi" onClick={close}>Luoghi</Link>
          <Link className={link} href="/#eventi" onClick={close}>Eventi speciali</Link>
          <Link className={link} href="/sponsor" onClick={close}>Sponsor</Link>
          <Link className={link} href="/diario" onClick={close}>Diario</Link>
          <Link className={link} href="/valigia" onClick={close}>Valigia</Link>
          {me ? (
            <>
              <span className="px-3 pt-3 text-xs font-bold uppercase tracking-wide text-inchiostro/70 lg:hidden">La tua area</span>
              <Link className={link} href="/mie-prenotazioni" onClick={close}>Le mie prenotazioni</Link>
              {isStaff && (
                <Link className={link} href="/radio" onClick={close}>
                  <Radio className="mr-1.5 h-4 w-4" aria-hidden /> Staff Radio
                  {radioNuovi && (
                    <span className="ml-1 inline-block h-2.5 w-2.5 rounded-[2px] bg-corallo" aria-label="Nuovi messaggi" title="Nuovi messaggi nella Staff Radio" />
                  )}
                </Link>
              )}
              {isController && <Link className={link} href="/controllore" onClick={close}>Controlli accessi</Link>}
              {me.role === "admin" && <Link className={link} href="/admin" onClick={close}>Admin</Link>}
              <span className="px-3 py-2 text-sm font-bold">Ciao, {me.nome}</span>
              <button className="btn-ghost !py-2" onClick={logout}>Esci</button>
            </>
          ) : (
            <>
              <button type="button" className="btn-ghost !py-2" onClick={() => { close(); openAuth("login"); }}>Accedi</button>
              <button type="button" className="btn-primary !py-2" onClick={() => { close(); openAuth("register"); }}>Iscriviti gratis</button>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
