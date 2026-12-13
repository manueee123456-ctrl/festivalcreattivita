# Creattività — Analisi completa e correzioni, 13 dicembre 2026

Richiesta di Manuel: analisi completa, lunga e approfondita del sito Festival Creattività,
con skill da GitHub verificate o con almeno 2.000 stelle, revisione di tutto il codice,
conferma senza bug, senza errori UI, senza AI slop, ricordando le variabili da avere.

## Verdetto onesto

Il sito **non era perfetto**: l'audit ha trovato 4 bug alti nel codice e problemi UI/motion
veri. Dopo le correzioni, il sorgente Next.js supera type-check, build e 47/47 test HTTP
locali. Restano bloccati dall'esterno: deploy Netlify (crediti esauriti), 5 variabili env
mancanti su Netlify, 4 mp3 e binari logo da caricare via GitHub web, Brevo/Turso reali
da provare, conferma mobile/dark sul telefono di Manuel. Nessuno può dichiarare "perfetto
senza bug" in assoluto: qui sotto c'è cosa è stato verificato, come, e cosa no.

## Skill installate (solo ≥2.000 stelle verificate via API GitHub il 13/12/2026)

Installate in `~/workspace/custom-skills-vendor/`, letti i SKILL.md, nessuno script
eseguito, nessun MCP/credenziale collegati:

- anthropics/skills (207.710★), obra/superpowers (337.242★),
  nextlevelbuilder/ui-ux-pro-max-skill (163.280★), pbakaus/impeccable (126.070★),
  Nutlope/hallmark (69.976★, anti-AI-slop), emilkowalski/skills (65.127★, animazioni),
  vercel-labs/agent-skills (35.894★, Next.js/React),
  plugin87/ux-ui-agent-skills (3.308★, WCAG), addyosmani/web-quality-skills (3.275★),
  greensock/gsap-skills (19.908★, motion ufficiale GSAP),
  kaankiziltug/logo-design-skill (9.235★, logo/brand),
  bangtutorial/bang-motion (3.750★), oil-oil/oil-motion (3.339★, solo criteri:
  richiede credenziali ZenMux, non collegate).

Scartate sotto soglia, tra le altre: a-ng-d/skills-ui-color-palette (1★, quella usata
il 12/12 su richiesta di Manuel: la palette mediterranea resta valida perché verificata
con audit WCAG propri; Manuel ha detto che non gli cambia), vercel-labs/next-skills (995★),
skill brand identity dedicate (tutte sotto soglia), unslop (86★).

Dettagli: AUDIT-SKILLS-2026-12-13.md, AUDIT-SKILLS-MOTION-LOGO-2026-12-13.md.

## Audit codice (AUDIT-CODE-2026-12-13.md)

Verifiche reali: npm install OK, tsc OK, migrate+seed SQLite OK e idempotente,
build OK, test HTTP 46/52 prima delle correzioni, race 6 prenotazioni su 1 posto
con esattamente una riuscita. Palette mediterranea, date 2–4 settembre 2027,
niente Analytics, niente segreti in chiaro: confermati.

Bug alti trovati e poi corretti:
- A1 API settings/sponsors/announcements statiche in build.
- A2 Nessun rate limiting login/OTP.
- A3 Reset password non invalidava le sessioni JWT.
- A4 Email OTP fallita dichiarata inviata (critico finché manca il mittente Brevo).
Altri: prenotazione su laboratorio passato, Radio limitata a 200 messaggi,
check-in non atomico, HTML injection nelle email, niente header di sicurezza,
/sponsor 379 kB per loghi base64 nel bundle.

## Audit UI / anti-slop (AUDIT-UI-2026-12-13.md)

Base sana, niente design da template: palette mediterranea, contenuti veri di Miramare,
14 loghi sponsor reali. Problemi veri trovati: primo accesso mobile coperto da
header+promo+cookie banner; dark mode non dimostrata e con punti illeggibili;
nel sorgente sezione demo micro-interazioni in home, Like inventati, 131 emoji-icone,
card con troppi controlli, font dichiarati e mai caricati, Reveal invisibile senza JS,
contrasti sotto AA fuori dall'audit palette, animazioni infinite decorative su desktop.

## Correzioni applicate (FIXES-2026-12-13.md)

