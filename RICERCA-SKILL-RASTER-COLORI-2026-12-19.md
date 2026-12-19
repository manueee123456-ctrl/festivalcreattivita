# Ricerca Fase A — Colori, skill, “Raster/Cloud”, privacy/cookie/404
19 dicembre 2026 · per Manuel · solo ricerca/documentazione, nessuna modifica a sito/demo/app

> In una riga: i colori di prima non erano una palette diversa, erano **proporzioni diverse**
> (base chiara dominante, accenti dosati); le skill che mancavano davvero sono poche e le ho
> scaricate solo come `SKILL.md`; “Raster di Cloud” quasi certamente è **Rattle di Anthropic/Claude**
> (17/12/2026), da **non** adottare per questo sito; privacy/cookie restano sotto Garante 2021 +
> GDPR, la riforma UE 2025-2026 non è ancora legge.

---

## 1. Colori prima vs ora: stessa palette, uso opposto

Palette hex invariata (docs/PALETTE.md): sole `#FFC53D`, corallo `#FF6B4A`, arancio `#E85D3D`,
mare `#0B4F6C`, turchese `#14919B`, cielo `#BFE6E8`, sabbia `#F2E7D5`, foglia `#4A7C59`,
inchiostro `#123240`, crema `#FFF8E7`. Toni 700 sicuri per testo bianco: mare-700 `#0F6C94`,
turchese-700 `#0D7A86`, corallo-700 `#B4432A`, foglia-700 `#3D6649`.

### 1.1 Com’era prima (pre-redesign manifesto, da AUDIT-UI-2026-12-13.md + PALETTE.md)
- **Base chiara dominante**: hero con gradiente crema → sabbia → turchese chiaro; sezioni su
  crema/sabbia/cielo chiaro; card bianche (`surface-raised`) con bordo e ombra.
- **Accenti in piccole dosi**: badge, avatar organizzatori, icone aree, CTA, “sea-bar”
  mare→turchese→sole come striscia, non come fondo di sezione intera.
- **Testo quasi sempre inchiostro su chiaro** (12,75:1 su crema); bianco solo su mare/toni 700.
- Proporzione stimata dalla struttura (non misura pixel): **~75-85% fondi chiari/neutri,
  ~10% bianco card, <10% colori saturi pieni**. Effetto: luminoso, “Mediterraneo di giorno”,
  i colori vivaci spiccano perché sono rari.
- Difetti veri di prima (audit 13/12): uniformità (stessa card/bottone/ritmo), gradienti su
  ogni H2, emoji-icone nel sorgente, mobile affollato. **Non** era un problema di palette.

### 1.2 Com’è ora (redesign manifesto 19/12, da REDESIGN-RAGIONAMENTO + src/app/page.tsx)
Il ragionamento 19/12 ha reagito alla preview beige (“palette diluita, colori solo in piccole
dosi”) spingendo sul **colore pieno**: “le sezioni si distinguono per blocchi di colore pieno”,
manifesto fondo mare pieno, aree tessere a colori pieni, eventi blocchi pieni opposti, banda
date mare, footer mare. Nel codice attuale (conteggio occorrenze in `src/`): `bg-mare` 22,
`bg-sole` 23, `bg-inchiostro` 15, `bg-foglia` 15, `bg-cielo` 13, `bg-corallo` 12,
`bg-turchese` 10, `bg-danger` 13, contro `bg-crema` 3 e `bg-sabbia` 5; `text-white` 64.
Sezioni home: banda date `bg-mare`, manifesto `bg-[#08364A]`, aree tessere piene
(danger/foglia-700/sole/mare/turchese-700), evento notte `#08364A`, flash mob `bg-sole`,
luoghi `bg-cielo/60`.
- Proporzione stimata: **colori saturi/scuri ~35-50% dell’area scrollata**. Effetto poster:
  forte, ma più pesante/“urlato”, meno aria, testo bianco ovunque, i colori si annullano a
  vicenda (se tutto è pieno, niente spicca). È esattamente ciò che Manuel ha bocciato:
  “i colori di prima erano molto meglio” = **vuole indietro le proporzioni, non la struttura**.

