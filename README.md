# 🎨 Creattività — Festival della Didattica Creativa

Sito full-stack del festival gratuito di 3 giorni (2–4 settembre 2027) a Miramare (Rimini):
laboratori pratici, arte, natura, cucina, teatro e sport per ragazze e ragazzi
dai 10 ai 14 anni e famiglie. **Imparare facendo.**

Stack: **Next.js 14 (App Router) + TypeScript + Tailwind CSS**,
**Turso (libSQL/SQLite) + Drizzle ORM**, auth con **bcryptjs + JWT in cookie HTTP-only**,
email transazionali con **Brevo**.

Organizzato da: volontari civici Ci.Vi.Vo. “Creattività”, Scuola Secondaria di 1° grado
Agostino Di Duccio, Istituto Comprensivo, Comune di Rimini, artigiani e realtà locali.

Luoghi: Scuola Agostino Di Duccio (Viale Parigi) · Parco Spina Verde · Parco del Mare (Lungomare).

---

## Prerequisiti

- Node.js ≥ 18.18 e npm
- Un account [Turso](https://turso.tech) (piano gratuito) + [Turso CLI](https://docs.turso.tech/cli/installation)
  (`turso auth login`)
- Un account [Brevo](https://www.brevo.com) con una API key e un mittente verificato
  (Impostazioni → Mittenti, oppure https://app.brevo.com/settings/keys/api)

## 1. Crea il database Turso

```bash
turso db create creattivita-festival
turso db show creattivita-festival --url
# → copia l'URL: libsql://creattivita-festival-xxxx.turso.io

turso db tokens create creattivita-festival
# → copia il token (inizia con eyJ...)
```

## 2. Variabili d'ambiente

```bash
cp .env.example .env.local
```

Compila `.env.local` con i valori reali:

| Variabile | Dove trovarla |
|---|---|
| `TURSO_DATABASE_URL` | `turso db show … --url` |
| `TURSO_AUTH_TOKEN` | `turso db tokens create …` |
| `BREVO_API_KEY` | Brevo → Impostazioni → API key |
| `BREVO_SENDER_EMAIL` | Mittente verificato in Brevo |
| `BREVO_SENDER_NAME` | Nome mittente, es. `Creattività Festival` |
| `JWT_SECRET` | Stringa lunga e casuale: `openssl rand -base64 48` |
| `ADMIN_PASSWORD` | **Obbligatoria per il seed.** Password nuova e segreta dell'account admin (vedi punto 5). Non committare mai `.env.local`. |
| `NEXT_PUBLIC_APP_URL` | `http://localhost:3000` in locale, l'URL di produzione dopo il deploy |
| `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` | **Opzionale.** Codice di verifica di Google Search Console (solo indicizzazione: niente Google Analytics né altri analytics, per scelta del festival). Se impostato, viene inserito il meta tag `google-site-verification`. |

> Senza `BREVO_API_KEY` il sito funziona comunque: le email vengono solo
> loggate in console con un avviso (vedi `src/lib/brevo.ts`).

## 3. Installa le dipendenze

```bash
npm install
```

## 4. Crea le tabelle su Turso

```bash
npm run db:generate   # genera la migration in ./drizzle da src/db/schema.ts
npm run db:migrate    # applica la migration al DB Turso
# In alternativa, per un primo avvio rapido: npm run db:push
```

Tabelle create: `users`, `workshops`, `bookings`, `password_resets` (legacy, non
usata: il reset ora usa codici OTP), `otp_codes`, `hype`, `waitlist`,
`settings`, `announcements`, `sponsors`, `radio_messages`.

## 5. Seed: admin + laboratori di esempio

Prima del seed, imposta in `.env.local` una password admin nuova e segreta:

```bash
ADMIN_PASSWORD=<una-password-nuova-e-segreta>
```

Poi avvia il seed:

```bash
npm run seed
```

Crea (solo se non esistono già — è idempotente):

- **Admin:** `manuel.magnani29@gmail.com` (ruolo `admin`), con la password
  indicata in `ADMIN_PASSWORD`
- **12 laboratori/eventi** del 2–4 settembre 2027 nelle 3 location, nelle 5 aree
  tematiche + gli eventi speciali *Cinema sotto le stelle «Solo cose belle»*
  e *Flash Mob per la pace*.
- **Impostazioni di default** (testi del sito e palette mediterranea), **3 patrocini**
  (Comune di Rimini, Istituto Comprensivo, Scuola Agostino Di Duccio) e un
  **annuncio di benvenuto** in bacheca.

> ⚠️ Il seed si interrompe con un errore se `ADMIN_PASSWORD` non è impostata:
> la password admin non è più in chiaro nel codice né nel README e non c'è
> nessun valore di fallback.
>
> ⚠️ **Ruota la password admin:** la password usata in precedenza è già
> passata in chat e nel README, quindi non riutilizzarla. Imposta una
> password nuova e segreta in `ADMIN_PASSWORD` prima del seed e, se un
> database è già stato creato con la vecchia password, cambia la password
> dell'account admin dopo il primo accesso (o ricrea l'utente admin).

## 6. Avvia il progetto

```bash
npm run dev
# → http://localhost:3000
```

Altri comandi: `npm run build`, `npm run start`, `npm run lint`.

---

## Accesso admin

| | |
|---|---|
| Email | `manuel.magnani29@gmail.com` |
| Password | Quella impostata in `ADMIN_PASSWORD` in `.env.local` prima del seed (vedi punto 5). Non è scritta in nessun file del progetto. |
| Pannello | http://localhost:3000/admin (dopo il login) |

## Funzionalità

- **Pubblico:** home del festival, elenco laboratori filtrabile per giorno /
  categoria / luogo, ricerca per parola chiave, eventi speciali, luoghi del festival diffuso,
  mappa interattiva (`/mappa`, Leaflet + OpenStreetMap, con indicazioni e Metromare),
  bacheca annunci (`/annunci`), sponsor e patrocini (`/sponsor`), diario del festival
  (`/diario`, solo sul dispositivo, con esportazione), valigia del partecipante
  (`/valigia`, checklist per tema), backstage segreto (`/backstage`, enigma a 5 passaggi),
  tracce audio del festival (player in home; i file `track1-4.mp3` vanno messi in
  `public/audio/`, senza autoplay), modalità scura e pulsante disattiva animazioni (in navbar),
  banner assistenza via email, informativa privacy e cookie (`/privacy`), pagina 404
  personalizzata, sitemap e robots per l'indicizzazione Google (niente Analytics).
- **Auth:** registrazione in due passi con **codice OTP via email (6 cifre, 10 minuti)**,
  login, logout, password dimenticata → **codice OTP via email (10 minuti)** → nuova
  password. Sessione JWT in cookie HTTP-only (7 giorni).
- **Ruoli:** `user`, `admin`, `controllore` (QR), `helper` (staff). L'admin promuove o
  rimuove i ruoli dal pannello (scheda Ruoli); non si può cambiare il proprio ruolo né
  togliere l'admin all'ultimo amministratore. Dopo un cambio di ruolo serve un nuovo
  login (il ruolo è anche nel token JWT).
- **Prenotazioni:** solo utenti autenticati; il modale di prenotazione accetta **fino a
  3 partecipanti** (nome, cognome, età 10-14 da menù, info extra opzionali). Ogni
  partecipante ha il suo **codice QR personale** (visibile in Le mie prenotazioni e
  nell'email di conferma). Decremento atomico dei posti (anti-overbooking); disdetta
  che libera il posto. **Lista d'attesa** quando un'attività è piena, con **avviso via
  email** al primo in lista appena si libera un posto. **Pausa prenotazioni** attivabile
  dall'admin (Impostazioni). Alcuni laboratori possono essere **solo telefonici**
  (opzione `phoneOnly` nel form admin): niente prenotazione online per quelli.
- **Controllo accessi (`/controllore`, admin e controllori):** scansione QR con
  fotocamera (BarcodeDetector, dove supportato) oppure inserimento manuale del codice,
  con esito "accesso consentito / già registrato / accesso negato"; elenco prenotazioni
  per laboratorio con stato di ingresso; riepilogo affollamento.
- **Staff Radio (`/radio`, solo admin/helper/controllori):** chat interna con
  aggiornamento ogni 5 secondi e badge di notifica in navbar.
- **Hype meter:** "mi piace / sono entusiasta" per attività (un voto per utente).
- **Admin (`/admin`, solo ruolo `admin`, protetto anche da `src/middleware.ts`):**
  statistiche (utenti, prenotazioni, tasso di riempimento, lista d'attesa),
  CRUD laboratori (inclusa l'opzione solo telefono), iscritti per laboratorio,
  gestione **ruoli**, **impostazioni** del sito (testi, date, categorie, luoghi,
  email di assistenza, pausa prenotazioni) senza toccare il codice, **editor colori**
  (palette del sito), **annunci** (badge info/avviso/ok, anche con immagini),
  **sponsor e patrocini**, invio di **una email singola via Brevo**
  a un utente selezionato o a un indirizzo digitato (oggetto + messaggio).
- **Cookie e privacy (Garante 10 giugno 2021):** banner con X = rifiuto, Accetta e
  Rifiuta ugualmente visibili, scelta granulare (solo tecnici + funzionalità di terze
  parti non analitiche, es. mappa) tutto disattivato di default, niente scroll-consent,
  niente cookie wall, scelta ricordata 6 mesi, cambio scelta dal link "Gestisci cookie"
  nel footer. Niente Google Analytics né altri analytics: solo indicizzazione Google
  (verifica Search Console, sitemap, robots).
- **Note:** attività sorpresa (6), chat per attività (23) e heatmap affollamento (18)
  NON sono implementate, come da decisioni del 2026-12-12 (vedi `FEATURES-2026-12-12.md`).

## Struttura

```
src/
  app/
    page.tsx                    Home del festival (+ annunci, audio, sponsor)
    login/ register/ forgot-password/ reset-password/   Auth con OTP via email
    workshops/                  Elenco + filtri + ricerca + prenotazione (max 3) / lista d'attesa
    mie-prenotazioni/           Prenotazioni + QR personali + lista d'attesa + disdetta
    admin/                      Pannello admin (9 schede)
    controllore/                Controllo accessi QR + elenco + affollamento
    radio/                      Staff Radio (chat interna)
    mappa/ sponsor/ annunci/    Mappa interattiva, sponsor e patrocini, bacheca
    diario/ valigia/ backstage/ Diario, valigia, enigma a 5 passaggi
    privacy/                    Informativa privacy e cookie
    not-found.tsx               Pagina 404 personalizzata
    sitemap.ts robots.ts        Indicizzazione Google (niente Analytics)
    api/
      auth/{register-request,register-verify,login,logout,me,forgot-password,reset-password}/
      workshops/  workshops/[id]/  workshops/[id]/hype/
      bookings/   bookings/[id]/  waitlist/  waitlist/[id]/
      checkin/  radio/  controllore/riepilogo/
      settings/  announcements/  sponsors/
      admin/{stats,users,users/[id]/role,send-email,settings,announcements,announcements/[id],sponsors,sponsors/[id],workshops/[id]/bookings}/
  components/  Navbar, Footer, WorkshopCard, BookingForm, QrCode, HypeMeter,
               AudioPlayer, FestivalMap, CookieBanner, PromoModal, SupportBanner,
               ThemeProvider, ThemeToggles
  db/          schema.ts (Drizzle), index.ts (client Turso), migrate.ts
  lib/         auth.ts (bcrypt + JWT + cookie, ruoli), brevo.ts, email.ts,
               otp.ts (codici 6 cifre, 10 min), settings.ts, codes.ts (QR),
               waitlist.ts, seed-data.ts, valigia.ts, backstage.ts
  middleware.ts                 Protezione /admin, /controllore, /radio, /mie-prenotazioni (jose)
scripts/seed.ts                 Seed admin + 12 laboratori + impostazioni + sponsor + annuncio
drizzle.config.ts  tailwind.config.ts  next.config.mjs
```

## Deploy (cenni)

- **Netlify (produzione attuale):** il sito vive su
  https://festivalcreattivita.netlify.app/ dal repo
  `manueee123456-ctrl/festivalcreattivita` (branch `main`).
  Per Next.js su Netlify il runtime viene usato automaticamente nelle
  build (build `npm run build`, publish `.next`): di norma non serve
  installare a mano `@netlify/plugin-nextjs`.
  Imposta tutte le variabili d'ambiente (vedi sezione 2) con scope
  Builds + Functions prima di far partire un deploy, con
  `NEXT_PUBLIC_APP_URL=https://festivalcreattivita.netlify.app`:
  i valori sono iniettati in build, quindi ogni modifica richiede un
  nuovo deploy. Per non sprecare crediti di build, prepara prima
  variabili e file audio (`public/audio/`, 4 mp3) e fai un unico redeploy.
  Stato e sequenza dettagliata: `GO-LIVE-CHECKLIST.md`.
- **Vercel (alternativa/anteprima):** importa lo stesso repo, imposta le
  stesse variabili d'ambiente (con `NEXT_PUBLIC_APP_URL` = URL di
  produzione) e fai il deploy. Il DB Turso è già remoto, quindi non
  serve altro. L'URL però cambia: quello Netlify resta su Netlify.
- Dopo il deploy, verifica in Brevo che il mittente sia verificato per il
  dominio usato, altrimenti le email transazionali vengono rifiutate.

## Micro-interazioni

Tutti i componenti vivono in `src/components/interactions/` (barrel in
`src/components/MicroInteractions.tsx`), con il CSS in `src/app/globals.css`.
Palette mediterranea (mare, turchese, sabbia, corallo, giallo sole):
niente arcobaleno. Le animazioni rispettano `prefers-reduced-motion`.

| # | Interazione | Dove |
|---|-------------|------|
| 1 | 3D tilt | Card laboratori (`WorkshopCard`) |
| 2 | Number pop-in | Statistiche home e admin |
| 3 | Text state swaps | Pulsante prenota (`BookButton`) |
| 4 | Confetti burst | Conferma prenotazione |
| 5 | Gooey plus reveal | Azioni rapide in `/workshops` |
| 6 | Icon swap | Preferiti nelle card, menu navbar |
| 7 | Success check | Prenotazione, login, registrazione, disdetta |
| 8 | Avatar group hover | Chi organizza (home) |
| 9 | Card stack hover | Sezione dimostrativa home |
| 10 | Error state shake | Form login/registrazione |
| 11 | Input clear with dissolve | Ricerca laboratori |
| 12 | Skeleton loader and reveal | Caricamento laboratori e prenotazioni |
| 13 | Text reveal | Titoli delle sezioni home |
| 14 | Shimmer text | Titolo hero |
| 15 | Organic shimmer | CTA finale home |
| 16 | Dropdown menu morph | Filtro categoria in `/workshops` |
| 17 | Toast open/close | Tutte le pagine (provider nel layout) |
| 18 | Like button | Card laboratori |
| 19 | Learn more hover | Dettagli nelle card laboratori |
| 20 | Checkbox check | Consenso privacy in registrazione |

La home ha anche una sezione dimostrativa ("Prova le micro-interazioni")
che le mostra tutte e 20 insieme: `src/components/interactions/MicroInteractionsDemo.tsx`.
