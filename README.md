# Cadastro de Membros · IEAD GO

Cadastro de membros por chat: a pessoa escaneia um QR Code, escolhe o setor e a
congregação em balões e responde uma pergunta por vez. A secretaria acompanha por um painel.

- **Bíblia do projeto:** [docs/CONTRATO.md](docs/CONTRATO.md)
- **Identidade visual:** [docs/IDENTIDADE-VISUAL.md](docs/IDENTIDADE-VISUAL.md)
- **Setores e congregações:** [docs/SETORES-E-CONGREGACOES.md](docs/SETORES-E-CONGREGACOES.md)

## Stack

Next.js (App Router) · TypeScript · Tailwind · Neon (Postgres) + Drizzle · Vercel

## Deploy

Push na `main` → Vercel faz o build. O build roda as migrations e o seed de setores e
congregações no Neon (variável `DATABASE_URL` vem da integração Neon ↔ Vercel) e depois
compila o Next. Para conferir: `GET /api/saude`.

## Comandos

```
npm run db:generate   # gera migration SQL a partir de src/db/schema.ts
npm run db:migrate    # aplica migrations (usa DATABASE_URL)
npm run db:seed       # carrega dados/setores-congregacoes.json (idempotente)
npm run typecheck
npm run lint
```
