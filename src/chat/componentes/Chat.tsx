"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { salvarCadastro, type ResultadoCadastro } from "@/app/cadastro/actions";
import { fluxo } from "../fluxo";
import {
  concluido,
  estadoInicial,
  opcoesDo,
  passoAtual,
  passosVisiveis,
  progresso,
  responder,
  textoPergunta,
  voltar,
} from "../motor";
import type { Contexto, Estado, Passo, SetorOpcao } from "../tipos";
import { mascaraCep, mascaraData, mascaraMesAno, mascaraTelefone, soDigitos } from "../validacao";

const CHAVE_STORAGE = "iead-cadastro-v1";
const CHAVES_ENDERECO = ["logradouro", "bairro", "cidade", "uf"] as const;

const ROTULOS: Record<string, string> = {
  nome: "Nome",
  apelido: "Como chamar",
  setor: "Setor",
  congregacao: "Congregação",
  telefone: "Telefone",
  email: "E-mail",
  dataNascimento: "Nascimento",
  sexo: "Sexo",
  estadoCivil: "Estado civil",
  cep: "CEP",
  numero: "Número",
  batizado: "Batizado(a)",
  dataBatismo: "Data do batismo",
  membroDesde: "Congrega desde",
  igrejaOrigem: "Igreja anterior",
  observacoes: "Observações",
};

type Bolha = { chave: string; de: "bot" | "eu"; texto: string };

function aplicarMascara(passo: Passo, v: string): string {
  switch (passo.tipo) {
    case "telefone":
      return mascaraTelefone(v);
    case "data":
      return mascaraData(v);
    case "mesano":
      return mascaraMesAno(v);
    case "cep":
      return mascaraCep(v);
    default:
      return v;
  }
}

function rotuloResposta(passo: Passo, valor: string, respostas: Estado["respostas"], ctx: Contexto): string {
  if (valor === "") return "(pulei)";
  if (passo.tipo === "escolha" || passo.tipo === "consentimento") {
    return opcoesDo(passo, respostas, ctx).find((o) => o.valor === valor)?.rotulo ?? valor;
  }
  return valor;
}

async function buscarCep(cep: string): Promise<Partial<Record<(typeof CHAVES_ENDERECO)[number], string>>> {
  try {
    const r = await fetch(`https://viacep.com.br/ws/${soDigitos(cep)}/json/`);
    if (!r.ok) return {};
    const j = (await r.json()) as { erro?: boolean; logradouro?: string; bairro?: string; localidade?: string; uf?: string };
    if (j.erro) return {};
    return { logradouro: j.logradouro ?? "", bairro: j.bairro ?? "", cidade: j.localidade ?? "", uf: j.uf ?? "" };
  } catch {
    return {};
  }
}

