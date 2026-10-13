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
    <div className="flex flex-1 flex-col">
      <header className="sticky top-0 z-10 flex items-center gap-3 border-b border-borda bg-fundo/95 px-4 py-3 backdrop-blur">
        <Link href="/" aria-label="Início">
          <Image src="/logo.png" alt="" width={40} height={40} />
        </Link>
        <div className="leading-tight">
          <p className="text-sm font-semibold">Cadastro de Membros</p>
          <p className="text-xs text-texto-secundario">IEAD GO</p>
        </div>
      </header>
      <Chat setores={setores} />
    </div>
  );
}
