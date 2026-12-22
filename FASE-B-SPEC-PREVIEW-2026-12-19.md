# Fase B — specifica builder per artifact `preview-nuovo-look-creattivita`
19 dicembre 2026 · SOLO preview artifact. Non toccare sito Next.js, demo, GitHub, app.

Verbatim Manuel: "I colori usa quelli di prima... login e registrazione devono essere anche quelli popup... bottoni animati... privacy policy e cookie entrambe con pagine collegate, banner accetta/rifiuta/scegli, pagina 404, da mobile non appaiono quelle scritte"

Fonti lette: `RICERCA-SKILL-RASTER-COLORI-2026-12-19.md` (ricetta 70/20/10 + legale),
`REDESIGN-RAGIONAMENTO-2026-12-19.md` (manifesto lungomare, mosaico FDC, percorso
scuola→parco→mare), codice/screenshot attuali della preview (audit 18:38).

## Autocritica stato attuale (screenshot desktop + 390px + codice)
- Hero/manifesto già chiari e buoni: non rifarli. Il peso colore sta in: banda mare
  piena, 9 tessere aree piene, luoghi cielo pieno, Flash Mob sole pieno, 4 tile
  organizzatori piene, footer mare. Sommati = blocchi saturi dominanti, non "prima".
- Mobile nasconde davvero scritte: `.brand small{display:none}` ≤560 (sottotitolo
  "Festival della Didattica Creativa"), `.musica-label{display:none}` (resta solo ♪),
  `.mappa{display:none}` ≤900 (spariscono nomi luoghi/mappa). Nav desktop nascosta
  ma duplicata nel menu: ok solo se il menu conterrà TUTTI i link nuovi.
- Bottoni: animati solo `.btn`/area-tile/chip. Fermi: header, nav, footer, FAQ
  summary, chiudi popup, aggiungi/rimuovi, burger (ha solo morph icona).
- Mancano del tutto: login/registrazione, privacy, cookie+banner, 404, preferenze.
- Prenota popup già corretto (caratteristiche, nome/cognome/età 10–14/info, max 3,
  posti calano, demo etichettata): mantenerlo, aggiungere solo il cancello login.

## Skill usate (solo SKILL.md letti, nessuno script eseguito, nessun MCP)
- taste-skill: anti-AI-look, apertura chiara in 3s, una idea dominante, niente
  eyebrow/badge di routine, critica al difetto più grande prima.
- hallmark: token colore/font a :root, mai `transition:all`, overflow-x clip,
  minmax(0,1fr), niente italic-word nei titoli.
- impeccable: critique/audit/polish, gerarchia e finitura.
- emilkowalski (design-eng, animation-performance, fix-layout-shift): micro-interazioni
  bottoni <300ms, solo transform/opacity, niente layout shift da banner/popup.
- ui-ux-pro-max + ux-ui-agent-skills (design-qa, a11y-audit): target ≥44px, focus
  visibile, contrasto AA, parità contenuti mobile/desktop.
- gsap-skills (core, scrolltrigger, performance): reveal sobri once, clearProps,
  contenuto visibile senza JS, reduced-motion = stato finale.
- bang-motion + oil-motion (criteri): movimento con motivo (tessera che si compone,
  percorso che si disegna), niente loop decorativi/parallasse ovunque.
- oil-ui / oil-ux: confronto affiancato desktop vs 390px da screenshot reali.
- web-quality (accessibility, core-web-vitals, performance): LCP hero senza
  render-delay, CLS 0 da banner, a11y popup (focus trap, Escape, ritorno focus).
- vercel-agent-skills (web-design-guidelines): bottoni/link stati completi,
  input con label/autocomplete, niente zoom disabilitato.
- superpowers (systematic-debugging, verification-before-completion): probe prima
  di dire "fatto", evidenza non affermazioni.
- anthropics (frontend-design, webapp-testing): direzione visiva specifica,
  test flussi login/popup/responsive.
