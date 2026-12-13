# Audit tecnico Creattività — 2026-12-13

Audit in sola lettura sul sorgente locale `~/workspace/creattivita-festival/`
(repo `manueee123456-ctrl/festivalcreattivita`, ultimo commit noto `e48fd2a2`).
Nessun file sorgente modificato. Il sito live in 404 è un problema di crediti
Netlify (deploy saltato), non del codice: non è stato ritentato alcun deploy.

## Verifiche reali eseguite

Ambiente: Node locale, SQLite temporaneo `file:./audit-test.db`, `.env.local`
di test (JWT/ADMIN_PASSWORD fittizi, nessuna chiave Brevo), server di
produzione locale su porta 3100. Tutto ripulito a fine audit.

| Comando | Esito |
|---|---|
| `npm install --no-audit --no-fund` | OK, 197 pacchetti (warning deprecazione esbuild-kit/node-domexception) |
| `npx tsc --noEmit` | OK, exit 0, nessun errore |
| `npm run db:migrate` | OK, migration 0000–0002 applicate |
| `npm run seed` (×2) | OK e idempotente: admin creato, 12 laboratori 2–4 set 2027, 16 sponsor (14 loghi), settings, annuncio |
| `npm run build` | OK exit 0, 44 route; `/sponsor` First Load 379 kB (loghi base64 nel bundle) |
| `npm run lint` | NON eseguibile: nessuna config ESLint nel repo, `next lint` chiede setup interattivo |
| `npm audit` | NON verificabile: endpoint audit bloccato da policy del registry (403) |
| Test funzionali HTTP (script Python, 52 controlli) | **46 PASS, 6 FAIL** (i 6 fallimenti sono bug veri, vedi sotto) |

Passati, tra gli altri: lista laboratori con date 2027; registrazione OTP
(codice errato rifiutato, corretto crea account+sessione); età 9 e 15
rifiutate dal server (400); 4 partecipanti rifiutati; prenotazione 2
partecipanti con decremento posti 20→18; duplicato 409; login admin e stats;
utente normale bloccato da `/api/admin/*` e check-in (403); check-in
consentito → riuso "già registrato" → codice ignoto negato; IDOR su DELETE
prenotazione altrui bloccato (404); lista d'attesa: join su laboratorio pieno,
cancellazione libera il posto e voce passa ad `avvisato`; **race su 1 posto con
6 prenotazioni parallele: esattamente una 201, posti mai negativi**; pausa
prenotazioni blocca lato server (503); pagine `/ /workshops /sponsor /mappa
/privacy /annunci /login /register /sitemap.xml /robots.txt` 200, rotta ignota 404.

Falliti (bug confermati empiricamente):
1. `GET /api/announcements` non mostra un annuncio appena creato dall'admin.
2. `GET /api/settings` non riflette `prenotazioniInPausa=true` appena impostata.
3. Nessun rate limit login: 10 password sbagliate → 10×401, mai 429.
4. Nessun rate limit richiesta OTP: 6 richieste reset → 6×200, mai 429.
5. Sessione vecchia ancora valida dopo reset password (`/api/auth/me` 200).
6. Prenotazione su laboratorio con data passata (2020) accettata (201).

## Bug per gravità

### Alta

