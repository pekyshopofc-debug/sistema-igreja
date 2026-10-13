# Sistema de Cadastro de Membros — instruções para o Claude

Leia **`docs/CONTRATO.md`** antes de qualquer tarefa. Ele é a fonte da verdade: escopo,
campos, arquitetura, regras de trabalho e registro de decisões. Este arquivo é só o resumo
operacional.

## O que é

Cadastro de membros de igreja por **chat web** (QR Code → link → conversa, uma pergunta
por vez) com painel restrito para a secretaria. WhatsApp fica para fase futura.

## Stack

Next.js (App Router) + TypeScript · Tailwind + shadcn/ui · Neon (Postgres) + Drizzle ·
better-auth (login da secretaria) · Vercel Blob (fotos) · Zod · Vitest + Playwright · Vercel ·
**npm** (não usar pnpm/yarn).

## Setores e congregações

No chat a pessoa escolhe o setor (balões) e depois a congregação (balões, só as do setor).
Lista fixa em `dados/setores-congregacoes.json` (20 setores, 100 congregações).

## Identidade visual

Igreja: **IEAD GO** (Igreja Evangélica Assembleia de Deus, Goiás). Paleta e aplicação em
`docs/IDENTIDADE-VISUAL.md`. Primária azul `#1068C0`, texto grafite, chama só para erro e
acento. Laranja nunca em texto. Fonte Inter. Nenhuma cor fora da paleta sem registrar lá.

## Regras que não se negociam

- Não inventar campos, telas ou regras fora de `docs/CONTRATO.md` seções 2 e 3.
- Banco só muda por migration do drizzle-kit em `drizzle/`. Nunca "na mão".
- Lógica de pergunta do chat vive em `src/chat/fluxo.ts` e `motor.ts`. Nunca em componente.
- Navegador nunca acessa o banco; tudo via server actions/route handlers. Fotos com acesso privado.
- Nenhum dado pessoal em log. Nenhum segredo no repo (`.env.local` fora do git).
- Mudou modelo de dados → atualizar `docs/CONTRATO.md` seção 4.3 no mesmo commit.
- Decisão não trivial → linha na seção 8 do CONTRATO ou nota em `docs/decisoes/`.

## Convenções

- Interface, docs e commits em **português do Brasil**.
- Código em **português sem acento** (`dataNascimento`, tabela `membros`).
- Commits: Conventional Commits em pt-BR (`feat:`, `fix:`, `docs:`, `chore:`).
- `main` sempre deployável; trabalho em `feat/...` e `fix/...`.
- Datas em ISO/UTC no banco, exibidas em `America/Sao_Paulo`. Telefone só dígitos com DDI.

## Comandos (após o scaffold da Fase 0)

```
npm run dev          # servidor local
npm run build        # build de produção
npm run lint         # ESLint
npm run typecheck    # tsc --noEmit
npm run test         # Vitest
npm run test:e2e     # Playwright
```

## Definição de pronto

build + lint + typecheck + testes passando · tela testada em largura de celular ·
migration aplicada e documentada · docs atualizados · commit claro.

## Estado do projeto

Em produção: https://sistema-igreja-cyan.vercel.app (projeto Vercel `sistema-igreja`,
banco Neon `igreja-db`). Deploy por `vercel deploy --prod` (ou push na `main` quando o
GitHub estiver ligado); o build roda migrate + seed com o `DATABASE_URL` da integração Neon.
**Não rodar o app localmente** (pedido do Carlos); só `typecheck` e `lint` antes do deploy.
Chat em `/cadastro` funcionando com a lista provisória de campos (sem foto e sem
ministérios ainda). Painel da secretaria não existe. Aguardando de Carlos: seção 3.1 do CONTRATO.
