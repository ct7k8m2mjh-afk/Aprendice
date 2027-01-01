# Correção em massa: mostrar o cruzamento de onde sai cada proporção (B06) — coordenação, 02/12/2026

Regra do dono: mostrar de onde vem cada valor. Em genética, "1/2", "1/4", "3/4", "1/3", "2/3"... saem de um
cruzamento. Se a resolução usa a proporção sem mostrar o cruzamento, falta um PASSO (não é vocabulário).

O que fazer, em cada questão que usa a proporção sem mostrar de onde ela vem:
- Um passo curto com o cruzamento, ANTES do passo que usa a proporção (ou trocando a `conta` desse passo, se couber
  numa linha). Ex.: `Aa × aa → Aa, Aa, aa, aa → aa = 2/4 = 1/2` com o porque "cada pai passa um dos seus dois alelos;
  as 4 combinações têm a mesma chance".
- Aa × Aa: as 4 combinações `AA, Aa, aA, aa` (ou o `quadro` de Punnett que o motor desenha, marcando a casa pedida).
- Quando a pergunta exclui um grupo (ex.: os aa morrem; "sabendo que é normal"), explique o novo total: "só contam os
  3 que sobrevivem: AA, Aa, aA → Aa = 2/3".
- Proporção que vem do enunciado ou de um passo anterior já mostrado: não mexa.
- Fração sempre a/b; um movimento por linha; "→" só para "vira"; "·" nunca separa contas; sem inflar o texto.
- Formato do passo: {"faz": "Monte o cruzamento", "conta": "...", "porque": "...", "tipo": "calcular"} (copie o "tipo"
  dos passos vizinhos). Troca de lista: campo "passos" com a lista inteira nova (antes = lista atual exata).
- Teste no motor (montaRoteiro, script temporário apagado no fim) toda conta nova; contas em Python.