### 1.3 Ricetta precisa di ricolorazione (struttura manifesto intatta)
Tenere: tipografia poster Anton/Archivo, mosaico FDC con tessera corallo ruotata, percorso
scuola → parco → mare, indice laboratori, popup prenotazione per laboratorio, popup
login/registrazione. Cambiare solo **dove e quanto** colore pieno.
Regola madre **70 / 20 / 10**:
- **70% chiari**: crema `#FFF8E7` base unica + sabbia `#F2E7D5` (una sezione) + cielo
  `#BFE6E8` al 40-60% (luoghi) + bianco card/popup/sponsor.
- **20% mare/inchiostro**: soprattutto **testo**; fondo pieno solo in **2 momenti**: banda
  date sottile (o footer) + blocco Cinema/notte. Mai due sezioni scure consecutive.
- **10% accenti saturi**: sole/corallo/turchese/foglia in tessere, chip, icone, CTA, numeri.
  Max 2-3 colori saturi per sezione; corallo = tessera fuori posto, non fondo.

Sezione per sezione:
| Sezione | Ora | Ricolorata (prima, con struttura nuova) |
|---|---|---|
| Navbar | poster | crema traslucida, testo inchiostro, CTA sole/testo inchiostro |
| Hero | crema + mosaico pieno | crema; titolo inchiostro, 1 parola corallo-700; mosaico: 60% tessere chiare (cielo/sabbia/bianco), 2-3 piene (mare, sole, corallo ruotata) |
| Banda date/luogo/gratis | `bg-mare` pieno | sabbia o cielo/60, testo mare/inchiostro, filetti mare; oppure mare ma **sottile** (una riga) |
| Manifesto | `bg-[#08364A]` pieno | crema/sabbia, testo grande inchiostro/mare, tessera corallo + sottolineatura sole; è il respiro chiaro, non il blocco scuro |
| Aree | 5 tessere piene | card bianche/crema con bordo superiore 6px colore area + chip icona pieno (toni 700 se testo bianco, sole con inchiostro); al massimo 1 tessera piena in griglia |
| Laboratori | indice chiaro | invariato chiaro: righe bianche/crema, ora mare, badge posti sole/inchiostro o foglia-700/bianco, CTA Prenota sole |
| Programma 3 giorni | numeri tessera | fondo crema, numero giorno grande mare su sabbia/cielo, niente blocchi pieni per colonna |
| Luoghi/percorso | `bg-cielo/60` | tenere cielo chiaro, linea percorso mare, pin corallo/sole/mare piccoli |
| Eventi speciali | notte scura + sole pieno | Cinema: **unico** blocco scuro vero `#08364A`/inchiostro (notte, ha senso); Flash Mob: sole-100/sabbia con accenti sole/corallo, non sole pieno a tutto schermo |
| Prenota/popup | sabbia + form bianco | popup bianco/crema, header sabbia, CTA primaria sole/inchiostro (hover corallo-700/bianco), secondaria ghost inchiostro; errori corallo-700 |
| Login/registrazione popup | — | identici al popup prenotazione: bianco/crema, accento mare, CTA sole |
| Sponsor | bianco | bianco/crema, loghi veri, titoli inchiostro |
| FAQ | chiaro | crema, filetti inchiostro/15 |
| Footer | mare pieno | mare pieno **ok come chiusura** (logo FDC bianco su mare), oppure inchiostro; è l’unico fondo scuro “istituzionale” |
| 404/privacy | poster | crema, numero corallo-700, CTA sole/ghost (vedi §5) |

Testo/CTA (contrasti PALETTE.md, AA): inchiostro su crema 12,75:1, su sabbia 11,03:1, su
cielo 10,09:1, su sole 8,55:1; bianco solo su mare 8,94:1, corallo-700 5,56:1,
turchese-700 5,07:1, foglia 4,86:1. Mai bianco su corallo/turchese/sole base. Testo
secondario minimo `inchiostro/70` (mai /50-/60 per testo piccolo). Niente gradiente sul
testo come default (era un difetto di prima): titoli solidi mare/inchiostro.
Dark mode: mantenere token esistenti, non inventare una seconda palette.

---

## 2. Skill GitHub: cosa c’è già, cosa mancava, cosa ho scaricato
Regola Manuel rispettata: solo repo ≥2.000 stelle verificati via GitHub API il 19/12/2026,
**nessuno script eseguito, nessun MCP/credenziale collegato**; delle nuove ho scaricato
**solo file `SKILL.md`** (raw GitHub) in `~/workspace/custom-skills-vendor/`.

