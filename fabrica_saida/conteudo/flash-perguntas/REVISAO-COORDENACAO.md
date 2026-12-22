# Revisão independente da entrega (coordenação geral, 22/12/2026)

Conferida contra o commit 0310c1f9e, com o corretor do site e o baralho das 9 matérias. 108 pontos ainda valem; os que a entrega já resolveu (29) e os refutados (22) ficaram de fora. Ids são os da entrega 0310c1f9e: para os cartões trocados, ver ids-trocados.json. O mesmo cartão pode aparecer em mais de um grupo; quando as correções diferirem, vale a mais completa, conferida de novo no corretor.

## Bloqueiam (acertar antes de ir ao ar): 23

### mat-d037, qui-d026 (codigo-e-cegas 12)
- Hoje: mat-d037: Como se chama a reta vertical que divide a parábola em duas metades iguais? → Eixo de simetria | essencial: simetria | aceita: eixo de simetria da parábola, eixo, reta de simetria | quase: diretriz, eixo das ordenadas || qui-d026: Que concentração divide a quantidade de matéria do soluto pelo volume da solução? → Molaridade | aceita: concentração molar, concentração em mol/L, concentração em quantidade de matéria, concentração em quantidade de substância, concentração molar (mol/L) | quase: molalidade, concentração comum, fração molar
- Problema: Os dois continuam. mat-d037 é o que bloqueia: "eixo y" e "eixo x" dão "Você acertou", embora "eixo das ordenadas" (o mesmo eixo y) esteja em quase. É aceitar outro conceito numa resposta provável, o que a regra do dono proíbe. qui-d026 é só corrigir: "mol/L", que é a unidade, dá certo.
- Fazer: mat-d037: tirar "eixo" de aceita, pôr "eixo da parábola" em aceita e essencial = ["eixo de simetria"]. Testado: eixo, eixo x, eixo y e simetria passam a "Foi quase"; eixo de simetria, reta de simetria e eixo da parábola certos. qui-d026: acrescentar "mol/L" em quase e "concentração em mol por litro" em aceita (hoje dá errado). Testado; efeito a mais: "mol" sobe de errado para quase.

### por-d048 (codigo-e-cegas 16)
- Hoje: Que nome, tirado da década em que surgiu, tem a prosa social da 2ª fase modernista, a de Vidas secas? → Romance de 30 | aceita: regionalismo de 30, geração de 30, romance regionalista de 30, romance nordestino de 30, prosa de 30, romance de trinta, geração de trinta | quase: neorrealismo, regionalismo, romance regionalista, romance social, segunda fase do modernismo, geração de 45
- Problema: A ambiguidade foi resolvida: a pergunta pede o nome tirado da década, e a segunda leitura cega deu resposta única. Mas sobrou resposta certa marcada como errada: "romance de 1930", "geração de 1930" e "regionalismo de 1930" dão "Você errou", e "romance dos anos 30" dá "Foi quase". São formas prováveis: as resoluções do próprio site usam romance de 1930 e geração de 1930.
- Fazer: Acrescentar em aceita: "romance de 1930", "geração de 1930", "regionalismo de 1930", "prosa de 1930", "romance dos anos 30", "literatura de 30". Testado: todas passam a certo; regionalismo, neorrealismo e geração de 45 continuam em quase. Opcional, pergunta mais limpa: "Que nome, ligado à década em que surgiu, recebe a prosa regionalista de Vidas secas?"

### qui-d039 (codigo-e-cegas 17)
- Hoje: Na síntese N₂ + 3 H₂ ⇌ 2 NH₃, para que lado o equilíbrio se desloca ao retirar NH₃? → Direita | aceita: para a direita, sentido direto, sentido dos produtos, produtos, formação de NH₃, formação de amônia, sentido da formação de NH₃ | quase: (vazio)
- Problema: Continua pedindo o resultado de um caso, com duas respostas possíveis, contra a regra do dono de 17/12 e a R9. A segunda rodada da própria fábrica marcou o cartão como pendente, mas ele não está em pendentes.json. E resposta certa dá errado: "para os produtos", "para o lado dos produtos", "direto", "pra direita", "lado da amônia" e "para a formação de NH3" dão "Você errou".
- Fazer: Trocar o fato, com id novo: "Que princípio prevê o sentido em que um equilíbrio químico se desloca ao ser perturbado?" → Princípio de Le Chatelier. essencial: ["Princípio de Le Chatelier"]; aceita: Le Chatelier, Le Châtelier, Chatelier, lei de Le Chatelier; quase: lei da ação das massas, deslocamento de equilíbrio, constante de equilíbrio. Testado. Se ficar como está, acrescentar em aceita: para os produtos, para o lado dos produtos, lado dos produtos, direto, pra direita, lado da amônia, sentido da amônia, para a formação de NH₃, para a formação de NH3, amônia, NH₃, NH3. Testado: esquerda, reagentes e sentido inverso continuam errados.

### por-d041 (codigo-e-cegas 20)
- Hoje: Que causa Castro Alves defende em “O navio negreiro”, ao bradar “Senhor Deus dos desgraçados!”? → Abolicionismo | aceita: abolição, abolição da escravatura, abolição da escravidão, fim da escravidão, causa abolicionista, luta contra a escravidão, antiescravismo, abolicionista | quase: condoreirismo, denúncia social, escravidão, liberdade
- Problema: O que bloqueia é a correção: "libertação dos escravos", "libertação dos escravizados", "fim da escravatura" e "contra a escravidão" dão "Você errou", e "abolição dos escravos" dá "Foi quase". São respostas certas e prováveis. O título "O navio negreiro" na pergunta também continua e deixa deduzir a resposta sem conhecer o autor; esse ponto é menor.
- Fazer: Acrescentar em aceita: "libertação dos escravos", "libertação dos escravizados", "abolição dos escravos", "liberdade dos escravos", "fim da escravatura", "antiescravista", "contra a escravidão". Testado: todas passam a certo; escravidão e liberdade seguem em quase. Voltar à pergunta anterior: "Que causa Castro Alves defende em “Senhor Deus dos desgraçados! / Dizei-me vós, Senhor Deus!”?"

### his-d042 (codigo-e-cegas 21)
- Hoje: Que levante armado paulista de 1932 enfrentou o Governo Provisório de Vargas? → Revolução Constitucionalista | aceita: Revolução Constitucionalista de 1932, Revolução de 1932, Movimento Constitucionalista, Guerra Paulista, Revolução Paulista, Revolta Constitucionalista | quase: Revolução de 1930, MMDC, Intentona Comunista
- Problema: Nada mudou. "Revolução de 32", nome corrente do fato, dá "Você errou"; "Constitucionalista" sozinho dá "Foi quase". E as formas aceitas "Revolução de 1932" e "Revolução Paulista" se montam com as palavras da própria pergunta.
- Fazer: Pergunta: "Por que nome ficou conhecida a Revolução de 1932, levante de São Paulo contra Vargas?" → Revolução Constitucionalista. aceita: Constitucionalista, Revolução Constitucionalista de 1932, Revolução Constitucionalista de 32, Movimento Constitucionalista, Revolta Constitucionalista, Guerra Paulista, Revolução Paulista. quase sem mudança. Testado: Revolução de 1932 e Revolução de 32 passam a "Foi quase", porque já estão na pergunta. Se a pergunta atual ficar, acrescentar em aceita: Revolução de 32, Constitucionalista, Revolução Constitucionalista de 32.

### ing-d013 (codigo-e-cegas 26)
- Hoje: Em ‘Hurry up; otherwise, we will miss the bus’, o que significa ‘otherwise’? → Caso contrário | essencial: contrário | aceita: senão, do contrário, se não, ou então, de outro modo, de outra forma | quase: por outro lado, de qualquer modo, além disso
- Problema: "pelo contrário" e "ao contrário" dão "Você acertou", e são outro conector (on the contrary). A regra do dono proíbe aceitar palavra diferente, e a confusão é provável. No sentido oposto, "de outra maneira" e "de outro jeito", que são traduções certas, dão "Foi quase".
- Fazer: essencial = ["caso contrário"]; acrescentar em quase "pelo contrário"; acrescentar em aceita "de outra maneira" e "de outro jeito". Testado: pelo contrário → quase; as duas → certo. Sobram "ao contrário" e "contrário" dando certo, porque o corretor ignora a troca de preposição em relação a "do contrário". Tirar "do contrário" de aceita resolve essas duas, mas deixa "do contrário", que é certo, em quase. Recomendo manter e levar o resto à tarefa de lógica do corretor.

### qui-d055 (codigo-e-cegas 116)
- Hoje: Que parte da molécula torna o octan-1-ol quase insolúvel em água? → Cadeia apolar | essencial: cadeia | aceita: cadeia carbônica, cadeia carbônica longa, cadeia longa, cadeia apolar longa, parte apolar, porção apolar, cadeia hidrocarbônica, grupo alquila, grupo octila, radical alquila, radical octila, cauda apolar, parte hidrofóbica, porção hidrofóbica, cadeia hidrofóbica, cauda hidrofóbica | quase: (vazio)
- Problema: Está nos pendentes e já estava assim no ar. "cadeia" sozinha dá certo sem dizer que é apolar, e "apolar", que é a resposta certa em uma palavra, dá "Você errou".
- Fazer: Enquanto a pergunta não é trocada: essencial = ["Cadeia apolar"] e acrescentar "apolar" em aceita. Testado: apolar → certo; cadeia → quase; cadeia polar, parte polar e hidroxila seguem errados. O confere_flash.ts não acusa a coincidência com qui-d011, porque só olha verso e quase. A troca da pergunta continua pendente.

### his-d027 (codigo-e-cegas 129)
- Hoje: Que revolução, iniciada em Portugal em 1820, exigiu a volta de D. João VI a Lisboa? → Revolução do Porto | essencial: Porto | aceita: Revolução Liberal do Porto, Revolução de 1820, Revolução Liberal de 1820, Revolução Liberal Portuguesa, Revolução Vintista, Revolução Constitucionalista do Porto | quase: Cortes de Lisboa, Cortes Constituintes, Dia do Fico
- Problema: "Porto" sozinho responde e pode ficar. O defeito maior apareceu ao testar: "Revolução Liberal", nome corrente e completo aqui (a pergunta já diz Portugal e 1820), dá "Você errou". E "Cortes do Porto" dá certo, quando as Cortes foram em Lisboa.
- Fazer: Acrescentar em aceita "Porto" e "Revolução Liberal"; em quase, "Cortes do Porto". Manter o essencial (com o verso nele, "Revolução Francesa" subiria para quase). Testado.

### ing-d013 (codigo-e-cegas 133)
- Hoje: → Caso contrário | essencial: contrário (cartão completo no item 26)
- Problema: "contrário" sozinho dá certo, e junto com ele "pelo contrário" e "ao contrário".
- Fazer: O mesmo conserto do item 26.

### ing-d036 (codigo-e-cegas 137)
- Hoje: Em ‘We will go unless it rains’, o que significa ‘unless’? → A menos que | essencial: a menos que | aceita: a não ser que, salvo se, exceto se, se não | quase: até que, embora, caso
- Problema: "pelo menos" e "ao menos" (at least) dão "Você acertou", assim como "menos" e "mais ou menos". É a confusão típica de quem não sabe unless, e o site confirmaria o sentido errado; a regra do dono proíbe aceitar palavra diferente.
- Fazer: Acrescentar em quase: "menos", "pelo menos", "ao menos", "mais ou menos". Testado: as quatro → quase; a menos que, a não ser que, salvo se, exceto se e caso não seguem certas.

### fis-d031 (fatos 2)
- Hoje: Como se chama o calor que muda o estado físico de um corpo sem mudar sua temperatura? → Calor latente | aceita: latente, calor latente de mudança de estado, calor de transformação | quase: calor específico, capacidade térmica, calor
- Problema: Rodei o corretor com o cartão entregue: "calor latente de fusão" dá Você errou; "calor latente de vaporização", "calor latente de mudança de fase" e "calor de fusão" dão Foi quase. São nomes certos e muito usados ("calor latente de fusão/vaporização" aparece em 24 questões de Física do banco, ex.: ENEM 2023 nº 122, FMABC 2025 nº 56). É resposta certa marcada como errada em caso provável.
- Fazer: fis-d031, acrescentar em aceita: "calor latente de fusão", "calor latente de vaporização", "calor latente de mudança de fase", "calor de fusão", "calor de vaporização", "calor de mudança de estado". Testado: todas dão certo, "calor sensível" e "calor específico" continuam quase, conferência com 0 problemas. Não pôr "L".

### qui-d039 (fatos 5)
- Hoje: Na síntese N₂ + 3 H₂ ⇌ 2 NH₃, para que lado o equilíbrio se desloca ao retirar NH₃? → Direita | aceita: para a direita, sentido direto, sentido dos produtos, produtos, formação de NH₃, formação de amônia, sentido da formação de NH₃ | quase: (vazio)
- Problema: O cartão continua pedindo o resultado de um caso particular com duas respostas possíveis, contra a regra do dono de 17/12 (em Química, perguntar o nome do conceito, lei ou propriedade). E "para o lado dos produtos", "para os produtos", "para o lado direito" e "pra direita" dão Você errou, justo as respostas naturais para "para que lado". A própria fábrica o marcou como pendente (lentes/qui-rodada2.json, R7/R8/R9), mas ele não está em pendentes.json nem no RESULTADO.md. Nenhum outro cartão de Química tem Le Châtelier, que aparece em 8 questões do banco.
- Fazer: Trocar o fato, com id novo: "Que princípio prevê para que lado o equilíbrio químico se desloca quando é perturbado?" → Princípio de Le Châtelier; essencial: Le Châtelier; aceita: Le Châtelier, Le Chatelier, princípio de Le Chatelier. Se o qui-d039 ficar no ar até lá: acrescentar em aceita "para o lado dos produtos", "para os produtos", "para o lado direito", "pra direita" (testado: certo; esquerda e reagentes continuam errado) e incluí-lo em pendentes.json.

