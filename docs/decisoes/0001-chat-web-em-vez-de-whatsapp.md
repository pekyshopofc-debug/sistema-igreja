# 0001 — Canal principal: chat web, WhatsApp fica para depois

**Data:** 2026-10-13 · **Status:** aceita · **Decidiu:** Carlos

## Contexto

O desejo inicial era fazer o cadastro inteiro pelo WhatsApp, porque todo mundo tem e não
precisa "abrir site".

## Alternativas avaliadas

1. **API oficial da Meta (Cloud API).** Exige Meta Business verificado, número dedicado,
   servidor sempre ligado com webhook, templates aprovados. Interface limitada a 3 botões
   ou lista de 10 itens por mensagem. Sem seletor de data, sem máscara, validação só por
   texto. Custo baixo (conversa iniciada pelo usuário), mas setup e manutenção pesados.
2. **APIs não oficiais (Evolution, Baileys, Z-API).** Fáceis e gratuitas, mas violam os
   termos do WhatsApp. Número da igreja pode ser banido sem aviso.
3. **Chat web via QR Code.** Funciona hoje, sem aprovação externa, controle total dos
   campos (data, CEP, foto, múltipla escolha), retomar depois, painel no mesmo sistema.

## Decisão

Opção 3. O chat web é o produto. O WhatsApp entra numa fase futura como **ponte**: QR
abre o WhatsApp com "Quero me cadastrar", bot devolve link único já com o telefone
preenchido. Isso não exige retrabalho porque o chat web funciona sozinho.

## Consequências

- Precisamos cuidar para a página parecer conversa, não formulário (objetivo original).
- Telefone será digitado pelo usuário na v1 (não vem verificado como viria do WhatsApp).
- A integração futura entra em `docs/CONTRATO.md` como Fase 6.
