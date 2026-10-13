"use server";

import { eq } from "drizzle-orm";
import { z } from "zod";
import { VERSAO_CONSENTIMENTO } from "@/chat/fluxo";
import { dataISO, mesAnoISO, soDigitos, telefoneNormalizado, validarTelefone } from "@/chat/validacao";
import { db, schema } from "@/db";

const vazioParaNull = (v: unknown) => (typeof v === "string" && v.trim() === "" ? null : v);

const EsquemaCadastro = z.object({
  consentimento: z.literal("aceito"),
  nome: z.string().trim().min(3).max(200),
  apelido: z.preprocess(vazioParaNull, z.string().trim().max(100).nullable()),
  setor: z.string(),
  congregacao: z.coerce.number().int().positive(),
  telefone: z.string().refine((v) => validarTelefone(v) === null, "telefone inválido"),
  email: z.preprocess(vazioParaNull, z.string().trim().email().max(200).nullable()),
  dataNascimento: z.string().refine((v) => dataISO(v) !== null, "data inválida"),
  sexo: z.preprocess(vazioParaNull, z.string().max(30).nullable()),
  estadoCivil: z.preprocess(vazioParaNull, z.string().max(30).nullable()),
  cep: z.preprocess(vazioParaNull, z.string().max(10).nullable()),
  logradouro: z.preprocess(vazioParaNull, z.string().max(200).nullable()),
  bairro: z.preprocess(vazioParaNull, z.string().max(120).nullable()),
  cidade: z.preprocess(vazioParaNull, z.string().max(120).nullable()),
  uf: z.preprocess(vazioParaNull, z.string().max(2).nullable()),
  numero: z.preprocess(vazioParaNull, z.string().max(120).nullable()),
  enderecoManual: z.preprocess(vazioParaNull, z.string().trim().max(200).nullable()),
  batizado: z.enum(["sim", "nao", "prefiro_nao_responder"]),
  dataBatismo: z.preprocess(vazioParaNull, z.string().refine((v) => dataISO(v) !== null, "data inválida").nullable()),
  membroDesde: z.preprocess(vazioParaNull, z.string().refine((v) => mesAnoISO(v) !== null, "mês/ano inválido").nullable()),
  igrejaOrigem: z.preprocess(vazioParaNull, z.string().trim().max(200).nullable()),
  observacoes: z.preprocess(vazioParaNull, z.string().trim().max(2000).nullable()),
});

export type ResultadoCadastro = { ok: true; id: number } | { ok: false; erro: string };

export async function salvarCadastro(respostas: Record<string, string>): Promise<ResultadoCadastro> {
  const parsed = EsquemaCadastro.safeParse(respostas);
  if (!parsed.success) {
    const campo = parsed.error.issues[0]?.path.join(".") ?? "dados";
    return { ok: false, erro: `Alguma resposta não ficou certa (${campo}). Volte e confira, por favor.` };
  }
  const d = parsed.data;

  const [cong] = await db
    .select({ id: schema.congregacoes.id })
    .from(schema.congregacoes)
    .where(eq(schema.congregacoes.id, d.congregacao))
    .limit(1);
  if (!cong) return { ok: false, erro: "Não encontrei essa congregação. Volte e escolha de novo." };

  try {
    const id = await db.transaction(async (tx) => {
      const [membro] = await tx
        .insert(schema.membros)
        .values({
          congregacaoId: cong.id,
          nome: d.nome,
          apelido: d.apelido,
          telefone: telefoneNormalizado(d.telefone),
          email: d.email,
          dataNascimento: dataISO(d.dataNascimento)!,
          sexo: d.sexo,
          estadoCivil: d.estadoCivil,
          cep: d.cep ? soDigitos(d.cep) : null,
          logradouro: d.logradouro ?? d.enderecoManual,
          numero: d.numero,
          bairro: d.bairro,
          cidade: d.cidade,
          uf: d.uf,
          batizado: d.batizado,
          dataBatismo: d.dataBatismo ? dataISO(d.dataBatismo) : null,
          membroDesde: d.membroDesde ? mesAnoISO(d.membroDesde) : null,
          igrejaOrigem: d.igrejaOrigem,
          observacoes: d.observacoes,
        })
        .returning({ id: schema.membros.id });

      await tx.insert(schema.consentimentos).values({ membroId: membro.id, versaoTexto: VERSAO_CONSENTIMENTO });
      return membro.id;
    });
    return { ok: true, id };
  } catch (e) {
    console.error("salvarCadastro falhou", e instanceof Error ? e.message : e);
    return { ok: false, erro: "Deu um problema ao salvar. Tenta de novo em instantes?" };
  }
}