### por-d041 (fatos 24)
- Hoje: Que causa Castro Alves defende em “O navio negreiro”, ao bradar “Senhor Deus dos desgraçados!”? → Abolicionismo | aceita: abolição, abolição da escravatura, abolição da escravidão, fim da escravidão, causa abolicionista, luta contra a escravidão, antiescravismo, abolicionista | quase: condoreirismo, denúncia social, escravidão, liberdade
- Problema: Nada mudou na entrega. "libertação dos escravos", "libertação dos escravizados" e "fim da escravatura" dão Você errou e "abolição dos escravos" dá Foi quase: são respostas certas e prováveis. E "escravidão", o oposto da causa defendida, dá Foi quase, contra a seção 6 do critério.
- Fazer: por-d041: tirar "escravidão" do quase; acrescentar em aceita "abolição dos escravos", "abolição dos escravizados", "libertação dos escravos", "libertação dos escravizados", "fim da escravatura". Testado: todas certo, "escravidão" errado, "liberdade" quase, conferência com 0 problemas.

### his-d042 (fatos 25)
- Hoje: Que levante armado paulista de 1932 enfrentou o Governo Provisório de Vargas? → Revolução Constitucionalista | aceita: Revolução Constitucionalista de 1932, Revolução de 1932, Movimento Constitucionalista, Guerra Paulista, Revolução Paulista, Revolta Constitucionalista | quase: Revolução de 1930, MMDC, Intentona Comunista
- Problema: Nada mudou na entrega. "Revolução de 32" e "Revolução Constitucionalista de 32" dão Você errou, e são formas muito comuns da resposta certa. "Intentona Comunista" (1935, levante comunista em Natal, Recife e Rio) não é aparentada e dá Foi quase.
- Fazer: his-d042: aceita + "Revolução de 32", "Revolução Constitucionalista de 32"; tirar "Intentona Comunista" do quase. Testado: as duas dão certo, "Revolução de 30" continua errado, conferência com 0 problemas.

### qui-d039 (regras-1 2)
- Hoje: Na síntese N₂ + 3 H₂ ⇌ 2 NH₃, para que lado o equilíbrio se desloca ao retirar NH₃? → Direita | aceita: para a direita, sentido direto, sentido dos produtos, produtos, formação de NH₃, formação de amônia, sentido da formação de NH₃ | quase: (vazio)
- Problema: O cartão foi entregue igual à amostra. Quebra a regra do dono de 17/12 (nada de raciocínio para resolver) e a de resposta única: 'direita' é o resultado de um caso, com duas opções. No corretor, respostas certas dão ERRADO: 'para os produtos', 'para o lado dos produtos', 'para o produto', 'lado da amônia', 'o lado direito', 'sentido da reação direta'. A lente cega apontou R7, R8 e R9, e a rodada 2 marcou 'pendente' (lentes/qui-rodada2.json), mas o cartão não está em pendentes.json. O próprio prompt entregue condena este caso: 'se "direita", "produtos" e "sentido direto" servem, reescreva'. O banco tem 77 questões de deslocamento de equilíbrio; 7 questões de Química citam Le Chatelier pelo nome (Fatec, UEG, UFJF, Unifor, Urca).
- Fazer: Trocar o cartão (ID novo). Pergunta: 'Que princípio prevê para que lado o equilíbrio se desloca quando ele é perturbado?' (82) → Princípio de Le Chatelier. essencial: ['Le Chatelier']. aceita: Le Chatelier, Le Châtelier, princípio de Le Châtelier, Chatelier, princípio de Chatelier, lei de Le Chatelier. quase: lei da ação das massas, constante de equilíbrio. erro_comum: 'Confundir com a lei da ação das massas, que dá a constante de equilíbrio.' Fonte: a mesma (OpenStax Chemistry 2e, 13.3). Testado no corretor: 'lechatelier', 'chatelier' e 'le chatelie' dão certo.

### criterio:R9 e R8 (qui-d039, fis-d036, ing-d059, ing-d060; qui-d042 já resolvido) (regras-1 3)
- Hoje: fis-d036: O que acontece com o diâmetro do furo de uma chapa metálica quando ela é aquecida? → Aumenta | ing-d059: Em ‘The boys met the girl, but they left without her’, a quem ‘they’ se refere? → Meninos (quase: eles) | ing-d060: Em ‘He lost, which surprised everyone’, o que surpreendeu a todos? → Derrota (aceita: a derrota, ele ter perdido, perder, a perda, o fato de ele perder; quase: ele) | qui-d042: Como se classifica o álcool cuja hidroxila está em carbono ligado a outros três carbonos? → Álcool terciário
- Problema: qui-d042 foi resolvido (agora pede o critério geral). Os outros continuam com defeito, visto no corretor. (a) fis-d036: 'o furo aumenta', 'o diâmetro aumenta', 'aumenta o diâmetro' e 'maior' dão ERRADO, e a resposta é uma de duas opções. (b) ing-d059: 'a menina', 'as meninas', 'menina' e 'a garota' dão CERTO com aviso 'Erro de digitação', porque o corretor trata menino/menina como a mesma palavra; é o erro típico que o cartão quer pegar. (c) ing-d060: 'he lost', 'ele perdeu', 'a oração anterior', 'a derrota dele' e 'o fato de ele ter perdido' dão ERRADO; está em pendentes.json, mas ficaria no ar assim. (d) qui-d039: ver item 2. O texto de R8/R9 no CRITERIO.md não ganhou o teste objetivo, e R9 segue fora da lista de (b).
- Fazer: 1) fis-d036 (resposta muda, ID novo): 'Que fenômeno faz aumentar o furo de uma chapa metálica quando ela é aquecida?' (77) → Dilatação térmica; essencial ['dilatação']; aceita: dilatação, dilatação superficial, dilatação dos sólidos, dilatação do metal, expansão térmica, expansão; quase: dilatação linear, aquecimento, condução térmica. Se a coordenação preferir manter 'Aumenta', pôr em aceita: 'o furo aumenta', 'o diâmetro aumenta', 'aumenta o diâmetro', 'o furo cresce', 'maior'. 2) ing-d059 (mesma resposta, mesmo ID): 'Em ‘The boys met the teacher, but they left without her’, a quem ‘they’ se refere?' (82); 'professora' e 'the teacher' passam a dar errado. Não basta pôr 'menina' em quase, porque a grafia é conferida antes. 3) ing-d060 (ID novo): 'Em ‘Anna, whose car broke down, took a bus’, que pronome relativo traduz ‘whose’?' (81) → Cujo; essencial ['cujo']; aceita: cuja, cujos, cujas, cujo carro; quase: de quem, quem, do qual ('whose' aparece em 64 questões de Inglês do banco). 4) qui-d039: item 2. 5) CRITERIO.md, R8/R9: 'resposta genérica ou de duas opções (direita/esquerda, aumenta/diminui, zero, constante) não é resposta de cartão; caso particular só fica quando a resposta é termo que vale fora dele'. Pôr R9 também na lista de (b).

### geral (31 cartões dados como sem problema): valem ressalvas em his-d042, mat-d006 e ing-d013 (regras-1 19)
- Hoje: his-d042: Que levante armado paulista de 1932 enfrentou o Governo Provisório de Vargas? → Revolução Constitucionalista | aceita: Revolução Constitucionalista de 1932, Revolução de 1932, Movimento Constitucionalista, Guerra Paulista, Revolução Paulista, Revolta Constitucionalista || mat-d006: Que princípio dá o total de maneiras de fazer uma escolha em etapas sucessivas? → Princípio multiplicativo | aceita: princípio fundamental da contagem, PFC, regra do produto, princípio da multiplicação, princípio multiplicativo da contagem || ing-d013: Em ‘Hurry up; otherwise, we will miss the bus’, o que significa ‘otherwise’? → Caso contrário | essencial ['contrário'] | aceita: senão, do contrário, se não, ou então, de outro modo, de outra forma
- Problema: Conferi os 31 na versão entregue. As perguntas estão boas (bio-d010, qui-d039 e os outros com defeito não fazem parte desta lista), mas o corretor falha em três. his-d042: 'Revolução de 32', o nome mais comum do movimento, dá ERRADO, assim como 'Revolução Constitucionalista de 32'; é isto que bloqueia. mat-d006: 'princípio da contagem' dá errado. ing-d013: 'de outra maneira' dá quase, sendo tão certo quanto 'de outra forma'; e 'ao contrário' dá certo, porque o corretor ignora a preposição (limite do corretor, ligado a 'do contrário'). Nos outros 28 não achei problema.
- Fazer: his-d042: pôr em aceita 'Revolução de 32' e 'Revolução Constitucionalista de 32' (testado: passam a certo, e 'revolução de 30' continua errado). mat-d006: pôr em aceita 'princípio da contagem' e 'princípio de contagem'. ing-d013: pôr em aceita 'de outra maneira'. Perguntas e respostas não mudam.

### qui-d055, por-d030, por-d047, por-d038 (regras-1 20)
- Hoje: qui-d055: Que parte da molécula torna o octan-1-ol quase insolúvel em água? → Cadeia apolar (16 formas em aceita) | por-d030: Que termos a vírgula separa indevidamente em “Os alunos do terceiro ano, fizeram a prova”? → Sujeito e verbo | por-d047: Que traço modernista Oswald valoriza em “Para dizerem milho dizem mio / Para melhor dizem mió”? → Oralidade | por-d038: Que tema barroco expressa “Depois da Luz se segue a noite escura” (Gregório de Matos)? → Fugacidade
- Problema: Os quatro foram entregues com a mesma pergunta. No corretor, respostas certas dão ERRADO: qui-d055: 'apolar', 'hidrofóbica', 'cadeia de carbonos', 'octil'; por-d030: 'o sujeito e o verbo', 'o sujeito e o predicado'; por-d047: 'informalidade', 'linguagem informal', 'coloquial', 'língua popular', 'fala do povo'; por-d038: 'brevidade', 'efêmero', 'contraste'. Quebra a regra do dono (uma palavra, sem ambiguidade). qui-d055 está em pendentes.json. por-d030 foi marcado 'pendente' em lentes/por-rodada2.json, mas NÃO está em pendentes.json.
- Fazer: qui-d055 (ID novo): 'Que nome recebe a parte da molécula que repele a água, como a cadeia do octan-1-ol?' (83) → Hidrofóbica; aceita: hidrófoba, hidrofóbico, parte/porção/região/cauda/cadeia hidrofóbica, apolar, parte apolar, cadeia apolar; quase: cadeia carbônica, cauda, hidrofobia. por-d030 (ID novo): 'Que termo a vírgula separa indevidamente do verbo em “Os alunos do terceiro ano, fizeram a prova”?' (98) → Sujeito; aceita: o sujeito, os alunos do terceiro ano, os alunos, sujeito simples; quase: predicado, núcleo do sujeito. por-d047 (mesma resposta, mesmo ID): 'Como se chama a presença de marcas da fala no texto escrito, como “mio” por “milho” num poema de Oswald?' (104) → Oralidade; aceita: marca de oralidade, marcas de oralidade, coloquialismo, coloquialidade, linguagem coloquial, linguagem oral, coloquial, registro coloquial, linguagem popular, fala popular; quase: informalidade, linguagem informal, variação linguística, regionalismo, neologismo. por-d038 (ID novo): 'Que escola literária, a de Gregório de Matos e Vieira, opõe fé e razão em antíteses?' (84) → Barroco; aceita: o Barroco, estilo barroco, escola barroca, Seiscentismo; quase: Arcadismo, Quinhentismo, Classicismo ('barroc' aparece em 53 questões de Português do banco). Tudo testado no corretor e no confere_flash; a lente de fatos precisa conferir as perguntas novas.

### por-d010, por-d011, por-d012, por-d013, por-d014, por-d015, por-d019, por-d052, por-d053, por-d054, por-d058 (regras-1 21)
- Hoje: por-d015: No discurso direto, como fica “voltaria” em “O médico disse que ele mesmo voltaria logo”? → Voltarei (aceita: voltarei logo; quase: volto, vou voltar) | por-d054: Na norma-padrão, que palavra entra no lugar de “o” em “Assisti o filme ontem”? → Ao (aceita: a + o, a o, assisti ao filme) | os outros 9 seguem no formato de reescrita (Foi aprovado, Distribuirá, São vendidas, Estava, Aquele, Seja, Havia, Alugam-se, Proibida)
- Problema: O que bloqueia é pequeno: em por-d015, 'eu voltarei' e 'eu voltarei logo' dão ERRADO; em por-d054, 'ao filme' e 'assisti ao' também. A contradição de régua continua: os 11 pedem o resultado de um caso, motivo usado para tirar por-d060. Mas nem todos são iguais. por-d014, d019, d052, d053, d054 e d058 fixam uma norma que se decora (este→aquele, embora + subjuntivo, haver impessoal, 'se' apassivador, assistir a, é proibida a). por-d010, d011, d012, d013 e d015 pedem para transformar a frase, o que é exercício, embora a Santa Casa e a Unesp cobrem isso.
- Fazer: Já: por-d015, pôr em aceita 'eu voltarei' e 'eu voltarei logo'; por-d054, pôr em aceita 'ao filme' e 'assisti ao' (testado, passam a certo). Depois, a coordenação decide a régua. Minha recomendação: manter os 6 de norma fixa e escrever no R9 'em Português vale a forma que a norma fixa'. Os 5 de transformação ficam até a decisão; se a regra de 17/12 valer ao pé da letra, viram cartões novos de conceito, por exemplo: 'Que voz verbal há em “Vendem-se casas na praia”?' → Passiva sintética.