| # | Bug | Evidenza |
|---|---|---|
| A1 | **API pubbliche statiche/prerenderizzate in build**: `GET /api/settings`, `/api/sponsors`, `/api/announcements` non usano la request né `force-dynamic`, quindi Next le prerenderizza. Modifiche admin a testi/tema/pausa, sponsor e annunci **non arrivano ai client** finché non si rideploya; se in build il DB è vuoto/non migrato, viene "cotto" il vuoto. Confermato dai test 1–2 sopra e da `.next/prerender-manifest.json`. | `src/app/api/settings/route.ts:5`, `src/app/api/sponsors/route.ts:6`, `src/app/api/announcements/route.ts:6` (confronto: home/sponsor/annunci pagine hanno `force-dynamic`) |
| A2 | **Nessun rate limiting** su login, register-request, forgot-password, reset, check-in: brute force password illimitato (bcrypt 12 rallenta ma non blocca), email bombing OTP via Brevo (costo/reputazione mittente), spam registrazioni. Confermato test 3–4. | `src/app/api/auth/login/route.ts:12`, `register-request/route.ts:21`, `forgot-password/route.ts:17`; nessun middleware di throttling |
| A3 | **Reset password non invalida le sessioni**: JWT stateless 7 giorni, nessun `tokenVersion`/revoca; chi ha rubato il cookie resta dentro dopo il reset. Confermato test 5. Stesso tema: cambio ruolo non invalida il JWT (middleware legge il ruolo dal token fino a 7 giorni; le API ricontrollano il DB, le pagine no). | `src/app/api/auth/reset-password/route.ts:34`, `src/lib/auth.ts:8,55`, `src/middleware.ts:44-61` |
| A4 | **OTP/email fallita dichiarata come inviata**: senza `BREVO_API_KEY` (o mittente non verificato) `register-request`/`forgot-password` rispondono "ti abbiamo inviato un codice" ma nessuna email parte e in produzione il codice non viene nemmeno loggato → registrazione/reset impossibili e utente senza spiegazione. Verificato dal vivo in audit (log `[Brevo] BREVO_API_KEY mancante`, risposta 200). Rilevante finché su Netlify mancano `BREVO_SENDER_EMAIL/NAME`. | `src/lib/brevo.ts:28-35`, `src/lib/email.ts:60-62`, `register-request/route.ts:43-49`, `forgot-password/route.ts:30-36`; README riga 57 dice il contrario ("email solo loggate") |

### Media

