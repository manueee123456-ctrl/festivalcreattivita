# Fase C — Demo artifact `creattivita-festival`: istruzione pronta + autocritica
19 dicembre 2026 · preparata dal subagent Fase C

## Blocco strumento (onesto)
In questa sessione subagent (depth 2) `artifact.edit` **non è tra gli strumenti disponibili**:
caricato il namespace `artifact`, espone solo `artifact.restore`, `artifact.share`,
`artifact.unshare`; la chiamata `artifact.edit` ha risposto "Unknown tool … non-retryable".
Per le regole dell'artifact (`ts-spaces/creattivita-festival/AGENTS.md`) non si modifica a mano
il bundle né si fa `bun run build`: non pubblicherebbe nulla. Quindi la demo **non è ancora
aggiornata**: il parent deve lanciare `artifact.edit` (slug `creattivita-festival`) con
l'istruzione qui sotto. Tutto il resto (lettura skill, diagnosi, autocritica screenshot,
verifica codice) è fatto e riportato qui.

- verbatim_request (come Fase B): `colori di prima, login/registrazione popup, bottoni animati, privacy/cookie collegate+banner legale, 404, scritte mobile`

## Istruzione completa da passare al builder
Aggiorna SOLO la demo artifact `creattivita-festival` (non sito Next.js, non GitHub, non app,
non preview). Leggi prima `~/workspace/creattivita-festival/RICERCA-SKILL-RASTER-COLORI-2026-12-19.md`
(§1 ricetta 70/20/10, §4 privacy/cookie, §5 404) e `REDESIGN-RAGIONAMENTO-2026-12-19.md`
(manifesto/mosaico/percorso restano). Requisiti identici alla preview approvata:

1. **Colori di prima, proporzioni 70/20/10 chiare**: 70% crema/sabbia/cielo chiaro/bianco card;
   20% mare/inchiostro soprattutto testo, fondo pieno solo banda date sottile (o footer) +
   blocco Cinema/notte, mai due sezioni scure consecutive; 10% accenti sole/corallo/turchese/
   foglia in tessere/chip/icone/CTA/numeri, max 2–3 saturi per sezione. In concreto: aree da
   5 tessere piene → card bianche/crema con bordo superiore 6px colore area + chip icona pieno
   (max 1 tessera piena); Flash Mob da sole pieno → sole-100/sabbia con accenti; percorso
   cielo chiaro con linea mare e pin piccoli; manifesto resta chiaro; CTA primaria sole/testo
   inchiostro (hover corallo-700/bianco), secondaria ghost inchiostro; bianco solo su mare e
   toni 700 AA; testo secondario minimo inchiostro/70. Dark mode coerente coi colori di prima
   (token esistenti, non seconda palette).
2. **Popup**: Prenota per laboratorio resta popup (giorno/ora/luogo/area/posti + nome, cognome,
   età 10–14 da menu, info extra facoltative). **Login, Registrazione (con OTP) e reset
   password diventano popup** (oggi sono pagine `accedi/registrati/reset`), stesso stile del
   popup Prenota (bianco/crema, accento mare, CTA sole), focus trap, Escape, target ≥44px;
   dopo login/registrazione da un Prenota, **riapre il popup Prenota** sul laboratorio scelto
   (logica già presente: non perderla). Nessuna sezione prenotazione separata come percorso
   principale.
3. **Bottoni animati quasi tutti**: hover lift + active press + focus-visible istantaneo,
   solo transform/opacity, ≤300ms, ease-out forte, niente `transition: all`, reduced-motion
   rispettato, hover solo pointer fine. Oggi `btn-motion` copre solo 12 occorrenze su ~119
   `<button>`: estendere a nav, footer, aree, chip, banner, popup, admin (senza animazioni
   infinite/decorative).
4. **Privacy + Cookie**: pagine collegate da footer **e** banner; banner Garante 2021: X in alto
   a destra = rifiuto, Accetta/Rifiuta stesso livello e **pari peso grafico** (oggi Accetta è
   pieno corallo e Rifiuta ghost: pareggiarli), Scegli/Personalizza granulare per finalità con
   tutto spento di default (tecnici sempre attivi dichiarati), scelta ricordata ≥6 mesi
   (già 180 giorni: mantenere), "Impostazioni/Preferenze cookie" sempre nel footer, niente
   non-tecnici (tile mappa) prima del consenso, niente analytics. **Mobile**: i link
   privacy/cookie nel banner devono essere visibili senza scorrimento interno nascosto
   (oggi a 390px il testo è tagliato a `max-h-[4.6rem]` con scroll interno e i link non si
   vedono: accorciare il testo o rendere i link sempre visibili sopra i pulsanti).