### criterio:R6 — ainda valem bio-d036, qui-d057, geo-d009, his-d017; resolvidos bio-d011, qui-d026, qui-d035, qui-d038 (regras-1 22)
- Hoje: geo-d009: Que posição na placa tectônica explica os poucos terremotos fortes no Brasil? → Intraplaca (15 formas em aceita) | his-d017: Que regra obrigava a colônia a comerciar só com a metrópole? → Exclusivo metropolitano | bio-d036: Como se chama a presença de glicose na urina, comum no diabetes descontrolado? → Glicosúria | qui-d057: Que sal se forma na saponificação do etanoato de etila com NaOH? → Etanoato de sódio
- Problema: Quatro foram reescritos e estão bons: bio-d011, qui-d026, qui-d035 e qui-d038. Quatro foram entregues iguais. geo-d009 bloqueia: a pergunta traz 'placa' e a resposta é 'intraplaca', não há termo fixo, e no corretor 'região central', 'região central da placa', 'distante das bordas' e 'longe dos limites' dão ERRADO. his-d017: 'metrópole' entrega 'metropolitano', 'exclusivismo' dá errado e 'exclusivismo metropolitano' dá só quase. bio-d036: 'glicose' entrega 'glicosúria'. qui-d057: 'etanoato' está na pergunta e na resposta. Um resto em qui-d026: 'concentração em mol por litro' dá errado.
- Fazer: Mesma resposta e mesmo ID em todos. geo-d009: 'Que tipo de sismo ocorre longe das bordas tectônicas, como quase todos os do Brasil?' (84) → Intraplaca; aceita: sismo, sismos, tremor, tremores, terremoto, terremotos e abalo intraplaca (cada um por extenso), intraplacas; quase: tremor local, sismo de baixa magnitude. his-d017: 'Que regra mercantilista proibia os colonos de comerciar com outros países?' (74); pôr em aceita exclusivismo, exclusivismo comercial, exclusivismo colonial, exclusivismo metropolitano e monopólio da metrópole; em quase, tirar 'mercantilismo' (está na pergunta) e pôr 'monopólio'. bio-d036: 'Como se chama a presença de açúcar na urina, comum no diabetes descontrolado?' (77). qui-d057: 'Que sal se forma na saponificação do éster CH₃COOCH₂CH₃ com NaOH?' (65). qui-d026: pôr em aceita 'concentração em mol por litro' e 'mol por litro'. Tudo testado no corretor.

### qui-d039, fis-d036 (valem); fis-d012 (refutado) (regras-2 13)
- Hoje: qui-d039: Na síntese N₂ + 3 H₂ ⇌ 2 NH₃, para que lado o equilíbrio se desloca ao retirar NH₃? → Direita | aceita: para a direita, sentido direto, sentido dos produtos, produtos, formação de NH₃, formação de amônia, sentido da formação de NH₃ | quase: (vazio) || fis-d036: O que acontece com o diâmetro do furo de uma chapa metálica quando ela é aquecida? → Aumenta | aceita: cresce, dilata, se dilata, fica maior, aumenta de tamanho, expande, se expande || fis-d012: Que grandeza mede a tendência de uma força de girar um corpo em torno de um eixo? → Torque
- Problema: qui-d039 e fis-d036 só mudaram de redação. Os dois pedem o resultado de um caso, e o dono mandou (17/12) perguntar em Física e Química o nome do conceito, da lei ou da propriedade. Além disso, o corretor marca ERRADO em resposta certa e provável. Em qui-d039 (“para que lado”): 'para os produtos', 'para o lado dos produtos' e 'para o lado direito'. Em fis-d036: 'o diâmetro aumenta', 'aumenta o diâmetro', 'vai aumentar' e 'aumentar'. A própria fábrica escreveu em qui-rodada2.json que 'R7/R8/R9 procedem' e marcou qui-d039 como pendente, mas ele não está em pendentes.json. fis-d012 não tem defeito: a definição de torque está certa, a resposta é a mesma e o desenho (prancha equilibrada num apoio) continua servindo.
- Fazer: qui-d039 → cartão novo (id novo): “Que princípio prevê para que lado o equilíbrio se desloca quando se retira um produto?” Verso: Princípio de Le Chatelier. Essencial: Chatelier. Aceita: Le Chatelier, Chatelier, Le Châtelier, princípio de Le Châtelier, lei de Le Chatelier. Quase: lei de Hess, lei da ação das massas. fis-d036 → cartão novo (id novo): “Que fenômeno faz crescer até o furo de uma chapa metálica aquecida?” Verso: Dilatação térmica. Essencial: dilatação. Aceita: dilatação, dilatação superficial, dilatação dos sólidos, expansão térmica. Quase: contração térmica, dilatação linear, dilatação volumétrica. Os dois foram testados no corretor. Se a troca não couber agora, pôr em aceita as formas citadas ao lado (testado: resolve, e as erradas continuam erradas) e incluir os dois em pendentes.json.

### mat-d043 (regras-2 14)
- Hoje: Como se chama a função f(x) = a^x, com a > 0 e a ≠ 1? → Função exponencial | essencial: função exponencial | aceita: função do tipo exponencial | quase: exponencial, função potência, função logarítmica
- Problema: O cartão não mudou. Rodei o corretor: 'exponencial', a resposta mais provável para “Como se chama a função f(x) = a^x…”, dá 'Foi quase', e ela é certa e completa. Em mat-d038, do mesmo molde, 'afim' sozinho dá certo. Com mat-d041 trocado, não há mais outro cartão de resposta 'exponencial' que justificasse o quase.
- Fazer: aceita: ["exponencial", "função do tipo exponencial"]; quase: ["função potência", "função logarítmica"]; essencial como está. Testado: 'exponencial' passa a certo, 'função logarítmica' continua quase e 'equação exponencial' dá errado.

### ing-d059 (bloqueia); mat-d005 e mat-d015 (pendentes sem registro); demais pares sem defeito (regras-2 20)
- Hoje: ing-d059: Em ‘The boys met the girl, but they left without her’, a quem ‘they’ se refere? → Meninos | aceita: os meninos, the boys, garotos, os garotos, rapazes, boys, meninos, aos meninos, aos garotos, os rapazes | quase: eles || mat-d005: Num teste diagnóstico, como se chama a chance de dar positivo em quem tem a doença? → Sensibilidade || mat-d015: No rótulo de um xarope, que grandeza indica “20 mg/mL” de princípio ativo? → Concentração
- Problema: A gravidade é por causa de ing-d059, um dos citados. Ao rodar o corretor achei coisa pior que 'óbvio': 'menina', 'a menina', 'garota' e 'as meninas' dão CERTO com o aviso 'Erro de digitação', porque o corretor trata masculino e feminino como a mesma palavra. É exatamente o erro que o cartão deveria pegar. Pôr 'menina' em quase não resolve (testei: continua certo). mat-d005 e mat-d015 a própria fábrica marcou como pendentes por R4 em mat-rodada2.json, mas eles não estão em pendentes.json. Resolvidos: fis-d032 virou Isotérmica e não repete Boyle; fs-d037 e fs-d064 foram reescritos. Sem defeito a corrigir: his-d061, his-d052, his-d005, geo-d016, qui-d011, qui-d033 e fs-d048 (fatos centrais, resposta única; 'racial' é só o qualificador).
- Fazer: ing-d059: “Em ‘The boys met Anna, but they left without her’, a quem ‘they’ se refere?” → Meninos, mesmo verso, aceita, quase, id e desenho (a menina do desenho passa a ser a Anna). Testado: 'Anna', 'Ana' e 'a Anna' dão errado; 'os meninos' e 'the boys' dão certo; 'eles' dá quase. Pôr em pendentes.json os seis que a rodada 2 deixou pendentes e a entrega não listou: ing-d064, mat-d005, mat-d015, mat-d060, por-d030 e qui-d039.

## Corrigir: 50

### geral (codigo-e-cegas 3)
- Problema: Nada disso entrou na entrega. Não há lista de aposentados; os números vagos continuam (fis 11, 29, 44, 51, 62; fs 7, 22, 30, 39, 45, 46, 54, 63; geo 7, 13, 18, 25, 31, 34, 57; his 11, 14, 23, 29, 46, 58; ing 3, 7, 16, 41 a 45, 55, 62, 66). O conteudo.test.ts:49-50 exige a lista exata dos ids do protótipo e vai quebrar com os 17 ids novos de bio (4), mat (6), por (3) e qui (4). O confere_flash.ts não vê id repetido nem aposentado.
- Fazer: Criar a lista de aposentados (id, data, motivo, id que entrou no lugar) com os 8 de 16/12 e os 67 de agora. Numerar assim, sem usar número vago: bio-d061 a d064, mat-d061 a d066, por-d061 a d063, qui-d061 a d064, fis-d067 a d074, fs-d067 a d071, geo-d067 a d071, his-d067 a d074, ing-d068 a d091. No conteudo.test.ts, trocar o toEqual por: todo id do protótipo não aposentado está presente, na mesma ordem relativa, e todo id a mais não é do protótipo nem aposentado. Acrescentar teste: nenhum id repetido ou aposentado, e toda chave de desenhos2d.json é cartão que existe.

### geral (codigo-e-cegas 4)
- Problema: app/src/telas/Treino.tsx não mudou. Linhas 218 e 219: flashcard ou frase que não existe mais devolve null. Linha 220: o aviso com "Pular" só vale para questão. Com 67 ids aposentados de uma vez, quem tiver uma rodada do Treino geral aberta com um deles fica com a tela vazia. Vi pelo código, não abri a tela.
- Fazer: Antes de publicar os ids novos, ao abrir a rodada em Treino.tsx tirar de ses.it os itens 'f' e 'c' cujo cartão não existe mais, como Flashcards.tsx já faz, com teste. Mínimo aceitável: estender a condição da linha 220 aos itens 'f' e 'c' sem cartão.

### qui-d017, qui-d016, qui-d010, qui-d006 (codigo-e-cegas 5)
- Hoje: qui-d006: Qual a geometria da molécula de BF₃? → Trigonal plana | essencial: trigonal plana | aceita: trigonal planar, triangular, triangular plana, triangular planar, plana trigonal, geometria trigonal plana | quase: trigonal, plana, planar
- Problema: qui-d017, qui-d016 e qui-d010 estão resolvidos: sulfato, fosfato e hidrogênio sozinhos dão "Foi quase", e as formas certas dão certo. Sobra o qui-d006: com "trigonal" em quase, "trigonal piramidal" e "piramidal trigonal" (geometria da amônia, a confusão clássica com o BF₃) dão "Foi quase"; sem isso dão "Você errou".
- Fazer: qui-d006: esvaziar o campo quase (tirar trigonal, plana, planar). Testado: "trigonal" e "plana" continuam "Foi quase" por causa do essencial; "trigonal piramidal" e "piramidal trigonal" passam a errado; todas as formas de aceita seguem certas. Só "planar" sozinho cai para errado.

### qui-d060 (codigo-e-cegas 6)
- Hoje: Qual é o monômero do polímero de fórmula (–CH₂–CH₂–)ₙ, usado em sacolas plásticas? → Eteno | essencial: eteno | aceita: etileno, CH₂=CH₂, CH2=CH2, H2C=CH2, H₂C=CH₂, C₂H₄, C2H4 | quase: CH2, CH₂, CH2CH2, CH2–CH2
- Problema: A parte principal foi corrigida: CH2 e CH2-CH2 dão "Foi quase"; Ca3(PO4) em qui-d016 e CH3COO em qui-d057 também. Mas a pergunta entregue mostra a fórmula do polímero, e copiar essa fórmula dá "Você acertou": (-CH2-CH2-)n, (–CH₂–CH₂–)ₙ, (CH2-CH2)n e [CH2-CH2]n.
- Fazer: Acrescentar em quase: "(–CH₂–CH₂–)ₙ", "(-CH2-CH2-)n", "(CH2-CH2)n". Testado: as quatro cópias passam a "Foi quase"; CH2=CH2, H2C=CH2, C2H4, eteno e etileno seguem certos. A causa (fórmula comparada como palavras soltas) fica para a tarefa de lógica do corretor.

### geral (codigo-e-cegas 8)
- Problema: Refiz a varredura nos 559 entregues com o corretor montado como na tela: são 42 cartões em que uma palavra solta do essencial, fora de verso e aceita, dá "Você acertou". Ainda valem 22; nos outros 20 a palavra sozinha já responde, porque a pergunta dá a categoria ("Que lei…" → cossenos), ou só falta artigo ou preposição, tolerância já aprovada. Nenhum cartão tem mais de um item no essencial.
- Fazer: Tratar cartão a cartão pelos itens 101 a 142. Regra: palavra solta que não é resposta → essencial igual ao verso inteiro, um item só; palavra solta que responde → escrever a palavra em aceita e não mexer no essencial (testado: nenhum veredito muda).

### bio-d050 (codigo-e-cegas 9)
- Hoje: Como se chama a energia fixada pelos produtores, já descontado o gasto com a respiração? → Produtividade primária líquida | essencial: líquida | aceita: PPL, produção primária líquida, produtividade líquida, produção líquida, produtividade primária líquida (PPL) | quase: produtividade primária bruta, PPB, produtividade secundária, biomassa
- Problema: Continua igual. Rodei: "produtividade secundária líquida", "produção secundária líquida", "biomassa líquida", "energia líquida", "respiração líquida" e "líquida" dão "Você acertou".
- Fazer: essencial = ["Produtividade primária líquida"]; acrescentar em quase "produtividade secundária líquida" e "produção secundária líquida". Testado: as seis passam a "Foi quase"; PPL, produção primária líquida e produtividade líquida seguem certas.

### por-d021 (codigo-e-cegas 10)
- Hoje: Como se classifica o sujeito de “Choveu a noite toda”? → Inexistente | essencial: inexistente | aceita: sujeito inexistente, oração sem sujeito, sem sujeito | quase: (vazio)
- Problema: Continua igual. "sujeito", "com sujeito", "tem sujeito" e "oração com sujeito" dão "Você acertou", e três delas dizem o contrário da resposta.
- Fazer: Há conserto só de dados, melhor que pôr "sujeito" em quase: acrescentar em quase "sujeito expresso na oração". Testado: as quatro passam a "Foi quase"; sujeito simples, composto e indeterminado continuam errados; "sem sujeito", "não tem sujeito" e "oração sem sujeito" seguem certos. A regra do "sem/com" fica para a tarefa de lógica do corretor.

### por-d035 (codigo-e-cegas 11)
- Hoje: Que palavra é ambígua em “O policial prendeu o ladrão em sua casa”? → Sua | essencial: sua | aceita: o possessivo sua, o pronome sua, pronome possessivo sua | quase: casa
- Problema: Continua igual. "pronome", "possessivo", "pronome possessivo" e até "pronome seu" dão "Você acertou". A pergunta pede a palavra, não a classe dela.
- Fazer: Acrescentar em quase: "pronome", "possessivo", "pronome possessivo". Testado: as quatro passam a "Foi quase"; "sua" e as três formas de aceita seguem certas.

