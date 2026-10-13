# Contrato de Desenvolvimento — Sistema de Cadastro de Membros

> **Este documento é a bíblia do projeto.** Define o que estamos construindo, como vamos
> construir e como Carlos (dono do projeto) e Claude (desenvolvedor) trabalham juntos.
> Toda decisão relevante vive aqui. Se o código e este documento discordarem, o documento
> está errado ou o código está errado; nunca os dois certos.
>
> Última revisão: 2026-10-13 · Status: **rascunho aguardando informações da igreja**

---

## 1. Visão

A igreja precisa cadastrar seus membros sem assustar ninguém com um formulário gigante.
A pessoa escaneia um QR Code (ou abre um link) e conversa com um **chat amigável** que
faz uma pergunta por vez, aceita respostas do jeito que a pessoa fala e salva tudo num
banco que a secretaria consulta por um painel simples.

Em uma frase: **cadastro por conversa, não por formulário.**

### 1.1 Quem usa

| Perfil | O que faz | Dispositivo |
|---|---|---|
| **Membro / visitante** | Escaneia o QR, responde o chat, pode parar e retomar depois | Celular, navegador comum, sem instalar nada |
| **Secretaria** | Vê a lista de membros, busca, filtra por setor e congregação, edita, exporta, imprime QR Code | Computador ou celular, com login |
| **Liderança** | Consulta números básicos: total, aniversariantes, novos no mês | Celular |

### 1.2 Decisões já tomadas

| # | Decisão | Motivo |
|---|---|---|
| D1 | **Chat web, não WhatsApp** como canal principal | Funciona hoje, sem aprovação da Meta, sem risco de ban, controle total dos campos |
| D2 | Ponte para WhatsApp fica para **fase futura** (QR abre WhatsApp → bot devolve link único) | Zero retrabalho: o chat web funciona sozinho desde o início |
| D3 | **Fluxo roteirizado** de perguntas, não IA conduzindo a conversa | Coleta de dados exige previsibilidade. IA pode entrar só para interpretar respostas livres |
| D4 | LGPD **desde o desenho** | Pertencimento religioso é dado sensível (LGPD art. 5º, II). Consentimento explícito no início do chat |
| D5 | No chat, a pessoa escolhe o **setor** e depois a **congregação**, clicando em balões | Lista fixa de 20 setores e 100 congregações em `dados/setores-congregacoes.json`. Ver [SETORES-E-CONGREGACOES.md](SETORES-E-CONGREGACOES.md) |

---

## 2. Escopo

### 2.1 Dentro do escopo (v1)

1. **Chat de cadastro** (público, via link/QR)
   - Uma pergunta por vez, em balões de conversa
   - Barra de progresso e possibilidade de voltar uma pergunta
   - Validação amigável na hora (telefone, data, CEP) com mensagem de erro em tom humano
   - Campos de escolha aparecem como botões, não como texto livre
   - Busca automática de endereço pelo CEP
   - Foto opcional pela câmera do celular
   - Tela de consentimento LGPD antes da primeira pergunta pessoal
   - **Retomar depois**: link único salva o progresso; se fechar, continua de onde parou
   - Tela final de agradecimento com resumo do que foi enviado
2. **Painel da secretaria** (restrito, com login)
   - Lista de membros com busca e filtros
   - Ficha completa do membro, com edição
   - Exportar para planilha (CSV/XLSX)
   - Aniversariantes do mês
   - Gerar e baixar o QR Code do cadastro
   - Gestão de usuários do painel (quem pode entrar)
3. **Infra**
   - Hospedagem em plano gratuito, com caminho claro para pago se crescer
   - Backup automático do banco
   - Domínio próprio (a definir) com HTTPS

### 2.2 Fora do escopo (v1)

- Integração com WhatsApp (fase 2, ver D2)
- Controle financeiro, dízimos, ofertas
- Controle de presença em cultos
- Aplicativo nativo (iOS/Android)
- Envio de e-mails ou mensagens em massa
- Multi-igreja / multi-tenant

Qualquer item desta lista só entra com decisão registrada na seção 8.

---

## 3. Dados do cadastro

> **A CONFIRMAR com Carlos.** Lista provisória baseada em cadastros típicos de igreja.
> Nenhum campo abaixo está fechado até Carlos confirmar.

