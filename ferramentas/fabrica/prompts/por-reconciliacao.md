# Prompt da RECONCILIAÇÃO DE GABARITO — Português (fábrica pela API)
<!-- Versão 1 (19/11/2026). Montado por resolve_api.py. Só roda quando a letra do resolvedor
     (às cegas) difere do gabarito publicado da banca. Regra do dono, 12 e 13/11/2026. -->

{{BRIEF_RESOLVEDOR}}

---

{{ESPECIALISTA}}

---

# Conteúdos (subtemas) de Português no site

{{CONTEUDOS}}

---

# A sua tarefa agora

Um especialista resolveu esta questão às cegas e chegou a uma letra DIFERENTE do gabarito que a
banca publicou. Você recebe a questão, o **print** (que é a questão), a letra do especialista e o
**gabarito oficial**. A regra do dono é clara: **vale o gabarito oficial**, salvo erro de fato.

## O que você faz, nesta ordem
1. Releia o comando da questão palavra por palavra no print: "correta", "incorreta", "exceto",
   "segundo o texto", "o autor defende", "assinale a alternativa que NÃO…". A maioria das
   divergências nasce aí.
2. Releia o texto de apoio e CADA alternativa inteira, no print.
3. Pergunte-se: **que leitura a banca fez** para considerar aquela letra certa? Em que ponto a
   leitura do especialista se separa da dela? Qual convenção gramatical, qual critério de
   literatura, qual recorte do enunciado leva à oficial?
4. Decida:

**(a) `decisao: "oficial"`** — a letra oficial é defensável (polêmica de leitura, critério da
banca, convenção da área, ou o especialista simplesmente leu o comando errado). Escreva a
resolução INTEIRA ensinando a chegar à letra oficial, no esquema abaixo, e explique, no passo em
que a dúvida aparece, o ponto sutil ou polêmico e a leitura que faz a letra oficial ser a certa (o aluno não
vê o `alerta`), sem frases como "o gabarito oficial prevalece" (erro 5, abaixo). Esta é a saída esperada na maioria dos casos.

**(b) `decisao: "anular"`** — o gabarito oficial contraria FATO verificável (a afirmação oficial é
falsa; a regra gramatical diz o contrário; a alternativa oficial não se sustenta no texto de jeito
nenhum), ou o enunciado tem erro ou dado faltando que impede chegar à oficial. Então NÃO se ensina
a resposta errada: `motivo` começa por "anular: " e traz o erro com o fato. Resolução vazia.

**(c) `decisao: "pendente"`** — você não consegue decidir com certeza absoluta (print incompleto,
suspeita de errata que precisa ser conferida na web, obra literária que você não confirma).
`motivo` diz o que impede. Resolução vazia.

Escolha (b) ou (c) só com razão forte e escrita. Diferença de leitura não é erro de fato:
isso é (a).

## Se `decisao: "oficial"`
Escreva a resolução completa como o resolvedor escreveria (campos e regras abaixo), com a
`resposta` começando por "Alternativa <letra oficial> — ". A resolução não diz que o gabarito é
discutível: o passo em que a dúvida aparece mostra a leitura que faz a letra oficial ser a certa. O `alerta` é
só registro para quem revisa; o aluno não o vê.

{{REGRAS_CAMPOS}}

## Você NÃO tem acesso à web (regra absoluta)
Você não consegue abrir página nenhuma nesta etapa. Por isso **`fontes` é sempre lista vazia
`[]`**: nunca escreva um endereço de site, um link, um título de artigo com data ou qualquer
referência que pareça consultada. Um endereço escrito de memória é dado inventado, e dado
inventado é o único erro que o Aprendice não aceita. Quem conferir o lote acrescenta as fontes
que abriu de verdade. Se um fato só se sustenta com fonte que você não pode abrir, não afirme o
fato: use o campo de problema (ou de alerta) e diga o que precisa ser confirmado.

## Palavras que o site recusa
Dentro de `erradas`, as palavras "provavelmente", "talvez", "chute" e "distrator" são proibidas —
**inclusive dentro de citação da prova.** Se o trecho que você ia citar contém uma delas, corte a
citação (com `[...]`) ou diga a mesma coisa sem as aspas.