### criterio:6 (codigo-e-cegas 13)
- Problema: app/scripts/confere_flash.ts não mudou. Rodei nos 559 entregues: lista vazia nas 9 matérias, enquanto a minha varredura acha 42 palavras soltas do essencial e mais 72 palavras soltas das formas aceitas dando "Você acertou", além dos casos de qui-d060 e mat-d037.
- Fazer: Acrescentar ao confere_flash.ts: (1) essencial com no máximo um item; (2) cada palavra do essencial, sozinha, só dá certo se for o verso ou estiver em aceita; (3) aviso para palavra solta de forma aceita que dá certo; (4) fórmula pela metade não dá certo; (5) id repetido ou aposentado. Rodar no lote depois de aplicar os itens 101 a 142. Minha varredura pode servir de base: /tmp/claude-0/s/693918806323/scratchpad/rev-fp/entrega/varre.ts.

### por-d040 (codigo-e-cegas 19)
- Hoje: Que nome recebe o tédio com desejo de morte da 2ª geração romântica, como em “Se eu morresse amanhã”? → Mal do século | aceita: mal-do-século, o mal do século | quase: ultrarromantismo, byronismo, spleen, pessimismo, morbidez
- Problema: A pergunta entregue ainda começa pelo tédio, que é justamente o que spleen nomeia. A lente cega da entrega voltou a listar spleen como sinônimo certo, e materiais de literatura definem spleen como o tédio e a melancolia dessa geração. O cartão dá "Foi quase" a uma resposta defensável.
- Fazer: Pergunta: "Que expressão nomeia o pessimismo e o desejo de morte da 2ª geração romântica, como em “Se eu morresse amanhã”?" → Mal do século. quase: ultrarromantismo, byronismo, spleen, tédio, morbidez (sai pessimismo, que passou para a pergunta). Testado.

### fis-d007 (codigo-e-cegas 23)
- Hoje: Que grandeza é igual nas bordas de duas polias ligadas por uma correia? → Velocidade linear | aceita: velocidade tangencial, velocidade escalar, v, velocidade da correia, rapidez linear, velocidade periférica, velocidade linear da borda | quase: velocidade, rapidez, velocidade angular
- Problema: "velocidade escalar linear", "velocidade linear escalar" e "velocidade linear tangencial" continuam dando "Você errou", embora cada nome isolado seja aceito.
- Fazer: Acrescentar em aceita: "velocidade escalar linear", "velocidade linear escalar", "velocidade linear tangencial", "velocidade tangencial linear". Testado: as quatro certas; velocidade e velocidade angular seguem em quase.

### ing-d022 (codigo-e-cegas 25)
- Hoje: Em ‘Some fruits, for instance oranges, are sour’, o que significa ‘for instance’? → Por exemplo | aceita: como exemplo, exemplificando, a exemplo de, por ex. | quase: como, tal como
- Problema: Continua igual. Nessa frase "como" é tradução certa ("algumas frutas, como as laranjas, são azedas"), e a lente cega da entrega listou "como" entre as certas, mas o cartão dá "Foi quase". "como por exemplo" dá "Você errou".
- Fazer: Pergunta: "Em ‘For instance, penguins cannot fly’, o que significa ‘for instance’?" → Por exemplo. No começo da frase "como" não cabe, então continua em quase com razão. Acrescentar "como por exemplo" em aceita. Testado.

### bio-d002 (codigo-e-cegas 101)
- Hoje: Que proteína gasta ATP para manter mais Na⁺ fora e mais K⁺ dentro da célula? → Bomba de sódio-potássio | essencial: sódio-potássio | quase: transporte ativo, canal de sódio, canal de potássio, ATP sintase
- Problema: "sódio-potássio" sozinho dá certo, e "canal de sódio-potássio" também, que é outra proteína.
- Fazer: essencial = ["Bomba de sódio-potássio"]. Testado: as duas passam a "Foi quase"; nenhuma forma aceita muda; "bomba" e "bomba de prótons" sobem de errado para quase.

### bio-d005 (codigo-e-cegas 102)
- Hoje: Que organela se multiplica nas células do fígado de quem usa muitos barbitúricos? → Retículo endoplasmático liso | essencial: liso
- Problema: "liso" sozinho dá certo e não nomeia a organela.
- Fazer: essencial = ["Retículo endoplasmático liso"]. Testado: "liso" → quase, sem outro efeito.

### bio-d017 (codigo-e-cegas 103)
- Hoje: Que processo une éxons em combinações diferentes, gerando proteínas distintas? → Splicing alternativo | essencial: alternativo | quase: splicing, processamento do RNA, tradução, recombinação gênica
- Problema: "alternativo" sozinho dá certo, e "tradução alternativa", que é outro processo, também.
- Fazer: essencial = ["Splicing alternativo"]. Testado: as duas → quase; todas as formas aceitas seguem certas.

### bio-d022 (codigo-e-cegas 104)
- Hoje: Como se chama a lei de Mendel que rege dois genes situados em cromossomos diferentes? → Segregação independente | essencial: independente
- Problema: "independente" sozinho e "gene independente" dão certo.
- Fazer: essencial = ["Segregação independente"]. Testado: as duas → quase; segunda lei e segunda lei de Mendel seguem certas; "segregação" sobe de errado para quase, o que é justo.

### bio-d050 (codigo-e-cegas 106)
- Hoje: → Produtividade primária líquida | essencial: líquida (cartão completo no item 9)
- Problema: "líquida" sozinha dá certo, e com ela "biomassa líquida" e "energia líquida".
- Fazer: O mesmo conserto do item 9.

### bio-d051 (codigo-e-cegas 107)
- Hoje: Que mosquito é o principal vetor da dengue, da zika e da chikungunya no Brasil? → Aedes aegypti | essencial: Aedes aegypti | aceita: A. aegypti, mosquito-da-dengue, mosquito da dengue | quase: Aedes albopictus, Culex, pernilongo, Aedes
- Problema: "aegypti" sozinho dá certo pela forma aceita "A. aegypti" e não incomoda. Mas achei dois defeitos: "Culex aegypti" dá certo, e a grafia errada mais comum da resposta certa, "Aedes egypti" ou "Aedes egipti", dá só "Foi quase", contra a regra de aceitar palavra escrita errada.
- Fazer: Acrescentar em aceita "Aedes egypti" e "Aedes egipti"; em quase, "Culex aegypti". Testado: grafias → certo; Culex aegypti → quase. Limite: essas duas grafias não mostram o aviso da letra que faltou; isso é da tarefa de lógica.

### bio-i15 (codigo-e-cegas 112)
- Hoje: Qual organela é indicada pelo número 1? → Retículo endoplasmático rugoso | essencial: rugoso | quase: retículo endoplasmático, ribossomos, envelope nuclear
- Problema: "rugoso" sozinho dá certo, e "ribossomo rugoso", que não existe, também.
- Fazer: essencial = ["Retículo endoplasmático rugoso"]. Testado: as duas → quase; RER, REG e ergastoplasma seguem certas.

### qui-d047 (codigo-e-cegas 115)
- Hoje: Na eletrólise do NaCl aquoso, que gás se forma no cátodo? → Hidrogênio | essencial: hidrog | aceita: H₂, H2, H_2, gás hidrogênio, hidrogênio gasoso, di-hidrogênio | quase: H+, H⁺, H, íon hidrogênio
- Problema: O essencial é um toco de palavra: "hidrog" e "hidroge" dão certo.
- Fazer: essencial = ["Hidrogênio"]. Testado: os tocos → errado; hidrogenio, idrogênio, H2 e gás hidrogênio seguem certos.

### mat-d037 (codigo-e-cegas 123)
- Hoje: → Eixo de simetria | essencial: simetria (cartão completo no item 12)
- Problema: "simetria" sozinha dá certo, além do "eixo y" do item 12.
- Fazer: O mesmo conserto do item 12.

### por-d012 (codigo-e-cegas 127)
- Hoje: Na voz passiva analítica, como fica o verbo de “Vendem-se casas na praia”? → São vendidas | essencial: são vendidas | aceita: casas são vendidas na praia, casas são vendidas | quase: foram vendidas
- Problema: "vendidas" sozinha e "ser vendidas" dão certo, porque o corretor trata "são" como palavra vazia. O verbo auxiliar conjugado é justamente o conteúdo do cartão.
- Fazer: Acrescentar em quase: "vendidas", "ser vendidas". Testado: as duas → quase; "são vendidas" e "casas são vendidas" seguem certas.

### ing-d018 (codigo-e-cegas 135)
- Hoje: Em ‘He barely passed’, como ele passou? → Por pouco | essencial: Por pouco | aceita: por um triz, raspando, no limite, mal passou, quase não passou, por muito pouco, com dificuldade, mal, por um fio | quase: (vazio)
- Problema: "pouco", "um pouco", "há pouco" e "aos poucos" dão certo, porque "por" é palavra vazia no corretor. "um pouco" (a little) é outro sentido.
- Fazer: Acrescentar em quase: "pouco", "um pouco", "há pouco". Testado: essas e "aos poucos" → quase; "por pouco" e "por muito pouco" seguem certas.

### geral: pendentes.json (qui-d039, mat-d005, mat-d015, mat-d060, por-d030, ing-d064) (codigo-e-cegas 144)
- Hoje: mat-d005 → Sensibilidade; mat-d015 → Concentração; mat-d060 → Contraexemplo; por-d030 → Sujeito e verbo; ing-d064 → Bigger; qui-d039 → Direita
- Problema: Achado novo. A segunda rodada da fábrica marcou estes 6 como "pendente", porque só se consertam trocando o fato ou a resposta (motivos: R4, R5, R7, R8, R9), mas pendentes.json e a mensagem do commit citam só qui-d055 e ing-d060. A coordenação não ficou sabendo.
- Fazer: Incluir os 6 em pendentes.json, com o motivo que está em lentes/mat-rodada2.json, por-rodada2.json, qui-rodada2.json e ing-rodada2.json, e decidir a troca de fato de cada um. Para qui-d039 a troca pronta está no item 17.

### bio-d010 (fatos 4)
- Hoje: Que etapa da respiração celular quebra a glicose em piruvato, no citosol? → Glicólise | aceita: via glicolítica | quase: ciclo de Krebs, cadeia respiratória, fermentação, fosforilação oxidativa
- Problema: A inversão foi corrigida em parte: "glicólise aeróbia" saiu de aceita e o bio-d011 não tem mais "glicólise" no quase. Mas "glicólise anaeróbia" e "glicólise anaeróbica" ainda dão Você errou, e a glicólise é mesmo a etapa que não usa oxigênio (OpenStax Biology 2e, 7.2). Não bloqueia porque a resposta provável é "glicólise". A pergunta também traz "glicose", da mesma raiz da resposta (R6).
- Fazer: bio-d010: acrescentar em aceita "glicólise anaeróbia" e "glicólise anaeróbica" (testado: certo, conferência com 0 problemas) e trocar a pergunta por "Que etapa da respiração celular ocorre no citosol e produz piruvato?".

### corretor: ehQuase em app/src/logica/correcao.ts (vê-se em bio-d010, fis-d064, qui-d037, mat-d056, qui-d030, fis-d017, fis-d010) (fatos 8)
- Problema: Continua. Com os cartões entregues dão Foi quase: bio-d010 "cadeia alimentar", "ciclo da ureia", "ciclo de Calvin"; fis-d064 "lei de Coulomb", "lei de Ohm", "lei de Kepler"; qui-d037 "solução", "solução saturada", "ácido forte"; mat-d056 "fórmula de Heron", "fórmula de Euler"; qui-d030 "lei de Coulomb"; fis-d017 "constante de Planck". A causa são as regras "a menos" e "trocada" do ehQuase, que tratam palavra genérica (lei, ciclo, cadeia) como palavra principal.
- Fazer: Em app/src/logica/correcao.ts, criar const GENERICAS = /^(leis?|ciclos?|cadeias?|solucao|solucoes|sistemas?|formulas?|equacao|relacao|relacoes|teorema|principio|constante|velocidade|forca|carta|artigo|politicas?|poder|revolucao|tratado|guerra|meio|acidos?)$/ e, em ehQuase, logo antes da regra "a menos", pôr: if (GENERICAS.test(Q[0]) && Q.length >= 2) return false; . Testei numa cópia: os erros acima passam a errado, os quase listados continuam quase, conferência com 0 problemas nas 9 matérias e os 213 testes dos seis arquivos de teste do corretor e dos flashcards passam. No qui-d030, trocar também essencial para ["Boyle"] (sem isso "lei de Coulomb" segue quase). Cópia testada: /tmp/claude-0/s/693918806323/scratchpad/rev-fp/entrega/correcao_patch.ts.

### qui-d037 (fatos 9)
- Hoje: Que solução resiste a variações de pH ao receber pequenas quantidades de ácido ou base? → Solução-tampão | aceita: tampão, solução tampão, sistema-tampão, sistema tampão, solução tamponada, solução tamponante, tampão ácido-base | quase: solução neutra, ácido fraco
- Problema: "indicador ácido-base" já saiu, mas "solução neutra" ficou. Por causa dela, "solução" (palavra da pergunta), "solução saturada", "solução aquosa" e "solução básica" dão Foi quase. Solução neutra não resiste a variação de pH, logo não é resposta aparentada.
- Fazer: qui-d037: tirar "solução neutra" do quase e deixar só "ácido fraco". Testado: "solução", "solução saturada", "solução aquosa" e "solução neutra" passam a errado.

### bio-d026 (fatos 11)
- Hoje: Que anticorpo, injetado na mãe logo após o parto, destrói hemácias do feto no sangue dela? → Imunoglobulina anti-Rh | aceita: anti-Rh, soro anti-Rh, anti-D, imunoglobulina anti-D, gamaglobulina anti-Rh, anticorpos anti-Rh, RhoGAM, gamaglobulina anti-D, anticorpo anti-Rh, anticorpo anti-D, imunoglobulina anti-Rh(D) | quase: anticorpos, imunoglobulina, gamaglobulina, soro
- Problema: Continua: "anticorpo" e "anticorpos", palavra da própria pergunta, dão Foi quase; "aglutinina anti-Rh" (certa) e "vacina anti-Rh" (nome popular, impreciso) dão Você errou.
- Fazer: bio-d026: tirar "anticorpos" do quase; acrescentar em aceita "aglutinina anti-Rh" e "aglutinina anti-D"; acrescentar em quase "vacina anti-Rh". Testado: anticorpo dá errado, aglutinina anti-Rh dá certo, vacina anti-Rh dá quase; conferência com 0 problemas.

