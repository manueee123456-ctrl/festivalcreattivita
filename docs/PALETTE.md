# Palette e sistema di token — Festival Creattività

Palette mediterranea/adriatica, niente arcobaleno. Costruita seguendo la
skill **UI Color Palette** (`ui-color-palette-build-color-system`,
`ui-color-palette-audit-palette`, `ui-color-palette-scale-palette`,
`ui-color-palette-generate-semantic-code`, in
`.claude/vendor/uicp-skills/`), **applicata manualmente**: il server MCP
`ui-color-palette` (`https://mcp-uicp.yelbolt.workers.dev/mcp`) **non è
disponibile in questo ambiente**, quindi niente `get_palette`,
`get_color_system` o `generate_code`. Scale, token e audit sono costruiti
a mano con gli stessi principi della skill (scale a tinta/saturazione
costanti, Strategia A "primitive modes", audit WCAG 2.2 AA) e verificati
con calcolo diretto dei rapporti di contrasto.

## Primitivi (base, 500)

| Nome | Hex | Uso |
| --- | --- | --- |
| mare | `#0B4F6C` | brand, sfondi pieni |
| turchese | `#14919B` | accento freddo, decorazioni |
| sole | `#FFC53D` | unico accento caldo, testo solo inchiostro |
| corallo | `#FF6B4A` | accento, decorazioni, MAI testo bianco sopra |
| arancio | `#E85D3D` | accento secondario, decorazioni |
| cielo | `#BFE6E8` | sfondi chiari |
| sabbia | `#F2E7D5` | sfondi chiari |
| foglia | `#4A7C59` | successo, natura |
| inchiostro | `#123240` | testo principale |
| crema | `#FFF8E7` | sfondo chiaro |

## Scale (tinta/saturazione costanti, solo luminosità)

500 = base. 50/100/200/300/400 chiari, 600/700/800/900 scuri.
I toni **700** sono i "sicuri per il testo bianco".

| Famiglia | 50 | 100 | 200 | 300 | 400 | 500 | 600 | 700 | 800 | 900 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| mare | `#ECF8FD` | `#DAF1FB` | `#BAE5F8` | `#90D6F4` | `#58C1EE` | `#0B4F6C` | `#148EC2` | `#0F6C94` | `#0B516F` | `#08364A` |
| turchese | `#EDFCFD` | `#DBF8FA` | `#BBF2F6` | `#93EAF1` | `#5CE0EA` | `#14919B` | `#18B1BE` | `#0D7A86` | `#0E656C` | `#094448` |
| corallo | `#FFEEEB` | `#FFDED6` | `#FFC0B2` | `#FF9B85` | `#FF6947` | `#FF6B4A` | `#D62700` | `#B4432A` | `#7A1600` | `#520F00` |
| arancio | `#FDF0ED` | `#FBE1DB` | `#F7C6BB` | `#F2A492` | `#EC765B` | `#E85D3D` | `#BF3617` | `#922911` | `#6D1F0D` | `#491509` |
| sole | `#FFF9EB` | `#FFF3D6` | `#FFE8B2` | `#FFDA85` | `#FFC847` | `#FFC53D` | `#D69600` | `#A37200` | `#7A5600` | `#523900` |
| foglia | `#F2F7F4` | `#E5F0E9` | `#CFE2D5` | `#B2D1BC` | `#8CBA9A` | `#4A7C59` | `#508660` | `#3D6649` | `#2E4D37` | `#1E3325` |

In `tailwind.config.ts` le scale sono colori `mare-50…900` ecc.; in
`src/app/globals.css` i primitivi sono triplette RGB `--c-*` (così
l'editor colori dell'admin può sovrascriverli) e i toni 700 sono anche
`--c-mare-700`, `--c-turchese-700`, `--c-corallo-700`, `--c-arancio-700`,
`--c-foglia-700`.

## Token semantici (Strategia A — primitive modes)

Un solo binding per token; chiaro/scuro vivono a livello primitivo
(`--c-*` in `:root` / `html.dark`). Definizioni in `globals.css`,
classi Tailwind in `tailwind.config.ts`.

### Ruolo × stato

| Token | Light = Dark | Testo sopra | Contrasto |
| --- | --- | --- | --- |
| `brand` / default | mare 500 `#0B4F6C` | bianco | 8,94:1 |
| `brand-hover` | mare-700 `#0F6C94` | bianco | 5,84:1 |
| `brand-active` | mare-800 `#0B516F` | bianco | 8,68:1 |
| `accent` / default | sole 500 `#FFC53D` | **inchiostro** | 8,55:1 |
| `accent-hover` | corallo-700 `#B4432A` | bianco | 5,56:1 |
| `danger` / default | corallo-700 `#B4432A` | bianco | 5,56:1 |
| `danger-hover` | `#9E3B22` | bianco | 6,77:1 |
| `success` / default | foglia 500 `#4A7C59` | bianco | 4,86:1 |
| `success-hover` | foglia-700 `#3D6649` | bianco | 6,57:1 |
| `neutral` | inchiostro `#123240` | — | 12,75:1 su crema |

### Surface × content

| Token | Light | Dark |
| --- | --- | --- |
| `surface` | crema `#FFF8E7` | `#0D1E26` |
| `surface-raised` | bianco | `#182E38` |
| `surface-sunken` | sabbia `#F2E7D5` | `#1C323E` |
| `content` | inchiostro | `#E9F1F3` (14,90:1 su dark) |
| `content-inverse` | bianco | bianco |

In dark, i testi colorati (`text-mare`, `text-turchese`, `text-foglia`,
`text-corallo`/`text-danger`, `text-sole`) usano i toni chiari 300
della scala (es. mare-300 `#90D6F4`): il colore base su sfondo scuro
non passava (mare su `#0D1E26` = 1,91:1).

