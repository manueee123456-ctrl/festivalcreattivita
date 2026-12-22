# Creattività — checklist per andare online

## Aggiornamento 2026-12-13 (stato attuale)

- Scelta fatta: **B — sostituzione diretta** del repo
  `manueee123456-ctrl/festivalcreattivita` (commit `18cdc0c7` + correzione
  loghi `e48fd2a2`); il vecchio sito non è più nel repo.
- Verificato il 2026-12-13 alle 14:41 CET: https://festivalcreattivita.netlify.app/
  risponde con la pagina 404 standard di Netlify ("Page not found"), quindi
  il nuovo sito **non è ancora online**. L'ultimo deploy noto (2026-12-12 sera)
  era stato saltato per "account credit usage exceeded".
- Palette: mediterranea ripristinata (sole, corallo, mare, turchese, sabbia,
  crema) in demo e codice Next.js; la palette blu/grigio è stata scartata.

### Sequenza per sbloccare (un solo deploy, per non sprecare crediti)

1. Su Netlify controllare crediti/minuti di build e data di reset del piano.
2. Prima di far partire un nuovo deploy, aggiungere le 5 variabili mancanti
   (già presenti: `TURSO_DATABASE_URL`, `TURSO_AUTH_TOKEN`, `BREVO_API_KEY`):
   `BREVO_SENDER_EMAIL`, `BREVO_SENDER_NAME`, `JWT_SECRET`, `ADMIN_PASSWORD`,
   `NEXT_PUBLIC_APP_URL=https://festivalcreattivita.netlify.app`.
   (`NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` è opzionale.)
3. Caricare da GitHub web in `public/audio/` i 4 mp3 con questi nomi esatti,
   in un unico commit: `feeling-happy-ahjay-stelino.mp3`,
   `lets-play-africa-michael-ramir.mp3`, `one-more-dance-arulo.mp3`,
   `classical-vibes-2-grigoriy-nuzhny.mp3`.
4. Solo dopo 2 e 3: un unico redeploy su Netlify, poi smoke test
   (home, Sponsor con i 14 loghi, login admin, prenotazione, email Brevo).
5. Alternativa se i crediti Netlify sono fermi a lungo: anteprima su Vercel
   importando lo stesso repo con le stesse variabili (il README la prevede);
   l'URL però cambia, `festivalcreattivita.netlify.app` resta su Netlify.
6. Ruotare il token Netlify passato in chat il 2026-12-12.

---

Preparata il 2026-12-12 dopo l'implementazione delle funzionalità approvate.
Stato originale: **non ancora pubblicato** (superato dall'aggiornamento sopra).

## Verificato nel progetto locale (2026-12-12)

- [x] Date festival 2–4 settembre **2027**; nessuna data festival settembre 2026 nel codice.
- [x] `src/app/sitemap.ts` e `src/app/robots.ts` presenti per l'indicizzazione Google.
- [x] Nessun Google Analytics / `gtag` installato: i riferimenti ad "analytics"
      nel codice sono solo frasi che dicono che non viene usato.
- [x] `.gitignore` esclude `.env`, `.env.local`, `*.db`, `*.sqlite*`, `.next`, `node_modules`.
- [x] Scansione generica di pattern di segreti (token Netlify/GitHub, chiavi private)
      e di password assegnate in chiaro nel codice: **nessun risultato**.
      (Non è una garanzia assoluta: prima di un repo pubblico va rifatta sul commit finale.)
- [x] Migrazioni database presenti: `drizzle/0000_*.sql`, `0001_*.sql`, `0002_*.sql`.
- [ ] La cartella locale **non è ancora un repository Git** (`git status`: not a git repository).
- [ ] `public/audio/` contiene solo `.gitkeep` e README: mancano `track1.mp3`–`track4.mp3`
      originali; finché mancano, il player mostra il segnaposto, senza autoplay.
- [ ] Il README descrive il deploy solo su Vercel: manca la sezione Netlify.
      Per Next.js su Netlify di norma non serve installare a mano
      `@netlify/plugin-nextjs`: il runtime viene usato automaticamente nelle build
      (build `npm run build`, publish `.next`). Da verificare sul primo deploy preview,
      soprattutto eventuali redirect ereditati dal vecchio sito.

## Decisione da prendere (Manuel)

Scegli una strada; la consigliata è la A, perché il vecchio sito resta online
finché il nuovo non è provato.

- **A — Consigliata: nuovo repo + anteprima, poi switch.**
  Repo pubblico vuoto `creattivita-festival` (come già scelto), caricamento del
  codice, deploy di anteprima su un sito Netlify separato, prove complete, e solo
  dopo il tuo ok esplicito si punta `festivalcreattivita.netlify.app` al nuovo.
- **B — Sostituzione diretta.**
  Il nuovo codice sostituisce il contenuto del repo/sito attuale
  `festivalcreattivita`: più veloce, ma il vecchio sito sparisce subito e un
  errore di configurazione si vede in produzione.
- **C — Per ora solo demo.**
  Si resta sul sito dimostrativo ospitato e si rimanda pubblicazione e repo.

## Solo Manuel può fare queste cose

- [ ] Creare su GitHub un repository **vuoto e pubblico** chiamato
      `creattivita-festival` (senza README iniziale) e selezionarlo per l'app
      Muse: la creazione automatica era stata rifiutata da GitHub (403).
      Poi dire a Muse "repo pronto" per verifica e caricamento.
- [ ] **Ruotare le credenziali già passate in chat** (token Netlify e vecchia
      password admin): revocare/creare nuove e inserirle solo negli appositi
      campi sicuri / variabili d'ambiente, mai in chat o nel codice.
- [ ] Fornire tramite campi sicuri, non in chat, i valori per: Turso, Brevo
      (mittente verificato), `JWT_SECRET`, nuova `ADMIN_PASSWORD`.
- [ ] Decidere sulle tracce audio: fornire gli mp3 originali oppure approvare
      melodie nuove.
- [ ] Fornire il codice di verifica Google Search Console quando il dominio
      definitivo è online (solo indicizzazione, niente Analytics).

## Variabili d'ambiente da impostare (solo i nomi)

Da `.env.example`: `TURSO_DATABASE_URL`, `TURSO_AUTH_TOKEN`, `BREVO_API_KEY`,
`BREVO_SENDER_EMAIL`, `BREVO_SENDER_NAME`, `JWT_SECRET`, `ADMIN_PASSWORD`,
`NEXT_PUBLIC_APP_URL`, `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` (opzionale).
Su Netlify: impostarle con scope Builds + Functions per il runtime SSR e
**rifare il deploy** dopo ogni modifica, perché i valori sono iniettati in build.
Mai mettere segreti in variabili `NEXT_PUBLIC_*`.

## Dopo la scelta, Muse può fare (con ok esplicito a ogni passo esterno)

1. Inizializzare/caricare il codice nel repo scelto, rifacendo la scansione segreti sul commit.
2. Applicare migrazioni al database Turso vero e seed admin/laboratori.
3. Deploy di anteprima e smoke test: registrazione OTP, reset password, prenotazione
   fino a 3 partecipanti (età 10–14), lista d'attesa con email, QR e controllo accessi,
   ruoli, cookie/privacy, Sponsor, mappa. Verificare che /diario, /valigia, /backstage e /radio diano 404.
4. Verificare email reali Brevo (OTP, conferma, lista d'attesa) su un indirizzo di prova.
5. Solo dopo ok esplicito: switch in produzione, verifica Search Console, invio sitemap.

## Fuori scope, come deciso

Attività sorpresa (no), chat per attività (no), heatmap (rimandata),
modalità offline (no), Google Analytics (no).
