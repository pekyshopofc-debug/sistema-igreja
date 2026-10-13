CREATE TABLE "congregacoes" (
	"id" serial PRIMARY KEY NOT NULL,
	"setor_id" integer NOT NULL,
	"nome" text NOT NULL,
	"criado_em" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "setores" (
	"id" serial PRIMARY KEY NOT NULL,
	"numero" integer NOT NULL,
	"nome" text NOT NULL,
	"criado_em" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "setores_numero_unique" UNIQUE("numero")
);
--> statement-breakpoint
ALTER TABLE "congregacoes" ADD CONSTRAINT "congregacoes_setor_id_setores_id_fk" FOREIGN KEY ("setor_id") REFERENCES "public"."setores"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "congregacoes_setor_nome_idx" ON "congregacoes" USING btree ("setor_id","nome");