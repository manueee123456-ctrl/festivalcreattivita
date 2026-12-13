# Audit skill/plugin da GitHub — Creattività, 13 dicembre 2026

Regola di Manuel applicata alla lettera: installati **solo** repo con **almeno 2.000 stelle**
verificate sull'API pubblica di GitHub (`https://api.github.com/repos/<owner>/<repo>`)
il **13 dicembre 2026**. Nessuno script/installer dei repo è stato eseguito: clone
`--depth 1` (sparse per i due repo enormi) in `~/workspace/custom-skills-vendor/` e
lettura dei soli file `SKILL.md` rilevanti. Nessun MCP server e nessuna credenziale collegati.

## Installati (≥ 2.000 stelle, pertinenti)

| Repo | Stelle verificate 2026-12-13 | Licenza | Ultimo push | Installato in | Contenuto / pertinenza |
|---|---|---|---|---|---|
| anthropics/skills | 207.710 | Apache-2.0 (per-skill; API senza licenza repo) | 2026-12-04 | `custom-skills-vendor/anthropics-skills/` | Skill ufficiali Anthropic, 20 SKILL.md + script (non eseguiti). Pertinenti: `frontend-design` (anti-default/anti-slop), `webapp-testing` |
| obra/superpowers | 337.242 | MIT | 2026-12-12 | `custom-skills-vendor/superpowers/` | Metodologia agenti, 15 SKILL.md + script (non eseguiti). Pertinenti: `verification-before-completion`, `requesting-code-review`, `systematic-debugging` |
| nextlevelbuilder/ui-ux-pro-max-skill | 163.280 | MIT | 2026-12-13 | `custom-skills-vendor/ui-ux-pro-max/` | UI/UX design intelligence, 13 SKILL.md + molti script Python di ricerca (non eseguiti). Checklist priorità 1-10 |
| pbakaus/impeccable | 126.070 | Apache-2.0 | 2026-12-13 | `custom-skills-vendor/impeccable/` (sparse, repo ~984 MB) | Design/critique/audit/polish. Il launcher è un binario del repo: **non eseguito**, usata solo la lettura del SKILL.md |
| Nutlope/hallmark | 69.976 | MIT | 2026-11-11 | `custom-skills-vendor/hallmark/` (sparse, repo ~234 MB) | **Anti-AI-slop** esplicita, 1 SKILL.md + references + script Node `sloplint` (non eseguiti). Opzionali e **non collegati**: MCP "Inspo" e `TOGETHER_API_KEY` |
| emilkowalski/skills | 65.127 | MIT | 2026-12-13 | `custom-skills-vendor/emilkowalski-skills/` | Design engineering/animazioni, 22 SKILL.md, **zero script**. Pertinenti: `review-animations`, `emil-design-eng`, `animation-performance`, `fix-layout-shift` |
| vercel-labs/agent-skills | 35.894 | MIT (dichiarata nelle skill; API senza licenza repo) | 2026-12-11 | `custom-skills-vendor/vercel-agent-skills/` | Skill ufficiali Vercel, 9 SKILL.md + script (non eseguiti). Pertinenti: `react-best-practices` (70 regole Next.js/React), `web-design-guidelines` (snapshot regole UI/a11y), `composition-patterns` |
| plugin87/ux-ui-agent-skills | 3.308 | MIT | 2026-11-18 | `custom-skills-vendor/ux-ui-agent-skills/` | Design system + WCAG 2.2 AA/AAA, 27 SKILL.md + gate script (non eseguiti). L'installer `npx ux-ui-agent-skills init` **non** è stato lanciato: modalità "guidance-only", nessun verdetto misurato dai suoi gate |
| addyosmani/web-quality-skills | 3.275 | MIT | 2026-08-24 | `custom-skills-vendor/web-quality-skills/` | Qualità web da Lighthouse/Core Web Vitals, 6 SKILL.md, 1 script (non eseguito): `accessibility`, `core-web-vitals`, `seo`, `performance`, `best-practices`, `web-quality-audit` |

## Scartati sotto soglia (< 2.000 stelle, NON installati)

| Repo | Stelle verificate 2026-12-13 | Nota |
|---|---|---|
| **a-ng-d/skills-ui-color-palette** | **1** | ⚠️ È il repo già clonato il 12/12 su richiesta di Manuel in `.claude/vendor/uicp-skills`. Con la regola delle 2.000 stelle **non sarebbe installabile**: va trattato come materiale non verificato, e richiede comunque il suo MCP server (non disponibile, mai collegato). I principi palette/contrasto già applicati restano validi perché verificati con audit WCAG propri, non per autorità della skill |
| vercel-labs/next-skills | 995 | Ufficiale Vercel ma sotto soglia |
| borghei/Claude-Skills | 1.340 | Raccolta generica, sotto soglia |
| meodai/skill.color-expert | 701 | Colore/APCA, sotto soglia |
| Community-Access/accessibility-agents | 474 | WCAG 2.2 AA, sotto soglia |
| dembrandt/dembrandt-skills | 258 | UX/design system, sotto soglia |
| avivgerz-hue/unslop | 86 | Linter anti-slop React/Next/Tailwind: pertinente ma sotto soglia, non installato |

## Sopra soglia ma non installati (scelta motivata)

- `wshobson/agents` (43.549★, MIT) e `alirezarezvani/claude-skills` (31.236★, MIT):
  raccolte enormi e generiche; per questo audit bastano le skill mirate sopra.
- `vercel-labs/skills` (43.532★, MIT): è lo strumento `npx skills`, non contenuti.
- `dequelabs/axe-core` (8.017★, MPL-2.0) e `GoogleChrome/lighthouse` (31.364★, Apache-2.0):
  strumenti di test, non skill; da usare come tool di misura, non da "installare come skill".
