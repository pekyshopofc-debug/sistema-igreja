// Carrega setores e congregações de dados/setores-congregacoes.json no banco.
// Idempotente: pode rodar de novo sem duplicar.
//   npm run db:seed
import "dotenv/config";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { db } from "./index";
import { congregacoes, setores } from "./schema";

type SetorJson = { setor: number; nome: string; congregacoes: string[] };

async function main() {
  const arquivo = resolve(process.cwd(), "dados/setores-congregacoes.json");
  const lista = JSON.parse(readFileSync(arquivo, "utf8")) as SetorJson[];

  let totalCongregacoes = 0;
  for (const s of lista) {
    const [setor] = await db
      .insert(setores)
      .values({ numero: s.setor, nome: s.nome })
      .onConflictDoUpdate({ target: setores.numero, set: { nome: s.nome } })
      .returning({ id: setores.id });

    if (s.congregacoes.length) {
      await db
        .insert(congregacoes)
        .values(s.congregacoes.map((nome) => ({ setorId: setor.id, nome })))
        .onConflictDoNothing();
      totalCongregacoes += s.congregacoes.length;
    }
  }

  console.log(`ok: ${lista.length} setores, ${totalCongregacoes} congregações`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