### qui-i06 (o qui-i08 já foi resolvido) (fatos 15)
- Hoje: qui-i06: Que vidraria, usada para preparar soluções de volume exato, é indicada pelo número 1? → Balão volumétrico | quase: balão de fundo redondo, balão de fundo chato, balão
- Problema: Vale só para o qui-i06: "volume" na pergunta e "volumétrico" na resposta (R6). O qui-i08 agora diz "isola dois líquidos imiscíveis, como água e óleo", sem "separar".
- Fazer: qui-i06, pergunta nova: "Que vidraria, usada para preparar soluções de concentração exata, é indicada pelo número 1?" (91 caracteres). Resposta e listas não mudam.

### criterio:R4/R9 (qui-d039, fis-d036, fis-d065) (fatos 16)
- Hoje: fis-d036: O que acontece com o diâmetro do furo de uma chapa metálica quando ela é aquecida? → Aumenta. fis-d065: Quantos polos magnéticos tem cada metade de um ímã partido ao meio? → Dois. qui-d039: ver achado 5.
- Problema: Conferi no banco: "Cavalieri" 0 em Matemática (saiu por isso), "Girard/Viète" 0 em Matemática (entrou), "Clapeyron" 0 em Química (ficou). O CRITERIO.md não mudou. Dos cartões de caso particular, o fis-d046 foi reescrito e está bom ("Que radiação eletromagnética tem frequência logo acima da ultravioleta?"); continuam qui-d039, fis-d036 e fis-d065, que não pedem nome de conceito, lei ou propriedade (regra do dono de 17/12 para Física e Química). Além disso, seis cartões que a segunda rodada marcou como "pendente" não estão em pendentes.json: mat-d005, mat-d015, mat-d060, por-d030, qui-d039, ing-d064.
- Fazer: 1) CRITERIO.md, R4: acrescentar "Nome de lei, teorema ou relação vale quando o conteúdo é cobrado, mesmo que a prova não escreva o nome; zero ocorrência no banco não basta para tirar o cartão". 2) Trocar, com id novo: qui-d039 (achado 5); fis-d065 → "Que propriedade explica por que um ímã partido ao meio vira dois ímãs completos?" → Inseparabilidade dos polos; fis-d036 → "Como se chama o aumento das dimensões de um corpo causado pelo aquecimento?" → Dilatação térmica. 3) Incluir os seis ids em pendentes.json e no RESULTADO.md.

### qui-d021, fis-d032, fis-d059 (fatos 20)
- Hoje: qui-d021: Que lei afirma que, em sistema fechado, a massa dos reagentes é igual à dos produtos? → Lei de Lavoisier. fis-d032: Como se chama a transformação de um gás que ocorre à temperatura constante? → Isotérmica | quase: isoterma, isobárica, isocórica, adiabática, lei de Boyle. fis-d059: Que grandeza vetorial mede a força elétrica por unidade de carga em um ponto do espaço? → Campo elétrico | quase: potencial elétrico, força elétrica, linhas de força
- Problema: Resolvidos: bio-d021 "híbrido", qui-d020 "peso atômico" e "massa atômica relativa", qui-d021 "conservação da massa" e "princípio de Lavoisier", mat-d012 "pp". Continuam: qui-d021 recusa "lei da conservação da matéria" e "conservação da matéria", nome usado para a mesma lei (Toda Matéria e outros portais; aparece em uea-2024-bio nº 15); fis-d032 dá quase a "isocórica" e errado aos sinônimos "isovolumétrica" e "isométrica"; fis-d059 tem no quase "força elétrica", que está na pergunta.
- Fazer: qui-d021: aceita + "lei da conservação da matéria", "conservação da matéria". fis-d032: quase + "isovolumétrica", "isométrica". fis-d059: tirar "força elétrica" do quase. Testado, conferência com 0 problemas.

### qui-d014, qui-d060, qui-i03, mat-d006, mat-d035, mat-d050, fis-d007, fis-d012 (fatos 21)
- Hoje: qui-d014 → Agente oxidante; qui-d060 → Eteno; qui-i03 → Kitassato; mat-d006 → Princípio multiplicativo; mat-d035 → Paralelas; mat-d050 → Desvio padrão; fis-d007 → Velocidade linear; fis-d012 → Torque (nenhuma das formas ao lado está em aceita)
- Problema: Rodei: todas estas formas certas dão Você errou nos cartões entregues: "substância oxidante", "reagente oxidante", "gás eteno", "quitassato", "regra da multiplicação", "paralelas entre si", "sigma", "velocidade escalar linear", "torque de uma força", "torque ou momento", "torque (momento)". As mais prováveis são as do qui-d014. bio-d023, bio-d057 e bio-d029 não têm forma a acrescentar.
- Fazer: Acrescentar em aceita: qui-d014 "substância oxidante", "reagente oxidante", "composto oxidante"; qui-d060 "gás eteno", "gás etileno"; qui-i03 "quitassato", "quitasato"; mat-d006 "regra da multiplicação"; mat-d035 "paralelas entre si", "retas paralelas entre si"; mat-d050 "sigma"; fis-d007 "velocidade escalar linear"; fis-d012 "torque de uma força", "torque ou momento", "torque (momento)", "momento de torção". Testado: todas certo, conferência com 0 problemas.

### fs-d038 (fatos 22)
- Hoje: Que conceito da antropologia designa o reconhecimento do outro como diferente de si? → Alteridade | aceita: a alteridade, outridade | quase: Empatia, Tolerância, Diversidade, Identidade
- Problema: A segunda resposta possível foi resolvida: saiu "base do respeito à diversidade", a lente cega respondeu Alteridade como única e o fs-d037 não tem mais Alteridade no quase. Ficou a definição pelo ato ("reconhecimento do outro"). O glossário da Unesp 2020 q44, prova citada no cartão, define como "característica, estado ou qualidade de ser distinto e diferente, de ser outro"; e a fonte do cartão (Oliveira e Cabral), que abri, fala em "o outro, o diferente, a alteridade", sem definir como reconhecimento. Como o uso didático também fala em reconhecimento do outro, não bloqueia.
- Fazer: fs-d038, pergunta: "Como a Antropologia chama a condição de ser outro, diferente de quem observa?"; erro_comum: "Confundir com identidade: identidade é o que se é; alteridade é a condição de ser outro."; juntar à fonte "Unesp 2020, 1ª fase, questão 44 (glossário da prova)". Não pôr relativismo cultural no quase (é a resposta do fs-d037). Passar de novo pela leitura cega.

### por-d048 (fatos 23)
- Hoje: Que nome, tirado da década em que surgiu, tem a prosa social da 2ª fase modernista, a de Vidas secas? → Romance de 30 | aceita: regionalismo de 30, geração de 30, romance regionalista de 30, romance nordestino de 30, prosa de 30, romance de trinta, geração de trinta | quase: neorrealismo, regionalismo, romance regionalista, romance social, segunda fase do modernismo, geração de 45
- Problema: O principal foi resolvido: a pergunta fecha na década, regionalismo ficou corretamente no quase, "romance de tensão crítica" saiu e "romance de trinta" dá certo. Faltam formas certas: "romance de 1930" e "geração de 1930" dão Você errou, embora provas do banco usem o ano inteiro (ufam-psc3-2023 nº 10: "geração de 1930, do Modernismo"). "segunda geração modernista" e "prosa regionalista" também dão errado, enquanto "segunda fase do modernismo" e "romance regionalista" dão quase.
- Fazer: por-d048: aceita + "romance de 1930", "geração de 1930", "regionalismo de 1930", "romance dos anos 30"; quase + "segunda geração modernista", "prosa regionalista". Testado, conferência com 0 problemas.

### his-d057 (fatos 26)
- Hoje: Que tratado de 1919 responsabilizou a Alemanha pela guerra e lhe impôs pesadas reparações? → Tratado de Versalhes | aceita: Versalhes, Paz de Versalhes, Tratado de Paz de Versalhes | quase: Tratado de Brest-Litovski, Liga das Nações, Armistício de Compiègne, Conferência de Paris
- Problema: Hoje "Tratado de Versailles" e "Versailles" dão as duas Você errou. A grafia francesa é correta, mas menos provável que "Versalhes".
- Fazer: his-d057: aceita + "Tratado de Versailles", "Versailles". Testado: certo, conferência com 0 problemas.

### ing-d013 (fatos 27)
- Hoje: Em ‘Hurry up; otherwise, we will miss the bus’, o que significa ‘otherwise’? → Caso contrário | aceita: senão, do contrário, se não, ou então, de outro modo, de outra forma | quase: por outro lado, de qualquer modo, além disso
- Problema: "portanto" já saiu do quase. "se não" continua em aceita e faz o corretor dar certo para "não" sozinho.
- Fazer: ing-d013: tirar "se não" de aceita. Testado: "não" passa a errado, e "se não" e "senão" continuam certo pela tolerância de grafia.

### ing-d024, ing-d036 e corretor (fatos 30)
- Hoje: ing-d024: Em ‘I don’t know whether she will come’, o que significa ‘whether’? → Se | aceita: se ou não | quase: quando, caso, que. ing-d036: Em ‘We will go unless it rains’, o que significa ‘unless’? → A menos que | aceita: a não ser que, salvo se, exceto se, se não | quase: até que, embora, caso
- Problema: Continua: em ing-d024, "não" dá Você acertou; em ing-d036, "não" e "menos" dão Você acertou, mesmo tirando "se não" da lista (testei), porque "a não ser que" e "a menos que" se reduzem a "não" e "menos" no corretor. É resposta errada valendo como certa, mas pouco provável.
- Fazer: 1) ing-d024: tirar "se ou não" de aceita. 2) app/src/logica/correcao.ts, em corrige, antes da linha da fórmula pela metade: if (curto && norm(resp).split(' ').every((w) => NEGA_FORMA.test(w) || w === 'menos')) return { veredito: 'errado', faltou: [], comentario: RESPOSTA_CURTA.errado }; . Testado numa cópia: "não" e "menos" passam a errado, "a não ser" e "se não" continuam certo, e o ing-d054, que aceita "não", não é afetado (conferência com 0 problemas, 213 testes passam). 3) Pôr em confere_flash.ts um caso negativo com "não" para os cartões de conectivo.

### his-d024, fs-d051, por-d060, fs-d049, his-d026, geo-d048 (corretor) (fatos 32)
- Hoje: his-d024 (Eusébio de Queirós) quase: Lei Feijó, Bill Aberdeen, Lei de Terras. fs-d051 (Maria da Penha) quase: Lei do Feminicídio. por-d060 (Editorial) quase: artigo de opinião, coluna, crônica, carta do leitor. fs-d049 (Ações afirmativas) quase: Cotas, Lei de Cotas, Reparação histórica, Políticas de inclusão
- Problema: Continua com os cartões entregues: his-d024 "Lei Áurea" e "Lei dos Sexagenários"; fs-d051 "Lei Áurea" e "Lei Seca"; por-d060 "carta aberta" e "artigo científico"; fs-d049 "políticas neoliberais"; his-d026 "Poder Legislativo"; geo-d048 "meio ambiente" dão todos Foi quase. his-d027 "Revolução Francesa" já dá errado. É a mesma causa do achado 8.
- Fazer: Aplicar a mudança do corretor do achado 8 (GENERICAS em ehQuase). Testado: todos esses passam a errado, e os quase listados (Lei Feijó, Lei do Feminicídio, artigo de opinião, Poder Executivo) continuam quase. Se o corretor não mudar agora: esvaziar o quase de his-d024 e fs-d051, como era antes da entrega.

### fs-d062 (fatos 38)
- Hoje: Como Manuel Castells chama a sociedade estruturada pelas tecnologias de informação? → Sociedade em rede | aceita: sociedade em redes, network society, sociedade informacional, sociedade conectada em rede | quase: Aldeia global, Sociedade da informação, Modernidade líquida, Globalização
- Problema: Entregue sem mudança. A própria leitura cega da fábrica reprovou a pergunta (lentes/fs-cego.json: unica = false, R7) e deu "Sociedade da informação" como resposta também certa; a segunda rodada manteve. A pergunta descreve tecnologias de informação e não traz o traço das conexões, que define o conceito: a regra do dono é resposta sem ambiguidade. E "Era da informação", nome da trilogia cujo volume 1 é A sociedade em rede, dá Você errou.
- Fazer: fs-d062, pergunta: "Como Castells chama a sociedade em que a internet interliga pessoas, empresas e países?"; quase + "Era da informação" (testado: quase, conferência com 0 problemas). Passar de novo pela leitura cega.

### criterio:R10 e R11 (his-d040, por-d041, geo-d035, geo-d036, ing-d065, qui-d060) (regras-1 6)
- Hoje: his-d040: Por que nome ficou conhecida a Constituição de 1988, pela ampliação de direitos que trouxe? (91) | por-d041: Que causa Castro Alves defende em “O navio negreiro”, ao bradar “Senhor Deus dos desgraçados!”? (95) | geo-d035: Que processo faz uma grande cidade concentrar população e polarizar os municípios vizinhos? (91) | geo-d036: Que processo trocou trabalhadores por tratores e colheitadeiras e impulsionou o êxodo rural? (92)
- Problema: Medido na entrega: das 115 perguntas só reescritas, 94 ficaram mais longas; a média foi de 70,5 para 81,2 caracteres; 53 têm 85 ou mais; 13 passam de 90 fora de Português (mat-d024, mat-d054, fis-d004, fis-d022, fis-d047, fs-d065, geo-d035, geo-d036, geo-d038, geo-d039, geo-d051, his-d040, his-d055). O dono pede textos curtos. Parte do aumento tem motivo (as vidrarias, por exemplo, ganharam a função), então o que se corrige agora são os casos citados.
- Fazer: Mesma resposta e mesmo ID em todos. his-d040: 'Que nome ganhou a Constituição de 1988 por ampliar direitos e garantias?' (72). por-d041: 'Que causa Castro Alves defende no poema “O navio negreiro”?' (59) e pôr em aceita 'abolição dos escravos' e 'libertação dos escravos' ('abolição dos escravos' hoje dá quase). geo-d035: 'Que processo faz uma grande cidade polarizar os municípios vizinhos?' (68). geo-d036: 'Que processo trocou trabalhadores do campo por máquinas e impulsionou o êxodo rural?' (84; também tira 'tratores', que entregava 'tratorização', forma aceita). ing-d065 e qui-d060: itens 13 e 12. No R10: 'a pergunta nova não fica mais longa que a original, salvo quando o acréscimo elimina uma segunda resposta ou uma entrega; 90 é teto, não alvo; o R10 vence o R11'.

