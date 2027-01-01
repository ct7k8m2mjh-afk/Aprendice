---
name: componentes-21st
description: Como usar componentes de interface do 21st.dev (servidor MCP "21st", ferramentas de busca de componentes React) como referência de estrutura e comportamento, construindo de novo no Aprendice. Use sempre, antes de criar qualquer botão, componente, tela ou funcionalidade nova (regra do dono, 29/12/2026), e quando o dono pedir um componente do 21st.dev.
---

# Componentes do 21st.dev no Aprendice

O servidor `21st` está em `.mcp.json` (https://21st.dev/api/mcp). A chave é um **segredo de rede** do ambiente
(host `21st.dev`, cabeçalho `x-api-key`), cadastrado pelo dono; nunca a peça no chat. Se as ferramentas responderem
401/403, avise o dono que a chave não está cadastrada.

Use o 21st.dev só como referência de estrutura e comportamento, nunca para copiar código ou aparência (guia `docs/design/ferramentas-por-tarefa.md`, 13/12/2026; princípio 12). Use só `find` (abrir o código gasta a cota: abra só o que vai servir) e `check`. Não use `create`, `show`, `taste_learn`, `taste_recall` nem `more`: proposta vai à página de aprovação, e o que o dono gosta fica no repositório, não num serviço de fora (princípio 10). O `create`, além disso, é pago. O componente é construído de novo no sistema do Aprendice. Para cada componente usado como referência:

1. **Busque e escolha** o componente mais próximo do pedido e mostre ao dono, na página de aprovação, o antes e o
   depois (o componente já construído no sistema do Aprendice), antes de pôr no site. Quem põe a proposta na página é a
   coordenação geral; o passo a passo está em `docs/design/CAMINHO.md`.
2. **Construa com o sistema do Aprendice** (princípio 8): cores, fontes, raios, sombras e espaçamentos sempre dos
   tokens do `DESIGN.md` e de `app/src/estilo/` (cor da matéria em `--p/--t/--c`, fundo creme ou véu da matéria,
   nunca branco nem preto; Inter Tight nos títulos, Familjen Grotesk nos textos). Nada de emoji nem efeitos "de IA".
3. **Adapte ao projeto:** o Aprendice é React + Vite com CSS próprio. Se o componente vier com Tailwind, shadcn,
   framer-motion ou outra dependência que o projeto não tem, reescreva com o CSS do projeto em vez de instalar a
   dependência (prefira o CSS do projeto; se uma dependência nova for mesmo necessária, adicione e informe no resumo ao terminar).
4. **Registre a origem** (princípio 10): no comentário do componente, o link do 21st.dev e o autor; confira a
   licença do componente e avise o dono se ela não permitir uso livre.
5. **Confira** como em qualquer mudança visual: nas janelas do princípio 9 (só computador, regra do dono de 13/12/2026), claro e escuro,
   animação do início ao fim, acessibilidade (teclado, foco, contraste) e o agente `revisor-design`, até ele fechar com PASSA.
