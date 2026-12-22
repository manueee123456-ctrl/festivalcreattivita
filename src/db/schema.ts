import { integer, sqliteTable, text, uniqueIndex } from "drizzle-orm/sqlite-core";
import { relations } from "drizzle-orm";

/** Ruoli utente: 'user' | 'admin' | 'controllore' (QR) | 'helper' (staff). */
export const ROLES = ["user", "admin", "controllore", "helper"] as const;
export type Role = (typeof ROLES)[number];
export const STAFF_ROLES: Role[] = ["admin", "controllore", "helper"];

export const users = sqliteTable(
  "users",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    nome: text("nome").notNull(),
    cognome: text("cognome").notNull(),
    email: text("email").notNull(),
    passwordHash: text("password_hash").notNull(),
    role: text("role", { enum: ROLES }).notNull().default("user"),
    /** Incrementata a ogni reset password: invalida i JWT emessi prima. */
    tokenVersion: integer("token_version").notNull().default(0),
    /** Prova presa visione privacy/termini e dichiarazione genitoriale (audit 22/12/2026). */
    privacyAckAt: text("privacy_ack_at"),
    privacyVersion: text("privacy_version"),
    parentDeclarationAt: text("parent_declaration_at"),
    createdAt: text("created_at").notNull().$defaultFn(() => new Date().toISOString()),
  },
  (t) => [uniqueIndex("users_email_unique").on(t.email)],
);

export const workshops = sqliteTable("workshops", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  titolo: text("titolo").notNull(),
  descrizione: text("descrizione").notNull().default(""),
  categoria: text("categoria").notNull(), // Arte e Artigianato | Natura e Ambiente | Cucina | Teatro e Narrazione | Sport e Movimento | Evento speciale
  luogo: text("luogo").notNull(), // Scuola Agostino Di Duccio (Viale Parigi) | Parco Spina Verde | Parco del Mare (Lungomare)
  dataOra: text("data_ora").notNull(), // ISO 8601, es. 2027-09-02T10:00:00+02:00
  postiTotali: integer("posti_totali").notNull(),
  postiDisponibili: integer("posti_disponibili").notNull(),
  /** Se true, la prenotazione online è disattivata: solo telefono (opzione admin). */
  phoneOnly: integer("phone_only", { mode: "boolean" }).notNull().default(false),
  createdAt: text("created_at").notNull().$defaultFn(() => new Date().toISOString()),
});

/**
 * Codici OTP (6 cifre, validità 10 minuti) per registrazione e reset password.
 * Si salva solo l'hash del codice, mai il codice in chiaro. Il payload JSON
 * contiene i dati della registrazione in attesa (nome, cognome, passwordHash).
 */
export const otpCodes = sqliteTable("otp_codes", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  email: text("email").notNull(),
  purpose: text("purpose", { enum: ["register", "reset"] }).notNull(),
  codeHash: text("code_hash").notNull(),
  payload: text("payload"), // JSON opzionale (dati registrazione)
  expiresAt: text("expires_at").notNull(), // ISO 8601
  attempts: integer("attempts").notNull().default(0),
  used: integer("used", { mode: "boolean" }).notNull().default(false),
  createdAt: text("created_at").notNull().$defaultFn(() => new Date().toISOString()),
});

/**
 * Tabella legacy del vecchio flusso di reset password via link (token 1 ora).
 * NON usata dal codice attuale (il reset ora usa codici OTP in otp_codes):
 * resta nello schema solo per compatibilità con i database esistenti,
 * così le migration restano additive e non serve cancellare dati.
 */
export const passwordResets = sqliteTable("password_resets", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  token: text("token").notNull(),
  expiresAt: text("expires_at").notNull(), // ISO 8601
  used: integer("used", { mode: "boolean" }).notNull().default(false),
  createdAt: text("created_at").notNull().$defaultFn(() => new Date().toISOString()),
});

export const bookings = sqliteTable(
  "bookings",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    workshopId: integer("workshop_id").notNull().references(() => workshops.id, { onDelete: "cascade" }),
    status: text("status", { enum: ["confermata", "cancellata"] }).notNull().default("confermata"),
    // Dati del partecipante (il ragazzo/la ragazza 10-14 anni): nome e cognome
    // possono differire da quelli dell'account che prenota (es. un genitore).
    participantFirstName: text("participant_first_name"),
    participantLastName: text("participant_last_name"),
    participantAge: integer("participant_age"),
    // Info in più opzionali (es. allergie, esigenze, note): max 500 caratteri.
    extraInfo: text("extra_info"),
    /** Consenso esplicito dati salute (extraInfo), timestamp; null se nessuna info. */
    healthConsentAt: text("health_consent_at"),
    /** Codice personale del biglietto (es. CR-AB12CD): è il contenuto del QR. */
    code: text("code").notNull().default(""),
    /** Raggruppa fino a 3 partecipanti prenotati insieme in un'unica operazione. */
    groupCode: text("group_code"),
    /** Quando lo staff ha registrato l'ingresso (null = non ancora entrato). */
    checkedInAt: text("checked_in_at"),
    createdAt: text("created_at").notNull().$defaultFn(() => new Date().toISOString()),
  },
  (t) => [uniqueIndex("bookings_code_unique").on(t.code)],
);

/** Età ammesse per i partecipanti: il festival è per ragazze e ragazzi 10-14 anni. */
export const ETA_PARTECIPANTI = [10, 11, 12, 13, 14] as const;
export const MAX_EXTRA_INFO = 500;
/** Partecipanti massimi per singola prenotazione (un account prenota fino a 3 ragazzi). */
export const MAX_PARTECIPANTI_PER_PRENOTAZIONE = 3;

