import { migrate } from "drizzle-orm/libsql/migrator";
import { db } from "./index";

/**
 * Applica le migration generate in ./drizzle (npm run db:generate).
 * Uso: npm run db:migrate
 * In alternativa, per un primo avvio rapido: npm run db:push
 */
async function main() {
  await migrate(db, { migrationsFolder: "./drizzle" });
  console.log("✅ Migration applicate a Turso.");
}

main().catch((err) => {
  console.error("❌ Errore migration:", err);
  process.exit(1);
});