- chrome-devtools-mcp (a11y-debugging, cookie-debugging, debug-optimize-lcp):
  solo checklist — MCP NON collegato (regola Manuel). Cookie: niente non-tecnici
  prima del consenso; in preview mappa inline SVG (nessuna tile), niente GA.
- playwright-skill: solo principi di test (screenshot 390+desktop, popup, overflow,
  console) — script non eseguiti.

## 1. Colori di prima — 70/20/10, struttura manifesto intatta
Palette invariata: sole #FFC53D, corallo #FF6B4A, corallo-700 #B4432A, mare #0B4F6C,
turchese #14919B, turchese-700 #0D7A86, cielo #BFE6E8, sabbia #F2E7D5, foglia #4A7C59,
foglia-700 #3D6649, inchiostro #123240, crema #FFF8E7.
- 70% chiari: crema base, sabbia una sezione (prenota), cielo al 40–60% (luoghi:
  fondo cielo chiaro diluito su crema, non cielo pieno), bianco card/popup/sponsor.
- 20% mare/inchiostro: soprattutto testo. Fondi pieni solo: Cinema notte (unico
  blocco scuro vero), footer mare (chiusura), banda date/percorso SOTTILE una riga.
  Mai due sezioni scure/sature consecutive.
- 10% accenti: sole/corallo/turchese/foglia in tessere, chip, icone, CTA, numeri.
  Max 2–3 saturi per sezione; corallo = tessera fuori posto, non fondo.
Sezione per sezione:
- Header crema traslucida, testo inchiostro, CTA Prenota sole/inchiostro o
  corallo-700/bianco (una sola primaria).
- Hero crema (invariata), mosaico FDC: alleggerire segmenti (più cielo/sabbia/
  bianco, 2–3 pieni: mare, sole, tessera corallo ruotata).
- Banda "Dalla scuola al mare": sabbia o cielo/60, testo mare/inchiostro, filetti
  mare — oppure mare ma sottile. Non blocco alto.
- Manifesto bianco/crema (già così), sottolineatura sole, tessera corallo.
- Aree: card bianche/crema, bordo superiore 6px colore area, chip icona pieno
  (toni 700 se bianco sopra; sole con inchiostro), titolo inchiostro, testo
  inchiostro/70 minimo. Al massimo 1 tessera piena in griglia. Niente 9 pieni.
- Laboratori: invariati chiari; badge posti foglia-700/bianco o sole/inchiostro.
- Programma: fondo crema, card bianche, numero giorno mare su sabbia/cielo.
- Luoghi: cielo diluito, percorso mare, pin piccoli corallo/sole/mare. Mappa
  visibile anche mobile (vedi §6).
- Cinema: unico scuro #07364B. Flash Mob: sabbia/sole chiaro (sole al 15–25% su
  crema) con accenti sole/corallo, NON sole pieno a tutto schermo.
- Prenota invito sabbia (una volta), popup bianchi/crema, header sabbia, CTA
  primaria sole/inchiostro hover corallo-700/bianco, secondaria ghost inchiostro.
- Organizzatori: card bianche/crema con bordo/chip colore, non 4 tile piene.
- Sponsor bianco, 14 loghi veri invariati, nomi visibili. FAQ crema. Footer mare ok.
- Privacy/Cookie/404: crema, titoli inchiostro/mare, accento corallo-700, CTA sole.
Contrasti AA: bianco solo su mare/corallo-700/turchese-700/foglia-700; mai bianco
su corallo/turchese/sole base; secondario minimo inchiostro/70; titoli solidi,
niente gradiente testo.

## 2. Bottoni animati (quasi tutti)
Sistema unico per: .btn, header (Musica/Accedi/Prenota/burger), nav desktop+mobile,
chip filtri, select area, area-card, Prenota lab, FAQ summary, footer link,
chiudi popup, aggiungi/rimuovi partecipante, conferma, banner cookie, toggles,
link privacy/cookie/404, tabs login/registrazione.
- Hover (solo pointer fine): translateY(-2px) e/o cambio fondo, 140–180ms ease-out.
- Press: scale(.97–.98), 100ms. Focus-visible: outline 3px turchese-700 offset 3.
- Solo transform/opacity/background-color; mai transition:all, mai width/height.
- Target ≥44px (header mobile ≥46). Reduced-motion: niente transform, solo colore.
- Stati disabled/aria-pressed leggibili; chip selezionata corallo-700/bianco.