5. **404 curata**: crema, numero corallo-700, tessera corallo ruotata, CTA primaria sole
   "Torna alla home" + secondarie ghost laboratori/mappa/prenota (oggi solo home), stesso
   header/footer, banner/popup non coprono i link su mobile.
6. **Parità mobile/desktop, nessuna scritta nascosta**: verificare ogni `hidden`/`sm:`/`lg:`
   (sottotitolo header, data footer `hidden sm:inline`, mappa `hidden lg:block` con alternativa
   mobile già presente) e garantire che ogni testo desktop esista anche a 390px (menu hamburger
   vero incluso); niente overflow orizzontale, niente tagli.
7. **Funzioni demo complete da mantenere**: OTP registrazione/reset, mie prenotazioni con QR,
   admin completo, dark mode, cookie, promo diario/backstage con "non mostrare più", musica
   on/off "Classical vibes 2" senza autoplay e continua tra le viste, sponsor 14 con loghi veri,
   date 2–4 settembre 2027, percorso scuola→parco→mare, mosaico FDC con tessera corallo ruotata,
   anti-AI (niente foto AI, emoji-icone, hero generica, gradienti sul testo, metriche inventate).
8. **Verifica prima di dire fatto**: screenshot reali desktop + 390px letti davvero (hero,
   aree ricolorate, popup Prenota, popup Login/Registrazione/OTP/reset, banner cookie mobile,
   privacy/cookie, 404, dark mode), test funzioni chiave (prenota→login popup→riapertura
   Prenota, OTP, QR, admin, musica, promo non-mostrare-più), overflow orizzontale assente,
   console pulita, autocritica con difetti residui e almeno il peggiore corretto.

## Autocritica stato attuale demo (screenshot audit 19/12 18:48 + codice)
- Hero già chiara e leggibile, manifesto già bianco: la parte "pesante" è sotto — 5 aree a
  tessere piene, banda percorso mare piena, Cinema scuro seguito da Flash Mob sole pieno,
  CTA corallo-700 ovunque. È il 35–50% saturo che Manuel ha bocciato: va ridotto, non ridisegnato.
- Banner cookie mobile: occupa mezza schermata, testo tagliato con scroll interno invisibile,
  link privacy/cookie fuori vista; Accetta pieno vs Rifiuta ghost = peso non pari.
- Login/registrazione/reset sono pagine, non popup (gap principale Fase C).
- 404 povera: solo bottone home.
- Bottoni: animazione solo sulle classi principali; nav/footer/aree quasi fermi.
- Mobile: header a una riga ok, hamburger presente; da verificare parità testi (vedi punto 6).

## Skill lette (solo SKILL.md, nessuno script eseguito) e per cosa
- taste-skill: anti-AI, apertura chiara in 3 secondi, critica del difetto più grande prima.
- hallmark: token colore/font, niente `transition: all`, overflow-x clip, focus-visible, reduced-motion.
- impeccable: critique/audit/polish del frontend esistente.
- emilkowalski (emil-design-eng, animation-performance, fix-layout-shift): bottoni animati ≤300ms, solo transform/opacity, niente layout shift.
- ui-ux-pro-max + ux-ui (design-qa, a11y-audit): gerarchia, target ≥44px, WCAG 2.2 AA, parità mobile.
- gsap (core, scrolltrigger, performance): reveal scroll sobri, mosaico che si compone, percorso che si disegna, will-change solo dove serve.
- bang-motion / oil-motion / oil-ui (+oil-ux): criteri motion e review da screenshot reali affiancati (non copie).
- web-quality (accessibility, performance, core-web-vitals) + vercel (web-design-guidelines, react-best-practices): LCP hero senza render-delay, a11y popup, performance React.
- superpowers (systematic-debugging, verification-before-completion): verificare prima di dichiarare fatto.
- anthropics (frontend-design, webapp-testing): direzione visiva non generica, test flussi login/popup.
- chrome-devtools (a11y-debugging, cookie-debugging, debug-optimize-lcp): checklist focus/contrasto, niente tile mappa pre-consenso, LCP. Solo principi: MCP non collegato (regola Manuel).
- playwright-skill: criteri screenshot 390px+desktop, overflow, console, link check. Solo guida: script non eseguiti.
