// Fluxo declarativo do chat de cadastro. Fonte da verdade: docs/CONTRATO.md seção 3.
// Adicionar pergunta = adicionar um objeto aqui (+ coluna/migration se for persistir).
import type { Passo, Respostas } from "./tipos";
import {
  validarCep,
  validarData,
  validarEmail,
  validarMesAno,
  validarTelefone,
} from "./validacao";

export const VERSAO_CONSENTIMENTO = "2026-10-13-v1";

export const TEXTO_CONSENTIMENTO =
  "Antes de começar: os dados que você informar aqui são usados só para o cadastro de membros da " +
  "IEAD GO e ficam guardados com acesso restrito à secretaria. Você pode pedir para ver, corrigir ou " +
  "apagar seus dados a qualquer momento. Tudo bem pra você?";

const primeiroNome = (r: Respostas) => (r.apelido || r.nome || "").trim().split(/\s+/)[0] || "você";

export const fluxo: Passo[] = [
  {
    id: "consentimento",
    tipo: "consentimento",
    pergunta: TEXTO_CONSENTIMENTO,
    opcoes: [
      { valor: "aceito", rotulo: "Tudo bem, aceito" },
      { valor: "recusado", rotulo: "Prefiro não continuar" },
    ],
  },
  {
    id: "nome",
    tipo: "texto",
    pergunta: "Que bom ter você aqui! Pra começar, qual é o seu nome completo?",
    placeholder: "Nome completo",
    validar: (v) => (v.trim().split(/\s+/).length < 2 ? "Pode me dizer nome e sobrenome?" : null),
  },
  {
    id: "apelido",
    tipo: "texto",
    pergunta: (r) => `A Paz do Senhor, ${primeiroNome(r)}! Como você gosta de ser chamado(a)? Se for pelo nome mesmo, pode pular.`,
    placeholder: "Apelido ou como prefere",
    obrigatorio: false,
  },
  {
    id: "setor",
    tipo: "escolha",
    pergunta: "Por favor, informe o seu setor:",
    opcoes: (_r, ctx) => ctx.setores.map((s) => ({ valor: String(s.numero), rotulo: s.nome })),
  },
  {
    id: "congregacao",
    tipo: "escolha",
    pergunta: "Agora selecione a sua congregação:",
    opcoes: (r, ctx) => {
      const setor = ctx.setores.find((s) => String(s.numero) === r.setor);
      return (setor?.congregacoes ?? []).map((c) => ({ valor: String(c.id), rotulo: c.nome }));
    },
  },
  {
    id: "telefone",
    tipo: "telefone",
    pergunta: "Qual o seu telefone ou WhatsApp, com DDD?",
    placeholder: "(62) 99999-9999",
    validar: validarTelefone,
  },
  {
    id: "email",
    tipo: "email",
    pergunta: "Se tiver um e-mail, pode me passar? Se não tiver, é só pular.",
    placeholder: "seu@email.com",
    obrigatorio: false,
    validar: validarEmail,
  },
  {
    id: "dataNascimento",
    tipo: "data",
    pergunta: "Qual a sua data de nascimento?",
    placeholder: "dd/mm/aaaa",
    validar: (v) => validarData(v),
  },
  {
    id: "sexo",
    tipo: "escolha",
    pergunta: "Sexo:",
    obrigatorio: false,
    opcoes: [
      { valor: "masculino", rotulo: "Masculino" },
      { valor: "feminino", rotulo: "Feminino" },
      { valor: "nao_informar", rotulo: "Prefiro não dizer" },
    ],
  },
  {
    id: "estadoCivil",
    tipo: "escolha",
    pergunta: "Estado civil:",
    obrigatorio: false,
    opcoes: [
      { valor: "solteiro", rotulo: "Solteiro(a)" },
      { valor: "casado", rotulo: "Casado(a)" },
      { valor: "uniao_estavel", rotulo: "União estável" },
      { valor: "divorciado", rotulo: "Divorciado(a)" },
      { valor: "viuvo", rotulo: "Viúvo(a)" },
    ],
  },
  {
    id: "cep",
    tipo: "cep",
    pergunta: "Qual o CEP da sua casa? Eu completo o endereço pra você. Se não souber, pode pular.",
    placeholder: "74000-000",
    obrigatorio: false,
    validar: validarCep,
  },
  {
    id: "enderecoManual",
    tipo: "texto",
    pergunta: "Não encontrei esse CEP na base dos Correios. Pode me dizer a rua e o bairro?",
    placeholder: "Rua, bairro",
    mostrarSe: (r) => Boolean(r.cep) && !r.cidade,
    obrigatorio: false,
  },
  {
    id: "numero",
    tipo: "texto",
    pergunta: (r) => {
      if (r.cidade) {
        const rua = [r.logradouro, r.bairro].filter(Boolean).join(", ");
        return `Encontrei: ${rua ? `${rua} – ` : ""}${r.cidade}/${r.uf}. Qual o número e complemento?`;
      }
      return "E o número e complemento?";
    },
    placeholder: "Ex.: 123, apto 4",
    mostrarSe: (r) => Boolean(r.cep),
    obrigatorio: false,
  },
  {
    id: "batizado",
    tipo: "escolha",
    pergunta: "Você já é batizado(a) nas águas?",
    opcoes: [
      { valor: "sim", rotulo: "Sim" },
      { valor: "nao", rotulo: "Ainda não" },
      { valor: "prefiro_nao_responder", rotulo: "Prefiro não responder" },
    ],
  },
  {
    id: "dataBatismo",
    tipo: "data",
    pergunta: "Lembra a data do batismo? Se não lembrar, pode pular.",
    placeholder: "dd/mm/aaaa",
    obrigatorio: false,
    mostrarSe: (r) => r.batizado === "sim",
    validar: (v) => validarData(v),
  },
  {
    id: "membroDesde",
    tipo: "mesano",
    pergunta: "Desde quando você congrega na Assembleia? Mês e ano, mais ou menos. Pode pular se não souber.",
    placeholder: "mm/aaaa",
    obrigatorio: false,
    validar: validarMesAno,
  },
  {
    id: "igrejaOrigem",
    tipo: "texto",
    pergunta: "Você veio de outra igreja? Se sim, qual? Se não, é só pular.",
    placeholder: "Nome da igreja anterior",
    obrigatorio: false,
  },
  {
    id: "observacoes",
    tipo: "textolongo",
    pergunta: (r) => `Pra terminar, ${primeiroNome(r)}: tem algo mais que queira contar pra gente? Pode pular também.`,
    placeholder: "Escreva à vontade",
    obrigatorio: false,
  },
];
