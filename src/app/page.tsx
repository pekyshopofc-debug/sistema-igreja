import Image from "next/image";
import Link from "next/link";

export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-8 px-4 py-12 text-center">
      <Image src="/logo.png" alt="IEAD GO" width={120} height={120} priority />
      <div className="space-y-2">
        <p className="text-sm font-medium uppercase tracking-wide text-primaria">IEAD GO</p>
        <h1 className="text-2xl font-semibold">Cadastro de Membros</h1>
        <p className="max-w-sm text-texto-secundario">
          Leva uns dois minutos. É uma conversa, não um formulário.
        </p>
      </div>
      <Link
        href="/cadastro"
        className="rounded-full bg-primaria px-8 py-3 text-base font-semibold text-primaria-texto shadow-sm transition hover:bg-primaria-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-azul-500 focus-visible:ring-offset-2"
      >
        Fazer meu cadastro
      </Link>
    </main>
  );
}
