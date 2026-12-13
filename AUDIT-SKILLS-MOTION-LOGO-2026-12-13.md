# Skill motion design e logo/brand — ricerca e installazione

Controllo stelle: **13 dicembre 2026**, via API GitHub (`api.github.com/repos/<owner>/<repo>` e search API).
Regola di Manuel: installare solo repo con **≥2.000 stelle**. Installazione = `git clone --depth 1` in
`~/workspace/custom-skills-vendor/`, lettura dei `SKILL.md`. **Nessuno script, installer o launcher eseguito,
nessun MCP o credenziale collegati.**

Già presenti prima di questa ricerca (non duplicati): anthropics/skills, obra/superpowers, ui-ux-pro-max,
impeccable, hallmark, **emilkowalski/skills (65.127★, animazioni)**, vercel-labs/agent-skills,
ux-ui-agent-skills, web-quality-skills.

## Installati ora

| Repo | Stelle verificate | Licenza | Ultimo push | Dove | A cosa serve qui |
|---|---:|---|---|---|---|
| `greensock/gsap-skills` | 19.908 | MIT | 2026-07-29 | `custom-skills-vendor/gsap-skills/` | Skill **ufficiali GSAP**: core, timeline, ScrollTrigger, React, performance. 8 SKILL.md letti (core/performance/scrolltrigger in dettaglio). |
| `kaankiziltug/logo-design-skill` | 9.235 | MIT | 2026-12-07 | `custom-skills-vendor/logo-design-skill/` | Logo/brand mark da brief a file di produzione: concept, geometria SVG, test 16px/monocolore/reverse, varianti favicon/app icon, libreria di riferimento. Script Python **non eseguiti** (regola di questa ricerca). |
| `bangtutorial/bang-motion` | 3.750 | MIT | 2026-09-15 | `custom-skills-vendor/bang-motion/` | Motion graphic cinematografiche in browser (HTML+GSAP). Utile come anti-pattern "effetto PowerPoint"; orientata a video/promo, non a UI di sito. Testo in indonesiano. |
| `oil-oil/oil-motion` | 3.339 | MIT | 2026-12-05 | `custom-skills-vendor/oil-motion/` | Animazioni web guidate da scroll/puntatore/touch con sequenze generate. **Attenzione:** la generazione richiede credenziali ZenMux — non collegate e da non collegare senza decisione esplicita. Utili solo i criteri di progettazione (driver, stato di riposo, fallback statico, pilot, QA mobile). Testo in cinese. |

## Sopra soglia ma non installati (scelta motivata)

| Repo | Stelle | Perché no |
|---|---:|---|
| `iart-ai/motion-skills` | 3.040 | Motion graphics/video e kinetic typography: fuori fuoco per le animazioni UI del sito. |
| `Vincentwei1021/video-shotcraft` | 26.848 | Video promo con Remotion, non animazioni web. |
| `alchaincyf/huashu-design` | 32.205 | Design generalista già coperto da hallmark/impeccable/ui-ux-pro-max. |
| `heydamir/unslop` | 29.798 | Anti-slop UI già coperto da hallmark. |
| `scenario-labs/skills` | 5.064 | Generazione media AI, non motion/logo design. |
| `EL4CTEO/blender-skills`, `xikhar/papercraft`, `signerlabs/ShipSwift`, `xikhar/pixelcore` | 5.847 / 4.563 / 3.300 / 2.807 | Blender, giochi, SwiftUI, pixel art: non pertinenti. |

## Scartati sotto soglia (<2.000★, non installati)

**Logo/brand:** `arnabbagxd/Brand-building-skills` 983★ · `fatihaydost/brand-identity-skill` 575★ ·
`neonwatty/logo-designer-skill` 230★ · `ziguishian/brand-design-skill` 222★ ·
`zstvns/design-skills` 84★ · `carrapido/rob-janoff-design` 21★.
Conclusione onesta: per logo/brand **una sola** skill supera la soglia (kaankiziltug, 9.235★);
le skill "brand identity" dedicate stanno tutte sotto.