| Ordem | Campo | Tipo | Obrigatório | Observação |
|---|---|---|---|---|
| 0 | Consentimento LGPD | aceite | sim | Bloqueia o resto se recusar |
| 1 | Nome completo | texto | sim | |
| 2 | Como gosta de ser chamado | texto | não | Usado no resto da conversa para ficar pessoal |
| 2b | Setor | escolha (balões) | sim | "Por favor, informe o seu setor" → 20 balões |
| 2c | Congregação | escolha (balões) | sim | "Selecione a sua congregação" → só as congregações do setor escolhido |
| 3 | Telefone / WhatsApp | telefone | sim | Máscara BR, aceita com ou sem DDD formatado |
| 4 | E-mail | e-mail | não | |
| 5 | Data de nascimento | data | sim | Aceita "12/03/1990", "12 03 90", seletor de data |
| 6 | Sexo | escolha | não | Masculino / Feminino / Prefiro não dizer |
| 7 | Estado civil | escolha | não | Solteiro(a), Casado(a), Divorciado(a), Viúvo(a), União estável |
| 8 | CEP | cep | não | Preenche rua, bairro, cidade, UF automaticamente |
| 9 | Número e complemento | texto | não | Só aparece se informou CEP |
| 10 | Já é batizado(a)? | escolha | sim | Sim / Não / Prefiro não responder |
| 11 | Data do batismo | data | não | Só aparece se batizado = Sim |
| 12 | Membro desde | mês/ano | não | |
| 13 | Veio de outra igreja? Qual? | texto | não | |
| 14 | Ministérios de interesse | múltipla escolha | não | Lista configurável pela secretaria |
| 15 | Foto | imagem | não | Câmera ou galeria, redimensionada no navegador |
| 16 | Algo mais que queira contar? | texto longo | não | Campo livre |

### 3.1 Perguntas em aberto para Carlos

- [~] Nome oficial da igreja: **Igreja Evangélica Assembleia de Deus, Goiás (IEAD GO)**, lido da logo. Falta confirmar como o chat deve chamá-la ("IEAD GO"? "Assembleia"?)
- [ ] Confirmar/ajustar a lista de campos acima
- [ ] Lista inicial de ministérios
- [ ] Quem acessa o painel (quantas pessoas, quais perfis)
- [x] Lista de setores e congregações → `dados/setores-congregacoes.json` (20 setores, 100 congregações). Conferir se está atual
- [ ] Domínio desejado (ex.: `cadastro.ieadgo.com.br`)
- [x] Cores / logo / identidade visual → logo recebida, paleta fixada em [IDENTIDADE-VISUAL.md](IDENTIDADE-VISUAL.md)
- [ ] Quantidade aproximada de membros (dimensiona plano gratuito vs pago)
- [ ] Quem será o responsável pelos dados perante a LGPD (encarregado)
- [ ] Já existe uma planilha de membros para importar?

---

## 4. Arquitetura

### 4.1 Stack

| Camada | Escolha | Por quê |
|---|---|---|
| Framework | **Next.js** (App Router) + **TypeScript** | Um projeto só para chat público, painel e API. Deploy trivial na Vercel |
| Estilo | **Tailwind CSS** + **shadcn/ui** | Rápido de montar, acessível, visual limpo no celular |
| Banco | **Neon** (Postgres serverless) | Escolha do Carlos. Plano gratuito, integra com Vercel, branch de banco por ambiente |
| ORM / migrations | **Drizzle** | Schema em TypeScript, migrations SQL versionadas em `drizzle/`, leve para serverless |
| Login da secretaria | **better-auth** (e-mail + senha) | Neon não tem auth; better-auth é simples, roda dentro do Next e usa o mesmo banco via Drizzle |
| Fotos | **Vercel Blob** (acesso privado) | Neon não tem storage; Blob fica no mesmo deploy e gera URL assinada |
| Validação | **Zod** | Mesmo esquema valida no navegador e no servidor |
| Hospedagem | **Vercel** | Gratuito, HTTPS automático, preview por branch |
| Gerenciador de pacotes | **npm** | Já instalado (Node 24, npm 11). Não introduzir pnpm/yarn sem decisão |
| Testes | **Vitest** (unidade) + **Playwright** (fluxo do chat no navegador) | O chat é o coração; precisa de teste ponta a ponta |

### 4.2 Estrutura de pastas (alvo)

```
sistema-igreja/
├── CLAUDE.md                 ← instruções operacionais carregadas em toda sessão
├── dados/
│   └── setores-congregacoes.json  ← 20 setores → 100 congregações (lista dos balões)
├── docs/
│   ├── CONTRATO.md           ← este arquivo (a bíblia)
│   ├── SETORES-E-CONGREGACOES.md ← a mesma lista, legível
│   ├── FERRAMENTAS.md        ← MCPs, RAG e Skills
│   ├── IDENTIDADE-VISUAL.md  ← paleta, tipografia, aplicação no chat e painel
│   └── decisoes/             ← uma nota por decisão relevante (ADR)
├── public/
│   └── logo.png              ← logo oficial (hoje em "Logo IEAD GO.png" na raiz)
├── src/
│   ├── app/
│   │   ├── (publico)/cadastro/[token]/   ← o chat
│   │   ├── (admin)/painel/               ← secretaria (protegido)
│   │   └── api/
│   ├── chat/
│   │   ├── fluxo.ts          ← definição declarativa das perguntas (seção 4.4)
│   │   ├── motor.ts          ← avança/volta/valida, independente de UI
│   │   └── componentes/      ← balões, inputs especiais (data, cep, foto)
│   ├── db/                   ← schema Drizzle, cliente Neon, seed, queries
│   └── lib/                  ← utilitários (máscaras, cep, datas)
├── drizzle/                  ← migrations SQL geradas pelo drizzle-kit; nunca alterar o banco "na mão"
└── tests/
```