### 2.1 Già installate (stelle riverificate 19/12/2026 via api.github.com)
| Repo | Stelle | Copre |
|---|---:|---|
| obra/superpowers | 340.820 | **debug sistematico**, TDD, verifica prima di “fatto” |
| anthropics/skills | 209.811 | frontend-design, webapp-testing (Playwright), brand |
| nextlevelbuilder/ui-ux-pro-max-skill | 165.646 | UI/UX |
| Leonxlnx/taste-skill | 131.308 | anti-slop, direzione visiva |
| pbakaus/impeccable | 128.462 | critique/audit/polish |
| Nutlope/hallmark | 71.445 | anti-AI-slop design |
| emilkowalski/skills | 66.796 | motion, animation-performance, fix-layout-shift |
| vercel-labs/agent-skills | 36.115 | react-best-practices, vercel-optimize, web-design-guidelines |
| greensock/gsap-skills | 20.171 | GSAP + gsap-performance |
| kaankiziltug/logo-design-skill | 9.660 | logo |
| bangtutorial/bang-motion | 3.865 | motion video-like |
| oil-oil/oil-motion | 3.375 | animazioni scroll/mouse |
| plugin87/ux-ui-agent-skills | 3.335 | design system, WCAG 2.2 |
| addyosmani/web-quality-skills | 3.333 | **performance, Core Web Vitals, Lighthouse, a11y, SEO** |

Conclusione onesta: debug, performance e visual **erano già coperti** (superpowers
systematic-debugging; web-quality performance/CWV; vercel react/optimize; gsap-performance;
emil animation-performance). Il buco vero era **verifica visiva nel browser** (screenshot
desktop/mobile, popup, overflow, console) e **checklist DevTools** (LCP, a11y, cookie).

### 2.2 Candidate nuove valutate
| Repo | Stelle | Utile? | Perché |
|---|---:|---|---|
| ChromeDevTools/chrome-devtools-mcp | 63.963 | **Sì, scaricate solo SKILL.md** | skill debug-optimize-lcp, a11y-debugging, cookie-debugging, memory-leak, troubleshooting. Attenzione: per eseguirle serve il suo MCP → **non collegato** (regola Manuel); valgono come checklist/principi |
| oil-oil/oil-ui | 4.737 | **Sì, scaricata SKILL.md + oil-ux** | esplorare direzioni visive, confronto affiancato, review da screenshot reali; stesso autore di oil-motion già presente |
| lackeyjb/playwright-skill | 3.377 | **Sì, scaricata solo SKILL.md** | test browser, screenshot responsive, login/popup, link check. Senza i suoi script (non scaricati/eseguiti) è una guida, non un esecutore |
| SawyerHood/dev-browser | 6.786 | No | doppione di playwright-skill/browser già disponibile |
| juliobsz/skills | 2.033 | No | “award websites”: doppione taste/hallmark/impeccable, rischio slop |
| affaan-m/everything-claude-code | 325.044 | No | mega-raccolta: doppioni + superficie enorme, non una skill mirata |
| wshobson/agents | 43.952 | No | raccolta plugin/agenti, doppioni |
| VoltAgent/awesome-agent-skills / ComposioHQ/awesome-claude-skills / sickn33/antigravity-awesome-skills | 38.238 / 81.909 / 52.024 | No | liste/cataloghi, non skill da applicare |
| microsoft/playwright-mcp | 41.234 | No | MCP, escluso dalla regola; Playwright come concetto già coperto |
| supabase/agent-skills | 3.256 | No | noi usiamo Turso, non Supabase |
| Ricerche “claude skill debugging / web performance skill” | <1.000 le specifiche | No | sotto soglia 2.000: scartate anche se pertinenti |

