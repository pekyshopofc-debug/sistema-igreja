export type TipoPasso =
  | "consentimento"
  | "texto"
  | "textolongo"
  | "telefone"
  | "email"
  | "data"
  | "mesano"
  | "escolha"
  | "cep";

export type Opcao = { valor: string; rotulo: string };

/** Respostas acumuladas, chaveadas pelo id do passo. Valores sempre string. */
export type Respostas = Record<string, string>;

export type CongregacaoOpcao = { id: number; nome: string };
export type SetorOpcao = { numero: number; nome: string; congregacoes: CongregacaoOpcao[] };

/** Dados externos que o fluxo precisa (vêm do banco). */
export type Contexto = { setores: SetorOpcao[] };

export type Passo = {
  id: string;
  tipo: TipoPasso;
  pergunta: string | ((r: Respostas, ctx: Contexto) => string);
  ajuda?: string;
  placeholder?: string;
  /** Padrão: true. Passo opcional pode ser pulado com resposta vazia. */
  obrigatorio?: boolean;
  opcoes?: Opcao[] | ((r: Respostas, ctx: Contexto) => Opcao[]);
  mostrarSe?: (r: Respostas) => boolean;
  /** Devolve mensagem de erro amigável ou null se válido. */
  validar?: (valor: string, r: Respostas) => string | null;
};

export type Estado = { indice: number; respostas: Respostas };
