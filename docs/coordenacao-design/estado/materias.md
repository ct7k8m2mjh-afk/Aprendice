# Estado — Designer Matérias

Sessão: session_01Tq253WmRmsGTDc6uKifpz3. Última atualização: 2026-12-09 (Brasília).

## Feito
- 09/12 primeiro turno: leitura do prompt, ambiente preparado (npm ci, converte.py, tsc sem erro), envio testado (`push --dry-run` ok).
- Navegação como aluno no ar: Mat, Por, Bio (1440 claro), Quí, His (1280 escuro), Fís, Ing (390 claro, por dentro). Sem rolagem lateral e sem erro no console em nenhuma tela. `acessibilidade.cjs` no ar (8 rotas das matérias, claro e escuro): nenhum problema.
- Leitura curta mandada à coordenação.

## Página de aprovação
- ArtifactData em https://claude.ai/artifact/YXDSWvB8uX5SJZXvydZaua: "no such artifact or no access" (09/12). Sem acesso nesta conta, como a coordenação avisou.

## Propostas abertas
- Nenhuma. Esperando a direção da coordenação.

## Achados (ainda sem proposta)
1. **Resolução animada com "reduzir movimento" (grave, de estudo):** no painel da correção (modo encaixado), quem usa "reduzir movimento" vê só a última página de passos (ex.: Bio Pa7cb2b41 mostra só o passo 5 "Conclua"); os passos anteriores ficam `hidden` e a barra de passos não aparece. Causa: `ui/ResolucaoAnimada.tsx` linhas 106 e 129 (`atual = n` com `menos`, `ini` = início da última página, `mostraBarra = !menos`). Arquivo do motor, não é meu: vai à coordenação. Muda pixel para quem tem reduzir movimento → é visual pela regra.
2. **Meu progresso, gráfico dos 14 dias vaza do cartão** em 1280 (passa 21px do padding e encosta na borda: "qua" e "últimos 14 dias" no limite) e em 390 (8px). Não vaza em 1440, 1366, 1180, 768. `.mp-graf`/`.mp-cols` em `estilo/telas.css`. Visual → proposta (1280 é computador).
3. Painel da correção com dois botões primários lado a lado ("Próxima questão" no cartão e "Ver a resolução"/"Continuar" no painel), mesma cor e altura: o olho não sabe qual é o próximo passo. Visual → proposta, se a coordenação quiser (mexe no que veio de `mat-correcao`).
4. Detalhes: em Português, os 5 pontinhos do painel ficam a ~3px do botão "Ver a resolução" (1440); no resumo do tema de Mat, conta em Caveat no meio da frase de Familjen ("k × 10ⁿ"), que é regra (conta à mão), só anotar.

## Ideias só de celular (não fazer sem ordem do dono, 4.3)
- 390: o print da questão fica ilegível sem "Ampliar" (UFPR 2024 em Fís).

## Armadilhas novas
- `navega.cjs` (scratchpad) clica a 2ª alternativa: em Mat e Por ela era a certa, então "Por que eu errei" só aparece nas outras.
