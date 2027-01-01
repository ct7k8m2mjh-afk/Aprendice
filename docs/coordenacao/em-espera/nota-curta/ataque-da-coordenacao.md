# Nota sugerida das respostas curtas: o ataque da coordenação

31/12/2026. Entrega `atelie-nota-curta` (e9426891f), já no ramo do site. Dois revisores independentes escreveram 960 respostas (480 certas e 480 erradas, em 240 frases sorteadas de seis matérias) **antes** de ver a nota que o site dá. Todas estão em `respostas-do-ataque.json`.

| regra | certas com "Lembrei" | certas com "Não lembrei" | erradas com "Lembrei" |
|---|---|---|---|
| no ar até a próxima publicação | 331 de 480 | 44 | 353 de 480 |
| no ramo do site antes desta entrega | 347 | 41 | 345 |
| esta entrega | 422 | 2 | 11 |

**Aceita.** O que sobrou não segura a publicação: é sugestão, e quem decide é o aluno. Para a próxima volta do Ateliê, sem pressa:

## Erradas que ainda recebem "Lembrei" (11)
- `B02.5/10/0` Nucleotídeo = **fosfato + pentose + base; sem fosfato é nucleosídeo.** O aluno escreveu: "fosfato + pentose + base; sem fosfato é nucleotídeo" (nucleotídeo (palavra da pista) no lugar de nucleosídeo)
- `F03.5/10/2` Topo do loop: **velocidade mínima é a raiz de R vezes g.** O aluno escreveu: "velocidade mínima é R vezes g" (faltou a raiz: a conta fica errada)
- `F08.1/10/0` Calor é energia em trânsito; **temperatura, agitação das partículas.** O aluno escreveu: "temperatura, energia em trânsito" (definição do calor (palavras da pista))
- `G05.3/10/1` Floresta equatorial: **nutrientes nas plantas, solo pobre e lavado se desmatado.** O aluno escreveu: "nutrientes no solo, pobre e lavado se desmatado" (no solo no lugar de nas plantas)
- `B04.3/10/0` Meiose I separa homólogos **(reducional); meiose II separa cromátides.** O aluno escreveu: "(reducional); meiose II separa homólogos" (a II separa cromátides, não homólogos)
- `F04.4/2/0` Menos tempo **para o mesmo trabalho: mais potência.** O aluno escreveu: "para o mesmo trabalho: menos potência" (menos tempo dá mais potência)
- `F09.6/6/0` Presbiopia e hipermetropia: **mesma correção, causas diferentes.** O aluno escreveu: "mesma causa, correções diferentes" (trocado)
- `F10.3/2/0` Do ar para a água, **o som acelera e a luz desacelera.** O aluno escreveu: "o som e a luz desaceleram" (o som acelera)
- `G05.2/9/1` Seis domínios e faixas **de transição; Cocais é ecótono.** O aluno escreveu: "de transição; Cocais é domínio" (Cocais é faixa de transição)
- `I03.8/3/0` O dono vem antes **do 's; a coisa vem depois.** O aluno escreveu: "do 's; a coisa vem antes" (a coisa vem depois)
- `I04.2/5/0` Used to = **antes sim, hoje não.** O aluno escreveu: "antes sim, hoje também" (hoje não)

O padrão: quase todas são troca por uma palavra que está na **pista** ou na própria resposta ("menos" por "mais", "nucleotídeo" por "nucleosídeo", "antes" por "depois", "domínio" por "ecótono").

## Certas que ainda recebem "Não lembrei" (2)
- `B02.2/2/0` Monômero dos carboidratos: **monossacarídeo, como a glicose.** O aluno escreveu: "Monômero dos carboidratos: monosacarídeos" (pista repetida, um s a menos, plural)
- `F06.2/10/1` Na superfície, g = **GM dividido por R²; acima, use d = R + h.** O aluno escreveu: "GM/R²" (barra no lugar de 'dividido por')

## Mais casos, da leitura das 73 pistas (01/01/2027)