## 3. Popup Prenota (mantenere + cancello login)
Per laboratorio: caratteristiche (giorno, ora, luogo, area, posti rimasti, desc),
partecipanti nome/cognome/età select 10–14/info extra facoltativa, max 3,
posti calano a conferma, errore chiaro se posti insufficienti, demo etichettata
"anteprima, nessun dato inviato/salvato". Se non loggato (demo): al submit o
all'apertura mostrare scelta "Accedi / Registrati per prenotare" che apre popup
auth ricordando il laboratorio; dopo login demo riapre Prenota stesso laboratorio
con dati partecipanti conservati. Se loggato demo: nome account in header,
Prenota diretto. Lista d'attesa se esaurito (testo, demo).

## 4. Popup Login / Registrazione / OTP / reset
- Ingressi: header "Accedi" (desktop+mobile, testo sempre visibile), menu mobile,
  footer, e da Prenota. Stesso linguaggio popup prenotazione (bianco/crema,
  striscia mare, sheet mobile, focus trap, Escape, ritorno focus, aria-modal).
- Tabs Accedi | Registrati. Registrazione: nome/cognome genitore, email, password,
  checkbox dichiarazione "Sono genitore/responsabile e prenoto per un minore
  10–14" + link Privacy/Cookie; nota età digitale Italia 14 anni: account del
  genitore, niente account autonomo 10–13. Login: email+password, "Password
  dimenticata?" → vista reset (email → invio link demo). OTP: dopo registrazione
  (e come alternativa login) vista codice 6 cifre, inputmode numeric,
  autocomplete one-time-code, reinvia con countdown, codice demo mostrato in
  anteprima etichettato (es. "in anteprima usa 123456") — mai fingere invio reale.
- Demo etichettata ovunque: "Anteprima: nessun account vero, nessun dato inviato".
  Stato login solo in memoria/localStorage demo dichiarato; "Esci" in header/menu.
- Errori inline accessibili (aria-describedby), autocomplete corretti
  (email, current-password, new-password, given-name, family-name).

