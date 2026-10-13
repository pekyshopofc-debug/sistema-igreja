# Identidade visual — IEAD GO

> Paleta extraída da logo oficial (`Logo IEAD GO.png`, 2000×2000, fundo transparente)
> em 2026-10-13. Esta é a paleta do sistema. Não introduzir outras cores sem registrar aqui.

## A logo

Igreja Evangélica Assembleia de Deus, Goiás. Três elementos:

| Elemento | Cor na logo | Leitura |
|---|---|---|
| Letras "IEAD" e texto circular | Preto/grafite com brilho metálico (#101010 → #404040) | Solidez, tradição |
| Anel e mapa de Goiás | Azul (#0850A0 → #1068C0 → #1080C8 nos brilhos) | Identidade, pertencimento ao estado |
| Chama | Vinho → vermelho → laranja (#900820 → #C82010 → #E07028) com ponta amarela | Espírito, vida. Acento, não cor de fundo |

A logo tem gradientes e brilho 3D. **No sistema usamos cores chapadas** derivadas dela.
A logo entra como imagem; a interface não tenta imitar o efeito metálico.

> **Decisão de 2026-10-13:** o tema é **claro e acolhedor**. Carlos reprovou o branco chapado
> ("branco demais") e depois o escuro ("muito dark, precisa ser mais amigável"). O meio-termo
> que ficou: fundo azul bem suave indo para creme, brilhos macios, balões brancos com sombra,
> azul da marca em botões e balão do usuário, logo sobre disco branco. Sem modo escuro por ora.

## Paleta do sistema

### Cores de marca

| Token | Hex | Origem | Uso |
|---|---|---|---|
| `azul-700` | `#0850A0` | sombra do anel | Hover de botão, cabeçalho do painel, texto azul sobre fundo claro |
| `azul-600` | `#1068C0` | **cor dominante do anel** | **Primária.** Botões, balão do usuário, links, barra de progresso |
| `azul-500` | `#1080C8` | brilho do anel | Foco de input, ícones |
| `azul-400` | `#3B8FE0` | derivada (clareada) | Primária no **modo escuro** |
| `azul-100` | `#E3F0FB` | derivada | Fundo de balão do usuário no modo claro, chips selecionados |
| `azul-50` | `#F2F8FD` | derivada | Fundo de seção destacada |
| `grafite-900` | `#101010` | letras da logo | Texto principal, fundo do modo escuro |
| `grafite-700` | `#303030` | letras da logo | Texto secundário escuro, superfície elevada no escuro |
| `grafite-500` | `#606060` | relevo das letras | Texto de apoio, placeholders |
| `grafite-300` | `#BDBDBD` | derivada | Bordas, divisores |
| `grafite-100` | `#F2F2F2` | derivada | Fundo de balão do sistema, superfície no modo claro |
| `chama-600` | `#C82010` | corpo da chama | **Erro de validação** (texto e borda) |
| `chama-500` | `#E07028` | ponta da chama | Acento decorativo: destaque na barra de progresso ao concluir, ícone da chama, badge "novo" |
| `chama-800` | `#900820` | base da chama | Só em ilustração/ícone. Nunca em texto |
| `chama-200` | `#FBE3D6` | derivada | Fundo de aviso/erro suave |

### Semântica

| Papel | Modo claro | Modo escuro |
|---|---|---|
| Fundo da página | `#FFFFFF` | `grafite-900` `#101010` |
| Superfície (cartão, balão do sistema) | `grafite-100` `#F2F2F2` | `#1C1C1C` |
| Texto principal | `grafite-900` | `#F2F2F2` |
| Texto secundário | `grafite-500` | `#A8A8A8` |
| Primária (ação, balão do usuário) | `azul-600` sobre branco / texto branco sobre azul | `azul-400` com texto `grafite-900` |
| Primária hover | `azul-700` | `azul-500` |
| Borda / divisor | `grafite-300` | `#3A3A3A` |
| Foco | anel 2px `azul-500` | anel 2px `azul-400` |
| Erro | `chama-600` | `#F0604A` (clareada para contraste) |
| Sucesso | `#1E7F4F` (verde neutro, fora da logo, uso raro) | `#4CC58A` |
| Acento | `chama-500` | `chama-500` |

### Contraste (WCAG)

| Combinação | Razão | Resultado |
|---|---|---|
| `azul-600` sobre branco (ou branco sobre `azul-600`) | 5,6:1 | ✅ AA texto normal |
| `azul-700` sobre branco | 7,9:1 | ✅ AAA |
| `grafite-900` sobre branco | 18:1 | ✅ AAA |
| `chama-600` sobre branco | 5,7:1 | ✅ AA (ok para mensagem de erro) |
| `chama-500` (laranja) sobre branco | 3,2:1 | ⚠️ **só para elementos gráficos grandes, nunca texto** |
| `azul-400` sobre `grafite-900` | 5,6:1 | ✅ AA (modo escuro) |

Regra: **laranja nunca vira texto nem botão.** É acento visual. Vermelho da chama é a cor
de erro, que combina com a marca sem parecer "alerta genérico".

## Tipografia

- **Inter** (Google Fonts) para tudo. Limpa, legível em celular, carrega rápido.
- A logo usa uma serifada pesada nas letras IEAD; não replicar na interface. Apenas a imagem.
- Tamanhos no chat: pergunta 17px, resposta 16px, apoio 14px. Nada abaixo de 14px.

## Aplicação no chat

- **Cabeçalho**: fundo branco (claro) ou `grafite-900` (escuro), logo pequena à esquerda, nome da igreja ao lado em `grafite-900`/branco.
- **Balão do sistema** (perguntas): fundo `grafite-100`, texto `grafite-900`, canto arredondado 16px com o canto inferior esquerdo reto.
- **Balão do usuário** (respostas): fundo `azul-600`, texto branco, canto inferior direito reto.
- **Botões de opção**: borda `azul-600`, texto `azul-700`, fundo branco. Selecionado: fundo `azul-600`, texto branco.
- **Barra de progresso**: trilho `grafite-300`, preenchimento `azul-600`; ao chegar em 100% o preenchimento vira `chama-500` por um instante (a chama acende).
- **Erro de validação**: texto `chama-600` abaixo do input, borda do input `chama-600`.
- **Tela final**: ícone da chama em `chama-500`/`chama-600`, mensagem de agradecimento.

## Aplicação no painel

- Barra lateral ou topo em `azul-700` com texto branco e logo.
- Conteúdo em fundo branco com cartões `grafite-100`.
- Ações primárias `azul-600`, destrutivas (excluir membro) `chama-600`.

## Tokens para o código (Tailwind / CSS)

```css
:root {
  --azul-50:  #F2F8FD;
  --azul-100: #E3F0FB;
  --azul-400: #3B8FE0;
  --azul-500: #1080C8;
  --azul-600: #1068C0;
  --azul-700: #0850A0;

  --grafite-100: #F2F2F2;
  --grafite-300: #BDBDBD;
  --grafite-500: #606060;
  --grafite-700: #303030;
  --grafite-900: #101010;

  --chama-200: #FBE3D6;
  --chama-500: #E07028;
  --chama-600: #C82010;
  --chama-800: #900820;

  --fundo: #FFFFFF;
  --superficie: var(--grafite-100);
  --texto: var(--grafite-900);
  --texto-secundario: var(--grafite-500);
  --primaria: var(--azul-600);
  --primaria-hover: var(--azul-700);
  --primaria-texto: #FFFFFF;
  --borda: var(--grafite-300);
  --erro: var(--chama-600);
  --acento: var(--chama-500);
}

:root[data-theme="dark"],
:root:not([data-theme="light"]) @media (prefers-color-scheme: dark) {
  --fundo: var(--grafite-900);
  --superficie: #1C1C1C;
  --texto: #F2F2F2;
  --texto-secundario: #A8A8A8;
  --primaria: var(--azul-400);
  --primaria-hover: var(--azul-500);
  --primaria-texto: var(--grafite-900);
  --borda: #3A3A3A;
  --erro: #F0604A;
}
```

> A sintaxe exata do bloco escuro será ajustada no scaffold (Tailwind v4 usa `@theme`).
> O que importa aqui são os valores.

## Arquivos

| Arquivo | Onde vai ficar após o scaffold |
|---|---|
| `Logo IEAD GO.png` (2000×2000) | `public/logo.png` (original) + versões 512, 192 e 64 px para PWA/favicon, geradas na Fase 2 |
| Versão monocromática branca | A gerar, para usar sobre fundo azul no painel |
