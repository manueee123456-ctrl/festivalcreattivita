#!/usr/bin/env python3
"""Modello di controllo eseguibile delle stesse regole specificate in
specs/Lib.antt e src/lib.rt.

ATTENZIONE: questo NON è una prova Rattle/AnTT. È un piccolo modello
Python che esegue le regole e le mette alla prova (anche con richieste
contemporanee sull'ultimo posto), per controllare che la specifica dica
le cose giuste. La verifica formale resta da fare con la toolchain
Rattle, che in questa VM non si può compilare (vedi README.md).

Regole (le stesse del sito Next.js):
- età di ogni partecipante solo 10-14
- da 1 a 3 partecipanti per prenotazione
- decremento atomico: controllo e calo posti in un unico passo
  (qui: un lock; nel sito: UPDATE ... WHERE posti_disponibili >= n)
- cancellazione: +1 posto, mai sopra la capienza
- lista d'attesa solo a laboratorio pieno (0 posti liberi)
"""
import threading


class Laboratorio:
    def __init__(self, capienza):
        self.capienza = capienza
        self.posti_liberi = capienza
        self.in_attesa = 0
        self._lock = threading.Lock()  # rende atomico controllo+decremento

    def prenota(self, eta_partecipanti):
        """Ritorna 'confermata', 'lista_attesa' o 'rifiutata'."""
        n = len(eta_partecipanti)
        if not 1 <= n <= 3:
            return "rifiutata"
        if any(not 10 <= eta <= 14 for eta in eta_partecipanti):
            return "rifiutata"
        with self._lock:
            if self.posti_liberi >= n:
                self.posti_liberi -= n
                assert 0 <= self.posti_liberi <= self.capienza
                return "confermata"
            if self.posti_liberi == 0:
                self.in_attesa += 1
                return "lista_attesa"
            return "rifiutata"  # posti insufficienti ma non zero: vedi README

    def cancella(self):
        with self._lock:
            self.posti_liberi = min(self.capienza, self.posti_liberi + 1)
            assert 0 <= self.posti_liberi <= self.capienza
            return self.posti_liberi


def main():
    esiti = []

    def check(nome, condizione):
        esiti.append((nome, bool(condizione)))
        print(f"{'OK  ' if condizione else 'FAIL'} {nome}")

    # Età solo 10-14
    lab = Laboratorio(10)
    check("età 9 rifiutata", lab.prenota([9]) == "rifiutata")
    check("età 15 rifiutata", lab.prenota([15]) == "rifiutata")
    check("età 10 e 14 accettate", lab.prenota([10, 14]) == "confermata")

    # Max 3 partecipanti
    check("4 partecipanti rifiutati", lab.prenota([11, 11, 11, 11]) == "rifiutata")
    check("0 partecipanti rifiutati", lab.prenota([]) == "rifiutata")
    check("3 partecipanti accettati", lab.prenota([11, 12, 13]) == "confermata")
    check("posti calati esattamente di 2+3", lab.posti_liberi == 5)

    # Ultimo posto: esattamente un successo, anche in contemporanea
    lab = Laboratorio(1)
    risultati = []
    fili = [threading.Thread(target=lambda: risultati.append(lab.prenota([12])))
            for _ in range(20)]
    for f in fili:
        f.start()
    for f in fili:
        f.join()
    check("20 richieste, 1 posto: esattamente 1 confermata",
          risultati.count("confermata") == 1)
    check("le altre 19 in lista d'attesa",
          risultati.count("lista_attesa") == 19)
    check("posti mai negativi: restano 0", lab.posti_liberi == 0)

    # Cancellazione libera un posto senza superare la capienza
    check("cancellazione libera 1 posto", lab.cancella() == 1)
    check("cancellazione a capienza piena non supera il massimo",
          lab.cancella() == 1 and lab.posti_liberi == lab.capienza)

    # Lista d'attesa solo quando pieno
    lab = Laboratorio(2)
    check("con posti liberi si prenota, non si va in attesa",
          lab.prenota([12, 12]) == "confermata" and lab.in_attesa == 0)
    check("a pieno si va in lista d'attesa",
          lab.prenota([12]) == "lista_attesa" and lab.in_attesa == 1)

    # Caso limite noto del sito: 1 posto libero, richiesta da 3
    lab = Laboratorio(1)
    check("1 posto libero + richiesta da 3: rifiutata (né prenotazione né attesa)",
          lab.prenota([11, 12, 13]) == "rifiutata" and lab.posti_liberi == 1)

    falliti = [n for n, ok in esiti if not ok]
    print(f"\n{len(esiti) - len(falliti)}/{len(esiti)} controlli superati")
    return 1 if falliti else 0


if __name__ == "__main__":
    raise SystemExit(main())
