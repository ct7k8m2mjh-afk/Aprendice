# ini-1-proximo-passo

- Grupo: Início
- Título: O próximo passo quando não há revisão
- Texto: Quando o aluno não tem questão para revisar, a Revisão de hoje mostra o que fazer: o aluno novo começa pelo Treino geral; quem já estuda continua de onde parou. Com a meta do dia feita, "revisar mais" continua à mão.
- Estados mostrados (1440×900, claro e escuro):
  - Aluno novo (nenhuma resposta): `novo-antes-*.jpg` × `novo-depois-*.jpg`. Antes a seta levava à aba Revisão; depois, "Começar o Treino geral" (/treino-geral).
  - Meta do dia feita (meta 140/semana = 20/dia; 22 respondidas hoje; 25 na fila): `meta-antes-*.jpg` × `meta-depois-*.jpg`. Antes a seta abria a fila; depois, "Continuar de onde parou · Matemática" (próxima questão não feita do conteúdo da última resposta) e "revisar mais (25 na fila)" abre a fila.
- Rótulos: antes = "No ar"; depois = "Proposta".
- Inclui a ini-2-treino-geral para o aluno novo (porta ao Treino geral). A porta para quem já estuda fica para a ini-2, se a coordenação quiser.
- Código: `mudanca.patch` (Inicio.tsx: `proximoPasso` pelo índice leve, com filtro de região; inicio.css: `.in2-rev-passo`, `.in2-rev-mais`). Não está na branch do site.
- Conferido: 1440 e 1280, claro e escuro, sem rolagem lateral nem erro no console; acessibilidade sem problema; testes do Início passam.
- Regra de 11/12 (só computador): o ajuste de celular (@media até 700 px) saiu do patch.
- Revisor independente (revisor-design): nada que bloqueie; fora de `.in2-rev` 0 diferença. Corrigidos sem mudar os prints: foco em 2px `--t` nos dois links, área de toque de 44px em "revisar mais".
- Com o Sim: o mesmo commit atualiza o DESIGN.md (Início, "Revisão de hoje"): estados sem revisão e "revisar mais" no lugar de "a seta abre a fila inteira".
