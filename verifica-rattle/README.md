# Rattle e le prenotazioni Creattività — cosa ho fatto, in parole semplici

19 dicembre 2026 · per Manuel

## Cos'è Rattle (il nome giusto, non "Raster")

Il link che hai mandato è quello giusto: **Rattle**, di Anthropic (quelli di
Claude): https://github.com/anthropics/rattle — creato il 17/12/2026,
~19.400 stelle, licenza Apache-2.0.

In breve: è un linguaggio di programmazione nuovo, simile a Rust, dove ogni
funzione dichiara un **contratto**: cosa richiede prima (`requires`) e cosa
garantisce dopo (`ensures`). I contratti sono scritti in **AnTT**, il suo
assistente di prova: il computer non si limita a eseguire il codice, deve
anche **dimostrare matematicamente** che rispetta i contratti, fino ai byte
finali per processore x86. È pensato per programmi di sistema (kernel,
driver, compilatori), non per siti web.

Anthropic stessa lo dice chiaro nel README: **research preview, non
mantenuto, non accetta contributi, non auditato per la sicurezza, con buchi
noti: non usarlo per deployment né per verificare codice non fidato.**
Gira solo su Linux x86-64, niente browser/telefoni/Netlify, niente registro
di pacchetti.

## Perché NON riscriviamo il sito in Rattle

- Il sito è Next.js/TypeScript su Netlify con Turso e Brevo: Rattle non fa
  web, non gira su Netlify né nel browser.
- È sperimentale e non mantenuto: basarci il festival sarebbe contro
  l'avviso esplicito di Anthropic.
- Servirebbe riscrivere tutto senza librerie web.

L'idea buona da prendere è il **metodo**: scrivere le regole critiche come
contratti precisi e controllabili. È quello che ho fatto qui, solo per le
regole di prenotazione, senza toccare il sito.

## Cosa ho specificato

Le regole sono quelle vere del sito attuale (`src/db/schema.ts`,
`src/app/api/bookings/route.ts`, `src/app/api/waitlist/route.ts`):

| Regola | Come è scritta nella specifica |
|---|---|
| Posti mai negativi | I posti sono numeri naturali (ℕ/u32): un negativo non esiste come valore. Invariante `posti_liberi ≤ capienza` portato nello stato (campo `ok` / ghost field). |
| Decremento atomico, ultimo posto = esattamente un successo | Contratto: chi prenota deve provare `n ≤ posti_liberi`, e dopo vale `posti_prima = posti_dopo + n`. Teorema AnTT `ultimo_posto_un_successo`: con 1 posto, dopo un successo non resta posto per il secondo. |
| Età solo 10-14 | `eta_valida eta = (10 ≤ eta) × (eta ≤ 14)`, applicata a ogni partecipante. |
| Max 3 partecipanti | `richiesta_valida`: `1 ≤ n`, `n ≤ 3`, età valida. |
| Cancellazione libera un posto senza superare la capienza | `posti_dopo = minimo capienza (posti + 1)`, come il `MIN(posti_totali, posti + 1)` SQL del sito; teorema `cancellazione_entro_capienza`. |
| Lista d'attesa quando pieno | Solo con `posti_liberi ≡ 0` e età valida, una voce per partecipante (+1 esatto), come nel sito attuale. |

File:

- `specs/Lib.antt` — il vocabolario AnTT: stato del laboratorio, regole,
  e 5 teoremi da far controllare (posti entro capienza, ultimo posto,
  due successi impossibili, cancellazione entro capienza, attesa solo se
  pieno). Sintassi seguita dai documenti ufficiali (GUIDE e primer AnTT),
  non inventata.
- `src/lib.rt` — i contratti Rattle `requires/ensures` sulle funzioni
  aritmetiche delle regole, con invariante ghost sul tipo `Laboratorio`.
- `BUILD.bazel` — forma di crate secondo la GUIDE ufficiale.
- `proofs/` — vuota di proposito: le prove le genera il compilatore come
  obiettivi `needs.*` e vanno riempite con la toolchain in mano; non ho
  finto prove che non ho potuto controllare.
