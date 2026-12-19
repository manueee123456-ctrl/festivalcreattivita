# Redesign Creattività — ragionamento prima di costruire
19 dicembre 2026 · per Manuel

Manuel ha bocciato due preview e ha detto una cosa giusta: fatte in un minuto,
senza pensare. Questo documento è il pensiero prima del codice: cosa non va,
cosa ho guardato fuori, che direzione scelgo e perché. La preview nuova nasce
da qui, non da un template riempito in fretta.

---

## 1. Diagnosi onesta: perché le due preview facevano schifo

### Preview 1 (scura, 3D, stile ThreeUI) — bocciata: "Che merda"
- Linguaggio da prodotto tech/startup applicato a un festival per ragazzi:
  scuro, glow, tipografia mostruosa, footer gigante. Bello forse per un'app,
  sbagliato per famiglie a Miramare a settembre.
- Il 3D era decorazione, non idea: un mosaico che gira non dice niente sul
  festival, appesantisce il telefono e ruba spazio a date, luogo e prenotazione.
- Manuel aveva chiesto skill e modelli, ma il risultato copiava un'estetica
  altrui invece di costruire un'identità Creattività.

### Preview 2 (chiara, GSAP + taste) — bocciata: fatta in fretta
Verificata con screenshot desktop e mobile. Tecnicamente pulita (niente
overflow, niente tagli), visivamente generica. I difetti veri:

1. **Hero senza immagine su mobile.** Prima schermata = muro di testo su crema
   e due pulsanti pillola; il sole illustrato sta sotto la piega. Chi apre dal
   telefono non vede nessun festival, vede un documento.
2. **Palette diluita in beige.** Crema, sabbia e "carta" sono tre beige quasi
   identici alternati sezione per sezione. La palette mediterranea c'è sulla
   carta ma non si vede: i colori vivaci sono solo in piccole dosi, e in più
   sono entrati verdi e marroni fuori palette che sporcano il sistema.
3. **Cinque sezioni-lista identiche.** Aree, laboratori, luoghi, sponsor e FAQ
   sono tutti "titolo grande a sinistra + righe separate da filetto". Stesso
   ritmo per tutta la pagina: è l'uniformità che l'audit del 13/12 aveva già
   segnalato nel sito attuale, ripetuta tale e quale.
4. **Zero realtà.** Nessuna fotografia, nessuna persona, nessun luogo
   riconoscibile, sponsor solo nomi in colonna senza loghi. Il festival non si
   vede, si legge soltanto. Un genitore non capisce dove sta andando suo figlio.
5. **Registro infantile.** Sole piatto a segmenti, forme arrotondate ovunque,
   tile ruotate, pastello: sembra materiale per la scuola primaria, non per
   ragazzi di 10–14 anni. Chi ha 13 anni si sente trattato da bambino piccolo
   e chiude la pagina.
6. Dettagli da fretta: H1 che va a capo con "la" appesa, statistiche del
   manifesto spezzate su due righe, metà destra del programma vuota, menu
   mobile assente (nav nascosta senza hamburger), logo nel footer come
   adesivo bianco illeggibile, nota "anteprima" che sembra un errore.

### Sito/demo attuali (audit 13/12)
Base sana: palette coerente, contenuti veri di Miramare, 14 loghi sponsor
reali, niente arcobaleno. Problemi: uniformità sistematica (stessa card,
stesso bottone, stesso ritmo), primo accesso mobile affollato da elementi
fissi, card laboratorio con troppi controlli, dark mode non dimostrata.
Conclusione: il problema non è mai stato la palette o i contenuti. È che
ogni versione ripete la stessa griglia con colori diversi.

**Il problema più grave, in una frase:** non c'è un'idea visiva specifica di
Creattività — c'è una griglia generica (scura-tech nella v1, beige-illustrata
nella v2) riempita con i contenuti giusti. Cambiare palette non basta.

---

## 2. Cosa ho guardato fuori (peer veri) e cosa rubo come relazione

