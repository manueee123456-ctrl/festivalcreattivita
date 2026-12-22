import type { Metadata, Viewport } from "next";
import { Anton, Archivo } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { ToastProvider } from "@/components/interactions/Toast";
import ThemeProvider from "@/components/ThemeProvider";
import CookieBanner from "@/components/CookieBanner";
import PromoStrip from "@/components/PromoStrip";
import SupportBanner from "@/components/SupportBanner";
import MusicProvider from "@/components/MusicProvider";
import PosterAnimations from "@/components/PosterAnimations";
import AuthProvider from "@/components/AuthDialog";

/**
 * Verifica Google Search Console: si attiva impostando
 * NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION in .env.local con il codice
 * fornito da Search Console (meta tag). Niente Google Analytics né
 * altri analytics: indicizzazione SÌ, tracciamento NO.
 */
const googleVerification = process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION;

/**
 * Tipografia poster del redesign 19/12 ("manifesto sul lungomare"):
 * Anton condensato per titoli/date/numeri grandi, Archivo grottesco
 * leggibile per testo e dati pratici. Caricati con next/font (self-hosted
 * da Next, niente CDN runtime). Sostituiscono Fredoka/Nunito, troppo
 * arrotondati/infantili per ragazzi di 10-14 anni.
 */
const fontDisplay = Anton({ subsets: ["latin"], weight: ["400"], variable: "--font-display", display: "swap" });
const fontSans = Archivo({ subsets: ["latin"], weight: ["400", "700", "800"], variable: "--font-sans", display: "swap" });

/** Zoom mai disabilitato: niente user-scalable=no (accessibilità). */
export const viewport: Viewport = { width: "device-width", initialScale: 1 };

export const metadata: Metadata = {
  title: "Creattività — Festival della Didattica Creativa | Miramare (Rimini)",
  description:
    "Festival gratuito di 3 giorni a Miramare (Rimini), 2–4 settembre 2027: laboratori pratici, arte, natura, cucina, teatro e sport per ragazze e ragazzi dai 10 ai 14 anni e famiglie. Imparare facendo.",
  openGraph: {
    title: "Festival Creattività — Didattica Creativa",
    description: "2–4 settembre 2027 · Miramare (Rimini) · Gratuito · Imparare facendo",
    type: "website",
    images: [{ url: "/og-image.jpg", width: 1200, height: 630, alt: "Logo FDC Festival Creattività — Didattica Creativa" }],
  },
  twitter: { card: "summary_large_image", images: ["/og-image.jpg"] },
  ...(googleVerification
    ? { verification: { google: googleVerification } }
    : {}),
};

/**
 * Script inline prima del rendering: applica subito modalità scura e
 * disattivazione animazioni dalle preferenze salvate (evita il flash
 * del tema chiaro) e rispetta prefers-reduced-motion di sistema.
 * Non carica nulla da terze parti e non traccia.
 */
const THEME_BOOT_SCRIPT = `(function(){try{document.documentElement.classList.add("js");
var t=localStorage.getItem("creattivita_tema");
var noanim=localStorage.getItem("creattivita_noanim");
if(t==="scuro"||(t===null&&window.matchMedia("(prefers-color-scheme: dark)").matches)){document.documentElement.classList.add("dark")}
if(noanim==="1"||window.matchMedia("(prefers-reduced-motion: reduce)").matches){document.documentElement.classList.add("no-anim")}
}catch(e){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="it" className={`${fontDisplay.variable} ${fontSans.variable}`} suppressHydrationWarning>
      <body className="overflow-x-clip">
        <script dangerouslySetInnerHTML={{ __html: THEME_BOOT_SCRIPT }} />
        <a href="#contenuto" className="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-[100] focus:rounded-[4px] focus:bg-sole focus:px-4 focus:py-3 focus:font-extrabold focus:text-[#123240]">Salta al contenuto</a>
        <div className="sea-bar h-2 w-full" aria-hidden="true" />
        <ToastProvider>
          <ThemeProvider>
            <MusicProvider>
              <AuthProvider>
              <Navbar />
              <PromoStrip />
              <main id="contenuto" tabIndex={-1} className="min-h-[70vh] overflow-x-clip">{children}</main>
              <PosterAnimations />
              <SupportBanner />
              <Footer />
              <CookieBanner />
              </AuthProvider>
            </MusicProvider>
          </ThemeProvider>
        </ToastProvider>
      </body>
    </html>
  );
}