- Ricerca "code review/sicurezza" su GitHub: nessun candidato skill specifico sopra
  le 2.000 stelle (i primi risultati erano 210★, 161★, 124★). Per la review si usano
  `superpowers` (processo) + regole Vercel (server/auth) + verifica propria.

## Checklist estratte, applicabili subito a questo audit

### Anti "AI slop" (Hallmark + Anthropic frontend-design + Impeccable)
- [ ] Colori e font solo tramite token dichiarati (`:root`/tema): niente hex/font letterali sparsi nei componenti
- [ ] Mai `transition: all`; mai animare `width/height/top/left`
- [ ] `overflow-x: clip` su `html` e `body`; mai `100vw`
- [ ] Ogni elemento interattivo ha `:focus-visible` immediato
- [ ] Ogni animazione ha fallback `prefers-reduced-motion`; contenuto visibile anche senza JS
- [ ] Nessuna metrica/testimonianza/logo inventati
- [ ] Niente eyebrow in maiuscolo tracciato sopra ogni titolo; niente meta-stringhe con "·"; niente frecce incollate ai link; niente puntini di stato decorativi
- [ ] Niente gradiente viola-blu, card dentro card, emoji come icone
- [ ] Hero: titolo + una frase + azione primaria visibili senza scroll; ~80 parole per schermata
- [ ] Contenitore con larghezza massima centrata; a schermi larghi crescono i margini, non la misura
- [ ] Tell da default AI da cercare nel codice: crema calda + serif + terracotta "a prescindere", kit di card identiche con stessa ombra, numerini 01/02/03 dove non c'è una sequenza, una parola in corsivo/colore nel titolo, label monospace per dati piccoli
- [ ] Il brief vince: palette mediterranea e scelte di Manuel non si "correggono" verso il gusto della skill (Impeccable)
- [ ] Movimento non richiesto dall'utente: poco e deliberato; un momento orchestrato, non fade-up su ogni sezione e hover su ogni card

### Next.js / React (Vercel react-best-practices, 70 regole)
- [ ] Niente waterfall: `Promise.all` per operazioni indipendenti, await spostati dove servono, Suspense per lo streaming
- [ ] Bundle: import diretti (niente barrel), `next/dynamic` per componenti pesanti (es. mappa Leaflet), terze parti dopo l'hydration o solo quando la funzione si attiva
- [ ] Server: autenticare server action come API route; minimizzare i dati passati ai client component; niente stato mutabile di modulo in SSR; I/O statico (font, loghi) a livello di modulo
- [ ] Re-render: stato derivato durante il render, non in effect; niente componenti definiti dentro componenti; dipendenze primitive negli effect
- [ ] Rendering: condizionali con ternario (non `&&` con valori falsy), script con defer/async, niente flicker di hydration
- [ ] Client: listener globali deduplicati, passivi per lo scroll; localStorage versionato e minimo

### Accessibilità WCAG 2.2 (web-quality-skills + ux-ui-agent-skills + ui-ux-pro-max)
- [ ] Contrasto misurato, non a occhio: 4.5:1 testo, 3:1 UI/testo grande; nessun numero dichiarato senza misura
- [ ] Tastiera completa, focus visibile ≥3:1, focus non oscurato da header/banner fissi (2.4.11)
- [ ] Target touch ≥24×24 (WCAG) e in pratica 44×44 con 8px di spaziatura (ui-ux-pro-max)
- [ ] Nome/ruolo/stato per screen reader su ogni controllo; pulsanti solo-icona con label
- [ ] Nessuna informazione veicolata solo dal colore
- [ ] Form: label visibili (non solo placeholder), errori vicino al campo, niente reinserimento ridondante (3.3.7), autenticazione accessibile (3.3.8, OTP incollabile)
- [ ] `lang` corretto, navigazione coerente, skip link, live region per esiti (prenotazione, toast)
- [ ] Alt text reali; decorativi nascosti agli screen reader
- [ ] Audit automatico (axe/Lighthouse) + verifica manuale tastiera: l'automatico da solo non basta

### Animazioni (Emil Kowalski review-animations)
- [ ] Ogni animazione giustificata (stato, feedback, continuità spaziale), non "fa figo" su elementi visti spesso
- [ ] UI sotto i 300ms; `ease-out`/curve custom in entrata, mai `ease-in` sulla UI
- [ ] Mai `scale(0)`: partire da 0.9-0.97 + opacità; popover/dropdown scalano dal trigger, non dal centro
- [ ] Solo `transform`/`opacity`; hover animati solo con `@media (hover:hover) and (pointer:fine)`
- [ ] `prefers-reduced-motion`: più gentile, non zero (opacità/colore restano, il movimento sparisce)

### Qualità web / SEO (addyosmani/web-quality-skills)
- [ ] Misurare prima di ottimizzare: LCP, INP, CLS (CLS < 0.1, spazio riservato a immagini/banner)
- [ ] Immagini WebP/AVIF, lazy sotto la piega, dimensioni dichiarate
- [ ] SEO tecnico: robots/sitemap coerenti, aree admin/private escluse, risorse di rendering non bloccate; indicizzazione Google sì, Analytics no (scelta di Manuel)

### Processo di verifica (superpowers)
- [ ] Nessuna affermazione "fatto/perfetto/senza bug" senza evidenza fresca: comando eseguito, output letto, exit code controllato
- [ ] Build OK ≠ test OK ≠ requisiti OK: checklist requisito per requisito
- [ ] I report degli agenti/subagenti si verificano indipendentemente (diff, output), non si credono sulla parola
