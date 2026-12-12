import dotenv from "dotenv";
// Carica .env.local/.env anche fuori da Next.js (script tsx: seed, migrate).
// Next.js carica già queste variabili: qui dotenv non sovrascrive quelle esistenti.
dotenv.config({ path: ".env.local" });
dotenv.config({ path: ".env" });

import { createClient } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql";
import * as schema from "./schema";

const url = process.env.TURSO_DATABASE_URL;
const authToken = process.env.TURSO_AUTH_TOKEN;

if (!url) {
  throw new Error(
    "TURSO_DATABASE_URL mancante. Copia .env.example in .env.local e compila le variabili (vedi README.md).",
  );
}

/**
 * Client libSQL condiviso. In locale, senza TURSO_DATABASE_URL remoto,
 * si può puntare a un file SQLite locale: TURSO_DATABASE_URL=file:./local.db
 */
export const turso = createClient({ url, authToken });

export const db = drizzle(turso, { schema });

export * from "./schema";
