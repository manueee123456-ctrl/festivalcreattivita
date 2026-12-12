/**
 * Seed del database Turso.
 * Uso:  npm run seed
 * Idempotente: l'admin viene creato solo se l'email non esiste già
 * (upsert), e i laboratori vengono inseriti solo se la tabella è vuota.
 *
 * La password admin NON è in chiaro nel codice: è obbligatoria da
 * variabile d'ambiente ADMIN_PASSWORD in .env.local (vedi .env.example).
 * Se manca, lo script si interrompe con un errore e non crea nulla.
 * Non committare mai .env.local né scrivere la password in README o codice.
 */
import "dotenv/config";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { db, users, workshops, sponsors, announcements, settings } from "../src/db";
import { ADMIN_COGNOME, ADMIN_EMAIL, ADMIN_NOME, SEED_WORKSHOPS } from "../src/lib/seed-data";
import { DEFAULT_SITE, DEFAULT_THEME } from "../src/lib/settings";

const SEED_SPONSORS = [
  {
    nome: "Comune di Rimini",
    tipo: "patrocinio" as const,
    descrizione: "Patrocinio del Comune di Rimini per il festival diffuso a Miramare.",
    logoUrl: "/sponsor-logos/comune-rimini.webp",
    ordine: 0,
  },
  {
    nome: "Confartigianato Imprese Rimini",
    tipo: "patrocinio" as const,
    descrizione:
      "Patrocinio di Confartigianato Imprese Rimini per i laboratori artigianali: gli artigiani del territorio insegnano ai ragazzi i mestieri e il saper fare.",
    logoUrl: "/sponsor-logos/confartigianato-rimini.webp",
    ordine: 1,
  },
  {
    nome: "Istituto Comprensivo",
    tipo: "patrocinio" as const,
    descrizione: "Patrocinio dell'Istituto Comprensivo di Miramare.",
    ordine: 2,
  },
  {
    nome: "Scuola Agostino Di Duccio",
    tipo: "patrocinio" as const,
    descrizione: "Scuola Secondaria di 1° grado: sede operativa e accoglienza del festival.",
    ordine: 3,
  },
  {
    nome: "Forum deliberativi di quartiere",
    tipo: "sponsor" as const,
    descrizione: "I forum deliberativi di quartiere: i cittadini che partecipano e sostengono il festival.",
    logoUrl: "/sponsor-logos/forum-quartiere.webp",
    ordine: 4,
  },
  {
    nome: "CiViVo",
    tipo: "sponsor" as const,
    descrizione: "CiViVo: i volontari civici che organizzano il festival insieme alla scuola.",
    logoUrl: "/sponsor-logos/civivo.webp",
    ordine: 5,
  },
  {
    nome: "La Rete della Salute · Rimini",
    tipo: "sponsor" as const,
    descrizione: "La Rete della Salute di Rimini: realtà del territorio a sostegno delle famiglie e del benessere.",
    logoUrl: "/sponsor-logos/rete-della-salute.webp",
    ordine: 6,
  },
  {
    nome: "Movimento Centrale Danza & Teatro",
    tipo: "sponsor" as const,
    descrizione: "Movimento Centrale Danza & Teatro: guida il Flash Mob per la Pace e i laboratori di teatro e movimento.",
    logoUrl: "/sponsor-logos/movimento-centrale-danza-teatro.webp",
    ordine: 7,
  },
  {
    nome: "Rimini Rugby",
    tipo: "sponsor" as const,
    descrizione: "Rimini Rugby: lo sport e il gioco di squadra tra i laboratori del festival.",
    logoUrl: "/sponsor-logos/rimini-rugby.webp",
    ordine: 8,
  },
  {
    nome: "LSDF – Libera Società Del Frisbee",
    tipo: "sponsor" as const,
    descrizione: "LSDF – Libera Società Del Frisbee: il frisbee e i giochi all'aria aperta nel parco.",
    logoUrl: "/sponsor-logos/lsdf-frisbee.webp",
    ordine: 9,
  },
  {
    nome: "Anthea",
    tipo: "sponsor" as const,
    descrizione: "Anthea: realtà del territorio che sostiene il festival e le attività per i ragazzi.",
    logoUrl: "/sponsor-logos/anthea.webp",
    ordine: 10,
  },
  {
    nome: "Puro Grano – Cucina Romagnola",
    tipo: "sponsor" as const,
    descrizione: "Puro Grano – Cucina Romagnola: la cucina romagnola e i sapori del territorio.",
    logoUrl: "/sponsor-logos/puro-grano.webp",
    ordine: 11,
  },
  {
    nome: "Lady Camelot",
    tipo: "sponsor" as const,
    descrizione: "Lady Camelot: realtà locale che sostiene il festival.",
    logoUrl: "/sponsor-logos/lady-camelot.webp",
    ordine: 12,
  },
  {
    nome: "Bar Pino",
    tipo: "sponsor" as const,
    descrizione: "Bar Pino: realtà locale che sostiene il festival.",
    logoUrl: "/sponsor-logos/bar-pino.webp",
    ordine: 13,
  },
  {
    nome: "Merceria Adriana",
    tipo: "sponsor" as const,
    descrizione: "Merceria Adriana: realtà locale che sostiene il festival.",
    logoUrl: "/sponsor-logos/merceria-adriana.webp",
    ordine: 14,
  },
  {
    nome: "Associazione L'Incontro",
    tipo: "sponsor" as const,
    descrizione: "Associazione L'Incontro: associazione del territorio che sostiene il festival e le famiglie.",
    logoUrl: "/sponsor-logos/associazione-incontro.webp",
    ordine: 15,
  },
];

