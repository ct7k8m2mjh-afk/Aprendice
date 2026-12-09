# Estado — Designer Início

Atualizado: 2026-12-09 (Brasília). Sessão: session_01Tq253VaC4ieHPkvMfWnEj4.

## Feito
- Primeiro turno: leitura obrigatória, ambiente pronto (npm ci, converte.py sem mexer em arquivo versionado, tsc sem erro), envio testado (`push --dry-run` ok).
- Uso real do Início no ar e na build local: conta nova, conta com histórico (187 respostas em 3 semanas, 61 vencidas), véspera da prova (data do aluno amanhã); 1440 e 1280 claro/escuro, 768 e 390 por dentro. Sem rolagem lateral, console sem erro.
- `/inicio/revisar` percorrido até o fim (5 questões, mat → bio) e volta a `#/`: ok.
- `acessibilidade.cjs /` na build local: nenhum problema.
- Base dos testes (com conteúdo gerado pelo converte.py): tsc sem erro; vitest 1.301 passam, 4 falham, todos em `fracaoPassada10` (falha conhecida).
- Leitura curta enviada à coordenação.

## Página de aprovação
- ArtifactData em YXDSWvB8uX5SJZXvydZaua: "no such artifact or no access" (igual à coordenação). Nada publicado.

## Propostas abertas
- Nenhuma. Esperando a direção da coordenação.

## Ideias guardadas (não fazer sem ordem)
- Aluno novo / sem revisão: o Início não diz o que fazer hoje (0, "tudo em dia", seta leva à aba Revisão). `ondeParou()` existe em `Inicio.tsx` e não é usado.
- Treino geral do Início (`/treino-geral`, pedido de 06/11) sem nenhuma porta no site.
- "Dias seguidos" e a seta sem revisão levam a `/revisao` (aba só de teoria desde 07/12).
- Em `/inicio/revisar` o menu acende "Revisão" e o topo diz "Revisão · ... 1 de 3" (por matéria, não do total do dia). Liga-se à decisão pendente do título.
- Véspera: o Início ainda empurra revisão longa (47 min de 61) sem modo véspera.
- Só celular (regra 4.3): 390, "Filosofia e Sociologia" cortado em "Sociolo" no Seu desempenho. 768: tema segue claro com o aparelho no escuro (casca, não é meu).

## Decisões do dono pendentes
1. Lugar da lista de questões marcadas (sugestão: Início).
2. Título "Revisão" no topo da questão vinda da Revisão de hoje.
3. Cartão de provas abrir na prova mais próxima.

## Armadilhas novas
- Estado injetado no teste precisa do `estadoMateriaVazio()` completo, senão o Início quebra (`Object.values` de undefined). Só no teste; nenhum aluno real tem esse formato.
- Conta nova tem região pela prova-alvo: para criar fila vencida no teste, use questões da região certa (`nac` para ENEM).
