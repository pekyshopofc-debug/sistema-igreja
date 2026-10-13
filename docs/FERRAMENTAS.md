# Ferramentas do projeto — MCPs, RAG e Skills

> Levantamento feito em 2026-10-13 a partir do que está instalado na máquina e da stack
> definida em [CONTRATO.md](CONTRATO.md). Atualizar quando algo for instalado ou descartado.

## Situação atual da máquina

| Item | Estado |
|---|---|
| Node 24.18 / npm 11.16 | ✅ instalado |
| git 2.55 | ✅ instalado (repo ainda não iniciado) |
| pnpm | ❌ não instalado, e não vamos usar |
| MCPs configurados | Claude Docs, Google Drive, Gmail, Google Calendar (conectados); Notion (sem auth). **Nenhum de desenvolvimento.** |

---

## 1. MCPs

### 1.1 Necessários (instalar na Fase 0)

| MCP | Para quê | Prioridade | Como instalar |
|---|---|---|---|
| **Neon** | Consultar o banco, ver tabelas, conferir que migration e seed rodaram, criar branch de banco para teste | 🔴 alta | `claude mcp add --transport http neon https://mcp.neon.tech/mcp` e autenticar com a conta do Carlos. |
| **Context7** | Documentação atualizada de Next.js, Drizzle, Neon, shadcn, Zod, Playwright. Evita eu usar API antiga de memória | 🔴 alta | `claude mcp add --transport http context7 https://mcp.context7.com/mcp` |
| **Playwright** | Abrir o chat num navegador em largura de celular, clicar, tirar screenshot, validar o fluxo de verdade | 🟡 média (a partir da Fase 2) | `claude mcp add playwright -- npx -y @playwright/mcp@latest` |
| **Vercel** | Ver deploys, logs de produção, variáveis de ambiente | 🟡 média (a partir da Fase 0, mas a CLI `vercel` resolve 90%) | `claude mcp add --transport http vercel https://mcp.vercel.com` |

> Confirmar os comandos exatos na documentação oficial de cada um antes de rodar; eles
> mudam com frequência. Context7 e Neon são os dois que mais mudam a qualidade do trabalho.

### 1.2 Já disponíveis e úteis

| MCP / ferramenta | Uso neste projeto |
|---|---|
| **Claude in Chrome** ou **navegador embutido** (skills já carregadas) | Alternativa ao Playwright MCP para testar telas manualmente. Playwright é melhor para teste repetível; o navegador é melhor para "dá uma olhada rápida". |
| **Google Drive** | Se a igreja tiver planilha de membros antiga para importar, leio direto do Drive. |
| **Gmail / Calendar** | Não precisa para o projeto. |
| **Claude Docs / Notion** | Não precisa; a documentação vive no repo. |

### 1.3 Avaliados e descartados (por enquanto)

| MCP | Motivo |
|---|---|
| GitHub MCP | O `gh` CLI já cobre PRs e issues. Instalar só se formos usar GitHub Projects. |
| Figma | Não temos design no Figma. Se a igreja mandar identidade visual, é logo e cores, não layout. |
| WhatsApp (Evolution, etc.) | Fase 6, fora do escopo v1. |
| Sentry / observabilidade | Projeto pequeno; logs da Vercel e do Neon bastam no início. |

---

## 2. RAG

**Veredito: não precisa de RAG neste projeto.** Explico, porque a palavra aparece muito.

RAG resolve o problema de "tem mais conhecimento do que cabe no contexto e preciso buscar
o pedaço certo". Aqui não temos esse problema:

| Fonte de conhecimento | Tamanho | Como eu acesso |
|---|---|---|
| Código do projeto | Pequeno (dezenas de arquivos) | Leio direto com Glob/Grep/Read |
| Regras do projeto | `CLAUDE.md` + `docs/` | Carregado em toda sessão / lido quando preciso |
| Documentação de bibliotecas | Enorme, muda sempre | **Context7 MCP** já faz exatamente o papel de RAG para docs, pronto e mantido |
| Dados dos membros | Dados pessoais sensíveis | **Nunca** devem entrar em RAG ou em contexto de IA. Consulta é via painel e SQL. |

O que **substitui** o RAG e precisa existir:

1. **`CLAUDE.md` curto e direto** na raiz (instruções operacionais, carregado sempre).
2. **`docs/CONTRATO.md`** como fonte da verdade, referenciado pelo `CLAUDE.md`.
3. **`docs/decisoes/`** com uma nota por decisão, para eu encontrar o "por quê" sem perguntar de novo.
4. **Memória persistente do Claude Code** para preferências do Carlos (já ativa).

Se um dia o projeto virar multi-igreja com centenas de telas, reavaliamos. Hoje seria
complexidade sem retorno.

---

## 3. Skills

### 3.1 Skills já disponíveis que vamos usar

| Skill | Quando |
|---|---|
| `init` | Fase 0, para gerar/ajustar o `CLAUDE.md` depois do scaffold do Next.js |
| `code-review` | Antes de cada merge em `main` |
| `security-review` | Fim das Fases 3 e 4 (persistência e painel), com foco em controle de acesso e LGPD |
| `simplify` | Depois de cada fase, para limpar o que ficou torto |
| `run` | Subir o app local e conferir que a mudança funciona de verdade |
| `chrome-browser` / `built-in-browser` | Olhar o chat no celular simulado quando não valer a pena um teste Playwright |
| `artifact-design` | Fase 2, para prototipar visual do chat antes de codar em React, e aprovar com o Carlos |
| `dataviz` | Fase 4, se o painel tiver gráficos (novos por mês, faixa etária) |
| `xlsx` | Importar planilha antiga de membros, se existir; validar o export |
| `claude-api` | **Só** se decidirmos usar IA para interpretar respostas livres (D3). Hoje não. |

### 3.1.1 Skills instaladas automaticamente

Ao conectar o Neon pela Vercel CLI, foram instaladas em `.claude/skills/` as skills oficiais
`neon` e `neon-postgres` (fonte: `neondatabase/agent-skills`, travadas em `skills-lock.json`).
Ficam no repo: cobrem conexão pooled vs direta, branches de banco e migrations.

### 3.2 Skills do projeto a criar (em `.claude/skills/`)

Estas são as que valem escrever porque codificam regras repetitivas deste projeto:

| Skill | O que faz | Quando criar |
|---|---|---|
| **`nova-pergunta`** | Passo a passo para adicionar um passo ao fluxo do chat: objeto em `fluxo.ts`, validação Zod, migration da coluna, teste no motor, texto em pt-BR amigável. Garante que ninguém espalha lógica em componente. | Fase 1 |
| **`migration`** | Como alterar `src/db/schema.ts`, gerar a migration com drizzle-kit, conferir o SQL e atualizar seção 4.3 do CONTRATO. | Fase 3 |
| **`checklist-lgpd`** | Revisão rápida antes de cada entrega: tem dado pessoal em log? Bucket privado? Consentimento registrado? Export e exclusão funcionam? | Fase 3 |
| **`tom-de-voz`** | Guia de escrita das mensagens do chat: tratar por "você", frases curtas, sem jargão de igreja que visitante não entende, erro sempre com sugestão. Para manter o chat "amigável" de verdade. | Fase 2 |
| **`deploy`** | Sequência de release: testes, build, migration em produção, deploy Vercel, smoke test no celular. | Fase 0 |

### 3.3 Hooks úteis (via `settings.json`)

| Hook | Efeito |
|---|---|
| Pré-commit rodando `lint` + `typecheck` | Bloqueia commit quebrado |
| Aviso ao editar `supabase/migrations/` | Lembra de atualizar o CONTRATO 4.3 e regenerar tipos |
| Bloqueio de commit com `.env.local` | Segurança |

---

## 4. Ordem de instalação sugerida (Fase 0)

1. Carlos faz login nesta máquina: `gh auth login` (GitHub) e `vercel login` (Vercel). Neon já integrado ao projeto Vercel.
2. Instalar **Context7** (sem credencial, imediato).
3. Instalar **Neon MCP** e autenticar.
4. `git init` + scaffold Next.js + primeiro deploy vazio na Vercel pela CLI.
5. Criar skill `deploy` e hooks de pré-commit.
6. Playwright MCP e Vercel MCP ficam para quando a Fase 2 começar.