## Audit contrasto WCAG 2.2 AA

Soglie: 4,5:1 testo normale, 3:1 testo grande. Calcolo diretto
(luminanza relativa WCAG). Prima della correzione, 5 coppie usate nel
sito non passavano AA per il testo normale:

| Coppia (prima) | Rapporto | Esito |
| --- | --- | --- |
| bianco su corallo `#FF6B4A` | 2,82:1 | FAIL (badge categoria, toast errore, Hype, AudioPlayer) |
| bianco su turchese `#14919B` | 3,78:1 | solo testo grande (badge Sport) |
| bianco su arancio `#E85D3D` | 3,46:1 | solo testo grande |
| bianco su sole `#FFC53D` | 1,58:1 | FAIL (mai usato così, vietato) |
| corallo `#FF6B4A` su crema | 2,66:1 | FAIL (testo "facendo", logo) |

### Correzioni applicate

- Badge categoria corallo/turchese → `bg-danger` (`#B4432A`, bianco
  5,56:1) e `bg-turchese-700` (`#0D7A86`, bianco 5,07:1).
- Toast errore, Hype, pulsante audio, "gooey plus" → `bg-danger`.
- Hover del pulsante primario: `bg-corallo` → `bg-danger`.
- Testo corallo su chiaro (hero, logo) → `text-danger` (5,25:1 su crema).
- Shimmer text: gradiente mare → turchese-700 (4,78:1 su crema).
- Checkbox/slider: `accent-[#14919B]` → `accent-[#0D7A86]`.
- Email HTML: colori fuori palette `#FFB703`/`#1D3557` → sole/inchiostro
  (`#FFC53D`/`#123240`, 8,55:1).
- I `text-corallo` rimasti sono solo stelle SVG decorative
  (`FestivalArt`), non testo: esenti dal contrasto testo.

### Coppie verificate dopo la correzione (tutte AA)

| Testo | Sfondo | Rapporto |
| --- | --- | --- |
| bianco | mare | 8,94:1 |
| bianco | corallo-700 | 5,56:1 |
| bianco | turchese-700 | 5,07:1 |
| bianco | foglia | 4,86:1 |
| bianco | inchiostro | 13,50:1 |
| bianco | mare-700 | 5,84:1 |
| bianco | arancio-700 | 8,24:1 |
| bianco | foglia-700 | 6,57:1 |
| inchiostro | sole | 8,55:1 |
| inchiostro | crema | 12,75:1 |
| inchiostro | bianco | 13,50:1 |
| inchiostro | sabbia | 11,03:1 |
| inchiostro | cielo | 10,09:1 |
| corallo-700 | crema | 5,25:1 |
| corallo-700 | bianco | 5,56:1 |
| turchese-700 | crema | 4,78:1 |
| turchese-700 | bianco | 5,07:1 |
| contenuto chiaro `#E9F1F3` | sfondo scuro | 14,90:1 |
| bianco | sfondo scuro | 17,06:1 |
| bianco | card scura | 14,12:1 |

APCA non calcolata (server MCP non disponibile): l'audit è WCAG 2.2
AA, che è lo standard richiesto dal compito.

## Prestazioni / animazioni (controllo crash)

- Tutte le animazioni usano solo `transform`/`opacity` (niente
  `width`/`height`/`top` animati), quindi restano sul compositore.
- Ridotte le animazioni infinite decorative: hero da 6 a 4 forme
  fluttuanti, soft da 4 a 3, HeroArt da 2 a 1 stella lampeggiante.
  Totale in home: da ~11 a ~6 animazioni infinite.
- Sotto 768 px le animazioni decorative infinite sono spente via CSS
  (restano reveal allo scroll e micro-interazioni su gesto).
- Tolto `will-change` da `.reveal`: con 27+ reveal in pagina teneva
  in vita troppi layer del compositore su mobile.
- `prefers-reduced-motion` e il pulsante "disattiva animazioni"
  (`html.no-anim`) annullano tutte le animazioni; lo script di boot
  in `layout.tsx` applica la preferenza prima del rendering.
- `overflow-x: clip` su `html`/`body` e `main`: niente scroll
  orizzontale su mobile.
- Nessuna causa di crash trovata nel sorgente: Leaflet è importato
  dinamicamente in `useEffect` (niente `window` in SSR), gli accessi
  a `localStorage`/`window` sono in `useEffect` o in handler, lo
  script tema in `layout.tsx` è protetto da `try/catch`.
- Coordinate mappa corrette con i dati verificati: Parco del Mare
  `44.02852, 12.62602` (Lungomare Guido Spadazzi), Metromare
  `44.02996, 12.6182`, Parco Spina Verde "Viale Losanna"
  (tempi a piedi: 7 min scuola/parco, 14 min mare).

## Regole per chi modifica il sito

1. Testo bianco solo su: mare, mare-700, corallo-700, turchese-700,
   arancio-700, foglia, foglia-700, inchiostro. MAI su corallo,
   turchese, arancio o sole base.
2. Testo colorato su chiaro: usa i toni 700 (`text-danger`,
   `text-turchese-700`), mai corallo/turchese base.
3. Su sole solo testo inchiostro.
4. Nuovi colori: aggiungi prima la scala in `tailwind.config.ts` e il
   primitivo in `globals.css`, poi il token semantico; verifica il
   contrasto con lo script in questa repo (rapporto ≥ 4,5:1).
5. Animazioni infinite: massimo 2-3 per schermata, solo
   transform/opacity, e sempre spente sotto 768 px e con
   `prefers-reduced-motion`.
