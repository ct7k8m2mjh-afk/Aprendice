# Super revisão — fluxo novo (dono, 02/12/2026)

> Nota de 22/12/2026 (coordenação geral): **tela** ("como antes", passo 5) é só no computador, em 1280 e 1440 px, claro e
> escuro (regra do dono de 13/12/2026; nada de 390). **Aluno leigo:** vale `sonnet`, em todas as matérias
> (coordenação das super revisões, 30/12/2026), no lugar do `haiku` escrito abaixo.

> **Auditor no lugar do professor novo (coordenação das super revisões, 30/12/2026), em Português, História e Filosofia e
> Sociologia.** Em Geografia, a auditoria de todas as questões ainda corrigiu mais de 700 trechos depois das outras etapas
> (`docs/coordenacao/APRENDIZADOS.md`). Por isso o passo 4 passa a ser feito por um **auditor** que não participou do lote:
> 1. antes de gravar, ele confere as questões **inteiras** do lote, com as correções já aplicadas ao texto, e não só o que mudou;
> 2. confirma na web os 3 ou 4 fatos mais arriscados do lote e registra a fonte;
> 3. se ele mudar alguma coisa, outro agente confere só essa mudança. Sem mais rodadas além dessa.
>
> Ordem: primeiro as questões que ninguém revisou; as já revisadas sem auditor passam por ele no fim da matéria. Continuam
> valendo no máximo 4 agentes ao mesmo tempo e as 200 buscas por turno.

> **Erro achado se procura em todas (dono, 30/12/2026).** Achou um erro que pode estar em outras questões? Corrija o lote e avise a coordenação
> no fim dele, com a questão, o erro e como procurar os iguais. O que já entrou no programa: `checa.py` (avisos `ordinal` e `dois-pontos`) e
> `citacoes.py <m> <sub>`, que compara tudo o que está entre aspas com o texto da prova. Rode os dois em todo lote.
> Registro das buscas: `VARREDURAS.md`.

Vale para todas as matérias a partir do próximo lote. Substitui o ciclo "professor + aluno (2 etapas)" do
`PROTOCOLO.md`; o resto do protocolo continua (o que se revisa é o SITE, regras de correção, registro, fim de matéria).

## Por que mudou (teste da coordenação, 02/12/2026)
As mesmas 30 questões de Matemática (M02.2, lotes 1 e 2, na versão de antes da revisão) passaram pelo fluxo antigo e
pelo novo; um juiz separado conferiu achado por achado.
- Nenhum erro de conta, letra ou fato nas 30 (nenhum dos dois fluxos tinha o que achar nisso).
- Problemas reais achados: antigo 41, novo 68. Só o novo achou 7 "falta" (valor sem origem: 12 m² só no print,
  0,25 h = 15 min, 125 mL por hora só na checagem) e 25 "confuso". Só o antigo achou 5 "confuso", nenhum grave; as
  duas perguntas novas do professor (abaixo) e a conferência "seta-corresponde" do programa cobrem esses 5.
- Mais barato: o aluno comum (2 etapas) sai; o aluno leigo roda no modelo mais simples (`model: "haiku"`); o programa
  confere 100% das questões sem agente.

## O ciclo de cada lote (até 15 questões do mesmo conteúdo)

**0. Programa (sem agente), uma vez por conteúdo:** `python3 ferramentas/super-revisao/checa.py <m> <sub> <saida>`.
Cada aviso vai junto para o professor do lote (ele confirma ou descarta). Aviso de tipo que se repete na matéria
(ex.: `ponto-separador`) vira **correção em massa**: rode `checa.py <m> todos`, corrija todos os casos de uma vez,
professor novo confere uma amostra de 10.

**1. Professor (modelo padrão) e aluno leigo (`haiku`), em paralelo.**
- Professor: as instruções de sempre (`papeis-*.md`: resolve sozinho antes, confere campo por campo, regra do dono
  de 02/12, gabarito suspeito não muda letra) **mais**:
  - um aluno que NÃO sabe o conteúdo refaria a questão só com os 4 blocos? se não, o que falta e em que passo;
  - o mesmo símbolo ou letra quer dizer a mesma coisa nos passos e nas `erradas`? (ex.: `n` não pode ser o grupo
    inicial num lugar e o final em outro);
  - a pegadinha (`armadilha`) leva a uma alternativa errada concreta desta questão? pegadinha vaga é problema;
  - "→" só para "vira" (transformação da conta); "corresponde a" se escreve com palavras ou em linhas separadas;
    "·" nunca separa duas contas.
  - Saída curta, só JSON: `{"<id>": {"minha_letra", "status": "ok|problemas", "certeza": "alta|media|baixa",
    "problemas": [{"campo", "gravidade": "erro|falta|confuso", "problema", "correcao"}], "gabarito"}}`.
- Aluno leigo: `sr.py leigo <lote>` (resolução sem a letra e sem o valor final). Estuda a resolução **primeiro**,
  depois faz a questão só com ela, dizendo de que passo tirou cada coisa. Saída:
  `{"<id>": {"letra", "tudo_da_resolucao": true|false, "travou"}}`; `sr.py leigo-confere` compara com o gabarito.
  **Todas as faltas de uma vez** (02/12, caso de genética da SR-2): antes de responder, o leigo lista tudo o que a
  resolução supõe e não explica (termos, notação, regras, valores sem origem), mesmo que consiga seguir adiante;
  assim a correção sai em 1 rodada. Vocabulário que se repete no conteúdo inteiro (ex.: alelo, Aa, A_ em genética)
  vira correção em massa: uma frase curta no 1º passo, só com os termos daquela questão. Questão que, depois disso,
  ainda falha só por vocabulário já explicado: registrar `leigo-limite` e seguir.

**2. Segundo professor (só quando há sinal de risco):** o professor marcou `certeza` baixa, a letra dele diferiu do
gabarito, achou `erro`, ou o programa avisou `conta`/`gabarito`/`resp-valor`. Ele resolve sem ver o primeiro; se
discordarem, um terceiro decide.

**3. Correção (a sessão)**, sem inflar texto: só o que faltou ao aluno, no passo certo.

**4. Professor novo** confere só o que mudou. O leigo **novo** (outro agente `haiku`) refaz as questões em que o leigo
falhou, até acertar só com a resolução (no máximo 3 tentativas; depois, avisar a coordenação).

**5. Tela:** crítico de tela por conteúdo como antes (1 a 3 questões), em `sonnet`.

## Auditoria por amostra (coordenação)
Em cada conteúdo terminado, a coordenação sorteia questões já aprovadas e as passa de novo pelo ciclo completo, com
agentes novos. Achado real de `erro` ou `falta` na amostra devolve o conteúdo inteiro à sessão. Resultado por
matéria em `<m>.md` (ex.: "300 sorteadas, 0 erros": com 95% de confiança, menos de 1 erro em cada 100 questões).

## Registro
Como antes (`<m>-achados.jsonl`, `<m>.md`), com `"papel"` = `programa`, `professor`, `professor2`, `aluno-leigo`,
`professor-novo` ou `auditoria`, e `"gravidade"`. Um achado por linha, sem repetir linhas.