Scaricate in: `custom-skills-vendor/chrome-devtools-skills/skills/*/SKILL.md` (6 file),
`custom-skills-vendor/oil-ui/SKILL.md` + `skills/oil-ux/SKILL.md`,
`custom-skills-vendor/playwright-skill/skills/playwright-skill/SKILL.md`.
Principi applicabili subito a Creattività: LCP = elemento hero (titolo/mosaico) senza
render-delay da animazioni/font; a11y = focus visibile nei popup, target ≥44px, contrasto
AA, tastiera/Escape; cookie-debugging = verificare che prima del consenso non partano
tile mappa/terze parti; playwright = screenshot 390px + desktop, test popup prenotazione/
login, overflow orizzontale, console pulita — **prima** di dire “fatto” a Manuel.

---

## 3. “Codice nuovo Raster che ha messo Cloud ultimamente”
Trascrizione vocale quasi certamente sbagliata in entrambi i nomi: **“Cloud” = Claude,
“Raster” = Rattle**. Ricerche fatte: `Raster programming language framework new 2026`,
`Cloudflare Raster`, `Google Cloud Raster December 2026`, `"Raster" Claude Anthropic`,
`"Rastar" programming language`, `Anthropic Rattle GitHub December 2026`.

Esiti:
- **Rattle (reale, 17/12/2026)**: `anthropics/rattle` su GitHub, verificato via API:
  19.360 stelle il 19/12, creato 2026-12-17, Apache-2.0, linguaggio Rust. È un linguaggio
  di sistema Rust-like, tipizzato dipendente, dove ogni funzione dichiara contratti
  `requires/ensures` con prova matematica (proof assistant AnTT) fino ai byte x86-64.
  Anthropic stessa dice: **research preview, non mantenuto, non accetta contributi, non
  auditato per sicurezza, buchi noti, non usare in produzione**; solo x86-64 Linux senza
  glibc, niente package registry, bootstrap 4-6 ore/32 GiB. Fonti:
  https://www.anthropic.com/news/formal (citata nelle ricerche) e repo
  https://github.com/anthropics/rattle ; sintesi: https://dev.to/umartechtalks/anthropic-rattle-the-programming-language-that-does-not-trust-ai-code-53ml
- **Raster (omonimi non pertinenti)**: `replikativ/raster` (70 stelle, calcolo numerico
  Clojure/JVM), Raster Tools GIS Python, Raster BASIC per Atari ST, “raster” = immagini/
  layer in Nano Banana/Google Cloud. Nessun framework web “Raster” di Cloudflare/Google.
- **Cloudflare**: la novità vicina è “Radar Researcher” (dati internet), non un linguaggio.

**Valutazione per Creattività: non adottare Rattle.** Il sito è Next.js/TypeScript su
Netlify con Turso/Brevo, prenotazioni e popup: Rattle non fa web, non gira su Netlify/
browser/telefoni, richiederebbe riscrivere tutto in un linguaggio sperimentale senza
librerie web, contro l’avviso esplicito di Anthropic. L’idea utile da rubare è solo il
principio: contratti/verifiche esplicite (test, tipi, controlli posti atomici) nel codice
TypeScript esistente. Se Manuel intendeva altro, serve il nome scritto/screenshot.