**Motion:** `frankxai/awesome-motion-design-agent-skills` 354★ (lista curata GSAP/Motion/Lottie/Rive,
pertinente ma sotto soglia) · `lovisdotio/motion2code` 382★ ·
`iart-ai/web-animation-skills` 139★ (GSAP/SVG/Lottie/micro-interazioni: pertinente ma sotto soglia).

---

## Checklist MOTION applicabile subito (GSAP ufficiali + Emil Kowalski + criteri oil/bang)

Perché le animazioni attuali "fanno schifo" (diagnosi dai criteri): decorative infinite su desktop,
stesso fade-up su tutto, durate/easing non governati da token, nessun rapporto con frequenza d'uso.

1. **Prima domanda: deve animarsi?** Frequenza d'uso decide: azioni 100+/giorno o da tastiera = nessuna
   animazione; occasionali = standard; rare/primo accesso = si può osare (Emil).
2. **Token unici, niente valori inventati:** una scala di durate e 2 curve nel CSS, riusate ovunque.
   UI **sotto i 300 ms** (dropdown ~180 ms); modali/drawer/toast eccezioni motivate.
3. **Easing:** entrata/uscita `ease-out` forte — `cubic-bezier(0.23, 1, 0.32, 1)`; movimento su schermo
   `cubic-bezier(0.77, 0, 0.175, 1)`. **Mai `ease-in` su UI** (ritarda il momento che l'utente guarda).
   In GSAP: `power2.out`/`power3.out` di default, `back.out(1.7)` solo per overshoot giocoso mirato
   (festival ragazzi: ok su badge/confetti, non su menu e form).
4. **Mai `scale(0)`:** partire da `scale(0.9–0.97)` + opacità. Popover/menu crescono dal loro pulsante
   (`transform-origin` sul trigger), modali restano centrate.
5. **Solo transform e opacity** (compositor, 60fps): mai animare width/height/top/left; in GSAP alias
   `x/y/scale/rotation`, `autoAlpha` invece di opacity per nascondere davvero (niente elementi invisibili
   che bloccano i click). `will-change` solo mirato, non ovunque.
6. **Scroll:** reveal **una volta sola** (`once: true`), stagger breve (0,05–0,1 s tra card, totale ≤0,3 s),
   spostamento piccolo (12–24 px), niente scrub/pin su mobile e niente sezioni che si accendono/spengono
   come slide (anti-PPT di bang-motion: il mondo si muove, non le sezioni in fade).
7. **Decorative:** finite (2–3 cicli) o in pausa fuori viewport; su mobile (<768px) spente o ridotte;
   un solo elemento in movimento continuo per schermata al massimo (es. marquee), transform-only.
8. **Reduced motion sempre, insieme all'animazione, non dopo:** `prefers-reduced-motion` = varianti più
   gentili (resta opacità/colore, via spostamenti), più il toggle "disattiva animazioni" già previsto.
   In GSAP: `gsap.matchMedia()` con condizione reduced-motion e breakpoint mobile.
9. **Hover solo con puntatore fine:** `@media (hover: hover) and (pointer: fine)`; su touch niente stati
   hover appiccicosi.
10. **Stato di riposo e interruzione:** ogni animazione deve poter essere interrotta/invertita a metà senza
    salti (menu, player musicale, like); definire lo stato finale statico come fallback (criterio oil-motion).
11. **Verifica "a sensazione":** rallentare a 2–5× o inspector animazioni, frame per frame; provare su
    telefono vero; riguardare il giorno dopo. Build OK ≠ animazione buona.
12. **Se si adotta GSAP:** solo core + ScrollTrigger, import dinamico, cleanup in React (`useGSAP`/context
    revert), niente libreria per un fade che CSS fa già bene.

## Checklist LOGO/BRAND applicabile subito (kaankiziltug/logo-design-skill)

Brief Creattività: "Creattività – Festival della Didattica Creativa", Miramare (Rimini), ragazzi 10–14 e
famiglie, imparare facendo, palette mediterranea (sole, corallo, mare, turchese, sabbia, crema).
Il logo **non deve essere troppo facile/banale** (richiesta esplicita di Manuel).

1. **Identificatore, non spiegazione:** un'idea sola, dicibile in una frase; se serve un paragrafo, scartare.
   Semplice ma non piatto: ridurre finché l'idea è chiara, poi **un dettaglio proprietario** che lo rende suo.
2. **Cliché vietati senza twist vero** (equivalente festival/scuola/creatività): lampadina, pezzo di puzzle,
   arcobaleno, sole+onda letterali, bambini che saltano in silhouette, cappello da laurea, matita/pennello,
   ingranaggio con foglia, mani che sorreggono. Se un concetto è "il prodotto disegnato", spingerlo oltre o buttarlo.
3. **Processo:** 8–12 concept in una frase su almeno 2 tipi di marchio diversi (letterform "C", pittorico,
   astratto/geometrico, emblema), punteggio su chiarezza/distinzione/semplicità/rilevanza/piccola dimensione,
   costruire solo i **3 più forti e diversi**, mostrarli a Manuel prima di qualsiasi kit completo.
4. **Costruzione:** prima in **nero su bianco**, geometria esplicita (primitive, raggi, angoli esatti
   0/15/30/45/60/90°, spessori coerenti, spazio negativo vero con `fill-rule: evenodd`), pochi punti ancora,
   niente `<text>` nel marchio finale, niente gradienti/ombre a salvare una forma debole.
5. **Colore dopo la forma:** 1–2 colori dominanti dalla palette mediterranea (es. mare + corallo, o sole su
   inchiostro); deve funzionare **monocolore, in negativo e in scala di grigi**. Più di 3 colori = serve una
   ragione concettuale, non decorativa. Niente arcobaleno (vincolo Manuel).
6. **Test obbligatori prima di mostrarlo come "decente":** leggibile a **16–24 px** (favicon), a 16 m
   (striscione), monocolore, reverse su scuro, sfocato/socchiudendo gli occhi, specchiato e ruotato 180°
   (significati accidentali), accanto a loghi veri della stessa categoria (shelf test), test della lettera
   (una "C" modificata deve leggersi C al primo sguardo), giunzioni pulite senza tacche/grumi.
7. **Correzioni ottiche:** overshoot 1–3% su forme tonde/puntute, centro ottico leggermente sopra il
   geometrico, versione reverse alleggerita, versione piccola semplificata se i dettagli chiudono.
8. **Sistema, non disegno isolato:** il marchio deve generare favicon, icona app Android/iOS/EXE, pattern,
   lockup orizzontale e impilato, versione solo simbolo e solo wordmark, spazio di rispetto e dimensioni minime.
9. **Presentazione:** concetti in scala di grigi prima (il colore scatena dibattiti di gusto), una riga di
   idea per concetto, raccomandazione con un rischio onesto per ciascuno; kit completo solo dopo la scelta.
10. **Onestà:** nessuna garanzia di registrabilità/marchio senza ricerca professionale; licenza font da
    verificare per uso logo; dichiarare i test non eseguiti.

### Territori concettuali da esplorare (da valutare, non scelti)
- **"C" come gesto che fa:** lettera C costruita come traiettoria/segno di mano, con un vuoto che è anche onda o vela — rilevante ma non letterale.
- **Girandola/geometria in movimento:** forma astratta che suggerisce rotazione e gioco, costruita su griglia, un solo dettaglio asimmetrico proprietario.
- **Intreccio di tre luoghi:** tre forme semplici (scuola/parco/mare) che si incastrano in un unico segno compatto, senza disegnarli.
- **Scintilla/punto di partenza:** segno minimo da cui parte una linea che costruisce — "imparare facendo" come processo, non come oggetto.