### 4.3 Modelo de dados (rascunho)

```
setores              numero, nome                                  (seed: dados/setores-congregacoes.json)
congregacoes         nome, setor_id                                (seed: dados/setores-congregacoes.json)
membros              dados finais do cadastro, 1 linha por pessoa, congregacao_id
cadastro_sessoes     progresso do chat: token, passo atual, respostas parciais (JSON), expira_em
ministerios          lista configurável pela secretaria
membros_ministerios  N:N
consentimentos       quem aceitou o quê, quando, qual versão do texto, IP
usuarios_painel      tabelas do better-auth (user, session, account) + campo de perfil
```

Regras:
- `cadastro_sessoes` é **temporária**: ao concluir, vira `membros` e a sessão é apagada em até 30 dias.
- Foto vai para o Vercel Blob com acesso **privado**; `membros.foto_url` guarda só a referência.
- Todo acesso ao banco passa por server actions / route handlers do Next. O navegador nunca fala com o Neon.
- Chat público só escreve na própria sessão (pelo token). Painel só com sessão do better-auth.
- `setores` e `congregacoes` são lista fixa carregada do JSON; a secretaria edita pelo painel se mudar.

### 4.4 Motor do chat (o coração)

O fluxo é **declarativo**: um array de passos em `src/chat/fluxo.ts`. Cada passo tem
`id`, `tipo`, `pergunta` (pode ser função que usa respostas anteriores, ex.: o apelido),
`validacao` (Zod), `obrigatorio`, `mostrarSe` (condição) e `opcoes` quando for escolha.

O motor (`motor.ts`) é puro: recebe estado + resposta, devolve novo estado. Sem React,
sem banco. Isso permite testar todo o fluxo com Vitest sem abrir navegador.

Adicionar uma pergunta nova = adicionar um objeto no array + uma coluna/migration.
Nunca lógica de pergunta espalhada em componentes.

---

## 5. Como trabalhamos (o contrato propriamente dito)

### 5.1 Compromissos do Claude

1. **Ler este documento antes de qualquer tarefa.** Se a tarefa contradiz o contrato, avisar antes de fazer.
2. **Não inventar campos, telas ou regras.** O que não está na seção 2 e 3 não existe até Carlos decidir.
3. **Perguntar só quando a resposta muda o trabalho de verdade.** Decisão rotineira, eu tomo e registro. Decisão que afeta modelo de dados, escopo ou dinheiro, pergunto.
4. **Registrar decisões.** Toda decisão não trivial vira linha na seção 8 ou nota em `docs/decisoes/`.
5. **Entregar completo, não pela metade.** Se algo ficou de fora, dizer explicitamente o quê e por quê.
6. **Reportar com honestidade.** Teste falhou? Mostro a saída. Não testei? Digo que não testei.
7. **Nunca commitar segredo.** Chaves vão em `.env.local`; o repo tem só `.env.example`.
8. **Nunca alterar o banco fora de migration.**
9. **Atualizar a documentação junto com o código.** Mudou o modelo de dados, muda a seção 4.3 no mesmo commit.

### 5.2 Compromissos do Carlos

1. Responder as perguntas da seção 3.1 antes de começar o chat de verdade (podemos começar infra e motor antes).
2. Criar as contas externas (Neon, Vercel, domínio) e me passar a string de conexão do Neon em `.env.local`.
3. Testar cada entrega no próprio celular antes de considerar pronta.
4. Mudança de escopo é bem-vinda, mas passa por este documento primeiro.
5. **Não rodar o app localmente.** Validação é no deploy da Vercel (preview por branch e produção na `main`).

### 5.3 Definição de "pronto"

Uma tarefa só está pronta quando:
- [ ] `npm run build` passa sem erro
- [ ] `npm run lint` e `npm run typecheck` passam
- [ ] Testes relacionados passam (e existem, se for lógica do motor ou do banco)
- [ ] Se for tela, foi aberta no deploy de preview da Vercel em largura de celular e funciona
- [ ] Migration aplicada e documentada, se houver
- [ ] Documentação atualizada
- [ ] Commit com mensagem clara

### 5.4 Convenções