### criterio:regras que faltam (ing-d065) (regras-1 7)
- Hoje: ing-d065: Que modal completa a dedução quase certa em ‘She worked all night; she ___ be tired’? → Must
- Problema: (1) Continua: ing-d065 é o único dos 559 flashcards com lacuna '___', contra a regra 'nada de frase de completar no meio' da aba Flashcards. O prompt do escritor manda pergunta e resposta em português (linha 72), mas 4 cartões têm resposta em inglês (ing-d035 Going to, ing-d064 Bigger, ing-d065 Must, ing-d067 Simple past). (2) A regra de não copiar enunciado está no prompt do escritor, mas não no CRITERIO.md. (3) Resolvido pela decisão do ID novo sem desenho antigo.
- Fazer: ing-d065: ver item 13. No CRITERIO.md acrescentar: 'flashcard não tem lacuna ___'; 'em Inglês a resposta é em português, salvo quando a palavra inglesa é o que se decora (must, bigger, going to, simple past)'; 'nada de enunciado de prova copiado ou parafraseado de perto'. Pôr a mesma exceção no conteudo-flash-escritor.md, linha 72.

### criterio:secao-2 (fontes em conflito: padrao_cartoes.md e prompts) (regras-1 8)
- Problema: Resolvido em parte. Os prompts e o padrão ganharam a seção de 22/12, o padrão avisa que a 'conta mental curta' não vale mais, e mat-d041 trocou 'Base' por 'Logaritmo natural'. Continuam contradizendo a regra de 17/12: padrao_cartoes.md linha 6 ('NADA de cartão que pede só o NOME de um conceito de manual'), linha 16 ('ou um número/símbolo') e linha 26 ('Cartão de Mat = um passo-chave de resolução… conta mental curta permitida'); conteudo-flash-escritor.md linhas 41 e 42 ('não o nome de um conceito de manual', 'ou um número/símbolo'); conteudo-flash-didatica.md linha 36 (as mesmas duas). A regra de manutenção diz que nada pode contradizer o CLAUDE.md.
- Fazer: padrao_cartoes.md:26: trocar a frase de Matemática por 'Cartão de Mat, Fís e Quí = o nome do conceito, da fórmula, da lei ou da propriedade; sem conta', e apagar a linha 10, que só existe para desmentir a 26. Tirar 'ou um número/símbolo' dos três arquivos. Na linha 6 do padrão e nos dois prompts, trocar 'não o nome de um conceito de manual' por 'não metalinguagem que a prova não pede (extrapolação, dêitico…)'. No topo do padrão: 'onde houver diferença, vale o CRITERIO.md'.

### bio-d010 (regras-1 10)
- Hoje: Que etapa da respiração celular quebra a glicose em piruvato, no citosol? → Glicólise | aceita: via glicolítica | quase: ciclo de Krebs, cadeia respiratória, fermentação, fosforilação oxidativa
- Problema: Entregue igual à amostra. 'Quebra a glicose' é a tradução de 'glicólise' e 'glicose' é da mesma família da resposta, o que o R6 proíbe. O fato está certo e a resposta é única, por isso não bloqueia.
- Fazer: Pergunta nova: 'Que etapa da respiração celular ocorre no citosol e produz piruvato?' (68) → Glicólise, com as mesmas listas. Testado: glicólise certo, ciclo de Krebs e fermentação quase.

### qui-d060 (regras-1 12)
- Hoje: Qual é o monômero do polímero de fórmula (–CH₂–CH₂–)ₙ, usado em sacolas plásticas? → Eteno | aceita: etileno, CH₂=CH₂, CH2=CH2, H2C=CH2, H₂C=CH₂, C₂H₄, C2H4 | quase: CH2, CH₂, CH2CH2, CH2–CH2
- Problema: Entregue igual. No corretor, copiar a fórmula da pergunta dá CERTO: '(–CH₂–CH₂–)ₙ', '(–CH2–CH2–)n' e '(CH2-CH2)n'. Ela passou de 31 para 82 caracteres e virou leitura de fórmula. Só que voltar a 'Qual é o monômero do polietileno?', como o achado pede, devolve a entrega de 'etileno', forma aceita (R6).
- Fazer: Pergunta sem fórmula e sem 'polietileno': 'Que alceno é o monômero do plástico mais usado em sacolas de supermercado?' (74) → Eteno, com as mesmas listas e o mesmo ID. Testado: eteno e etileno certos; etano, propeno e polietileno errados.

### ing-d065 (regras-1 13)
- Hoje: Que modal completa a dedução quase certa em ‘She worked all night; she ___ be tired’? → Must | aceita: must be, has to, has got to | quase: have to, should, may, might
- Problema: Entregue igual: lacuna '___' com resposta em inglês, formato de frase de completar, e 18 caracteres a mais que o original sem ganho. A correção do achado (resposta 'Dedução') é boa, mas muda a resposta e exigiria ID novo, ao contrário do que ele diz.
- Fazer: Tirar a lacuna sem mudar a resposta: 'Que modal do inglês indica dedução quase certa, como em “ela deve estar cansada”?' (81) → Must, com as mesmas listas e o mesmo ID. Testado: must e has to certos; should e might quase; 'deve' errado.

### ing-d064 (regras-2 3)
- Hoje: Qual o comparativo de superioridade de ‘big’? → Bigger | aceita: bigger than | quase: biggest, the biggest
- Problema: O cartão não mudou. A própria fábrica reconheceu o defeito: ing-rodada2.json o marca como 'pendente' (R4 e R5). Mesmo assim ele não aparece em pendentes.json nem no RESULTADO.md. Ressalva ao achado: não é verdade que nenhuma prova peça a forma, pois a UECE 2020-2 (2ª fase, nº 40) pede superlativos. O que mais aparece no banco, porém, é reconhecer o grau: uema-paes-2026 nº 17 ('older' e 'smaller'), unemat-2026-1 nº 34 ('louder') e fatec-2025-2 nº 16. Por isso 'Comparativo' é troca melhor que o 'Ênfase' sugerido.
- Fazer: Trocar por um cartão novo (id novo, I03.4). Pergunta: “Em ‘Lions are bigger than cats’, que grau do adjetivo ‘bigger’ expressa?” Verso: Comparativo. Essencial: comparativo. Aceita: comparativo de superioridade, grau comparativo, superioridade, comparative. Quase: superlativo, comparativo de igualdade, comparativo de inferioridade. Testado no corretor: todas as formas dão o veredito esperado. Enquanto não trocar, incluir ing-d064 em pendentes.json.

### bio-d010, mat-d012 (ainda valem); fis-d010, fis-d019, his-d025, geo-d051 (resolvidos) (regras-2 11)
- Hoje: bio-d010: Que etapa da respiração celular quebra a glicose em piruvato, no citosol? → Glicólise | aceita: via glicolítica | quase: ciclo de Krebs, cadeia respiratória, fermentação, fosforilação oxidativa || mat-d012: Em que unidade se expressa a diferença entre duas porcentagens, como de 10% para 12%? → Ponto percentual
- Problema: Resolvidos: fis-d010 saiu do 'em relação a'; fis-d019 tem uma ideia só e não diz 'centro'; his-d025 não diz 'livres'; geo-d051 usa 'commodities'. Continua em bio-d010: “quebra a glicose” é a própria palavra glicólise traduzida (glico + lise), então a pergunta entrega a resposta (R6). Mais leve em mat-d012: 'porcentagens' na pergunta e 'percentual' na resposta são da mesma família.
- Fazer: bio-d010: “Que etapa da respiração celular ocorre no citosol, sem usar oxigênio?” → Glicólise, com aceita e quase como estão. O fato foi conferido no OpenStax, e no corretor 'glicólise' dá certo, 'fermentação' e 'ciclo de Krebs' dão quase. mat-d012 (opcional): “Um juro que passa de 10% para 12% subiu 2 em que unidade?” → Ponto percentual; no corretor, 'por cento' dá quase e '2%' dá errado.

### mat-d041 (regras-2 12)
- Hoje: Como se chama o logaritmo cuja base é o número e? → Logaritmo natural | aceita: logaritmo neperiano, logaritmos naturais, neperiano, log natural, logaritmo natural (ln), ln | quase: logaritmo decimal, logaritmo comum, logaritmo de base 10
- Problema: O defeito apontado foi resolvido: 'Base' não entrou, e o cartão agora pede o nome de um conceito, sem repetir mat-d042 nem mat-d043. Mas, ao rodar o corretor, achei outro defeito no cartão novo: quem responde só 'natural', resposta curta e certa para 'Como se chama o logaritmo…', recebe 'Foi quase', enquanto 'neperiano' sozinho dá certo. Resta também o texto antigo em docs/pesquisa/padrao_cartoes.md (“um passo-chave de resolução… conta mental curta permitida”); uma nota acima dele já revoga a conta mental, mas não o 'passo-chave'.
- Fazer: mat-d041: pôr 'natural' em aceita (testado: passa a dar certo, e 'logaritmo decimal' continua quase). Em padrao_cartoes.md, trocar o trecho de Matemática por “Cartão de Mat = nome do conceito, fórmula, lei ou propriedade; sem conta”.

### fis-d014, fis-d065 (valem); fis-d047 (resolvido) (regras-2 17)
- Hoje: fis-d014: No plano inclinado liso, que componente do peso puxa o bloco rampa abaixo? → Componente paralela | aceita: componente paralela ao plano, paralela ao plano, componente tangencial, tangencial, Px, P·sen θ, P sen θ, Pt, P sen, Psenθ, P.sen θ, componente do peso paralela ao plano || fis-d065: Quantos polos magnéticos tem cada metade de um ímã partido ao meio? → Dois
- Problema: fis-d047 foi resolvido: a pergunta diz 'medida em hertz' e 'período' passou a quase. fis-d065 não mudou: a resposta 'Dois' é uma contagem, não o nome de um conceito. Em fis-d014, aceitar expressões em 'aceita' não quebra regra, porque a resposta do cartão continua sendo um termo; essa parte do achado eu refuto. Mas o corretor mostrou outro defeito ali: 'paralela', resposta curta e certa para “que componente…”, dá 'Foi quase', e 'a paralela' dá ERRADO, enquanto 'tangencial' dá certo.
- Fazer: fis-d014: pôr 'paralela' em aceita (testado: 'paralela' e 'a paralela' passam a certo; 'normal' e 'perpendicular' continuam errado). fis-d065 (sugestão, id novo): “Como se chama o polo magnético isolado, que não surge nem ao partir um ímã ao meio?” → Monopolo magnético. Essencial: monopolo. Aceita: monopolo. Quase: dipolo, dipolo magnético. O termo está em fatec-2026-1 nº 12 e pucrio-2025 nº 21.

### fs-d005, fs-d033, geo-d024, qui-d032 (valem); geo-d039, fs-d043 (resolvidos); bio-d031, qui-d031, qui-d038, qui-d045, ing-d054 (refutados) (regras-2 21)
- Hoje: fs-d005: Como se chama o método de Sócrates de fazer o interlocutor ‘parir’ ideias? → Maiêutica | aceita: maiêutica socrática, método maiêutico, parto das ideias, arte da parteira || fs-d033: Para Weber, que tipo de ação é movido por emoções e sentimentos? → Afetiva | aceita: ação afetiva, ação social afetiva, emocional, ação emocional || geo-d024: Que formação vegetal de coníferas domina as áreas frias do Hemisfério Norte? → Taiga || qui-d032: Que lei diz que a pressão de uma mistura gasosa é a soma das pressões parciais? → Lei de Dalton
- Problema: Nos quatro que valem, copiar palavras da pergunta dá CERTO no corretor: 'parto das ideias' (a pergunta diz 'parir ideias'), 'emocional' (diz 'emoções'), 'floresta de coníferas' (diz 'formação vegetal de coníferas') e 'lei das pressões parciais' (diz 'pressões parciais'). Resolvidos: geo-d039 ('água subterrânea' foi para quase) e fs-d043 ('trabalho por aplicativo' foi para quase). Refutados, porque são sinônimos certos e completos: 'especiação geográfica' e 'equação dos gases ideais'; 'alfa' e 'α' valem em dois cartões de perguntas diferentes, sem conflito. Em ing-d054, 'não' traduz o prefixo; tirá-lo faria uma resposta certa dar errado.
- Fazer: fs-d005: tirar 'parto das ideias' de aceita e pôr em quase. fs-d033: tirar 'emocional' e 'ação emocional' de aceita e pôr em quase. Em geo-d024 e qui-d032 a forma aceita é certa, então muda a pergunta. geo-d024: “Que formação vegetal, de pinheiros e abetos, domina as áreas frias do Hemisfério Norte?” → Taiga. qui-d032: “Que lei soma a pressão que cada gás exerceria sozinho para dar a pressão total da mistura?” → Lei de Dalton. Tudo testado no corretor.

## Sugestões: 35

### bio-d011 (codigo-e-cegas 7)
- Hoje: Que tipo de fermentação ocorre no músculo em esforço intenso? → Fermentação láctica | essencial: láctica | aceita: fermentação lática, fermentação do ácido láctico, fermentação do ácido lático, glicólise anaeróbia, glicólise anaeróbica, láctica, lática | quase: fermentação, fermentação alcoólica, respiração anaeróbia
- Problema: O que bloqueava foi resolvido: a pergunta nova pede "que tipo de fermentação", então láctica e lática sozinhas são resposta e estão em aceita; as duas grafias completas dão certo e "fermentação" dá "Foi quase". Sobram dois restos pouco prováveis: "respiração láctica" dá "Você acertou", e "respiração anaeróbica" dá errado enquanto "respiração anaeróbia" dá quase.
- Fazer: Acrescentar em quase: "respiração láctica", "respiração lática", "respiração anaeróbica". Testado com a primeira e a terceira: passam a "Foi quase" e nenhuma forma certa muda.