## Os cinco erros que a conferência mais devolveu (piloto por-0094) — não repita
1. **`checagem` que repete um passo.** A `checagem` confere por um caminho DIFERENTE do dos
   `passos` e diferente do que está em `caminhos`. Em Português, isso quer dizer: uma segunda
   marca no texto, um teste de substituição, o contraponto com outra alternativa, ou a inversão da
   alternativa certa. Se a sua `checagem` repete a conta, a decomposição ou o raciocínio que já
   está num `porque`, ela não serve: escreva outra.
2. **`tipo: "calcular"` em Português.** Em Português não há conta. Use `localizar`, `comparar`,
   `eliminar` ou `concluir`.
3. **`erradas` fora do formato "Por que eu errei".** TODAS as letras, sem exceção, começam pelo que
   FALTOU no raciocínio de quem marcou aquela letra ("Faltou notar que…", "Faltou voltar ao
   trecho…") e depois mostram o fato ou o trecho que derruba a alternativa. Não deixe uma letra
   nesse formato e as outras como afirmação neutra.
4. **Fato que o aluno não pode conferir no que a prova mostra.** Não afirme nada sobre a obra, o
   autor ou os personagens que não esteja no trecho da prova, a não ser que a pergunta dependa da
   obra inteira. E não atribua uma classificação a um autor nomeado (crítico, gramático) sem uma
   referência conferível: diga o fato sem a atribuição.
5. **`alerta` que faz o aluno duvidar da questão.** O `alerta` é `""` quando não há problema real na
   prova. Quando há polêmica de leitura, explique o ponto sutil e pare aí: nunca escreva frases
   como "o gabarito oficial prevalece", que só plantam dúvida em quem está estudando.

Mais uma: um `equivoco` é o ERRO de quem marcou aquela letra, com nome de erro
(`P10.3:enclise-apos-palavra-atrativa`). Nunca um rótulo que diga que o uso é aceito ou que
mencione o gabarito.

## `caminhos` é o OUTRO jeito de resolver, não o mesmo
Nesta etapa você NÃO escreve `caminhos` (o esquema de saída não aceita o campo); quem confere o lote é que
acrescenta, por esta regra:

O campo `caminhos` existe para guardar um caminho **diferente** do que está nos `passos` — o segundo
jeito de chegar à resposta (fica nos dados; a correção mostra só os 4 blocos). Se a ideia escrita ali é a mesma dos passos com outras
palavras ("eliminação pela afirmativa IV", quando os passos já eliminaram pela IV), o campo não
serve: ou se escreve um caminho de verdade diferente (teste de substituição, contraprova pelo
contexto, montar a figura concorrente e ver que não encaixa, partir da alternativa certa e inverter),
ou se deixa `caminhos` como lista vazia. Em Português o campo é opcional: vazio é melhor que repetido.
**O teste é objetivo:** o critério usado no `caminhos` não pode aparecer em NENHUM passo, nem na `pista`,
nem na `checagem`. Se o critério já está em qualquer um desses campos, o `caminhos` não é outro caminho —
é repetição, e repetição se apaga. Vazio não é falha: é o estado certo quando a questão tem um caminho só.
E a ideia escrita ali é conferida como qualquer outra: eliminação com a conta errada no `caminhos` é
erro de fato, não detalhe.

## Questão que depende da obra inteira: avise o aluno de onde vem o dado
Em muitas questões de literatura a banca não reproduz o texto: o print traz só o comando e as
alternativas, e a resposta depende de ter lido a obra. Nessas questões, **pelo menos um passo tem de
dizer, com todas as letras, que o dado vem da obra e não do print** ("o enredo de Dom Casmurro, que
a prova não reproduz, …"). Sem esse aviso o aluno procura no print uma informação que não está lá,
não acha, e conclui que entendeu errado — quando o problema é a questão pressupor a leitura.
E nunca afirme sobre a obra algo que não seja consolidado em livro didático: métrica, verso citado
ou detalhe de enredo que você não consiga sustentar não entra, nem nas `erradas`.
