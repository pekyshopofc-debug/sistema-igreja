CREATE TABLE "consentimentos" (
	"id" serial PRIMARY KEY NOT NULL,
	"membro_id" integer NOT NULL,
	"versao_texto" text NOT NULL,
	"aceito_em" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "membros" (
	"id" serial PRIMARY KEY NOT NULL,
	"congregacao_id" integer NOT NULL,
	"nome" text NOT NULL,
	"apelido" text,
	"telefone" text NOT NULL,
	"email" text,
	"data_nascimento" date NOT NULL,
	"sexo" text,
	"estado_civil" text,
	"cep" text,
	"logradouro" text,
	"numero" text,
	"complemento" text,
	"bairro" text,
	"cidade" text,
	"uf" text,
	"batizado" text,
	"data_batismo" date,
	"membro_desde" date,
	"igreja_origem" text,
	"observacoes" text,
	"criado_em" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "consentimentos" ADD CONSTRAINT "consentimentos_membro_id_membros_id_fk" FOREIGN KEY ("membro_id") REFERENCES "public"."membros"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "membros" ADD CONSTRAINT "membros_congregacao_id_congregacoes_id_fk" FOREIGN KEY ("congregacao_id") REFERENCES "public"."congregacoes"("id") ON DELETE restrict ON UPDATE no action;