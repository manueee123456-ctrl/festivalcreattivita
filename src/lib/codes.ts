import { randomBytes } from "crypto";

/**
 * Codici dei biglietti / QR personali: "CR-" + 6 caratteri (senza ambiguità
 * tra 0/O e 1/I). Il codice è il contenuto del QR mostrato all'ingresso.
 */
const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function makeBookingCode(): string {
  const bytes = randomBytes(6);
  let out = "";
  for (const b of bytes) out += ALPHABET[b % ALPHABET.length];
  return `CR-${out}`;
}

/** Raggruppa i partecipanti di un'unica prenotazione (fino a 3). */
export function makeGroupCode(): string {
  const bytes = randomBytes(4);
  let out = "";
  for (const b of bytes) out += ALPHABET[b % ALPHABET.length];
  return `GRP-${out}`;
}
