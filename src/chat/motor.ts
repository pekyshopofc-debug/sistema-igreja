// Motor do chat: puro, sem React e sem banco. Recebe estado + resposta, devolve novo estado.
import type { Contexto, Estado, Opcao, Passo, Respostas } from "./tipos";

export function passosVisiveis(fluxo: Passo[], respostas: Respostas): Passo[] {
  return fluxo.filter((p) => !p.mostrarSe || p.mostrarSe(respostas));
}

export function passoAtual(fluxo: Passo[], estado: Estado): Passo | null {
  return passosVisiveis(fluxo, estado.respostas)[estado.indice] ?? null;
}

export function concluido(fluxo: Passo[], estado: Estado): boolean {
  return estado.indice >= passosVisiveis(fluxo, estado.respostas).length;
}

export function textoPergunta(passo: Passo, respostas: Respostas, ctx: Contexto): string {
  return typeof passo.pergunta === "function" ? passo.pergunta(respostas, ctx) : passo.pergunta;
}

export function opcoesDo(passo: Passo, respostas: Respostas, ctx: Contexto): Opcao[] {
  if (!passo.opcoes) return [];
  return typeof passo.opcoes === "function" ? passo.opcoes(respostas, ctx) : passo.opcoes;
}

export function validar(passo: Passo, valor: string, respostas: Respostas): string | null {
  const v = valor.trim();
  const obrigatorio = passo.obrigatorio !== false;
  if (v === "") return obrigatorio ? "Preciso dessa resposta para continuar." : null;
  return passo.validar ? passo.validar(v, respostas) : null;
}

export function responder(
  fluxo: Passo[],
  estado: Estado,
  valor: string,
): { estado: Estado; erro: string | null } {
  const passo = passoAtual(fluxo, estado);
  if (!passo) return { estado, erro: null };
  const erro = validar(passo, valor, estado.respostas);
  if (erro) return { estado, erro };
  const respostas = { ...estado.respostas, [passo.id]: valor.trim() };
  // Recalcula visíveis com a nova resposta (condições podem mudar) e avança.
  const visiveis = passosVisiveis(fluxo, respostas);
  const idx = visiveis.findIndex((p) => p.id === passo.id);
  return { estado: { indice: idx + 1, respostas }, erro: null };
}

export function voltar(fluxo: Passo[], estado: Estado): Estado {
  if (estado.indice === 0) return estado;
  const visiveis = passosVisiveis(fluxo, estado.respostas);
  const anterior = visiveis[Math.min(estado.indice, visiveis.length) - 1];
  const respostas = { ...estado.respostas };
  delete respostas[anterior.id];
  const novosVisiveis = passosVisiveis(fluxo, respostas);
  const idx = novosVisiveis.findIndex((p) => p.id === anterior.id);
  return { indice: Math.max(0, idx), respostas };
}

export function progresso(fluxo: Passo[], estado: Estado): { atual: number; total: number } {
  const total = passosVisiveis(fluxo, estado.respostas).length;
  return { atual: Math.min(estado.indice, total), total };
}

export const estadoInicial: Estado = { indice: 0, respostas: {} };