/** Hype meter: "mi piace" / "sono entusiasta" per attività (un voto per utente). */
export const hype = sqliteTable(
  "hype",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    workshopId: integer("workshop_id").notNull().references(() => workshops.id, { onDelete: "cascade" }),
    level: text("level", { enum: ["mi_piace", "entusiasta"] }).notNull(),
    createdAt: text("created_at").notNull().$defaultFn(() => new Date().toISOString()),
  },
  (t) => [uniqueIndex("hype_user_workshop_unique").on(t.userId, t.workshopId)],
);

/** Lista d'attesa: quando un'attività è piena. Avviso via email quando si libera un posto. */
export const waitlist = sqliteTable("waitlist", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  workshopId: integer("workshop_id").notNull().references(() => workshops.id, { onDelete: "cascade" }),
  participantFirstName: text("participant_first_name").notNull(),
  participantLastName: text("participant_last_name").notNull(),
  participantAge: integer("participant_age").notNull(),
  extraInfo: text("extra_info"),
  healthConsentAt: text("health_consent_at"),
  status: text("status", { enum: ["in_attesa", "avvisato", "convertita", "uscita"] })
    .notNull()
    .default("in_attesa"),
  notifiedAt: text("notified_at"),
  createdAt: text("created_at").notNull().$defaultFn(() => new Date().toISOString()),
});

/** Impostazioni modificabili dall'admin senza toccare il codice (chiave → JSON). */
export const settings = sqliteTable("settings", {
  key: text("key").primaryKey(),
  value: text("value").notNull(), // JSON
  updatedAt: text("updated_at").notNull().$defaultFn(() => new Date().toISOString()),
});

/** Bacheca annunci: badge info / avviso / ok, anche con immagini. */
export const announcements = sqliteTable("announcements", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  titolo: text("titolo").notNull(),
  testo: text("testo").notNull(),
  badge: text("badge", { enum: ["info", "avviso", "ok"] }).notNull().default("info"),
  imageUrl: text("image_url"),
  createdBy: integer("created_by").references(() => users.id, { onDelete: "set null" }),
  createdAt: text("created_at").notNull().$defaultFn(() => new Date().toISOString()),
});

/** Sponsor e patrocini (pagina /sponsor). */
export const sponsors = sqliteTable("sponsors", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  nome: text("nome").notNull(),
  tipo: text("tipo", { enum: ["sponsor", "patrocinio"] }).notNull().default("sponsor"),
  descrizione: text("descrizione").notNull().default(""),
  logoUrl: text("logo_url"),
  sitoUrl: text("sito_url"),
  ordine: integer("ordine").notNull().default(0),
  createdAt: text("created_at").notNull().$defaultFn(() => new Date().toISOString()),
});

/** Staff Radio: chat interna solo admin / helper / controllori. */
export const radioMessages = sqliteTable("radio_messages", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  testo: text("testo").notNull(),
  createdAt: text("created_at").notNull().$defaultFn(() => new Date().toISOString()),
});

export const usersRelations = relations(users, ({ many }) => ({
  bookings: many(bookings),
  passwordResets: many(passwordResets),
  hype: many(hype),
  waitlist: many(waitlist),
  radioMessages: many(radioMessages),
}));

export const workshopsRelations = relations(workshops, ({ many }) => ({
  bookings: many(bookings),
  hype: many(hype),
  waitlist: many(waitlist),
}));

export const bookingsRelations = relations(bookings, ({ one }) => ({
  user: one(users, { fields: [bookings.userId], references: [users.id] }),
  workshop: one(workshops, { fields: [bookings.workshopId], references: [workshops.id] }),
}));

export const hypeRelations = relations(hype, ({ one }) => ({
  user: one(users, { fields: [hype.userId], references: [users.id] }),
  workshop: one(workshops, { fields: [hype.workshopId], references: [workshops.id] }),
}));

export const waitlistRelations = relations(waitlist, ({ one }) => ({
  user: one(users, { fields: [waitlist.userId], references: [users.id] }),
  workshop: one(workshops, { fields: [waitlist.workshopId], references: [workshops.id] }),
}));

export const radioMessagesRelations = relations(radioMessages, ({ one }) => ({
  user: one(users, { fields: [radioMessages.userId], references: [users.id] }),
}));

export const passwordResetsRelations = relations(passwordResets, ({ one }) => ({
  user: one(users, { fields: [passwordResets.userId], references: [users.id] }),
}));

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type Workshop = typeof workshops.$inferSelect;
export type NewWorkshop = typeof workshops.$inferInsert;
export type Booking = typeof bookings.$inferSelect;
export type OtpCode = typeof otpCodes.$inferSelect;
export type PasswordReset = typeof passwordResets.$inferSelect;
export type Hype = typeof hype.$inferSelect;
export type WaitlistEntry = typeof waitlist.$inferSelect;
export type Announcement = typeof announcements.$inferSelect;
export type Sponsor = typeof sponsors.$inferSelect;
export type RadioMessage = typeof radioMessages.$inferSelect;

/** Categorie ufficiali del festival (usate in seed, filtri e form admin; modificabili dall'admin in Impostazioni). */
export const CATEGORIE = [
  "Arte e Artigianato",
  "Natura e Ambiente",
  "Cucina",
  "Teatro e Narrazione",
  "Sport e Movimento",
  "Evento speciale",
] as const;

export const LUOGHI = [
  "Scuola Agostino Di Duccio (Viale Parigi)",
  "Parco Spina Verde",
  "Parco del Mare (Lungomare)",
] as const;
