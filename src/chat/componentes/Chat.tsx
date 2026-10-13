"use client";

import Image from "next/image";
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
import {
  mascaraCep,
  mascaraData,
  mascaraMesAno,
  mascaraTelefone,
  soDigitos,
} from "../validacao";

const CHAVE_STORAGE = "iead-cadastro-v1";
const CHAVES_ENDERECO = ["logradouro", "bairro", "cidade", "uf"] as const;
const TEMPO_DIGITANDO = 550;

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
  enderecoManual: "Endereço",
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

function rotuloResposta(
  passo: Passo,
  valor: string,
  respostas: Estado["respostas"],
  ctx: Contexto,
): string {
  if (valor === "") return "Pular";
  if (passo.tipo === "escolha" || passo.tipo === "consentimento") {
    return (
      opcoesDo(passo, respostas, ctx).find((o) => o.valor === valor)?.rotulo ??
      valor
    );
  }
  return valor;
}

type Endereco = Partial<Record<(typeof CHAVES_ENDERECO)[number], string>>;

async function comTimeout<T>(p: Promise<T>, ms: number): Promise<T> {
  return Promise.race([
    p,
    new Promise<T>((_, rej) => setTimeout(() => rej(new Error("timeout")), ms)),
  ]);
}

async function viaCep(cep: string): Promise<Endereco | null> {
  const r = await comTimeout(
    fetch(`https://viacep.com.br/ws/${cep}/json/`),
    6000,
  );
  if (!r.ok) return null;
  const j = (await r.json()) as {
    erro?: boolean | string;
    logradouro?: string;
    bairro?: string;
    localidade?: string;
    uf?: string;
  };
  if (j.erro || !j.localidade) return null;
  return {
    logradouro: j.logradouro ?? "",
    bairro: j.bairro ?? "",
    cidade: j.localidade,
    uf: j.uf ?? "",
  };
}

async function brasilApi(cep: string): Promise<Endereco | null> {
  const r = await comTimeout(
    fetch(`https://brasilapi.com.br/api/cep/v2/${cep}`),
    6000,
  );
  if (!r.ok) return null;
  const j = (await r.json()) as {
    street?: string;
    neighborhood?: string;
    city?: string;
    state?: string;
  };
  if (!j.city) return null;
  return {
    logradouro: j.street ?? "",
    bairro: j.neighborhood ?? "",
    cidade: j.city,
    uf: j.state ?? "",
  };
}

/** Busca o endereço pelo CEP: ViaCEP primeiro, BrasilAPI como reserva. Vazio se nenhum achar. */
async function buscarCep(cepMascarado: string): Promise<Endereco> {
  const cep = soDigitos(cepMascarado);
  for (const fonte of [viaCep, brasilApi]) {
    try {
      const e = await fonte(cep);
      if (e) return e;
    } catch {}
  }
  return {};
}

function Avatar() {
  return (
    <span
      aria-hidden
      className="disco-logo mb-1 hidden h-8 w-8 shrink-0 items-center justify-center rounded-full sm:inline-flex"
    >
      <Image src="/logo.png" alt="" width={26} height={26} />
    </span>
  );
}

function BolhaBot({
  children,
  animar = true,
}: {
  children: React.ReactNode;
  animar?: boolean;
}) {
  return (
    <div
      className={`flex max-w-[88%] items-end gap-2 self-start ${animar ? "animate-subir" : ""}`}
    >
      <Avatar />
      <div className="balao-bot rounded-3xl rounded-bl-md px-4 py-3 text-[17px] leading-snug">
        {children}
      </div>
    </div>
  );
}

function Digitando() {
  return (
    <div className="animate-subir flex max-w-[88%] items-end gap-2 self-start">
      <Avatar />
      <div
        className="balao-bot flex items-center gap-1.5 rounded-3xl rounded-bl-md px-4 py-4"
        aria-label="digitando"
      >
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className="animate-pulsar h-2 w-2 rounded-full bg-azul-400"
            style={{ animationDelay: `${i * 0.15}s` }}
          />
        ))}
      </div>
    </div>
  );
}

