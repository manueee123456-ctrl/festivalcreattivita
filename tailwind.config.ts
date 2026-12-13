import type { Config } from "tailwindcss";

const config: Config = {
  // Modalità scura guidata dalla classe `dark` su <html> (pulsante in navbar).
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Palette mediterranea — mare di Rimini, vivace ma non arcobaleno.
        // Al massimo 2-3 colori per sezione, mai tutti insieme in sequenza.
        // Giallo sole = unico accento caldo; corallo = secondo accento.
        // I valori base arrivano da variabili CSS (--c-* come triplette RGB)
        // così l'admin può personalizzare i colori dal pannello (Impostazioni
        // → Aspetto) e la modalità scura può ridefinirli. Gli opacity modifier
        // di Tailwind (es. bg-mare/10) funzionano grazie a <alpha-value>.
        sole: "rgb(var(--c-sole) / <alpha-value>)",
        corallo: "rgb(var(--c-corallo) / <alpha-value>)",
        arancio: "rgb(var(--c-arancio) / <alpha-value>)",
        mare: "rgb(var(--c-mare) / <alpha-value>)",
        turchese: "rgb(var(--c-turchese) / <alpha-value>)",
        cielo: "rgb(var(--c-cielo) / <alpha-value>)",
        sabbia: "rgb(var(--c-sabbia) / <alpha-value>)",
        foglia: "rgb(var(--c-foglia) / <alpha-value>)",
        inchiostro: "rgb(var(--c-inchiostro) / <alpha-value>)",
        crema: "rgb(var(--c-crema) / <alpha-value>)",
        // Scale primitive (skill scale-palette, costruite a mano: tinta e
        // saturazione costanti, solo luminosità variabile; 500 = base).
        // I toni 700 sono i "sicuri per il testo bianco" (audit PALETTE.md).
        "mare-50": "#ECF8FD", "mare-100": "#DAF1FB", "mare-200": "#BAE5F8",
        "mare-300": "#90D6F4", "mare-400": "#58C1EE", "mare-600": "#148EC2",
        "mare-700": "#0F6C94", "mare-800": "#0B516F", "mare-900": "#08364A",
        "turchese-50": "#EDFCFD", "turchese-100": "#DBF8FA", "turchese-200": "#BBF2F6",
        "turchese-300": "#93EAF1", "turchese-400": "#5CE0EA", "turchese-600": "#18B1BE",
        "turchese-700": "#0D7A86", "turchese-800": "#0E656C", "turchese-900": "#094448",
        "corallo-50": "#FFEEEB", "corallo-100": "#FFDED6", "corallo-200": "#FFC0B2",
        "corallo-300": "#FF9B85", "corallo-400": "#FF6947", "corallo-600": "#D62700",
        "corallo-700": "#B4432A", "corallo-800": "#7A1600", "corallo-900": "#520F00",
        "arancio-50": "#FDF0ED", "arancio-100": "#FBE1DB", "arancio-200": "#F7C6BB",
        "arancio-300": "#F2A492", "arancio-400": "#EC765B", "arancio-600": "#BF3617",
        "arancio-700": "#922911", "arancio-800": "#6D1F0D", "arancio-900": "#491509",
        "sole-50": "#FFF9EB", "sole-100": "#FFF3D6", "sole-200": "#FFE8B2",
        "sole-300": "#FFDA85", "sole-400": "#FFC847", "sole-600": "#D69600",
        "sole-700": "#A37200", "sole-800": "#7A5600", "sole-900": "#523900",
        "foglia-50": "#F2F7F4", "foglia-100": "#E5F0E9", "foglia-200": "#CFE2D5",
        "foglia-300": "#B2D1BC", "foglia-400": "#8CBA9A", "foglia-600": "#508660",
        "foglia-700": "#3D6649", "foglia-800": "#2E4D37", "foglia-900": "#1E3325",
        // Token semantici (skill build-color-system, Strategia A).
        // Ruolo x stato: brand / accent / danger / success / neutral.
        brand: "rgb(var(--t-brand) / <alpha-value>)",
        "brand-hover": "rgb(var(--t-brand-hover) / <alpha-value>)",
        "brand-active": "rgb(var(--t-brand-active) / <alpha-value>)",
        accent: "rgb(var(--t-accent) / <alpha-value>)",
        danger: "rgb(var(--t-danger) / <alpha-value>)",
        "danger-hover": "rgb(var(--t-danger-hover) / <alpha-value>)",
        success: "rgb(var(--t-success) / <alpha-value>)",
        "success-hover": "rgb(var(--t-success-hover) / <alpha-value>)",
        // Surface x content.
        surface: "rgb(var(--t-surface) / <alpha-value>)",
        "surface-raised": "rgb(var(--t-surface-raised) / <alpha-value>)",
        "surface-sunken": "rgb(var(--t-surface-sunken) / <alpha-value>)",
        content: "rgb(var(--t-content) / <alpha-value>)",
        "content-inverse": "rgb(var(--t-content-inverse) / <alpha-value>)",
      },
      fontFamily: {
        // Caricati davvero con next/font in layout.tsx (variabili CSS).
        display: ["var(--font-display)", "system-ui", "sans-serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
      },
      borderRadius: { "4xl": "2rem" },
      animation: {
        float: "festival-float 3.2s cubic-bezier(0.77,0,0.175,1) 2",
        "float-slow": "festival-float 4s cubic-bezier(0.77,0,0.175,1) 2",
        bob: "festival-bob 1.8s cubic-bezier(0.77,0,0.175,1) 3",
        wiggle: "festival-wiggle 1.4s cubic-bezier(0.77,0,0.175,1) 2",
        "spin-slow": "festival-spin 7s cubic-bezier(0.23,1,0.32,1) 1",
        twinkle: "festival-twinkle 1.6s cubic-bezier(0.77,0,0.175,1) 3",
        morph: "festival-morph 5s cubic-bezier(0.77,0,0.175,1) 2",
      },
      keyframes: {
        "festival-float": {
          "0%, 100%": { transform: "translateY(0) rotate(-2deg)" },
          "50%": { transform: "translateY(-14px) rotate(3deg)" },
        },
        "festival-bob": {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-8px)" },
        },
        "festival-wiggle": {
          "0%, 100%": { transform: "rotate(-4deg)" },
          "50%": { transform: "rotate(5deg)" },
        },
        "festival-spin": {
          from: { transform: "rotate(0deg)" },
          to: { transform: "rotate(360deg)" },
        },
        "festival-twinkle": {
          "0%, 100%": { opacity: "0.35", transform: "scale(0.85)" },
          "50%": { opacity: "1", transform: "scale(1.15)" },
        },
        "festival-morph": {
          "0%, 100%": { borderRadius: "42% 58% 55% 45% / 48% 42% 58% 52%" },
          "50%": { borderRadius: "58% 42% 45% 55% / 55% 58% 42% 45%" },
        },
      },
    },
  },
  plugins: [],
};
export default config;