## 5. Privacy, Cookie, banner, 404 (viste collegate, hash routing)
Viste a pagina intera dentro artifact (#privacy, #cookie, #404 + link demo nel
footer "Pagina non trovata (anteprima)"): header/footer restano, titolo poster
calmo, testo leggibile max 68ch, link indietro home/laboratori, scroll top,
focus al titolo. Link da footer, banner, popup auth, FAQ.
Privacy completa (bozza onesta, disclaimer "non è consulenza legale; dati da
completare prima del lancio"): titolare placeholder esplicito
[TITOLARE: denominazione/sede/P.IVA da inserire], referente privacy placeholder,
finalità e basi giuridiche (prenotazione=esecuzione servizio richiesto dal
genitore; account/OTP; sicurezza), dati raccolti (genitore: nome/email; minore:
nome/cognome/età 10–14; info extra facoltativa con avviso possibile dato
sanitario art. 9, accesso solo staff, cancellazione rapida), fornitori
Brevo (email transazionali/OTP, responsabile art. 28, tracking aperture/click
disattivato per famiglie), Turso (database prenotazioni/account, regione da
dichiarare), Netlify (hosting), niente Google Analytics, indicizzazione Google
≠ analytics, conservazione (placeholder con proposta: cancellazione entro X mesi
dal festival), diritti GDPR (accesso, rettifica, cancellazione, limitazione,
opposizione, portabilità, revoca, reclamo Garante), minori (account genitore,
14 anni), foto/video placeholder liberatorie, diario locale sul dispositivo se
presente, contatti placeholder, data ultimo aggiornamento.
Cookie policy: cosa sono, tabella cookie/storage (nome, categoria, durata,
terze parti): consenso tecnico 6 mesi; sessione/login tecnico; funzionali solo
con consenso; statistiche/marketing NON usati; Google Fonts dichiarato;
mappa inline senza tile terze; come modificare/revocare (Preferenze cookie).
Banner Garante 2021: prima visita, X in alto a destra = rifiuto con pari evidenza,
Accetta e Rifiuta stesso livello/peso grafico 1 click, "Scegli" apre granulare
nello stesso banner: tecnici sempre attivi dichiarati, funzionali spento default,
statistiche/marketing "non usati" (niente toggle finto o spento+disabilitato
spiegato), Salva scelte pari evidenza. Niente scroll-consent, cookie wall,
pre-spuntate, dark pattern. Scelta ricordata ≥6 mesi (timestamp, scadenza 182gg),
non riproposto prima salvo revoca/cancellazione. Footer "Preferenze cookie"
riapre il pannello sempre. Mobile: banner leggibile, bottoni ≥48px pari larghezza,
non copre CTA in modo permanente (padding-bottom pagina quando visibile, CLS
controllato), testo breve + link Privacy/Cookie. Niente non-tecnici prima del
consenso; in preview dichiarare onestamente limiti demo (font Google).
404: crema, "404" grande corallo-700 con tessera ruotata, "Pagina non trovata",
testo umano, CTA sole "Torna alla home", ghost "Vedi i laboratori", link
programma/luoghi; banner/popup non coprono i link mobile. Nota: in artifact è
vista demo; nel sito vero deve dare status 404 reale.

## 6. Parità mobile/desktop — bug da correggere (audit 390 vs desktop)
1. Sottotitolo brand nascosto ≤560 → sempre visibile (header mobile a due righe
   se serve: riga1 brand completo+burger, riga2 Musica con etichetta+on/off,
   Accedi, Prenota pari target). Aggiornare scroll-margin se header più alta.
2. Etichetta "Musica" nascosta (solo ♪) → testo "Musica" + stato visibile sempre;
   musica on/off, NO autoplay, preload none, aria-pressed.
3. Mappa luoghi nascosta ≤900 → visibile mobile sopra il percorso, etichette
   ridisegnate leggibili a 390px (nomi luoghi + Mare Adriatico, font effettivo
   ≥12px), percorso scuola→parco→mare invariato con tempi.
4. Menu mobile deve contenere TUTTI i link desktop + nuovi: Laboratori,
   Programma, Luoghi, Domande, Prenota, Accedi/Registrati (o Esci), Musica,
   Privacy, Cookie, Preferenze cookie. Nessun link solo-desktop.
5. Nessun altro display:none di testi/link a nessuna larghezza (solo decorativi
   aria-hidden, marker summary, stati chiusi menu/popup/banner dopo scelta).
6. Controllo: testi aree, meta lab, programma, sponsor (14 nomi), FAQ, footer
   completi a 390; overflow-x 0; target ≥44; popup sheet 94dvh con safe-area.

## 7. Invarianti
Date 2–4 settembre 2027 (gio 2, ven 3, sab 4 — verificato), Miramare Rimini,
gratuito 10–14, sponsor 14 loghi, logo FDC, musica on/off no autoplay, filtri
giorno/area funzionanti, GSAP reveal sobri + reduced-motion, contenuto visibile
senza JS dove possibile, niente foto AI/emoji-icone/arcobaleno/3D.

## 8. Probe obbligatori prima di "fatto" (riportare esiti)
Desktop + 390px screenshot letti davvero (hero, aree, luoghi con mappa, eventi,
footer, privacy, cookie, 404, banner, popup auth, popup prenota); confronto
70/20/10; filtri giorno/area; Prenota→login→riapertura stesso lab→conferma posti
calano; registrazione→OTP demo→loggato; reset; banner Accetta/Rifiuta/X/Scegli
granulare+Preferenze footer+non riproposto; menu mobile tutti i link; musica
on/off; overflow 0; console pulita; focus trap/Escape popup; reduced-motion.
Autocritica finale: difetto peggiore visto negli screenshot corretto o dichiarato.