Regola taste-skill: studia i peer oltre l'apertura, anche da telefono, ruba
una *relazione* (come le parti stanno insieme), poi chiudili. Niente copie
di design, asset o testi.

1. **Giffoni** (festival ragazzi, il riferimento italiano più vicino per età).
   Relazione da rubare: le fasce d'età sono struttura, non decorazione —
   Elements/Generator organizzano tutto il programma. Per noi: "10–14 anni"
   deve essere un dato di design visibile subito, e i ragazzi trattati da
   protagonisti, non da bambini da intrattenere. Da evitare: la scala
   istituzionale/news del loro sito, fredda per un festival di quartiere.
2. **Festivaletteratura Mantova** (riferimento editoriale forte). Il programma
   è un indice tipografico: ora, titolo, luogo, prezzo, tutto leggibile come
   un orario ferroviario elegante. Relazione: la tipografia *è* il design;
   niente card decorative per elencare eventi. Per noi: programma e laboratori
   come tabella-orario editoriale, con i giorni come capitoli. Da evitare:
   la densità da addetti ai lavori, troppa per famiglie.
3. **Maker Faire Rome** (learning by doing, laboratori ragazzi). I laboratori
   sono elencati con titolo-verbo ("Stampa il tuo circuito!", "Salda il tuo
   primo LED"): si capisce cosa *fai*, non solo il tema. Relazione: ogni
   laboratorio si presenta con l'azione e il luogo fisico (Make Lab 1, 2…).
   Da evitare: la lista infinita con tag tecnici ripetuti, illeggibile.
4. **Explora Roma / MUBA Milano** (musei bambini, giocosi ma professionali).
   Orari, turni, età e prenotazione sono in prima schermata, senza giri:
   la fiducia dei genitori nasce dai dati pratici, non dalle illustrazioni.
   MUBA filtra per età in modo esplicito. Da evitare (Explora): home
   affollata di banner promozionali che si mangiano l'identità.
5. **Pordenonelegge Junior & Young** (festival scuola/famiglie a settembre,
   come noi). Relazione: il "ponte tra estate e rientro a scuola" è il loro
   racconto e si sente in tutto il programma. Per noi l'equivalente è
   "la scuola si ribalta": deve essere il concetto visivo, non uno slogan
   in hero. Da evitare: programma solo testuale senza gerarchia visiva.
6. **Edinburgh International Children's Festival** (festival ragazzi europeo).
   Età consigliata su ogni spettacolo, giornata gratuita per famiglie in
   evidenza, luoghi della città come mappa del festival. Relazione: il
   festival diffuso in città si racconta come percorso tra luoghi veri.
   Per noi: scuola → parco → mare è già un percorso, va disegnato come tale.
7. **Tate Kids** (giocoso ma con carattere). Tono accessibile senza
   infantilizzare, attività "make" con istruzioni passo-passo, voci dei
   ragazzi. Relazione: si può essere colorati e diretti senza sole
   sorridenti. Da evitare: è un sito-gioco, noi dobbiamo far prenotare.
8. **Internazionale a Ferrara (Kids / Fuoriclasse)**. Un festival adulto con
   sezioni ragazzi serie, logo-mascotte con personalità che cambia ogni anno.
   Relazione: un segno grafico forte e riconoscibile (il nostro FDC) può
   reggere tutta l'identità se usato con coraggio, non come timbrino.

Sintesi dei peer: i siti che funzionano per ragazzi/famiglie hanno
(1) dati pratici immediati, (2) programma come indice tipografico leggibile,
(3) età e luoghi come struttura, (4) un segno identitario usato grande,
(5) tono diretto, mai infantile. Nessuno usa hero 3D o beige illustrato.

---

## 3. Direzione scelta

**Concept in una frase: il manifesto del festival appeso sul lungomare —
tipografia da poster, mosaico FDC come sistema grafico, e il percorso
scuola → parco → mare come spina dorsale della pagina.**

Perché questa e non altre:
- Miramare a settembre è luce, mare, manifesti sui muri, scuola che ricomincia.
  Un poster tipografico chiaro con inchiostro mare e accenti corallo/sole dice
  "festival vero" in tre secondi, anche da telefono, anche senza foto.
- Il logo FDC è già un mosaico segmentato con una tessera corallo ruotata:
  quella geometria (segmenti, tessere, una tessera fuori posto) diventa il
  sistema di tutta la pagina — divisori, numeri dei giorni, icone aree,
  mappa. Identità specifica, non decorazione generica. La tessera ruotata è
  anche la metafora giusta: la scuola ribaltata è la tessera fuori posto.
- Niente fotografie inventate e niente foto AI (regola Manuel): se un domani
  ci saranno foto vere del festival, entreranno in cornici già pronte. Finché
  non ci sono, meglio tipografia e geometria fatte bene che illustrazione
  piatta generica.

### Tipografia
- Titoli: carattere condensato da poster (tipo Anton/Archivo Black, Google
  Fonts, maiuscolo con misura, non ovunque): date e titoli sezione grandi,
  compatti, inchiostro mare. Mai gradiente sul testo, mai parola colorata
  a formula in ogni titolo (difetto v2).
- Testo: grottesco leggibile (Archivo/Figtree), 17–18px, interlinea generosa.
- Dati pratici (ora, luogo, età, posti): stesso grottesco in grassetto o
  tabellare, allineati come un orario. Niente eyebrow maiuscoli ovunque,
  niente etichette mono di routine (taste-skill).
- Gerarchia con pochi pesi: se tutto è grassetto, niente è importante (v2).

### Colore, sezione per sezione (palette Manuel, usata con coraggio)
- Base crema, ma crema *una sola*: basta alternare tre beige. Le sezioni si
  distinguono per struttura e per blocchi di colore pieno, non per sfumature.
- Hero: crema con grande blocco mare o sole? No: hero crema, tipografia
  inchiostro, una banda mare piena in basso con date/luogo/gratis in bianco.
  Il colore pieno arriva subito, non in piccole dosi.
- Manifesto: fondo mare pieno, testo crema grande. È il cambio di scala a
  metà pagina che chiede taste-skill: una sezione scura vera, non beige.
- Aree: griglia di tessere-mosaico a colori pieni (mare, turchese, corallo-700,
  sole con testo inchiostro, foglia) di dimensioni variate, non 9 righe uguali.
  Testo bianco solo sui toni sicuri AA della palette (docs/PALETTE.md).
- Laboratori: fondo carta/bianco, indice editoriale con ora grande, titolo-
  verbo, luogo, posti; una sola CTA per riga. Filtri giorno/area compatti.
- Programma: tre colonne-giorno (gio 2 / ven 3 / sab 4) come capitoli con
  numero enorme a tessera; niente metà vuota.
- Luoghi: percorso orizzontale scuola → parco → parco del mare → spiaggia
  su fondo cielo, con distanze/tempi a piedi veri; mappa stilizzata sobria.
- Eventi speciali: due blocchi pieni opposti — Cinema fondo inchiostro/mare
  scuro (notte vera), Flash Mob fondo sole (giorno, camminata). Sono i due
  momenti emotivi: colore pieno, testo grande, niente card uguali.
- Prenota: fondo sabbia (una volta sola), form bianco pulito, nota anteprima
  discreta e chiara, non un avviso d'errore.
- Sponsor: loghi veri su bianco in griglia ordinata (esistono già nel sito:
  14 loghi), organizzatori nominati con nomi sempre visibili, niente hover.
- Footer: mare pieno, logo FDC bianco su mare (versione esistente), dati
  pratici ripetuti. Niente nome gigante ripetuto, niente adesivo bianco.

### Ritmo e layout
- Apertura in 3 secondi (taste-skill): cos'è, quando, dove, gratis, per chi,
  pulsante Prenota. Tutto nella prima schermata mobile, con elemento visivo
  presente (banda mare + tessera corallo grande), non sotto la piega.
- Ogni sezione risponde a una domanda nuova: perché venire (manifesto),
  cosa si fa (aree), cosa prenoto (laboratori), quando (programma),
  dove (luoghi), i momenti speciali, prenota, chi lo fa (sponsor), dubbi (FAQ).
- Scala che cambia: hero poster → manifesto scuro a tutto schermo →
  griglia tessere → indice fitto laboratori → percorso luoghi → due blocchi
  emotivi → form calmo. Mai due sezioni consecutive con la stessa struttura.
- Mobile ricomposto, non ridotto: menu vero con hamburger, CTA raggiungibile,
  target ≥44px, niente nav nascosta senza alternativa (difetto v2).

### Illustrazione
- Solo geometria FDC: segmenti di cerchio, tessere quadrate (una sempre
  ruotata corallo), onde come linee di costa, sole come semicerchio pieno
  tagliato dal bordo, non sole sorridente al centro del vuoto.
- Icone aree: segni semplici monocolore dentro le tessere, leggibili a
  piccola dimensione, niente icone linea generiche sbiadite.
- Grana leggera da stampa poster solo sui blocchi pieni, se non sporca i
  contrasti. Niente glow, niente ombre dure da template, raggi piccoli
  (poster, non pillole): angoli quasi retti, come tessere di mosaico.

### Animazioni GSAP (cosa si muove e perché)
- Apertura: le tessere del mosaico si compongono in sequenza breve (0,6–0,9s
  totali, stagger) e la tessera corallo ruota al suo posto per ultima:
  racconta "scuola ribaltata" senza parole. Una volta sola, finita.
- Scroll: reveal sobri (y 24px + opacity, 0,5s, ease-out forte, stagger
  per gruppi con ScrollTrigger.batch, once). Contenuto visibile senza JS:
  mai opacity 0 di base nel CSS.
- Manifesto: le righe entrano una a una, testo sempre leggibile (mai parole
  a opacity 0,16 in attesa di scrub: sembra testo sbiadito, difetto v2).
- Percorso luoghi: la linea del percorso si disegna allo scroll (scrub
  leggero, solo transform/stroke), i pin appaiono in ordine scuola→mare.
- Numeri giorni e tessere aree: micro-movimento hover solo pointer fine.
- Niente parallasse decorativa ovunque, niente marquee infinito, niente
  animazioni infinite. Reduced motion: tutto diretto allo stato finale.
- Solo transform/opacity, will-change solo dove serve (gsap-performance).

### Cosa NON fare (anti-slop specifico, dai difetti v1/v2 e audit)
- Niente 3D, niente dark-tech, niente glow, niente gradiente viola/blu.
- Niente beige su beige, niente sole piatto generico, niente onde decorative
  a ogni sezione, niente pillole ovunque.
- Niente liste a filetto ripetute, niente "Vedi i laboratori" ×9, niente
  card trio, niente eyebrow/badge di routine, niente numeri 01/02 decorativi.
- Niente emoji-icone, niente foto AI, niente metriche inventate, niente
  like finti, niente "Scopri di più" identico.
- Niente bianco su corallo/turchese/sole base (contrasti AA, PALETTE.md).
- Niente contenuto nascosto senza JS, niente zoom disabilitato, niente
  menu mobile assente, niente target sotto 44px.

### Rischi e verifica
- Font/GSAP da CDN non renderizzati negli audit automatici: giudicare da
  screenshot reali e dichiararlo; fallback tipografico dignitoso obbligatorio.
- Tipografia poster maiuscola: rischio "urlato" — usarla solo per date,
  titoli sezione e numeri; il resto calmo.
- Tessere a colori pieni: rischio arcobaleno — max 2–3 colori per sezione,
  corallo solo come tessera fuori posto, sole solo con testo inchiostro.
- Verifica finale: screenshot desktop + mobile 390px letti davvero,
  confronto con questa direzione e coi peer, difetti residui elencati e
  almeno il peggiore corretto prima di mostrarla a Manuel.
- Il sito vero Next.js, la demo e GitHub non si toccano finché Manuel non
  approva la preview. Questa resta una preview separata.