| Assunto | Regra |
|---|---|
| Idioma da interface, docs, commits | **Português do Brasil** |
| Idioma do código (variáveis, funções, tabelas) | **Português sem acento** (`dataNascimento`, `membros`). Projeto é para brasileiros ler. |
| Commits | Conventional Commits em pt-BR: `feat: adiciona pergunta de batismo`, `fix: corrige máscara de telefone` |
| Branches | `main` sempre deployável. Trabalho em `feat/...`, `fix/...` |
| Formatação | Prettier + ESLint padrão do Next, sem discussão de estilo |
| Componentes | Um por arquivo, nome em PascalCase, pasta por domínio |
| Datas | Sempre armazenar em ISO/UTC; exibir em `America/Sao_Paulo` |
| Telefone | Armazenar só dígitos com DDI (`5511999998888`); formatar na exibição |

---

## 6. LGPD e segurança

- **Base legal**: consentimento explícito (art. 11, I) para dado sensível. Texto do consentimento versionado; registramos versão aceita, data/hora e IP.
- **Minimização**: só pedimos o que a igreja usa. Campo sem uso declarado não entra.
- **Acesso**: painel só com login; perfis `secretaria` (edita) e `lideranca` (só lê).
- **Direitos do titular**: painel permite exportar e apagar um membro por completo (inclusive foto e consentimentos) a pedido dele.
- **Retenção**: sessões incompletas apagadas em 30 dias. Membros ficam até pedido de exclusão.
- **Transporte e repouso**: HTTPS obrigatório; Neon criptografa em repouso; fotos no Blob com acesso privado e URL assinada de curta duração.
- **Logs**: nunca logar dados pessoais em texto puro.

---

## 7. Roadmap

| Fase | Entrega | Depende de |
|---|---|---|
| **0. Fundação** | Repo git, Next.js + Tailwind + shadcn, Drizzle + Neon ligados com setores e congregações no banco, deploy vazio na Vercel, CLAUDE.md | String de conexão do Neon; conta Vercel |
| **1. Motor do chat** | `fluxo.ts` + `motor.ts` com testes, sem UI bonita ainda | Lista de campos confirmada (3.1) |
| **2. Chat visual** | Balões, inputs especiais, progresso, retomar, consentimento, tela final, aplicando [IDENTIDADE-VISUAL.md](IDENTIDADE-VISUAL.md) | Fase 1 |
| **3. Persistência** | Migrations, salvar sessão e concluir em `membros`, upload de foto | Fase 2 |
| **4. Painel** | Login, lista, ficha, edição, exportar, aniversariantes, QR Code | Fase 3 |
| **5. Polimento e LGPD** | Textos finais, exclusão de titular, backup, domínio | Fase 4 |
| **6. (futuro) WhatsApp** | QR → WhatsApp → link único com telefone preenchido | Igreja decidir |

Começamos pela **Fase 0** assim que Carlos confirmar as contas. Fase 1 pode começar em
paralelo com a lista provisória de campos, marcando o que ainda é incerto.

---

## 8. Registro de decisões

| Data | Decisão | Contexto | Quem |
|---|---|---|---|
| 2026-10-13 | Canal principal é chat web; WhatsApp fica para depois | Burocracia da API oficial e risco de ban em API não oficial | Carlos |
| 2026-10-13 | Stack Next.js + Neon (Postgres) + Drizzle + better-auth + Vercel Blob + Vercel, npm | Carlos confirmou Next.js e escolheu Neon no lugar do Supabase. Login e fotos passam a ser peças separadas | Carlos (Next.js, Neon) / Claude (Drizzle, better-auth, Blob) |
| 2026-10-13 | Código em português sem acento | Legibilidade para quem vai manter | Claude (proposta), aguardando ok de Carlos |
| 2026-10-13 | Fluxo do chat declarativo + motor puro testável | Facilita adicionar perguntas e testar sem navegador | Claude |
| 2026-10-13 | Chat pergunta setor e depois congregação, em balões, a partir de lista fixa (20 setores, 100 congregações) | Carlos quer só isso: organizar por setor para a pessoa clicar. Lista extraída do site antigo da igreja | Carlos |
| 2026-10-13 | Paleta do sistema derivada da logo IEAD GO: azul `#1068C0` primária, grafite para texto, chama (`#C82010`/`#E07028`) só para erro e acento | Carlos entregou a logo como referência de cores. Laranja reprovado em contraste para texto, por isso vira acento | Carlos (paleta) / Claude (aplicação) |

---

## 9. Glossário

| Termo | Significado |
|---|---|
| **Sessão de cadastro** | Uma conversa em andamento, identificada por token na URL |
| **Passo** | Uma pergunta do fluxo |
| **Motor** | Código que decide qual é o próximo passo e valida respostas |
| **Painel** | Área restrita da secretaria |
| **Titular** | A pessoa dona dos dados (o membro), termo da LGPD |
