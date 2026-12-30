# Varreduras: erro achado em uma questão se procura em todas as publicadas

Regra do dono (30/12/2026): "Precisa verificar as questoes que ja foram publicadas, isso deve ser regra. Se for achado algum erro que pode
ter sido cometido anteriormente tem que ser revisado todas novamente para corrigilo".

## O que fazer quando aparece um erro

1. Pergunte: o mesmo erro pode estar em outras questões? (A causa costuma ser do processo: um programa, um modelo de frase, um fato decorado
   errado, um corte de print.) Se for só daquela questão, corrija e siga.
2. Se pode, avise a coordenação das super revisões no fim do lote, com a questão, o erro e como procurar os iguais. Não pare o lote.
3. A coordenação procura em **todas** as questões publicadas, das nove matérias, revisadas ou não: por programa quando der, por leitor quando
   não der. Cada suspeita é confirmada por outro agente antes de mudar o texto.
4. O que dá para achar por programa entra em `ferramentas/super-revisao/` e roda em todo lote dali em diante (`checa.py`, `citacoes.py`).
5. Registre na tabela abaixo. Varredura só fecha quando as nove matérias foram lidas; o que ficou de fora vai escrito.

Antes de publicar, a coordenação roda os dois programas em tudo e relê uma amostra das que mudaram. Tipo de erro novo na amostra vira varredura.

## Registro

| Erro (de onde veio) | Como se procura | Situação |
|---|---|---|
| "1o parágrafo", "2a estrofe" (Português, 30/12) | `checa.py`, aviso `ordinal` | Fechada em 30/12: 0 nas nove matérias |
| Dois-pontos seguidos em ": Conhecimento de História:" (30/12) | `checa.py`, aviso `dois-pontos` | Fechada em 30/12: 0 nas nove matérias |
| Conserto gravado no arquivo que o site não lê (408 questões têm dois) | comparar o texto no conteúdo montado | Fechada em 30/12: 0 |
| Resolução quase vazia: "Três etapas.", "Correta.", "Erradas." (revisão geral, 30/12; ex.: `P7b301a6a`, `P69f22d9e`) | por programa: soma do `porque` dos passos menor que 60 letras; lista em `achados-30dez.json`, `porque_curto` | **Aberta**: 157 questões (bio 50, mat 21, his 83, fs 3) |
| "Por que eu errei" que só diz quais números entraram ou ficaram de fora, sem o motivo (questões de I, II, III e V/F; ex.: `Pf16c20c3` letra E, `Pcb943fc7` letra C). O motivo já está nos passos da mesma questão: leve-o ao texto da letra | por programa; lista em `achados-30dez.json`, `errei_sem_motivo` (a contagem à mão estimou cerca de 860 explicações; o programa pega só as mais óbvias) | **Aberta**: 775 explicações em 411 questões |