| # | Bug | Evidenza |
|---|---|---|
| M1 | Prenotazione/lista d'attesa su laboratori **passati** accettate; nessuna validazione data futura. Confermato test 6. | `src/app/api/bookings/route.ts:98-106`, `waitlist/route.ts:48-56` |
| M2 | Staff Radio: `orderBy(asc).limit(200)` restituisce i **primi** 200 messaggi; dal 201° i nuovi non si vedono più. | `src/app/api/radio/route.ts:34-35` |
| M3 | Check-in non atomico: due scansioni simultanee dello stesso QR possono dare entrambe "consentito" (update incondizionato); nessun controllo che il biglietto sia del laboratorio/giorno giusto. | `src/app/api/checkin/route.ts:93-103` |
| M4 | Lista d'attesa senza riserva posto: l'avvisato compete con chiunque; `notifyWaitlist` guarda solo `freedSeats*3` righe (se molte già avvisate, salta chi aspetta); cancellazione incrementa `posti_disponibili` senza tetto `posti_totali` e anche dopo check-in/evento. | `src/lib/waitlist.ts:17-26`, `bookings/[id]/route.ts:32-33` |
| M5 | HTML injection nelle email: nome utente, titolo/luogo/categoria laboratorio, nome partecipante lista d'attesa interpolati senza escape (escape presente solo nella lista partecipanti conferma). Un nome con markup finisce nell'HTML email altrui. | `src/lib/email.ts:31,50,77,124-128,147` vs `escapeHtml` a `:86` |
| M6 | Codice OTP nell'oggetto email (visibile in anteprime/notifiche/log) e hash OTP = SHA-256 non salato di 6 cifre: con dump DB il codice si ricava per forza bruta istantanea (fatto in audit per i test). Tentativi OTP incrementati in modo non atomico (race). | `src/lib/email.ts:44-46`, `src/lib/otp.ts:11-13,98-102` |
| M7 | Nessun header di sicurezza (CSP, X-Frame-Options/frame-ancestors, nosniff, Referrer-Policy, HSTS): `next.config.mjs` vuoto, risposta locale senza header e con `X-Powered-By: Next.js`. Da verificare cosa aggiunge Netlify in produzione. | `next.config.mjs:2-5`, curl `-I` in audit |
| M8 | Admin workshop: `dataOra` non validata come ISO/futura, `postiDisponibili` può superare `postiTotali`, DELETE laboratorio cancella in cascata prenotazioni/hype/waitlist senza avviso né email. Seed: se l'email admin esiste già come utente normale non viene promossa né aggiornata la password; forza `ADMIN_PASSWORD` non validata. | `workshops/route.ts:12-14`, `workshops/[id]/route.ts:12-14,58`, `schema.ts:74,105,116`, `scripts/seed.ts:148-160` |
| M9 | `getSetting` ingoia ogni errore DB e torna ai default: con DB irraggiungibile la pausa prenotazioni risulta **disattivata** (fail-open) e testi/tema tornano quelli di fabbrica senza segnale. | `src/lib/settings.ts:67-75` |
| M10 | URL sponsor/annunci: `sitoUrl`/`imageUrl` con `z.string().url()` accettano schemi non http (es. `javascript:` a seconda del rendering href); `logoUrl` che inizia con `/` accetta anche `//host-esterno` (protocol-relative). Solo admin, ma è contenuto pubblico. | `admin/sponsors/route.ts:11-12`, `admin/announcements/route.ts:10` |
| M11 | Performance: 14 loghi sponsor come data URI in `sponsor-logos-data.ts` (372 kB) finiscono nel bundle JS di `/sponsor` (First Load 379 kB) e presumibilmente home; 4 mp3 locali 15 MB totali (non nel repo: da caricare). Animazioni infinite presenti (9 classi + shimmer) ma spente sotto 768px e con reduced-motion/no-anim: accettabile. | build output, `src/app/globals.css:256-264,347-369,404-411` |
| M12 | Cookie banner mobile: card fissa in basso senza `max-height`/scroll interno; con "Personalizza" aperto su schermi bassi rischia di coprire/uscire dal viewport (il fix mobile dell'artifact non è nel sorgente). Revoca consenso mappa non scarica la mappa già caricata. | `src/components/CookieBanner.tsx:46-52`, `FestivalMap.tsx:80-110` |

### Bassa / igiene

- Login con timing enumeration: utente inesistente salta bcrypt (`login/route.ts:23`); messaggi generici ok.
- JWT senza pinning algoritmo in `jsonwebtoken.verify` e secret senza controllo lunghezza (`auth.ts:11-14,31-33`); middleware con `JWT_SECRET!` non controllato: se manca, tutte le rotte protette rimbalzano a login cancellando il cookie (`middleware.ts:44`).
- Nome/cognome registrazione e testi settings senza `max()` (`register-request/route.ts:10-11`, `admin/settings/route.ts:7-17`); subject/message email admin senza max (`send-email/route.ts:13-14`) e nome admin non escapato nell'HTML (`:53`).
- Filtro giorno laboratori per confronto stringa: eventi alle 23:59:59 con offset esclusi, `giorno` non validato (`workshops/route.ts:31-34`).
- N+1 nel riepilogo controllore (3 query per laboratorio) (`controllore/riepilogo/route.ts:16-29`).
- Fetch Brevo senza timeout: una Brevo lenta blocca la request utente (`brevo.ts:37`).
- Tabella legacy `password_resets` e dipendenza `jsonwebtoken`+`jose` doppia; `tsconfig.tsbuildinfo` presente in locale (non nel repo? da escludere).
- README: riferimenti vecchi a `track1-4.mp3` (riga 140) e affermazione email loggate (riga 57) non vera in produzione; GO-LIVE-CHECKLIST contiene ancora la vecchia sezione A/B/C superata sotto l'aggiornamento.
- Backstage: risposte enigma nel bundle client, dichiarato nel codice come gioco non sicurezza: ok, ma non chiamarlo "segreto" verso gli utenti (`src/lib/backstage.ts`).
- Accessibilità base: `lang="it"`, alt loghi, aria su banner/menu presenti; nessun test automatico a11y eseguito; contrasto palette già auditato in `docs/PALETTE.md` (non riverificato visivamente in questo audit).

### Punti solidi verificati

Decremento posti atomico condizionato in transazione (race test superato);
validazione server età 10–14 e max 3 partecipanti; IDOR bloccati su
prenotazioni/waitlist (filtro `userId`); ruoli ricontrollati da DB nelle API;
protezioni cambio ruolo (niente auto-demozione, ultimo admin); OTP 10 minuti,
max 5 tentativi, solo hash in DB, codici precedenti invalidati; cookie
httpOnly+SameSite=Lax+Secure in produzione; bcrypt cost 12; nessun segreto in
chiaro trovato (grep pattern), admin password solo da env; nessun
Analytics/gtag (solo frasi che lo negano), Search Console opzionale via meta;
date esempio tutte 2–4 settembre 2027; palette mediterranea, nessuna traccia
rainbow o blu/grigio nel CSS; mappa OSM caricata solo con consenso
"funzionalità", banner Garante 2021 (X=rifiuto, Accetta/Rifiuta pari,
granulare off di default, scelta 6 mesi, riapribile dal footer); link interni
tutti verso rotte esistenti, ancore `#luoghi/#eventi` presenti.

## Variabili env: lista definitiva

Usate nel codice (`grep process.env` su src/, scripts/, config):

| Variabile | Dove | Obbligatoria | Stato Netlify noto |
|---|---|---|---|
| `TURSO_DATABASE_URL` | `db/index.ts:11`, `drizzle.config.ts:12` | Sì (throw se manca) | Presente |
| `TURSO_AUTH_TOKEN` | `db/index.ts:12` | Sì per Turso remoto | Presente |
| `BREVO_API_KEY` | `brevo.ts:27` | Sì per email reali (senza: fallimento silenzioso, A4) | Presente |
| `BREVO_SENDER_EMAIL` | `brevo.ts:20` | Sì (throw in sender se manca, ma solo se API key presente) | **Mancante** |
| `BREVO_SENDER_NAME` | `brevo.ts:21` | No, default "Creattività Festival" | **Mancante** (aggiungerla comunque) |
| `JWT_SECRET` | `auth.ts:11`, `middleware.ts:44` | Sì | **Mancante** |
| `ADMIN_PASSWORD` | `scripts/seed.ts:137` | Solo per seed (throw se manca) | **Mancante** (serve se seed da Netlify/CI; in locale basta `.env.local`) |
| `NEXT_PUBLIC_APP_URL` | `email.ts:4`, `robots.ts:5`, `sitemap.ts:10` | Sì in prod (default localhost:3000: link email/sitemap sbagliati) | **Mancante** |
| `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` | `layout.tsx:17` | Opzionale | Non impostata (ok) |
| `NODE_ENV` | `auth.ts:43`, `email.ts:60` | Automatica | — |

Confronto: `.env.example` e README sono allineati col codice (stesse 9
variabili + NODE_ENV implicita). Nessuna variabile usata nel codice manca da
`.env.example`; `APP_URL` non esiste più nel codice. Vecchie variabili Netlify
`ADMIN_EMAIL`, `ADMIN_PASS_HASH`, `APP_SESSION_SECRET`, `FIREBASE_PROJECT_ID`
non sono lette da nessuna parte: inutili, non sostituiscono
`JWT_SECRET`/`ADMIN_PASSWORD`. Discrepanza da notare: con lo stato Netlify
attuale (mancano JWT_SECRET e mittente Brevo) il primo deploy, anche a crediti
ripristinati, darebbe login/sessioni rotti ed email OTP mai inviate (A4):
aggiungere le 5 variabili **prima** del redeploy, come da checklist.
Attenzione A1: `/api/settings|sponsors|announcements` statiche vengono
prerenderizzate in build: la build Netlify interroga Turso, quindi migrazioni
e seed sul DB vero vanno fatti **prima** del deploy, altrimenti in pagina
restano dati vuoti fino al deploy successivo.

## Non verificato / non verificabile in questo audit

- Brevo reale (invio OTP/conferme/waitlist, mittente verificato, SPF/DKIM).
- Turso reale: migrazioni su DB vero (possibili conflitti con tabelle del
  vecchio sito), seed su dati esistenti, latenza/race su libSQL remoto
  (race test fatto su SQLite locale).
- Deploy Netlify live, header aggiunti da Netlify, runtime Next.js, crediti.
- `npm audit` vulnerabilità dipendenze (endpoint bloccato da policy).
- Rendering visivo/mobile reale, contrasto misurato a schermo, screen reader.
- Scansione segreti: solo grep pattern sul sorgente locale, non sulla history
  GitHub completa.
- Artifact ospitato `creattivita-festival`: fuori scope, audit solo sorgente.