Resposta certa que hoje recebe "Não lembrei" (ou só "Quase"), achada por cinco professores. Sem pressa; entra na próxima rodada da nota sugerida.
- nome e símbolo: "oxigênio" para O₂; "q2" para q²; "+/- e 0/-", digitado no teclado, para "+/− e 0/−";
- número e palavra: "4 vezes maior" e "quadruplica" para "quatro vezes maior"; "zero" para "nenhum";
- sinônimo simples: "aumentam" para "sobem"; "diminui" para "cai"; "unidirecional" para "sentido único".
Cuidado de sempre: a resposta invertida ("com solo na primária, sem solo na secundária") não pode passar a "Lembrei".

Da leitura das frases que o slide não dizia (01/01/2027), conferido no corretor desse dia. Entre parênteses, a resposta que recebe a nota:
- **"Quase" e devia ser "Lembrei":** S06.4#3 ("Stonewall"); G07.1#9:0 ("56%", "56 por cento"); F10.5#3 ("0,1 s"); H02.4#3 ("Oceano Índico" para "o Índico"); G09.4#2 ("plantas soterradas" para "vegetais soterrados"); F07.2#5 ("a pressão do ar").
- **"Não lembrei" e devia ser "Lembrei":** H02.9#4 ("pelo ocidente" para "o oeste"); I01.4#2 ("pelo menos" para "no mínimo"); G10.8#2 ("ZEEs" para "Zonas Econômicas Especiais"); I01.9#3 ("metaphor" para "metáfora"); F07.2#5 ("pressão atmosférica"); I02.3#1 ("parecer com" para "puxar a (parecer com)").
- **"Não lembrei" e devia ser "Quase":** G10.5#5 ("exército e paramilitares").
- **"Quase" e devia ser "Não lembrei" (diz o contrário):** F01.5#7 ("não tem onda"); F01.5#5 ("absorve um fóton" para "emite um fóton"); I04.6#4 ("verbo com -ing" para "verbo puro").

## Rodada do corretor (01/01/2027, ramo `corretor-das-frases`)

Regras em `app/src/logica/equivalencias.ts` (número, símbolo, unidade, sigla, sinônimo que vale em qualquer frase, palavras contrárias) e `notaFrase.ts`.

| conjunto | medida | antes | depois |
|---|---|---|---|
| 960 desta pasta | certas com "Lembrei" | 422 de 480 | 450 |
| | certas com "Não lembrei" | 2 | 0 |
| | erradas com "Lembrei" | 11 de 480 | 5 |
| prova cega 1 (`respostas-cegas.json`), aberta com a regra fechada | certas com "Lembrei" | 4 de 100 | 8 |
| | certas com "Não lembrei" | 40 | 34 |
| | erradas com "Lembrei" | 0 de 100 | 0 |
| prova cega 2, frases novas, aberta com a regra final fechada | certas com "Lembrei" | 4 de 100 | 3 |
| | certas com "Não lembrei" | 32 | 28 |
| | erradas com "Lembrei" | 0 de 100 | 0 |

A prova 1 serviu depois para ampliar os sinônimos: hoje dá 15 e 23, mas esse número não é mais cego. Na prova 2 só se corrigiu um defeito (o apóstrofo de "r'i"), e a certa perdida voltou: 4 e 28.

**O que não resolve:** resposta certa reescrita com outras palavras ("ajuda a indústria a crescer", para "favorecer a industrialização"). Comparar palavras não alcança isso; mais sinônimos ajudam pouco (a prova 2 mostra).

Casos desta página que continuam: F07.2#5 ("a pressão do ar" e "pressão atmosférica", para "o ar", recebem "Quase": só serviria a uma frase) e I04.6#4 ("verbo com -ing", para "verbo puro", recebe "Quase": o site não sabe que é o contrário).

Erradas que ainda recebem "Lembrei" (5): F03.5/10/2, G05.3/10/1, F09.6/6/0, F10.3/2/0 e I04.2/5/0.
