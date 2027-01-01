# Estado — Designer Simulados

Sessão: session_01Tq253XY5NJfAH9wmzhrfyy. Atualizado: 2026-12-11 (5 propostas da escolha de prova e ano entregues).

## Feito
- Primeiro turno: leitura obrigatória, ambiente preparado (`npm ci`, `converte.py`), envio testado (`git push --dry-run` ok).
- Leitura da aba no ar (sha 1744579d) em todos os estados: aba vazia, configuração, prova (início, meio, última), simulado parado, entregar, resultado, aba depois de um feito, por conteúdo (vazio, marcado, configuração, prova), `/provas` e página de uma prova. 1440/1280 claro e escuro; 768/390 por dentro.
- `acessibilidade.cjs` em `/simulados`, `/simulados?aba=conteudo` e `/provas` (site no ar): nenhum problema.
- Leitura curta enviada à coordenação.

## Página de aprovação
- Sem acesso nesta conta (ArtifactData: "no such artifact or no access"), como a coordenação avisou. Nada publicado.

## Propostas abertas
- `simulados-3-proxima-neutro` — pacote em `design-propostas/propostas/simulados-3-proxima-neutro/` (commit 40c43dc8, com `mudanca.patch`); entregue à coordenação em 09/12. Código fora da branch do site (aplicar o patch só com Sim). Revisor: ok; testes iguais à base.
- `simulados-4-folha-escuro` — pacote em `design-propostas/propostas/simulados-4-folha-escuro/` (commit 4fb8592f, com `mudanca.patch`); entregue em 09/12. Bolha preenchida (respondida em tinta, letra creme, nos dois temas). Com Sim: atualizar a regra "Folha de respostas" do DESIGN.md no mesmo commit.
- Ao aplicar a simulados-3 com Sim: registrar no DESIGN.md que o neutro do simulado é o grafite do "Entregar" (#2B2D33/#D9DBE0) e anotar a divergência com a tinta da marca para a coordenação.
- **Parado por ordem da coordenação (09/12):** depois das 1–2, esperar a página de aprovação abrir. Itens 3 (resposta no mesmo lugar, toca .q-lado-a-lado) e 4 (barra do simulado por conteúdo) ficam para depois.
- `.fr-q` de telas.css passou a ser deste designer (coordenação, 09/12; só SimuladoExec usa — conferir com grep antes de cada commit).

## Pedido do Aaron (23/12, direto na sessão Coordenação de design)
- 23/12, 13:23: "Na parte de simulados a gente vai usar um meio de pesquisa como filtros... padronize a aba de simulados igual todas as páginas do app já estão padronizadas meio em bloco... o mais simples possível, porque a parte de simulados está muito confusa ainda." Feito pela sessão Coordenação de design: proposta "Aba Simulados em blocos, com busca e filtros" no topo do artefato "Alterações simulado aron" (versão `1798043010-aa09`; `simulados-blocos.html`), com antes e depois, 1440 e 1280, tema claro, aluno que já fez simulados ou aluno novo; respostas em `respostas/simulados-blocos-20`. Três blocos: lista com busca e filtros (uma linha por instituição, das 57), simulado por conteúdo e seus simulados. Teste `t-sim.cjs`: 412 de 412. Revisão independente feita e corrigida. Fontes e detalhes em `propostas/simulados-blocos/`. As propostas anteriores continuam na página. Nada foi ao site.

## Pedido do Aaron (11/12, pela coordenação)
- 5 propostas clicáveis da escolha de prova e ano em `docs/coordenacao-design/propostas/simulados-provas/` (opcao-1 a 5, commit 3ff9c112). Só proposta: nada no site. A coordenação junta no artefato do Aaron.
- 11/12: antes (antes/), analise.md e opcao-6.html (recomendada: 2 + linha do tempo da 3, abas de ano, o que cai por matéria) entregues, commit 3552dfe4. Ordem: 1ª opção 2, 2ª opção 3; descartadas 1, 4 e 5. Revisor independente: achados corrigidos.

## Fila da coordenação (09/12)
1. simulados-3-proxima-neutro (entregue) · 2. simulados-4-folha-escuro (entregue) · 3. resposta no mesmo lugar (toca .q-lado-a-lado: avisar a coordenação antes) · 4. barra do simulado por conteúdo.

## Ideias guardadas (não fazer sem direção)
- Questão só de texto: alternativas embaixo, a 1440×900 o "Próxima" fica abaixo da dobra; questão com print: resposta ao lado. O lugar do botão pula entre questões.
- Folha de respostas no escuro: respondida quase igual à não respondida.
- 4º na fila (coordenação pediu, 09/12): barra no simulado por conteúdo de 4 conteúdos — título "Simulado de Biologia: 4 conteúdos ·" quebra em 2 linhas numa caixa de 243px a 1440, buraco de ~160px antes de "Questão 1 de 4" e "·" solto. Em 1280 cabe. Futuro id: simulados-<n>-barra-conteudos.
- Só celular (item 4.3, só com ordem do dono): nada anotado por ora.

## Defeitos de conteúdo (para a coordenação)
- ENEM 2025 1º dia, questão 90 (História): o print traz no rodapé direito um quadrado preto e um pedaço da faixa azul da página (corte do print).

## Armadilhas novas
- No "Por conteúdo", os conteúdos ficam dentro do tema fechado: para marcar, use `.sm2-tema-marca` (ou abra o tema).
- Conta nova tem região = ENEM (Nacional): simulado por conteúdo com 20 pedidas pode sair com 4 (o aviso explica).
