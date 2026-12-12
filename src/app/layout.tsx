import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { ToastProvider } from "@/components/interactions/Toast";
import ThemeProvider from "@/components/ThemeProvider";
import CookieBanner from "@/components/CookieBanner";
import PromoModal from "@/components/PromoModal";
import SupportBanner from "@/components/SupportBanner";

/**
 * Verifica Google Search Console: si attiva impostando
 * NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION in .env.local con il codice
 * fornito da Search Console (meta tag). Niente Google Analytics né
 * altri analytics: indicizzazione SÌ, tracciamento NO.
 */
const googleVerification = process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION;

export const metadata: Metadata = {
  title: "Creattività — Festival della Didattica Creativa | Miramare (Rimini)",
  description:
    "Festival gratuito di 3 giorni a Miramare (Rimini), 2–4 settembre 2027: laboratori pratici, arte, natura, cucina, teatro e sport per ragazze e ragazzi dai 10 ai 14 anni e famiglie. Imparare facendo.",
  openGraph: {
    title: "Creattività — Festival della Didattica Creativa",
    description: "2–4 settembre 2027 · Miramare (Rimini) · Gratuito · Imparare facendo",
    type: "website",
  },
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
const THEME_BOOT_SCRIPT = `(function(){try{
var t=localStorage.getItem("creattivita_tema");
var noanim=localStorage.getItem("creattivita_noanim");
if(t==="scuro"||(t===null&&window.matchMedia("(prefers-color-scheme: dark)").matches)){document.documentElement.classList.add("dark")}
if(noanim==="1"||window.matchMedia("(prefers-reduced-motion: reduce)").matches){document.documentElement.classList.add("no-anim")}
}catch(e){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="it">
      <body className="overflow-x-clip">
        <script dangerouslySetInnerHTML={{ __html: THEME_BOOT_SCRIPT }} />
        <div className="sea-bar h-2 w-full" aria-hidden="true" />
        <ToastProvider>
          <ThemeProvider>
            <Navbar />
            <main className="min-h-[70vh] overflow-x-clip">{children}</main>
            <SupportBanner />
            <Footer />
            <CookieBanner />
            <PromoModal />
          </ThemeProvider>
        </ToastProvider>
      </body>
    </html>
  );
}