export function Chat({ setores }: { setores: SetorOpcao[] }) {
  const ctx: Contexto = { setores };
  const [estado, setEstado] = useState<Estado>(estadoInicial);
  const [valor, setValor] = useState("");
  const [erro, setErro] = useState<string | null>(null);
  const [ocupado, setOcupado] = useState(false);
  const [digitando, setDigitando] = useState(true);
  const [resultado, setResultado] = useState<ResultadoCadastro | null>(null);
  const [enviando, startTransition] = useTransition();
  const listaRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement | HTMLTextAreaElement>(null);
  const restaurado = useRef(false);

  // Retomar de onde parou (conveniência por aparelho; não é a fonte da verdade).
  useEffect(() => {
    let salvo: string | null = null;
    try {
      salvo = localStorage.getItem(CHAVE_STORAGE);
    } catch {}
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

  // "Digitando…" antes de cada pergunta nova.
  useEffect(() => {
    const t = setTimeout(() => setDigitando(false), TEMPO_DIGITANDO);
    return () => clearTimeout(t);
  }, [estado.indice]);

  // Sempre descer até a última mensagem (a lista tem rolagem própria).
  useEffect(() => {
    const lista = listaRef.current;
    if (!lista) return;
    const descer = () =>
      lista.scrollTo({ top: lista.scrollHeight, behavior: "smooth" });
    descer();
    const t = setTimeout(descer, 380); // depois da animação de entrada do balão
    if (
      !digitando &&
      passo &&
      passo.tipo !== "escolha" &&
      passo.tipo !== "consentimento"
    ) {
      inputRef.current?.focus({ preventScroll: true });
    }
    return () => clearTimeout(t);
  }, [estado.indice, erro, resultado, passo, digitando, fim]);

  const visiveis = passosVisiveis(fluxo, estado.respostas);
  const respondidos = visiveis.slice(
    0,
    Math.min(estado.indice, visiveis.length),
  );
  const bolhas: Bolha[] = [];
  respondidos.forEach((p) => {
    bolhas.push({
      chave: `${p.id}-q`,
      de: "bot",
      texto: textoPergunta(p, estado.respostas, ctx),
    });
    bolhas.push({
      chave: `${p.id}-r`,
      de: "eu",
      texto: rotuloResposta(
        p,
        estado.respostas[p.id] ?? "",
        estado.respostas,
        ctx,
      ),
    });
  });

  function avancar(novo: Estado) {
    setDigitando(true);
    setEstado(novo);
  }

  async function enviarResposta(v: string) {
    if (!passo || ocupado || digitando) return;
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
      avancar({
        ...r.estado,
        respostas: { ...r.estado.respostas, ...endereco },
      });
      return;
    }
    avancar(r.estado);
  }

  function voltarUm() {
    const e = voltar(fluxo, estado);
    const respostas = { ...e.respostas };
    if (!("cep" in respostas))
      for (const k of CHAVES_ENDERECO) delete respostas[k];
    setErro(null);
    setValor("");
    setResultado(null);
    avancar({ ...e, respostas });
  }

  function recomecar() {
    try {
      localStorage.removeItem(CHAVE_STORAGE);
    } catch {}
    setErro(null);
    setValor("");
    setResultado(null);
    avancar(estadoInicial);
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

  const nomeCurto = (estado.respostas.apelido || estado.respostas.nome || "")
    .trim()
    .split(/\s+/)[0];
  const pct = total ? Math.round((atual / total) * 100) : 0;
  const podeInteragir = !digitando && !ocupado;

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      {/* progresso */}
      <div className="h-1 w-full shrink-0 bg-azul-100" aria-hidden>
        <div
          className="h-1 transition-all duration-700"
          style={{
            width: `${resultado?.ok ? 100 : pct}%`,
            backgroundImage: resultado?.ok
              ? "linear-gradient(90deg, #1080c8, #f29a3c)"
              : "linear-gradient(90deg, #0850a0, #3b8fe0)",
            boxShadow: "0 0 12px rgba(59,143,224,0.6)",
          }}
        />
      </div>

      {/* conversa (rolagem própria) */}
      <div
        ref={listaRef}
        className="min-h-0 flex-1 overflow-y-auto overscroll-contain"
      >
        <div className="mx-auto flex w-full max-w-xl flex-col gap-3 px-4 pb-6 pt-5">
          {bolhas.map((b) =>
            b.de === "bot" ? (
              <BolhaBot key={b.chave} animar={false}>
                {b.texto}
              </BolhaBot>
            ) : (
              <div
                key={b.chave}
                className="balao-eu max-w-[85%] self-end rounded-3xl rounded-br-md px-4 py-3 text-base leading-snug text-white"
              >
                {b.texto}
              </div>
            ),
          )}

          {passo &&
            !recusou &&
            (digitando ? (
              <Digitando />
            ) : (
              <BolhaBot key={passo.id}>
                {textoPergunta(passo, estado.respostas, ctx)}
              </BolhaBot>
            ))}

          {recusou && (
            <div className="flex flex-col gap-3">
              <BolhaBot>
                Tudo bem, sem problema. Se mudar de ideia, é só voltar aqui.
              </BolhaBot>
              <button
                type="button"
                onClick={recomecar}
                className="self-start text-sm font-medium text-primaria underline"
              >
                Começar de novo
              </button>
            </div>
          )}

          {fim && !recusou && !resultado?.ok && !digitando && (
            <div className="animate-subir flex flex-col gap-3">
              <BolhaBot animar={false}>
                Prontinho{nomeCurto ? `, ${nomeCurto}` : ""}! Dá uma conferida
                antes de enviar:
              </BolhaBot>
              <dl className="balao-bot grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 rounded-3xl px-5 py-4 text-sm">
                {visiveis
                  .filter(
                    (p) =>
                      p.id !== "consentimento" &&
                      (estado.respostas[p.id] ?? "") !== "",
                  )
                  .map((p) => (
                    <div key={p.id} className="contents">
                      <dt className="text-texto-secundario">
                        {ROTULOS[p.id] ?? p.id}
                      </dt>
                      <dd className="break-words">
                        {rotuloResposta(
                          p,
                          estado.respostas[p.id] ?? "",
                          estado.respostas,
                          ctx,
                        )}
                      </dd>
                    </div>
                  ))}
                {estado.respostas.cidade && (
                  <div className="contents">
                    <dt className="text-texto-secundario">Endereço</dt>
                    <dd className="break-words">
                      {[estado.respostas.logradouro, estado.respostas.bairro]
                        .filter(Boolean)
                        .join(", ")}
                      {estado.respostas.logradouro || estado.respostas.bairro
                        ? " – "
                        : ""}
                      {estado.respostas.cidade}/{estado.respostas.uf}
                    </dd>
                  </div>
                )}
              </dl>
              {resultado && !resultado.ok && (
                <p className="text-sm text-erro" role="alert">
                  {resultado.erro}
                </p>
              )}
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={enviarCadastro}
                  disabled={enviando}
                  className="gradiente-primaria rounded-full px-7 py-3 font-semibold text-white shadow-[0_14px_30px_-12px_rgba(16,128,200,0.8)] transition hover:scale-[1.02] disabled:opacity-60"
                >
                  {enviando ? "Enviando…" : "Enviar cadastro"}
                </button>
                <button
                  type="button"
                  onClick={voltarUm}
                  disabled={enviando}
                  className="botao-opcao rounded-full px-6 py-3 font-medium"
                >
                  Corrigir algo
                </button>
              </div>
            </div>
          )}

          {resultado?.ok && (
            <div className="animate-subir flex flex-col items-center gap-4 py-6 text-center">
              <div className="relative">
                <div
                  className="absolute inset-0 -z-10 rounded-full bg-chama-500/40 blur-2xl"
                  aria-hidden
                />
                <span className="text-6xl" aria-hidden>
                  🔥
                </span>
              </div>
              <div className="space-y-1">
                <p className="text-xl font-semibold">
                  Cadastro enviado{nomeCurto ? `, ${nomeCurto}` : ""}!
                </p>
                <p className="text-texto-secundario">Obrigado. Deus abençoe.</p>
              </div>
              <button
                type="button"
                onClick={recomecar}
                className="text-sm font-medium text-primaria underline"
              >
                Cadastrar outra pessoa
              </button>
            </div>
          )}
        </div>
      </div>

      {/* entrada */}
      {passo && !recusou && !fim && (
        <div className="vidro shrink-0 border-t border-borda px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3">
          <div className="mx-auto flex w-full max-w-xl flex-col gap-2">
            {erro && (
              <p className="animate-subir text-sm text-erro" role="alert">
                {erro}
              </p>
            )}

            {passo.tipo === "escolha" || passo.tipo === "consentimento" ? (
              <div
                className={`flex flex-wrap gap-2 transition ${podeInteragir ? "opacity-100" : "pointer-events-none opacity-40"}`}
              >
                {opcoesDo(passo, estado.respostas, ctx).map((o) => (
                  <button
                    key={o.valor}
                    type="button"
                    onClick={() => enviarResposta(o.valor)}
                    className="botao-opcao rounded-full px-4 py-2.5 text-sm font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-azul-400"
                  >
                    {o.rotulo}
                  </button>
                ))}
                {passo.obrigatorio === false && (
                  <button
                    type="button"
                    onClick={() => enviarResposta("")}
                    className="rounded-full px-4 py-2.5 text-sm text-texto-secundario underline"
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
                    disabled={!podeInteragir}
                    className="flex-1 resize-none rounded-3xl border border-borda bg-superficie-forte px-4 py-3 text-base placeholder:text-texto-secundario/60 focus:border-azul-400 focus:outline-none focus:ring-2 focus:ring-azul-500/40"
                  />
                ) : (
                  <input
                    ref={inputRef as React.RefObject<HTMLInputElement>}
                    value={valor}
                    onChange={(e) =>
                      setValor(aplicarMascara(passo, e.target.value))
                    }
                    type={passo.tipo === "email" ? "email" : "text"}
                    inputMode={
                      passo.tipo === "telefone" ||
                      passo.tipo === "data" ||
                      passo.tipo === "mesano" ||
                      passo.tipo === "cep"
                        ? "numeric"
                        : passo.tipo === "email"
                          ? "email"
                          : "text"
                    }
                    autoComplete={
                      passo.tipo === "telefone"
                        ? "tel"
                        : passo.tipo === "email"
                          ? "email"
                          : passo.id === "nome"
                            ? "name"
                            : "off"
                    }
                    placeholder={passo.placeholder}
                    aria-label={textoPergunta(passo, estado.respostas, ctx)}
                    disabled={!podeInteragir}
                    className="flex-1 rounded-full border border-borda bg-superficie-forte px-5 py-3 text-base placeholder:text-texto-secundario/60 focus:border-azul-400 focus:outline-none focus:ring-2 focus:ring-azul-500/40"
                  />
                )}
                <button
                  type="submit"
                  disabled={!podeInteragir}
                  aria-label="Enviar"
                  className="gradiente-primaria flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-white shadow-[0_10px_24px_-10px_rgba(16,128,200,0.9)] transition hover:scale-105 disabled:opacity-50"
                >
                  {ocupado ? (
                    <span className="animate-pulsar h-2 w-2 rounded-full bg-white" />
                  ) : (
                    <svg
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill="none"
                      aria-hidden
                    >
                      <path
                        d="M5 12h13M13 6l6 6-6 6"
                        stroke="currentColor"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  )}
                </button>
              </form>
            )}

            <div className="flex items-center justify-between text-xs text-texto-secundario">
              <span>
                {Math.min(atual + 1, total)} de {total}
              </span>
              <div className="flex gap-4">
                {passo.obrigatorio === false && passo.tipo !== "escolha" && (
                  <button
                    type="button"
                    onClick={() => enviarResposta("")}
                    className="underline"
                  >
                    Pular
                  </button>
                )}
                {estado.indice > 0 && (
                  <button
                    type="button"
                    onClick={voltarUm}
                    className="underline"
                  >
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