// Hash diretto con bcryptjs (senza importare src/lib/auth, che dipende da next/headers).
const hashPassword = (p: string) => bcrypt.hash(p, 12);

async function main() {
  const adminPassword = process.env.ADMIN_PASSWORD;
  if (!adminPassword || adminPassword.trim().length === 0) {
    console.error(
      "❌ ADMIN_PASSWORD non impostata: il seed non può creare l'account admin.\n" +
        "   Imposta ADMIN_PASSWORD in .env.local (vedi .env.example) e riprova:\n" +
        "   ADMIN_PASSWORD=<una-password-nuova-e-segreta>"
    );
    process.exit(1);
  }

  // --- Admin preconfigurato (upsert per email) ---
  const existing = await db.select().from(users).where(eq(users.email, ADMIN_EMAIL)).limit(1);
  if (existing.length === 0) {
    await db.insert(users).values({
      nome: ADMIN_NOME,
      cognome: ADMIN_COGNOME,
      email: ADMIN_EMAIL,
      passwordHash: await hashPassword(adminPassword),
      role: "admin",
    });
    console.log(`✅ Admin creato: ${ADMIN_EMAIL} (ruolo admin)`);
  } else {
    console.log(`ℹ️  Admin già presente: ${ADMIN_EMAIL} (nessuna modifica)`);
  }

  // --- Laboratori / eventi di esempio ---
  const count = await db.select({ id: workshops.id }).from(workshops);
  if (count.length === 0) {
    await db.insert(workshops).values(SEED_WORKSHOPS);
    console.log(`✅ Inseriti ${SEED_WORKSHOPS.length} laboratori/eventi (2–4 settembre 2027).`);
  } else {
    console.log(`ℹ️  Laboratori già presenti (${count.length}): seed saltato.`);
  }

  // --- Impostazioni di default (testi e tema): solo se assenti ---
  for (const [key, value] of [
    ["site", DEFAULT_SITE],
    ["theme", DEFAULT_THEME],
  ] as const) {
    const existing = await db.select().from(settings).where(eq(settings.key, key)).limit(1);
    if (existing.length === 0) {
      await db.insert(settings).values({ key, value: JSON.stringify(value) });
      console.log(`✅ Impostazioni di default inserite: ${key}`);
    }
  }

  // --- Sponsor e patrocini di esempio ---
  const sponsorCount = await db.select({ id: sponsors.id }).from(sponsors);
  if (sponsorCount.length === 0) {
    await db.insert(sponsors).values(SEED_SPONSORS);
    console.log(`✅ Inseriti ${SEED_SPONSORS.length} sponsor/patrocini (14 con logo + Istituto Comprensivo e Scuola Di Duccio).`);
  } else {
    console.log(`ℹ️  Sponsor/patrocini già presenti (${sponsorCount.length}): seed saltato.`);
  }

  // --- Annuncio di benvenuto in bacheca ---
  const annCount = await db.select({ id: announcements.id }).from(announcements);
  if (annCount.length === 0) {
    await db.insert(announcements).values({
      titolo: "Benvenuti a Creattività 2027!",
      testo:
        "Dal 2 al 4 settembre 2027 Miramare si riempie di laboratori gratuiti per ragazze e ragazzi dai 10 ai 14 anni e per tutta la famiglia. Sfoglia i laboratori, prenota il tuo posto e preparati a sporcarti le mani: imparare facendo, creare insieme.",
      badge: "info",
    });
    console.log("✅ Annuncio di benvenuto inserito in bacheca.");
  }

  console.log("✅ Seed completato.");
  process.exit(0);
}

main().catch((err) => {
  console.error("❌ Errore seed:", err);
  process.exit(1);
});
