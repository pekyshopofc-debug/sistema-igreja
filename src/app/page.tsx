import Image from "next/image";

export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-6 px-4 py-12 text-center">
      <Image src="/logo.png" alt="IEAD GO" width={120} height={120} priority />
      <div className="space-y-2">
        <p className="text-sm font-medium uppercase tracking-wide text-primaria">IEAD GO</p>
        <h1 className="text-2xl font-semibold">Cadastro de Membros</h1>
        <p className="max-w-sm text-texto-secundario">
          Em breve você vai poder fazer seu cadastro por aqui, conversando com a gente.
        </p>
      </div>
    </main>
  );
}
