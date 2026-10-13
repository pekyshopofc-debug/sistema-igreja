// Verificação de saúde: confirma que o banco respondeu e que o seed rodou.
// GET /api/saude → { ok, setores, congregacoes }
import { count } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db, schema } from "@/db";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const [[s], [c]] = await Promise.all([
      db.select({ total: count() }).from(schema.setores),
      db.select({ total: count() }).from(schema.congregacoes),
    ]);
    return NextResponse.json({ ok: true, setores: s.total, congregacoes: c.total });
  } catch (e) {
    const mensagem = e instanceof Error ? e.message : "erro desconhecido";
    return NextResponse.json({ ok: false, erro: mensagem }, { status: 500 });
  }
}
