# proofs/ — vuota di proposito

In Rattle le prove stanno qui, in AnTT: il compilatore genera per ogni
funzione un record di obiettivi `needs.<funzione>-needs` e la prova è un
valore di quel tipo (GUIDE ufficiale, sezione Proofs; tattica di default
`auto`, `grind_qf` per aritmetica e casi).

Non ho scritto prove finte: senza toolchain (4-6 ore di bootstrap,
32 GiB di RAM — vedi ../README.md) non potrei controllarle, e una prova
non controllata non vale niente. Quando la toolchain ci sarà, gli
obiettivi stampati dalla build vanno riempiti qui, uno per funzione di
../src/lib.rt.