- `modello_controllo.py` — piccolo modello eseguibile in Python delle
  stesse regole, per controllare che la specifica dica le cose giuste.

### Due cose importanti sull'atomicità

1. I contratti descrivono **un passo alla volta**. Che due richieste
   contemporanee non prendano entrambe l'ultimo posto dipende da come i
   passi vengono messi in fila: nel sito lo garantisce già l'`UPDATE`
   condizionato atomico in transazione (`... WHERE posti_disponibili >= n`);
   in un programma Rattle servirebbe un `Mutex` intorno a
   controllo+decremento. La specifica prova la proprietà dei passi in
   sequenza, non sostituisce quel meccanismo.
2. **Caso limite trovato nel sito attuale**: con 1 posto libero e una
   richiesta da 3 partecipanti, la prenotazione fallisce (posti
   insufficienti) ma la lista d'attesa è chiusa, perché accetta solo a
   0 posti. L'utente resta senza né prenotazione né attesa. La specifica
   descrive la regola attuale; decidere se aprire l'attesa anche in quel
   caso è una scelta tua, non l'ho cambiata.

## Cosa ho verificato davvero, e cosa no

**Verificato davvero** (output reale, 19/12/2026):

```
$ python3 modello_controllo.py
OK   età 9 rifiutata
OK   età 15 rifiutata
OK   età 10 e 14 accettate
OK   4 partecipanti rifiutati
OK   0 partecipanti rifiutati
OK   3 partecipanti accettati
OK   posti calati esattamente di 2+3
OK   20 richieste, 1 posto: esattamente 1 confermata
OK   le altre 19 in lista d'attesa
OK   posti mai negativi: restano 0
OK   cancellazione libera 1 posto
OK   cancellazione a capienza piena non supera il massimo
OK   con posti liberi si prenota, non si va in attesa
OK   a pieno si va in lista d'attesa
OK   1 posto libero + richiesta da 3: rifiutata (né prenotazione né attesa)

15/15 controlli superati
```

Questo prova che **le regole scritte nella specifica si comportano come
vuoi** (incluso l'ultimo posto conteso da 20 richieste contemporanee).
Non è una prova formale Rattle/AnTT.

**NON verificato**: le specifiche AnTT e i contratti Rattle **non sono
stati controllati dal checker**, perché la toolchain in questa VM non è
installabile in tempi ragionevoli:

- README ufficiale `rattle/README.md`: compilare il compilatore da sorgente
  richiede **4-6 ore su 12 core e 32 GiB di RAM** (più rustup, Bazelisk,
  ~10 GB di disco); anche solo usarlo chiede 16 GiB di RAM.
- Questa VM ha ~7,8 GiB di RAM totali e non ha cargo/rustc/bazel.
- In più Anthropic avvisa che Rattle non è auditato e non va usato per
  verificare codice non fidato: compilarlo qui per "provare" le nostre
  specifiche non darebbe comunque una garanzia da produzione.

Quindi: sintassi e nomi (`requires/ensures`, `specs.`, `abbrev`, `cond`,
`ltb`, `omega`, ghost field, `×`/`⊎`/`≡`) sono quelli dei documenti
ufficiali letti nel repo, ma finché `antt check` / la build Rattle non li
controllano, possono esserci aggiustamenti da fare (per esempio nomi del
prelude o termini di prova `omega` da completare). Nessun assioma è stato
dichiarato: niente è "assunto vero" di nascosto.

## Se un giorno vuoi la verifica formale vera

Serve una macchina Linux x86-64 con AVX2, 32 GiB di RAM e mezza giornata
per il bootstrap ufficiale (`./bootstrap.sh` da `rattle/`, dopo
`rustup target add x86_64-unknown-linux-musl` in `antt/`), oppure aspettare
che Anthropic pubblichi binari. A quel punto: build del crate in questa
cartella, riempire `proofs/` dagli obiettivi `needs.*` che il compilatore
stampa, e i 5 teoremi in `specs/Lib.antt` diventano controllati davvero.
Fino ad allora il sito resta Next.js e le sue protezioni vere restano
quelle già in codice: validazione zod età/partecipanti, decremento SQL
atomico condizionato, `MIN` in cancellazione.
