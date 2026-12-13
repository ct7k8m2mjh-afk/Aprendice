---
name: componentes-21st
description: Como puxar componentes de interface do 21st.dev (servidor MCP "21st", ferramentas de busca e geração de componentes React) e trazê-los para o Aprendice. Use quando o dono pedir um componente do 21st.dev, ou quando uma tela nova precisar de um componente pronto (abas, cartões, menus, carrosséis, botões animados) como ponto de partida.
---

# Componentes do 21st.dev no Aprendice

O servidor `21st` está em `.mcp.json` (https://21st.dev/api/mcp). A chave é um **segredo de rede** do ambiente
(host `21st.dev`, cabeçalho `x-api-key`), cadastrado pelo dono; nunca a peça no chat. Se as ferramentas responderem
401/403, avise o dono que a chave não está cadastrada.

O dono decidiu usar o 21st.dev (07/12/2026): o Claude puxa os componentes de lá. Para cada componente puxado:

1. **Busque e escolha** o componente mais próximo do pedido e mostre ao dono, na página de aprovação, o antes e o
   depois (o componente já vestido com o Aprendice), antes de pôr no site.
2. **Vista com o sistema do Aprendice** (princípio 8): troque cores, fontes, raios, sombras e espaçamentos pelos
   tokens do `DESIGN.md` e de `app/src/estilo/` (cor da matéria em `--p/--t/--c`, fundo creme ou véu da matéria,
   nunca branco nem preto; Inter Tight nos títulos, Familjen Grotesk nos textos). Nada de emoji nem efeitos "de IA".
3. **Adapte ao projeto:** o Aprendice é React + Vite com CSS próprio. Se o componente vier com Tailwind, shadcn,
   framer-motion ou outra dependência que o projeto não tem, reescreva com o CSS do projeto em vez de instalar a
   dependência (pergunte ao dono antes de adicionar qualquer pacote novo).
4. **Registre a origem** (princípio 10): no comentário do componente, o link do 21st.dev e o autor; confira a
   licença do componente e avise o dono se ela não permitir uso livre.
5. **Confira** como em qualquer mudança visual: 1280 e 1440 (só computador, regra do dono de 13/12/2026), claro e escuro, animação do início
   ao fim, acessibilidade (teclado, foco, contraste) e o agente `revisor-design`.