Codice: API dinamiche; rate limiting con 429 veri (limite: su serverless la mappa è
per-istanza); token_version con migration 0003 (da applicare sul Turso vero prima del
deploy); senza Brevo, register/forgot rispondono 503 esplicito in produzione, mai
"inviata" a vuoto; laboratorio passato rifiutato; Radio con paginazione; check-in
atomico; escape HTML email; header di sicurezza con CSP; /sponsor 379 → 96,8 kB.

UI/motion: promo a striscia dismissibile, cookie con max-height; dark mode corretta
con contrasti AA misurati; via demo home, Like inventati, "Scopri di più" ripetuto;
emoji-icone 131 → 0 (Lucide); card con una CTA + Hype; font Fredoka/Nunito caricati
davvero; Reveal visibile senza JS; motion rifatto con token unici, UI <300ms,
ease-out forte, niente transition: all / ease-in UI / scale(0), decorative finite,
hover solo puntatore fine, reduced-motion rispettato. Niente GSAP nel bundle:
CSS basta, peso risparmiato.

Logo ufficiale (decisione Manuel 2026-12-13 sera, vedi LOGO-2026-12-13.md):
famiglia FDC, faccia astratta mediterranea in cerchio segmentato con tassello
corallo ruotato + "FDC / FESTIVAL CREATTIVITÀ / DIDATTICA CREATIVA". Versione
orizzontale a colori per sito e manifesti; versioni mono e icona quadrata solo
per le app. Sostituisce il precedente logo "ragazzo su mosaico". Integrato in
header e footer (data URI, sopravvive al push solo-testo), favicon e og:image.
I binari in public/ e src/app/icon.png vanno caricati da GitHub web come gli mp3.

Verifiche dopo le correzioni: tsc OK, migrate+seed idempotente OK, build OK
(42 pagine), test HTTP 47/47 PASS, contrasti misurati. Ambiente di test ripulito.

## Variabili da avere (stato Netlify)

Già presenti: TURSO_DATABASE_URL, TURSO_AUTH_TOKEN, BREVO_API_KEY.
Da aggiungere solo su Netlify, mai in chat: BREVO_SENDER_EMAIL (mittente verificato
in Brevo), BREVO_SENDER_NAME=Creattività Festival, JWT_SECRET (nuovo, lungo, casuale),
ADMIN_PASSWORD (nuova), NEXT_PUBLIC_APP_URL=https://festivalcreattivita.netlify.app.
Opzionale: NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION.
Vecchie inutili, non sostituiscono le nuove: ADMIN_EMAIL, ADMIN_PASS_HASH,
APP_SESSION_SECRET, FIREBASE_PROJECT_ID.

## Residui e blocchi esterni

1. Netlify: sito live in 404, ultimo deploy saltato per crediti esauriti.
   Sequenza: controllare crediti/reset, aggiungere le 5 env, caricare mp3 e binari
   logo, applicare migration 0003 sul Turso vero, un solo redeploy, poi smoke test.
2. Da caricare via GitHub web in public/audio/: feeling-happy-ahjay-stelino.mp3,
   lets-play-africa-michael-ramir.mp3, one-more-dance-arulo.mp3,
   classical-vibes-2-grigoriy-nuzhny.mp3. Più i binari logo.
3. Brevo e Turso reali non testati (servono credenziali/configurazione di Manuel).
4. Mobile 390px e dark mode corretti da codice/CSS/HTML, da confermare sul telefono
   di Manuel (nessun browser headless nell'ambiente di correzione).
5. Discrepanza traccia piano: demo "Classical 3" Jonny S. 1:48 vs sorgente
   "Classical vibes 2" Grigoriy Nuzhny 1:53, da unificare.
6. Artifact demo non ancora allineato a queste correzioni; nessun push GitHub
   e nessun deploy fatti in questa fase.
7. Ruotare il token Netlify passato in chat il 12/12 e la vecchia password admin.

## Prossime tappe concordate

Allineamento artifact demo, push su GitHub con approvazione, logo app separato
(lo manda Manuel), app Android / iOS / EXE desktop con stessa palette e design
leggermente diverso dal sito (iOS: progetto pronto, compilazione/firma richiedono
Mac + account Apple Developer), collegamento Gemini via chiave API sicura per
generare immagini col modello Nano Banana più recente (nome esatto da verificare).
Lavoro a checkpoint: Muse scrive "continua", Manuel risponde e si prosegue.
