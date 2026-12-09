# Estado — Designer Simulados

Sessão: session_01Tq253XY5NJfAH9wmzhrfyy. Atualizado: 2026-12-09 (primeiro turno).

## Feito
- Primeiro turno: leitura obrigatória, ambiente preparado (`npm ci`, `converte.py`), envio testado (`git push --dry-run` ok).
- Leitura da aba no ar (sha 1744579d) em todos os estados: aba vazia, configuração, prova (início, meio, última), simulado parado, entregar, resultado, aba depois de um feito, por conteúdo (vazio, marcado, configuração, prova), `/provas` e página de uma prova. 1440/1280 claro e escuro; 768/390 por dentro.
- `acessibilidade.cjs` em `/simulados`, `/simulados?aba=conteudo` e `/provas` (site no ar): nenhum problema.
- Leitura curta enviada à coordenação.

## Página de aprovação
- Sem acesso nesta conta (ArtifactData: "no such artifact or no access"), como a coordenação avisou. Nada publicado.

## Propostas abertas
- Nenhuma. Esperando a direção da coordenação.

## Ideias guardadas (não fazer sem direção)
- Prova de prova inteira: botão "Próxima" muda de cor a cada questão (cor da matéria da questão), enquanto o DESIGN.md diz que o simulado de prova inteira é neutro.
- Questão só de texto: alternativas embaixo, a 1440×900 o "Próxima" fica abaixo da dobra; questão com print: resposta ao lado. O lugar do botão pula entre questões.
- Folha de respostas no escuro: respondida quase igual à não respondida.
- 4º na fila (coordenação pediu, 09/12): barra no simulado por conteúdo de 4 conteúdos — título "Simulado de Biologia: 4 conteúdos ·" quebra em 2 linhas numa caixa de 243px a 1440, buraco de ~160px antes de "Questão 1 de 4" e "·" solto. Em 1280 cabe. Futuro id: simulados-<n>-barra-conteudos.
- Só celular (item 4.3, só com ordem do dono): nada anotado por ora.

## Defeitos de conteúdo (para a coordenação)
- ENEM 2025 1º dia, questão 90 (História): o print traz no rodapé direito um quadrado preto e um pedaço da faixa azul da página (corte do print).

## Armadilhas novas
- No "Por conteúdo", os conteúdos ficam dentro do tema fechado: para marcar, use `.sm2-tema-marca` (ou abra o tema).
- Conta nova tem região = ENEM (Nacional): simulado por conteúdo com 20 pedidas pode sair com 4 (o aviso explica).