### 3.1 Aggiornamento 19/12 sera: nome confermato da Manuel, specifiche fatte
Manuel ha mandato il link ufficiale https://github.com/anthropics/rattle :
il nome corretto è **Rattle** (non Raster), di Anthropic (non "Cloud").
Letti README, `rattle/docs/GUIDE.md`, `rattle/README.md` e primer AnTT
ufficiali. Confermato: research preview non mantenuto/non auditato,
warning esplicito contro deployment e verifica di codice non fidato,
contratti `requires/ensures` in AnTT, semantica formale su MIR, backend
x86-64 Linux verificato, solo low-level, bootstrap 4-6 ore/32 GiB.
**Il sito Next.js NON viene riscritto in Rattle.** Al suo posto, in
`verifica-rattle/`: specifiche AnTT (`specs/Lib.antt`) e contratti Rattle
(`src/lib.rt`) per le regole di prenotazione vere del sito (posti mai
negativi/entro capienza, decremento atomico con ultimo posto a esattamente
un successo, età 10-14, max 3 partecipanti, cancellazione con tetto
capienza, lista d'attesa solo a pieno), README in italiano semplice e un
modello di controllo Python eseguito davvero (15/15, incluse 20 richieste
contemporanee sull'ultimo posto = 1 sola confermata). **Verifica formale
AnTT/Rattle NON eseguita**: toolchain non installabile in questa VM
(~7,8 GiB RAM, niente cargo/bazel, contro 16-32 GiB e 4-6 ore ufficiali);
sintassi/nomi seguono i docs ufficiali ma restano da confermare col
checker. Trovato anche un caso limite nel sito: 1 posto libero +
richiesta da 3 = né prenotazione né lista d'attesa (l'attesa apre solo a
0 posti); decisione a Manuel, nessuna modifica fatta.

---

## 4. Privacy / cookie / minori — Italia/UE a dicembre 2026
*Sintesi informativa, non consulenza legale.*

### 4.1 Quadro vigente (la riforma non è ancora legge)
- **Art. 122 Codice privacy** (recepisce ePrivacy art. 5(3)): memorizzare/leggere info sul
  dispositivo solo con consenso, salvo cookie tecnici strettamente necessari.
- **Garante, Linee guida cookie 10/06/2021** (provv. n. 231, doc. web 9677876, in vigore
  10/01/2022): fonte ufficiale https://www.garanteprivacy.it/home/docweb/-/docweb-display/print/9677876
  e comunicato https://www.garanteprivacy.it/home/docweb/-/docweb-display/docweb/9679893
- **GDPR** (UE 2016/679): principi art. 5, basi giuridiche art. 6, consenso art. 7, minori
  art. 8, informative artt. 12-14, diritti artt. 15-22, responsabili art. 28.
- **Novità 2025-2026**: proposta ePrivacy Regulation ritirata (GU UE 06/10/2025); **Digital
  Omnibus** proposto dalla Commissione 19/11/2025, mandato Consiglio 21/10/2026, Parlamento
  senza posizione a inizio dicembre 2026 → **non è legge, valgono le regole attuali**.
  Fonti: https://uselimes.com/learn/digital-omnibus-cookies ·
  https://clairancy.com/insights/cookies-consent-reform ·
  https://clearanalytics.eu/blog/digital-omnibus-cookies
  (La riforma renderebbe obbligatorio rifiuto in 1 click e attesa 4-6 mesi dopo rifiuto:
  il nostro banner con Rifiuta pari + 6 mesi è già in quella direzione.)

### 4.2 Requisiti banner (checklist da verificare sul sito)
1. **Niente non-tecnici prima del consenso**: niente analytics/profilazione (noi: niente
   Google Analytics ✓), niente tile mappa OpenStreetMap/Leaflet, font di terze parti o
   embed finché l’utente non acconsente alla categoria funzionalità.
2. **X visibile in alto a destra = rifiuto**, stessa evidenza grafica degli altri comandi.
3. **Accetta e Rifiuta stesso livello, stessa facilità/peso grafico** (1 click entrambi);
   Personalizza altrettanto raggiungibile. Niente Rifiuta nascosto nelle preferenze.
4. **Granulare per finalità, tutto spento di default**; tecnici sempre attivi dichiarati.
5. **Vietati**: scroll-consent, cookie wall, caselle pre-spuntate, dark pattern (colori/
   dimensioni che spingono ad accettare), testi ambigui.
6. **Scelta ricordata almeno 6 mesi** (cookie tecnico/localStorage con scadenza), banner
   non riproposto prima, salvo cambi significativi o cancellazione da parte dell’utente.
7. **Modificabile sempre**: link “Gestisci cookie” nel footer di ogni pagina.
8. **Informative Privacy e Cookie** complete, collegate da banner **e** footer, linguaggio
   chiaro (anche per minori/genitori): titolare, finalità, basi giuridiche, dati, destinatari/
   responsabili, trasferimenti, conservazione, diritti, reclamo Garante, elenco cookie
   (nome/categoria/durata/terze parti).
9. Indicizzazione Google (SEO/Search Console) ≠ analytics: non richiede consenso cookie;
   non installare GA/Tag Manager “per sicurezza”.

Stato attuale da codice (sola lettura): `CookieBanner.tsx`/`consent.ts`/`privacy/page.tsx`
già impostati su queste regole (X=rifiuto, Accetta/Rifiuta/Personalizza, granulare spento,
6 mesi, footer, niente analytics, mappa come funzionalità). Da verificare in Fase B con
test browser: che la mappa non carichi tile prima del consenso e che Accetta/Rifiuta
abbiano davvero pari peso visivo su mobile.

### 4.3 Minori 10-14, prenotazioni, account, fornitori
- **Età digitale Italia: 14 anni** (art. 8 GDPR + art. 2-quinquies Codice privacy): sotto i
  14, consenso a servizi online offerti direttamente al minore solo da chi ha responsabilità
  genitoriale. Fonte: https://www.consulentiprivacy.it/guide/consenso-digitale-minori-14-anni-verifica-eta.html
  Per Creattività la via pulita: **account del genitore** (email OTP) che prenota per il
  figlio; dichiarazione esplicita “prenoto come genitore/responsabile”; niente account
  autonomo 10-13 anni basato sul solo consenso del minore.
- **Dati prenotazione**: nome/cognome/età 10-14 = minimizzazione ok se serve a organizzare/
  sicurezza; base giuridica da dichiarare (esecuzione servizio richiesto dal genitore).
  **“Info in più” (es. allergie) può essere dato sanitario = categoria particolare art. 9
  GDPR**: campo facoltativo, avviso chiaro, accesso solo staff autorizzato, cancellazione
  rapida post-festival; valutare se serve davvero o basta “contattateci”.
- **OTP email**: codice breve scadenza, hash, rate-limit (già previsto); email = dato del
  genitore. **Brevo** (email transazionali): responsabile art. 28, DPA nei termini, server
  UE ma sub-responsabili anche extra-SEE con SCC/DPF; disattivare tracciamento aperture/click
  per email a famiglie/minori. Fonte: https://the-power-of.ai/blog/brevo-gdpr
- **Turso/Netlify/hosting**: dichiarare responsabili, **regione del database** e trasferimenti
  extra-UE con garanzie; oggi in informativa è generico (“fornitori tecnici… garanzie GDPR”).
- **Diritti**: accesso, rettifica, cancellazione, limitazione, opposizione, portabilità,
  revoca consenso, reclamo Garante; tempi/conservazione concreti (es. cancellazione account/
  prenotazioni entro X mesi dal festival), non “tempo necessario” vago.
- Foto/video al festival, diario/valigia in localStorage, chat staff: se esistono, vanno
  dichiarati (il diario locale resta sul dispositivo: dirlo, come già fatto).

### 4.4 Dati reali mancanti (placeholder onesti, da chiedere a Manuel — non inventare)
`[TITOLARE: denominazione esatta Ci.Vi.Vo. “Creattività”? forma giuridica, sede legale]`,
`[P.IVA/codice fiscale se esiste]`, `[email privacy reale e monitorata — info@creattivita-miramare.it esiste davvero?]`,
`[referente privacy/DPO se nominato]`, `[ruoli Scuola/Istituto Comprensivo/Comune: titolari congiunti o no?]`,
`[regione Turso + DPA]`, `[account Brevo: DPA accettato? tracking off?]`, `[hosting Netlify: regione/funzioni]`,
`[tempi conservazione decisi]`, `[chi accede a prenotazioni/info allergie]`,
`[foto/video: liberatorie?]`. Senza questi, l’informativa resta una bozza corretta nella
forma ma incompleta nei fatti.

---

## 5. Pagina 404
Già presente e curata (`src/app/not-found.tsx`: tessera corallo ruotata, “Pagina non
trovata”, link home/laboratori/mappa). In ricolorazione: fondo crema, 404 corallo-700,
testo inchiostro, CTA primaria sole “Torna alla home”, secondarie ghost laboratori/mappa/
prenota; deve restituire vero status 404 (non soft-404), niente banner/popup che coprono
i link su mobile, stesso header/footer del sito. Nota: la 404 Netlify attuale del dominio
è un problema di deploy/crediti, non di questa pagina.

---

## 6. Cosa fare in Fase B (consiglio, in ordine)
1. Ricolorare con ricetta 70/20/10 §1.3 senza toccare struttura/popup/percorso.
2. Verifica visiva screenshot desktop+390px e test popup (principi playwright/oil-ui).
3. Checklist LCP/a11y/cookie (principi chrome-devtools + web-quality già presente).
4. Completare informativa con dati reali §4.4; test “niente tile mappa prima del consenso”.
5. **Non** introdurre Rattle/Raster; ottimizzare TypeScript/Next esistente.
