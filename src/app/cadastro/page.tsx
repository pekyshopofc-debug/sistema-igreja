import Image from "next/image";
import Link from "next/link";
import { cacheLife } from "next/cache";
import { asc } from "drizzle-orm";
import { Chat } from "@/chat/componentes/Chat";
import type { SetorOpcao } from "@/chat/tipos";
import { db, schema } from "@/db";

async function carregarSetores(): Promise<SetorOpcao[]> {
  "use cache";
  cacheLife("hours");
  const [setores, congregacoes] = await Promise.all([
    db.select().from(schema.setores).orderBy(asc(schema.setores.numero)),
    db.select().from(schema.congregacoes).orderBy(asc(schema.congregacoes.nome)),
  ]);
  return setores.map((s) => ({
    numero: s.numero,
    nome: s.nome,
    congregacoes: congregacoes.filter((c) => c.setorId === s.id).map((c) => ({ id: c.id, nome: c.nome })),
  }));
}

export default async function PaginaCadastro() {
  const setores = await carregarSetores();
  return (
    <div className="fundo-marca flex h-dvh flex-col overflow-hidden">
      <header className="vidro z-10 shrink-0 border-b border-borda">
        <div className="mx-auto flex w-full max-w-xl items-center gap-3 px-4 py-3">
          <Link href="/" aria-label="Início" className="disco-logo shrink-0 rounded-full p-1">
            <Image src="/logo.png" alt="" width={40} height={40} />
          </Link>
          <div className="leading-tight">
            <p className="text-sm font-semibold">Cadastro de Membros</p>
            <p className="text-xs text-texto-secundario">IEAD GO · Secretaria</p>
          </div>
          <span className="ml-auto inline-flex items-center gap-1.5 rounded-full border border-borda px-2.5 py-1 text-[11px] text-texto-secundario">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" aria-hidden />
            online
          </span>
        </div>
      </header>
      <Chat setores={setores} />
    </div>
  );
}