### geral (codigo-e-cegas 15)
- Problema: app/public/conteudo continua sem existir na árvore da fábrica, e conteudo.test.ts não mudou: o skipIf da linha 13 pula os testes, mas o corpo do describe ainda lê bio/banco.json (linha 21) e falha. Não rodei a suíte de novo; os arquivos são os mesmos da conferência anterior.
- Fazer: Antes de publicar, rodar scripts/converte.py e a suíte inteira numa árvore com o conteúdo gerado. Em conteudo.test.ts, passar as leituras para dentro de um beforeAll.

### geo-d036 (codigo-e-cegas 22)
- Hoje: Que processo trocou trabalhadores por tratores e colheitadeiras e impulsionou o êxodo rural? → Mecanização | aceita: mecanização agrícola, mecanização do campo, mecanização da agricultura, tratorização | quase: modernização agrícola, modernização do campo, industrialização
- Problema: Reduzi a gravidade. "Trocou trabalhadores por tratores" é a definição de mecanização, e a lente cega da entrega deu resposta única. Modernização do campo é o processo maior, e "Foi quase" é justo. O que sobra é incoerência: "modernização da agricultura" dá errado enquanto "modernização agrícola" dá quase.
- Fazer: Acrescentar em quase "modernização da agricultura" (testado). A troca da pergunta é opcional.

### fs-d062 (codigo-e-cegas 27)
- Hoje: Como Manuel Castells chama a sociedade estruturada pelas tecnologias de informação? → Sociedade em rede | aceita: sociedade em redes, network society, sociedade informacional, sociedade conectada em rede | quase: Aldeia global, Sociedade da informação, Modernidade líquida, Globalização
- Problema: A fábrica decidiu manter. A pergunta usa "tecnologias de informação" e puxa para "sociedade da informação", que a lente cega da entrega listou como outra resposta certa e que está em quase. "em rede" dá "Foi quase". "Sociedade informacional" já dá certo.
- Fazer: Pergunta: "Como Manuel Castells chama a sociedade interligada globalmente pelas tecnologias digitais?" → Sociedade em rede. Acrescentar "em rede" em aceita. Testado: "em rede" e "rede" passam a certo; sociedade da informação segue em quase.

### bio-d045 (codigo-e-cegas 105)
- Hoje: Como se chama o acúmulo crescente de mercúrio ao longo da cadeia alimentar? → Biomagnificação | essencial: magnificação | aceita: magnificação trófica, magnificação biológica, amplificação biológica, biomagnificação trófica | quase: bioacumulação
- Problema: "magnificação" sozinha dá certo e é o termo incompleto. Baixo risco: quem escreve isso sabe o conceito.
- Fazer: Acrescentar "magnificação" em quase e manter o essencial (com o verso no essencial ela cairia para errado). Testado: → quase; magnificação trófica e biológica seguem certas.

### qui-d044 (codigo-e-cegas 114)
- Hoje: Como se chama o metal, como o Mg, que se oxida no lugar do ferro do casco de um navio? → Metal de sacrifício | essencial: sacrifício | aceita: ânodo de sacrifício, eletrodo de sacrifício, ânodo galvânico | quase: proteção catódica
- Problema: "sacrifício" sozinho dá certo, e "ferro de sacrifício" também, que é o contrário do fato. Resposta pouco provável.
- Fazer: essencial = ["Metal de sacrifício"]. Testado: as duas → quase; formas aceitas sem mudança.

### mat-d032 (codigo-e-cegas 121)
- Hoje: Como se chama o número m na equação da reta y = mx + n? → Coeficiente angular | essencial: angular | quase: ângulo de inclinação, coeficiente linear
- Problema: "angular" sozinho dá certo sem nomear o número. Baixo risco: "velocidade angular" dá quase e "linear" dá errado.
- Fazer: essencial = ["Coeficiente angular"]. Testado: "angular" → quase, sem outro efeito nas formas do cartão.

### mat-d046 (codigo-e-cegas 125)
- Hoje: Como se chama a exigência de o logaritmo ter logaritmando positivo e base positiva e ≠ 1? → Condição de existência | essencial: existência
- Problema: "existência" sozinha dá certo e é termo incompleto. Baixo risco.
- Fazer: essencial = ["Condição de existência"]. Testado: "existência" → quase; CE e campo de existência seguem certos; "condição" sobe de errado para quase.

### mat-d053 (codigo-e-cegas 126)
- Hoje: Como se chama o número k quando as partes de uma divisão são escritas como 2k e 7k? → Constante de proporcionalidade | essencial: proporcionalidade | quase: quarta proporcional, terceira proporcional, constante
- Problema: "proporcionalidade" sozinha dá certo, mas nomeia a relação, não o número k; já "constante" sozinha dá quase.
- Fazer: essencial = ["Constante de proporcionalidade"]. Testado: "proporcionalidade" → quase, sem outro efeito.

### ing-d015 (codigo-e-cegas 134)
- Hoje: Em ‘After many attempts, she eventually passed’, o que significa ‘eventually’? → Por fim | essencial: fim | aceita: finalmente, no fim, no final, ao final, enfim, afinal, com o tempo, no fim das contas | quase: depois, mais tarde, em seguida
- Problema: "fim" e "final" vêm da tolerância aprovada (falta só a preposição de "no fim"). Mas "tempo" e "sem fim" também dão certo, e não significam eventually. Pouco provável. "eventualmente", o falso cognato, dá errado, como deve.
- Fazer: Acrescentar em quase: "tempo", "sem fim". Testado: as duas → quase; "com o tempo" e "no fim" seguem certas.

### ing-d051 (codigo-e-cegas 139)
- Hoje: Em ‘He called me out of the blue’, o que significa ‘out of the blue’? → De repente | essencial: de repente | aceita: do nada, inesperadamente, repentinamente, sem aviso, de surpresa, subitamente, de súbito | quase: de vez em quando, às pressas
- Problema: "repente" vem da tolerância aprovada. Mas "com aviso", o contrário de "sem aviso", dá certo, e "por nada" também. Pouco provável.
- Fazer: Acrescentar em quase: "com aviso", "por nada". Testado: as duas e "aviso" → quase; sem aviso e do nada seguem certas.

### geral: palavra solta das formas aceitas (fora do essencial) (codigo-e-cegas 143)
- Problema: Fora do pedido, mas é o mesmo defeito: em 72 casos uma palavra solta de uma forma de aceita dá "Você acertou". Quase todos são inofensivos (seno, homólogas, bacias, curda). Além dos já tratados (por-d021, por-d035, ing-d013, ing-d015, ing-d018, ing-d036, ing-d051), só dois têm sentido errado: ing-d024 (whether → Se), em que "não" dá certo, e ing-d006 (according to → Segundo), em que "visão" dá certo. Ambos pouco prováveis.
- Fazer: ing-d024: acrescentar "não" em quase (testado: → quase; "se" e "se ou não" seguem certos). ing-d006: não se resolve pelos dados; fica para a lógica do corretor. Lista completa em /tmp/claude-0/s/693918806323/scratchpad/rev-fp/entrega/varre.txt.

### mat-d058 (fatos 1)
- Hoje: Como se classifica um sistema linear que tem uma única solução? → Possível e determinado | essencial: possível e determinado | aceita: sistema possível e determinado, SPD, compatível e determinado, sistema compatível e determinado, determinado | quase: possível e indeterminado, SPI, possível, sistema possível
- Problema: O bloqueio já foi resolvido: essencial voltou a ter um item, e SPD, determinado, compatível e determinado e sistema compatível e determinado dão certo no corretor. Sobrou só isto: com "sistema possível" no quase, "sistema impossível" (o oposto), "sistema linear" e "sistema" ainda dão Foi quase.
- Fazer: mat-d058: tirar "sistema possível" do quase. Testado: "sistema impossível", "sistema linear" e "sistema" passam a errado; "possível" e "sistema possível" continuam quase; conferência com 0 problemas.

### mat-d056 (fatos 10)
- Hoje: [M04.2] Que relações ligam os coeficientes de uma equação à soma e ao produto de suas raízes? → Relações de Girard | aceita: Girard, relação de Girard, fórmulas de Girard, relações de Viète, fórmulas de Viète, Viète | quase: soma e produto, Bhaskara, fórmula de Bhaskara
- Problema: "Viète" sozinho já dá certo. Continua em M04.2 (equação do 2.º grau), embora o conteúdo com esse nome seja o M16.1 e a prova citada no cartão (FMJ 2023 nº 12, polinômio de 3.º grau) seja de M16.1. Não é erro de fato: soma e produto também se ensina no 2.º grau. Falta "polinomial" na pergunta, e "soma e produto" no quase só repete a pergunta.
- Fazer: mat-d056: mod M16, sub M16.1; pergunta "Que relações ligam os coeficientes de uma equação polinomial à soma e ao produto das raízes?" (92 caracteres); tirar "soma e produto" do quase.

### fis-d010 (fatos 14)
- Hoje: Como se chama a velocidade de um corpo medida por um observador que também se move? → Velocidade relativa | aceita: relativa, velocidade relativa entre os corpos, velocidade relativa do corpo | quase: velocidade resultante, velocidade de arrastamento, velocidade da correnteza
- Problema: A pergunta foi reescrita sem "em relação" e não entrega mais a resposta. Sobrou a segunda metade: "velocidade média", "velocidade angular" e "velocidade linear" ainda dão Foi quase, por causa do corretor, não do cartão.
- Fazer: Nada no cartão; resolve-se com a mudança do corretor do achado 8 (testado: as três passam a errado e "velocidade resultante" continua quase).

### geo-d003 e geo-d006 (os cartões citados já foram resolvidos) (fatos 17)
- Hoje: geo-d003: Como se chama a escala de mapa escrita como razão, do tipo 1:50.000? → Escala numérica. geo-d006: Que meridiano é a origem das longitudes e dos fusos horários? → Greenwich. Fonte dos dois: IBGE, Noções Básicas de Cartografia (Manuais Técnicos em Geociências, n. 8), sem link
- Problema: Todos os ids citados (mat-d006, mat-d035, mat-d058, bio-d010, bio-d029, qui-d037, mat-d056, mat-d050, fis-d031, fis-d064, qui-d060) hoje têm fonte com link. O mesmo defeito apareceu em dois cartões fora da amostra: comparando com a versão anterior à entrega, geo-d003 e geo-d006 tinham link e perderam. Outros 24 cartões mexidos seguem sem link, mas já estavam assim antes.
- Fazer: geo-d003 e geo-d006, completar a fonte com o link: "IBGE, Noções Básicas de Cartografia (Manuais Técnicos em Geociências, n. 8) — https://biblioteca.ibge.gov.br/visualizacao/livros/liv8595_v1.pdf". Abri o arquivo: a seção 2.2.3 trata da escala numérica e o texto traz Greenwich como meridiano de origem.

### ing-d036, ing-d012, ing-d051 (ing-d005 e ing-d015 resolvidos) (fatos 28)
- Hoje: ing-d036 (A menos que) quase: até que, embora, caso. ing-d012 (Portanto) quase: além disso. ing-d051 (De repente) quase: de vez em quando, às pressas.
- Problema: Os contrários saíram: ing-d005 só tem "ênfase"; "porque", "pois", "logo", "rapidamente", "triste" e "raramente" dão errado nos seus cartões. Sobraram três itens sem parentesco com a resposta: "embora" (concessão), "além disso" (adição) e "de vez em quando" (frequência). "até que" (confusão com until) e "caso" (condição sem a negação) são vizinhos de verdade.
- Fazer: ing-d036: tirar "embora" do quase. ing-d012: tirar "além disso" (quase vazio). ing-d051: tirar "de vez em quando". As duas primeiras foram testadas: passam a errado, conferência com 0 problemas.

### por-d040 (fatos 37)
- Hoje: Que nome recebe o tédio com desejo de morte da 2ª geração romântica, como em “Se eu morresse amanhã”? → Mal do século | aceita: mal-do-século, o mal do século | quase: ultrarromantismo, byronismo, spleen, pessimismo, morbidez
- Problema: "mal du siècle" ainda dá Você errou. É a forma original e certa, mas pouco provável.
- Fazer: por-d040: aceita + "mal du siècle". Testado: certo com e sem acento.

### ing-d022 (ing-d051 e ing-d025 resolvidos) (fatos 40)
- Hoje: ing-d022: Em ‘Some fruits, for instance oranges, are sour’, o que significa ‘for instance’? → Por exemplo | aceita: como exemplo, exemplificando, a exemplo de, por ex. | quase: como, tal como
- Problema: ing-d051 agora pergunta "o que significa ‘out of the blue’" e ing-d025 tem "Manchetes" como resposta, com "manchete" aceita. Em ing-d022 sobra o exemplo fraco (laranja como fruta azeda). A falta de vírgula depois de "for instance" não é erro: a expressão vem dentro do aposto, já entre vírgulas (não achei gramática on-line acessível que trate do caso exato; é avaliação minha).
- Fazer: ing-d022: trocar a frase por ‘Some fruits, for instance lemons, are sour’. Nada mais muda.

### por-d033, ing-d031 (ing-d032 e ing-d035 resolvidos) (fatos 41)
- Hoje: ing-d031 ref: "Unifesp 2022, q. 24: ‘advertisement’ no enunciado". por-d033 ref: "Fuvest 2ª fase: polissemia e ambiguidade em tirinha".
- Problema: Conferi no banco. ing-d031: a Unifesp 2022 q24 traz "advertising" e "ad", nunca "advertisement": referência falsa. por-d033: a referência é genérica, e as questões que sustentam o cartão são Fuvest 2021 q77 (gabarito "quebra de expectativa gerada pela polissemia") e Fuvest 2023 q50 (polissemia de "desligar"). ing-d035 já cita a Fuvest 2021 q61, que traz gonna. ing-d032 cita a UEA 2027 q12 por "ideia expressa por modal (possibilidade)", o que é verdade, embora o modal lá seja can. O campo não aparece para o aluno.
- Fazer: discursiva_ref: ing-d031 → "Einstein 2023, q. 15: ‘advertisement’ no enunciado"; por-d033 → "Fuvest 2021 q77 e Fuvest 2023 q50: polissemia". Opcional: ing-d032 → "PUC-Rio 2027, q. 9: ‘might’ e possibilidade".

