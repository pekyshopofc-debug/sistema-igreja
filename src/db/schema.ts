import { integer, pgTable, serial, text, timestamp, uniqueIndex } from "drizzle-orm/pg-core";

export const setores = pgTable("setores", {
  id: serial("id").primaryKey(),
  numero: integer("numero").notNull().unique(),
  nome: text("nome").notNull(),
  criadoEm: timestamp("criado_em", { withTimezone: true }).notNull().defaultNow(),
});

export const congregacoes = pgTable(
  "congregacoes",
  {
    id: serial("id").primaryKey(),
    setorId: integer("setor_id")
      .notNull()
      .references(() => setores.id, { onDelete: "restrict" }),
    nome: text("nome").notNull(),
    criadoEm: timestamp("criado_em", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex("congregacoes_setor_nome_idx").on(t.setorId, t.nome)],
);

export type Setor = typeof setores.$inferSelect;
export type Congregacao = typeof congregacoes.$inferSelect;