export function Chat({ setores }: { setores: SetorOpcao[] }) {
  const ctx: Contexto = { setores };
  const [estado, setEstado] = useState<Estado>(estadoInicial);
  const [valor, setValor] = useState("");
  const [erro, setErro] = useState<string | null>(null);
  const [ocupado, setOcupado] = useState(false);
  const [resultado, setResultado] = useState<ResultadoCadastro | null>(null);
  const [enviando, startTransition] = useTransition();
  const fimRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement | HTMLTextAreaElement>(null);
  const restaurado = useRef(false);

  // Retomar de onde parou (conveniência por aparelho; não é a fonte da verdade).
  useEffect(() => {
    let salvo: string | null = null;
    try {
      salvo = localStorage.getItem(CHAVE_STORAGE);
    } catch {}
    // Restaura depois da hidratação (fora do corpo síncrono do efeito) para não divergir do servidor.
    queueMicrotask(() => {
      try {
        if (salvo) {
          const e = JSON.parse(salvo) as Estado;
          if (e && typeof e.indice === "number" && e.respostas) setEstado(e);
        }
      } catch {}
      restaurado.current = true;
    });
  }, []);

  useEffect(() => {
    if (!restaurado.current) return;
    try {
      localStorage.setItem(CHAVE_STORAGE, JSON.stringify(estado));
    } catch {}
  }, [estado]);

  const passo = passoAtual(fluxo, estado);
  const fim = concluido(fluxo, estado);
  const recusou = estado.respostas.consentimento === "recusado";
  const { atual, total } = progresso(fluxo, estado);

  useEffect(() => {
    fimRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
    if (passo && passo.tipo !== "escolha" && passo.tipo !== "consentimento") inputRef.current?.focus();
  }, [estado.indice, erro, resultado, passo]);

  // Histórico derivado do estado: perguntas já respondidas + pergunta atual.
  const bolhas: Bolha[] = [];
  const visiveis = passosVisiveis(fluxo, estado.respostas);
  visiveis.slice(0, Math.min(estado.indice, visiveis.length)).forEach((p) => {
    bolhas.push({ chave: `${p.id}-q`, de: "bot", texto: textoPergunta(p, estado.respostas, ctx) });
    bolhas.push({ chave: `${p.id}-r`, de: "eu", texto: rotuloResposta(p, estado.respostas[p.id] ?? "", estado.respostas, ctx) });
  });
  if (passo && !recusou) bolhas.push({ chave: `${passo.id}-q`, de: "bot", texto: textoPergunta(passo, estado.respostas, ctx) });

  async function enviarResposta(v: string) {
    if (!passo || ocupado) return;
    const r = responder(fluxo, estado, v);
    if (r.erro) {
      setErro(r.erro);
      return;
    }
    setErro(null);
    setValor("");
    if (passo.tipo === "cep" && v.trim() !== "") {
      setOcupado(true);
      const endereco = await buscarCep(v);
      setOcupado(false);
      setEstado({ ...r.estado, respostas: { ...r.estado.respostas, ...endereco } });
      return;
    }
    setEstado(r.estado);
  }

  function voltarUm() {
    const e = voltar(fluxo, estado);
    const respostas = { ...e.respostas };
    if (!("cep" in respostas)) for (const k of CHAVES_ENDERECO) delete respostas[k];
    setErro(null);
    setValor("");
    setResultado(null);
    setEstado({ ...e, respostas });
  }

  function recomecar() {
    try {
      localStorage.removeItem(CHAVE_STORAGE);
    } catch {}
    setErro(null);
    setValor("");
    setResultado(null);
    setEstado(estadoInicial);
  }

  function enviarCadastro() {
    startTransition(async () => {
      const res = await salvarCadastro(estado.respostas);
      setResultado(res);
      if (res.ok) {
        try {
          localStorage.removeItem(CHAVE_STORAGE);
        } catch {}
      }
    });
  }

  const nomeCurto = (estado.respostas.apelido || estado.respostas.nome || "").trim().split(/\s+/)[0];

  return (
    <div className="flex flex-1 flex-col">
      {/* progresso */}
      <div className="h-1 w-full bg-grafite-300/60" aria-hidden>
        <div
          className={`h-1 transition-all duration-500 ${resultado?.ok ? "bg-acento" : "bg-primaria"}`}
          style={{ width: `${total ? Math.round((atual / total) * 100) : 0}%` }}
        />
      </div>

      {/* conversa */}
      <div className="mx-auto flex w-full max-w-xl flex-1 flex-col gap-3 px-4 py-5">
        {bolhas.map((b) => (
          <div
            key={b.chave}
            className={
              b.de === "bot"
                ? "max-w-[88%] self-start rounded-2xl rounded-bl-sm bg-superficie px-4 py-3 text-[17px] leading-snug"
                : "max-w-[88%] self-end rounded-2xl rounded-br-sm bg-primaria px-4 py-3 text-base leading-snug text-primaria-texto"
            }
          >
            {b.texto}
          </div>
        ))}

        {recusou && (
          <div className="flex flex-col gap-3 self-start">
            <div className="max-w-[88%] rounded-2xl rounded-bl-sm bg-superficie px-4 py-3 text-[17px] leading-snug">
              Tudo bem, sem problema. Se mudar de ideia, é só voltar aqui.
            </div>
            <button type="button" onClick={recomecar} className="self-start text-sm font-medium text-primaria underline">
              Começar de novo
            </button>
          </div>
        )}

        {fim && !recusou && !resultado?.ok && (
          <div className="flex flex-col gap-3">
            <div className="max-w-[88%] self-start rounded-2xl rounded-bl-sm bg-superficie px-4 py-3 text-[17px] leading-snug">
              Prontinho{nomeCurto ? `, ${nomeCurto}` : ""}! Dá uma conferida antes de enviar:
            </div>
            <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 rounded-2xl border border-borda px-4 py-3 text-sm">
              {visiveis
                .filter((p) => p.id !== "consentimento" && (estado.respostas[p.id] ?? "") !== "")
                .map((p) => (
                  <div key={p.id} className="contents">
                    <dt className="text-texto-secundario">{ROTULOS[p.id] ?? p.id}</dt>
                    <dd className="break-words">{rotuloResposta(p, estado.respostas[p.id] ?? "", estado.respostas, ctx)}</dd>
                  </div>
                ))}
            </dl>
            {resultado && !resultado.ok && <p className="text-sm text-erro">{resultado.erro}</p>}
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={enviarCadastro}
                disabled={enviando}
                className="rounded-full bg-primaria px-6 py-3 font-semibold text-primaria-texto transition hover:bg-primaria-hover disabled:opacity-60"
              >
                {enviando ? "Enviando…" : "Enviar cadastro"}
              </button>
              <button
                type="button"
                onClick={voltarUm}
                disabled={enviando}
                className="rounded-full border border-borda px-6 py-3 font-medium text-texto transition hover:bg-superficie"
              >
                Corrigir algo
              </button>
            </div>
          </div>
        )}

        {resultado?.ok && (
          <div className="flex flex-col gap-3">
            <div className="max-w-[88%] self-start rounded-2xl rounded-bl-sm bg-superficie px-4 py-3 text-[17px] leading-snug">
              <span className="mr-1 text-acento" aria-hidden>
                🔥
              </span>
              Cadastro enviado{nomeCurto ? `, ${nomeCurto}` : ""}! Obrigado. Deus abençoe.
            </div>
            <button type="button" onClick={recomecar} className="self-start text-sm font-medium text-primaria underline">
              Cadastrar outra pessoa
            </button>
          </div>
        )}

        <div ref={fimRef} />
      </div>

      {/* entrada */}
      {passo && !recusou && !fim && (
        <div className="sticky bottom-0 border-t border-borda bg-fundo/95 px-4 py-3 backdrop-blur">
          <div className="mx-auto flex w-full max-w-xl flex-col gap-2">
            {erro && (
              <p className="text-sm text-erro" role="alert">
                {erro}
              </p>
            )}

            {passo.tipo === "escolha" || passo.tipo === "consentimento" ? (
              <div className="flex flex-wrap gap-2">
                {opcoesDo(passo, estado.respostas, ctx).map((o) => (
                  <button
                    key={o.valor}
                    type="button"
                    onClick={() => enviarResposta(o.valor)}
                    className="rounded-full border border-primaria bg-fundo px-4 py-2 text-sm font-medium text-primaria transition hover:bg-azul-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-azul-500 dark:hover:bg-grafite-700"
                  >
                    {o.rotulo}
                  </button>
                ))}
                {passo.obrigatorio === false && (
                  <button
                    type="button"
                    onClick={() => enviarResposta("")}
                    className="rounded-full px-4 py-2 text-sm text-texto-secundario underline"
                  >
                    Pular
                  </button>
                )}
              </div>
            ) : (
              <form
                className="flex items-end gap-2"
                onSubmit={(e) => {
                  e.preventDefault();
                  enviarResposta(valor);
                }}
              >
                {passo.tipo === "textolongo" ? (
                  <textarea
                    ref={inputRef as React.RefObject<HTMLTextAreaElement>}
                    value={valor}
                    onChange={(e) => setValor(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        enviarResposta(valor);
                      }
                    }}
                    rows={2}
                    placeholder={passo.placeholder}
                    className="flex-1 resize-none rounded-2xl border border-borda bg-fundo px-4 py-3 text-base focus:border-azul-500 focus:outline-none focus:ring-2 focus:ring-azul-500/40"
                  />
                ) : (
                  <input
                    ref={inputRef as React.RefObject<HTMLInputElement>}
                    value={valor}
                    onChange={(e) => setValor(aplicarMascara(passo, e.target.value))}
                    type={passo.tipo === "email" ? "email" : "text"}
                    inputMode={
                      passo.tipo === "telefone" || passo.tipo === "data" || passo.tipo === "mesano" || passo.tipo === "cep"
                        ? "numeric"
                        : passo.tipo === "email"
                          ? "email"
                          : "text"
                    }
                    autoComplete={passo.tipo === "telefone" ? "tel" : passo.tipo === "email" ? "email" : passo.id === "nome" ? "name" : "off"}
                    placeholder={passo.placeholder}
                    aria-label={textoPergunta(passo, estado.respostas, ctx)}
                    className="flex-1 rounded-full border border-borda bg-fundo px-4 py-3 text-base focus:border-azul-500 focus:outline-none focus:ring-2 focus:ring-azul-500/40"
                  />
                )}
                <button
                  type="submit"
                  disabled={ocupado}
                  className="rounded-full bg-primaria px-5 py-3 font-semibold text-primaria-texto transition hover:bg-primaria-hover disabled:opacity-60"
                >
                  {ocupado ? "…" : "OK"}
                </button>
              </form>
            )}

            <div className="flex items-center justify-between text-xs text-texto-secundario">
              <span>
                {atual + 1} de {total}
              </span>
              <div className="flex gap-3">
                {passo.obrigatorio === false && passo.tipo !== "escolha" && (
                  <button type="button" onClick={() => enviarResposta("")} className="underline">
                    Pular
                  </button>
                )}
                {estado.indice > 0 && (
                  <button type="button" onClick={voltarUm} className="underline">
                    Voltar
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
