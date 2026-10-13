import Image from "next/image";
import Link from "next/link";

export default function Home() {
  return (
    <main className="fundo-marca flex flex-1 flex-col items-center justify-center overflow-hidden px-4 py-12 text-center">
      <div className="animate-subir flex flex-col items-center gap-8">
        <div className="relative">
          <div className="animate-brilho absolute -inset-6 -z-10 rounded-full bg-azul-500/45 blur-3xl" aria-hidden />
          <div className="disco-logo rounded-full p-4">
            <Image src="/logo.png" alt="IEAD GO" width={168} height={168} priority />
          </div>
        </div>

        <div className="space-y-3">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-azul-400">Igreja Evangélica Assembleia de Deus</p>
          <h1 className="text-4xl font-bold leading-tight tracking-tight sm:text-5xl">
            Cadastro de <span className="bg-gradient-to-r from-azul-400 via-azul-500 to-chama-400 bg-clip-text text-transparent">Membros</span>
          </h1>
          <p className="mx-auto max-w-md text-base text-texto-secundario sm:text-lg">
            Leva uns dois minutos. É uma conversa, não um formulário.
          </p>
        </div>

        <Link
          href="/cadastro"
          className="gradiente-primaria group inline-flex items-center gap-3 rounded-full px-9 py-4 text-lg font-semibold text-white shadow-[0_18px_40px_-14px_rgba(16,128,200,0.8)] transition hover:scale-[1.02] hover:shadow-[0_22px_48px_-12px_rgba(16,128,200,0.95)] focus:outline-none focus-visible:ring-2 focus-visible:ring-azul-400 focus-visible:ring-offset-2 focus-visible:ring-offset-fundo"
        >
          Fazer meu cadastro
          <span aria-hidden className="transition group-hover:translate-x-1">
            →
          </span>
        </Link>

        <p className="text-xs text-texto-secundario/70">IEAD GO · Goiás</p>
      </div>
    </main>
  );
}