### criterio:secao-5 (desempate entre b e c) (regras-1 4)
- Problema: O texto continua no CRITERIO.md entregue (seção 5, última frase): 'Na dúvida entre (b) e (c): prefira (b), porque preserva o desenho.' Só afeta cartões futuros. Com o ID novo já decidido, o critério certo é o fato e a resposta, não o desenho.
- Fazer: Trocar por: 'Na dúvida entre (b) e (c): (b) só quando o fato e a resposta são o que a prova cobra e cumprem R8 e R9. O desenho não decide.'

### criterio:R4 (mat-d019, fis-d032, mat-d056) (regras-1 5)
- Hoje: mat-d056 (M04.2): Que relações ligam os coeficientes de uma equação à soma e ao produto de suas raízes? → Relações de Girard | mat-d019: Como se chama a pirâmide cujas quatro faces são triângulos equiláteros? → Tetraedro regular | fis-d032: Como se chama a transformação de um gás que ocorre à temperatura constante? → Isotérmica
- Problema: O teste do R4 continua igual no CRITERIO.md e foi copiado para os prompts do escritor e da didática. As trocas em si não são defeito: 'tetraedro' está em 14 questões do banco, 'Lei de Boyle' segue coberta por qui-d030, e 'Relações de Girard' é nome de fórmula, como o dono mandou em 17/12, mesmo com 0 ocorrências da palavra. Resta o conteúdo de mat-d056: a questão de referência (FMJ 2023, nº 12) está em M16.1 (polinômios e relações de Girard, 96 questões), e o cartão está em M04.2 (equação do 2º grau, 32 questões).
- Fazer: 1) R4 e prompts: aceitar duas provas, iguais para tirar e para pôr: '(1) o termo aparece em questão real; ou (2) é o nome da lei, fórmula, teorema ou conceito necessário para resolver um tipo de questão frequente (citar conteúdo e contagem)'. 2) mat-d056, que já ganha ID novo: mod M16, sub M16.1. Não voltar Cavalieri nem Boyle em Física.

### bio-d026 (regras-1 11)
- Hoje: Que anticorpo, injetado na mãe logo após o parto, destrói hemácias do feto no sangue dela? → Imunoglobulina anti-Rh | essencial ['anti'] | aceita: anti-Rh, soro anti-Rh, anti-D, imunoglobulina anti-D, gamaglobulina anti-Rh, anticorpos anti-Rh, RhoGAM, gamaglobulina anti-D, anticorpo anti-Rh, anticorpo anti-D, imunoglobulina anti-Rh(D) | quase: anticorpos, imunoglobulina, gamaglobulina, soro
- Problema: O principal foi resolvido: 'Rh' saiu da pergunta, e a resposta não se monta mais juntando as palavras dela. A correção pedida no achado pioraria, porque traz Rh⁻ e Rh⁺ de volta. Dizer 'que anticorpo' fecha a categoria, como pede o R7. Sobra o efeito colateral, que confirmei no corretor: 'anticorpo' e 'anticorpos', repetidos da pergunta, dão 'Foi quase'. 'Vacina' dá errado, como deve.
- Fazer: Manter a pergunta. Tirar 'anticorpos' de quase (fica: imunoglobulina, gamaglobulina, soro). Testado: 'anticorpo' passa a errado, e 'anti-Rh' e 'anticorpo anti-Rh' seguem certos.

### fs-d062 (regras-1 14)
- Hoje: Como Manuel Castells chama a sociedade estruturada pelas tecnologias de informação? → Sociedade em rede | aceita: sociedade em redes, network society, sociedade informacional, sociedade conectada em rede | quase: Aldeia global, Sociedade da informação, Modernidade líquida, Globalização
- Problema: Entregue igual; a rodada 2 decidiu manter. 'Tecnologias de informação' puxa para 'Sociedade da informação', que está em quase, e é da família de 'sociedade informacional', forma aceita. O fato está certo e o corretor responde bem, então é só melhoria.
- Fazer: 'Que nome Manuel Castells deu à sociedade surgida com a revolução digital e a globalização?' (90) → Sociedade em rede. Tirar 'Globalização' de quase, porque passa a estar na pergunta. A lente de fatos confere a frase nova.

### fis-d056, his-d024 (regras-1 17)
- Hoje: fis-d056: Que lei diz que a tensão num resistor é proporcional à corrente, à temperatura constante? → Primeira lei de Ohm | his-d024: Que nome recebeu a lei de 1850 que extinguiu de fato o tráfico de africanos para o Brasil? → Eusébio de Queirós (aceita: Eusébio de Queiroz, Lei Eusébio de Queirós, Lei Eusébio de Queiroz; quase: Lei Feijó, Bill Aberdeen, Lei de Terras)
- Problema: Os dois textos foram entregues iguais. Em fis-d056 a frase pode ser lida como enumeração ('proporcional à corrente, à temperatura'). Em his-d024 falta 'escravizados'. Fato e correção estão certos nos dois.
- Fazer: fis-d056: 'Que lei diz que, à temperatura constante, a tensão num resistor é proporcional à corrente?' (90). his-d024: 'Que lei de 1850 acabou de fato com o tráfico de africanos escravizados para o Brasil?' (85). Mesmas respostas, mesmas listas e mesmos IDs.

### criterio:melhorias (regras-1 18)
- Problema: Nenhuma das seis linhas entrou no CRITERIO.md. Na prática: (1) resta em geo-d036 ('tratores' na pergunta, 'tratorização' em aceita), resolvido com a redação do item 6; (6) já foi cumprido, porque a lente de fatos passou também pelos (b). (2), (3), (4) e (5) são só texto de regra para cartões futuros.
- Fazer: Acrescentar ao CRITERIO.md: 'R6 vale para todas as formas de aceita'; 'apelido que a prova não usa' no lugar de 'apelido'; 'cartão de imagem: a pergunta confere com a figura e não a torna dispensável'; 'peso do cartão novo = frequência do conteúdo no banco'; 'conteúdos com muitas questões e nenhum cartão têm prioridade nas trocas'; '(b) também passa pela lente de fatos'.

### ing-d053 (regras-2 4)
- Hoje: Em ‘She found out the truth’, o que significa ‘found out’? → Descobriu | aceita: descobrir, ficou sabendo, soube, apurou | quase: encontrou, achou, procurou, inventou
- Problema: O motivo da retirada é falso, como diz o achado: 'look after' está em 4 questões de Inglês do banco (unifor-2027-1 nº 58; mackenzie-2026-3 nº 11, 12 e 13), e o CLASSIFICACAO.md linha 234 ainda diz 'nenhuma'. O cartão novo, porém, é bom: 'find out' está em 31 questões, inclusive numa alternativa da santacasa-2027 nº 20, e o corretor responde bem. Não há erro no ar. O que se perde sem motivo é um cartão bom que já tem desenho.
- Fazer: Como a resposta nova leva id novo, manter os dois. O ing-d053 volta ao texto antigo (“Em ‘She looked after her brother’, o que significa ‘looked after’?” → Cuidou), com o desenho dele, e 'found out' → Descobriu entra com id novo. Corrigir a linha 234 do CLASSIFICACAO.md.

### ing-d035 (regras-2 6)
- Hoje: De que expressão ‘gonna’, comum em letras de canção, é a forma reduzida? → Going to | aceita: be going to, am going to, is going to, are going to | quase: want to, got to, go to
- Problema: O cartão está certo e sem ambiguidade, e nenhuma regra proíbe resposta em inglês (Must e Simple past também ficaram). A base de prova é fraca: 'gonna' está em 9 questões de 3 provas ou textos, sempre no texto de apoio. A referência atual, fuvest-2021 nº 61, pergunta sobre a letra da canção e não depende de saber 'gonna'. Como a prova é de leitura, a versão em português serve melhor, e o cartão ainda não tem desenho a perder.
- Fazer: Opcional. Pergunta: “Em ‘I’m gonna call you later’, que tempo ‘gonna’ indica?” Verso: Futuro. Aceita: tempo futuro, futuro próximo, ação futura. Quase: presente, presente contínuo. Passar pela lente de fatos e pelo corretor antes de entrar (esta versão eu não rodei).

### geral: trocas de Inglês (ing-d002, d011, d029, d031, d032, d035, d039, d053) (regras-2 8)
- Hoje: ing-d031: Em ‘I saw an advertisement for a new phone’, o que significa ‘advertisement’? → Anúncio | ing-d011: Em ‘The cartoon makes fun of politicians’, o que a charge faz com os políticos? → Zomba
- Problema: Quase tudo foi resolvido. ing-d002 passou a (b). ing-d011 ganhou ridiculariza, debocha, satiriza e caçoa em aceita. ing-d039 ganhou 'provavelmente'. ing-d032 passou a citar a prova pela ideia do modal. Restam os itens 4 (ing-d053) e 6 (ing-d035), aqui tratados à parte; o 5 (ing-d029) foi refutado. Sobra uma referência falsa em ing-d031: o campo diz “Unifesp 2022, q. 24: ‘advertisement’ no enunciado”, mas a questão só traz 'advertising'. O campo é interno e o aluno não vê.
- Fazer: Em ing-d031, trocar discursiva_ref por “Einstein 2023, q. 15: ‘advertisement’ no enunciado” (conferido: “Read the advertisement… The advertisement uses…”). Opcional em ing-d011: pôr 'zoa' e 'goza' em aceita (hoje dão errado).

### criterio:R4 (índice do banco) (regras-2 9)
- Problema: Continua no ramo: flash_perguntas_banco.py ainda corta o texto em 900 caracteres ([:900]), e o CLASSIFICACAO.md mantém os números errados. Refiz no texto inteiro: caption 4 questões (o .md diz 1), likely 350 (diz 80), find out 31 (diz 17), look after 4 (diz nenhuma), slogan 5, editorial 16. Não afeta o que o aluno vê. A única troca de Inglês cujo motivo cai é a de ing-d053.
- Fazer: Em ferramentas/fabrica/flash_perguntas_banco.py, tirar o [:900] e contar por texto-base distinto. Corrigir no CLASSIFICACAO.md as linhas 222 (caption), 230 (likely) e 234 (look after, find out).

### criterio:R4 (mat-d019, mat-d010, mat-d056, mat-d060, fis-d008, qui-d031) (regras-2 10)
- Hoje: mat-d019: Como se chama a pirâmide cujas quatro faces são triângulos equiláteros? → Tetraedro regular | mat-d056: Que relações ligam os coeficientes de uma equação à soma e ao produto de suas raízes? → Relações de Girard
- Problema: A régua continua desigual. No banco de Matemática, 'Cavalieri', 'Girard', 'contraexemplo' e 'distribuição binomial' têm 0 ocorrências, mas só Cavalieri saiu por isso e Girard entrou. A rodada 2 ainda marcou mat-d060 como pendente pelo mesmo motivo e não marcou mat-d010. O princípio de Cavalieri é citado pelo nome na BNCC (habilidade EM13MAT504, vista em site que reproduz o texto oficial). Nenhum dos cartões no ar está errado: o Tetraedro regular e as Relações de Girard estão corretos.
- Fazer: Acrescentar à R4 do CRITERIO.md: “Em Mat, Fís e Quí o teste é se a fórmula, a lei ou o conceito é usado em questões reais, não se o nome aparece escrito.” Com isso, mat-d010, mat-d060, fis-d008, qui-d031 e mat-d056 ficam. O cartão antigo de Cavalieri pode continuar com o id mat-d019 e o desenho dele, e o Tetraedro regular entra com id novo.

### qui-d005, qui-d006, geo-d044 (valem); geo-d021 (resolvido) (regras-2 18)
- Hoje: qui-d005: Qual a geometria da molécula de H₂S? → Angular | qui-d006: Qual a geometria da molécula de BF₃? → Trigonal plana | geo-d044: Qual a principal fonte da matriz elétrica brasileira? → Hidrelétrica
- Problema: Os três continuam sem verbo, contra a R2 do critério. geo-d021 foi reescrito com verbo. É acabamento: a pergunta se entende, e as respostas testadas saem certas no corretor.
- Fazer: qui-d005: “Qual é a geometria da molécula de H₂S?”. qui-d006: “Qual é a geometria da molécula de BF₃?”. geo-d044: “Qual é a principal fonte da matriz elétrica brasileira?”. Respostas, ids e desenhos não mudam.

### bio-i05 a bio-i12 (valem); bio-i13 a bio-i15 (refutado) (regras-2 19)
- Hoje: bio-i05 a bio-i12: Qual estrutura é indicada pelo número 1? → Átrio direito; Artéria aorta; Veia cava superior; Ventrículo esquerdo; Fígado; Vesícula biliar; Estômago; Pâncreas
- Problema: Os oito cartões de coração e digestório continuam com a mesma frase genérica, enquanto os de Química foram todos reescritos. Não há erro, porque a figura fecha a resposta. Em bio-i13 a i15 a pergunta já diz 'Qual organela', então a categoria já está fechada.
- Fazer: bio-i05 e bio-i08: “Que câmara do coração é indicada pelo número 1?”. bio-i06 e bio-i07: “Que vaso ligado ao coração é indicado pelo número 1?”. bio-i09 a bio-i12: “Que órgão é indicado pelo número 1?”. Respostas, ids e figuras não mudam.

### mat-d028 (vale); mat-d053 (resolvido) (regras-2 22)
- Hoje: mat-d028: A altura relativa à hipotenusa é que média das projeções dos catetos? → Média geométrica || mat-d053: Como se chama o número k quando as partes de uma divisão são escritas como 2k e 7k? → Constante de proporcionalidade
- Problema: mat-d053 foi reescrito e agora diz de que divisão se trata. mat-d028 não mudou, e a ordem 'é que média' continua truncada. O fato está certo.
- Fazer: mat-d028: “Que média das projeções dos catetos é igual à altura relativa à hipotenusa?” → Média geométrica. Resposta, aceita, quase, id e desenho não mudam (testado no corretor).

### geral (pasta '--help/') (regras-2 23)
- Problema: A pasta '--help/' (21 MB, índice do banco) continua não rastreada na raiz da cópia do ramo. Ela não entrou no commit da entrega (5eb813b46). A soma do RESULTADO.md fecha: 293 + 84 + 115 + 67 = 559.
- Fazer: Apagar a pasta na raiz do ramo com `rm -r -- ./--help` (o conteúdo se gera de novo pelo script) e nunca usar `git add -A` ali antes disso.
