// Utilitários de validação e formatação compartilhados por fluxo (cliente) e server action.

export const soDigitos = (s: string) => s.replace(/\D+/g, "");

export function validarTelefone(v: string): string | null {
  const d = soDigitos(v);
  if (d.length < 10 || d.length > 11) return "Digite o telefone com DDD, tipo (62) 99999-9999.";
  const ddd = Number(d.slice(0, 2));
  if (ddd < 11 || ddd > 99) return "Esse DDD não parece certo. Confere pra mim?";
  return null;
}

/** Normaliza para dígitos com DDI 55. */
export function telefoneNormalizado(v: string): string {
  const d = soDigitos(v);
  return d.startsWith("55") && d.length >= 12 ? d : `55${d}`;
}

export function validarEmail(v: string): string | null {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? null : "Esse e-mail não parece válido. Pode conferir?";
}

/** dd/mm/aaaa → { ano, mes, dia } ou null. */
export function parseData(v: string): { ano: number; mes: number; dia: number } | null {
  const m = v.trim().match(/^(\d{1,2})[\/\-. ](\d{1,2})[\/\-. ](\d{2}|\d{4})$/);
  if (!m) return null;
  const dia = Number(m[1]);
  const mes = Number(m[2]);
  let ano = Number(m[3]);
  if (m[3].length === 2) ano += ano > new Date().getFullYear() % 100 ? 1900 : 2000;
  const d = new Date(Date.UTC(ano, mes - 1, dia));
  if (d.getUTCFullYear() !== ano || d.getUTCMonth() !== mes - 1 || d.getUTCDate() !== dia) return null;
  return { ano, mes, dia };
}

export function validarData(v: string, opts?: { minAno?: number; futuro?: boolean }): string | null {
  const p = parseData(v);
  if (!p) return "Não entendi a data. Pode escrever assim: 12/03/1990?";
  const hoje = new Date();
  const d = new Date(Date.UTC(p.ano, p.mes - 1, p.dia));
  if (p.ano < (opts?.minAno ?? 1900)) return "Esse ano parece muito antigo. Confere pra mim?";
  if (!opts?.futuro && d.getTime() > hoje.getTime()) return "Essa data ainda não chegou. Confere pra mim?";
  return null;
}

/** dd/mm/aaaa → aaaa-mm-dd (formato do Postgres). */
export function dataISO(v: string): string | null {
  const p = parseData(v);
  if (!p) return null;
  return `${p.ano}-${String(p.mes).padStart(2, "0")}-${String(p.dia).padStart(2, "0")}`;
}

/** mm/aaaa → aaaa-mm-01. */
export function mesAnoISO(v: string): string | null {
  const m = v.trim().match(/^(\d{1,2})[\/\-. ](\d{4})$/);
  if (!m) return null;
  const mes = Number(m[1]);
  if (mes < 1 || mes > 12) return null;
  return `${m[2]}-${String(mes).padStart(2, "0")}-01`;
}

export function validarMesAno(v: string): string | null {
  const iso = mesAnoISO(v);
  if (!iso) return "Pode escrever mês e ano assim: 03/2015?";
  if (iso > new Date().toISOString().slice(0, 10)) return "Essa data ainda não chegou. Confere pra mim?";
  return null;
}

export function validarCep(v: string): string | null {
  return soDigitos(v).length === 8 ? null : "O CEP tem 8 números, tipo 74000-000.";
}

// Máscaras de digitação (aplicadas enquanto a pessoa escreve)
export function mascaraTelefone(v: string): string {
  const d = soDigitos(v).slice(0, 11);
  if (d.length <= 2) return d.length ? `(${d}` : "";
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}

export function mascaraData(v: string): string {
  const d = soDigitos(v).slice(0, 8);
  if (d.length <= 2) return d;
  if (d.length <= 4) return `${d.slice(0, 2)}/${d.slice(2)}`;
  return `${d.slice(0, 2)}/${d.slice(2, 4)}/${d.slice(4)}`;
}

export function mascaraMesAno(v: string): string {
  const d = soDigitos(v).slice(0, 6);
  return d.length <= 2 ? d : `${d.slice(0, 2)}/${d.slice(2)}`;
}

export function mascaraCep(v: string): string {
  const d = soDigitos(v).slice(0, 8);
  return d.length <= 5 ? d : `${d.slice(0, 5)}-${d.slice(5)}`;
}
