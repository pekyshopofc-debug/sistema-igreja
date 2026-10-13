import { date, integer, pgTable, serial, text, timestamp, uniqueIndex } from "drizzle-orm/pg-core";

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

export const membros = pgTable("membros", {
  id: serial("id").primaryKey(),
  congregacaoId: integer("congregacao_id")
    .notNull()
    .references(() => congregacoes.id, { onDelete: "restrict" }),
  nome: text("nome").notNull(),
  apelido: text("apelido"),
  telefone: text("telefone").notNull(), // só dígitos, com DDI: 5562999998888
  email: text("email"),
  dataNascimento: date("data_nascimento").notNull(),
  sexo: text("sexo"),
  estadoCivil: text("estado_civil"),
  cep: text("cep"),
  logradouro: text("logradouro"),
  numero: text("numero"),
  complemento: text("complemento"),
  bairro: text("bairro"),
  cidade: text("cidade"),
  uf: text("uf"),
  batizado: text("batizado"), // sim | nao | prefiro_nao_responder
  dataBatismo: date("data_batismo"),
  membroDesde: date("membro_desde"),
  igrejaOrigem: text("igreja_origem"),
  observacoes: text("observacoes"),
  criadoEm: timestamp("criado_em", { withTimezone: true }).notNull().defaultNow(),
});

export const consentimentos = pgTable("consentimentos", {
  id: serial("id").primaryKey(),
  membroId: integer("membro_id")
    .notNull()
    .references(() => membros.id, { onDelete: "cascade" }),
  versaoTexto: text("versao_texto").notNull(),
  aceitoEm: timestamp("aceito_em", { withTimezone: true }).notNull().defaultNow(),
});

export type Setor = typeof setores.$inferSelect;
export type Congregacao = typeof congregacoes.$inferSelect;
export type Membro = typeof membros.$inferSelect;
