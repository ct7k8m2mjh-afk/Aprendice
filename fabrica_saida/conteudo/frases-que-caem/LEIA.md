# Frases que caem: o que o slide manda completar de memória é o que a prova cobra? (31/12/2026)

Critério e palavras do dono em `CRITERIO.md`. Conteúdo com menos de 10 questões no ar aceita questão de outro conteúdo do mesmo tema; com 10 ou mais, só as dele (coordenação, 31/12/2026; está no teste). Medidor: `ferramentas/revisao/frases_que_caem.py`. Trava: `app/src/testes/frasesQueCaem.test.ts`.

## Seis travas da frase nova (coordenação, 31/12/2026)
1. A frase se confere no texto que o aluno lê (o do slide ou, no "Para levar", os do conteúdo), nunca no roteiro da animação, e não o contradiz (01/01/2027).
   A lacuna tem de ser quase do tamanho da pista: se o ":" passa de 55% da frase, o site corta a pista no meio.
2. Nada de regra sem exceção quando o banco tem a exceção.
3. A pista pergunta uma coisa só.
4. No "Para levar", uma linha não entrega a resposta da seguinte.
5. A questão citada vale quando a frase é o motivo da alternativa certa. Em questão de "incorreta" ou "exceto", vale também quando a frase mostra que uma das afirmações é verdadeira.
6. A pista, lida sozinha, é um rótulo ou uma pergunta inteira: não termina em verbo nem em preposição. O teste confere isso no corte que o site faz (`lacuna()`).

## Biologia, lida frase por frase (191 frases, 27 conteúdos, todas as questões de cada um)
| | cai | cai de outro jeito | não cai |
|---|---|---|---|
| antes | 121 | 45 | 25 |

64 frases trocadas, cada uma com questão real que a justifica; 7 ficaram, porque o slide inteiro trata do que não cai no conteúdo:
B01.6#2, B02.4#3, B04.1#5, B04.2#4, B04.5#3, B09.1#2 e B11.3#2. Tudo em `bio.json` e, para o site, em `docs/revisao/bio/justificativas.json`.

<!-- lidas -->
## Matérias lidas frase por frase

| matéria | frases | cai | cai de outro jeito | não cai | trocadas | slide inteiro não cai (# conta do 0) |
|---|---|---|---|---|---|---|
| Biologia | 191 | 121 | 45 | 25 | 103 | B01.6#2, B02.4#3, B04.1#5, B04.2#4, B04.5#3, B09.1#2, B11.3#2 |
| Inglês | 186 | 82 | 65 | 39 | 103 | I01.4#2, I01.9#2, I02.1#4, I03.5#4, I04.1#3, I04.4#3, I04.5#3, I04.6#4 |
| História | 408 | 243 | 119 | 46 | 170 | H01.4#5, H01.6#2, H01.8#4, H02.9#4, H03.3#4, H03.4#1, H03.5#2, H03.7#3, H03.9#3, H04.1#4, H04.4#1, H04.5#3, H05.4#5, H05.5#1, H05.7#3, H05.7#5, H06.1#2, H06.9#5, H07.7#1, H07.7#2, H07.7#4, H07.7#5 |
| Geografia | 410 | 220 | 122 | 68 | 184 | G03.4#5, G03.4#9:2, G05.2#3, G05.2#4, G05.4#2, G05.4#5, G06.4#3, G06.5#4, G06.6#3, G07.2#5, G07.3#4, G07.3#5, G08.2#3, G08.5#3, G08.5#5, G08.6#5, G09.1#2, G09.6#5, G10.5#5, G10.6#5, G10.7#4, G10.8#1, G10.8#5, G11.5#1, G11.5#4, G11.5#9:1, G11.5#9:2, G11.7#1, G11.7#2, G12.3#1, G12.6#3, G12.6#5 |
| Física | 383 | 296 | 56 | 31 | 103 | F01.1#1, F01.1#3, F01.2#6, F03.3#4, F06.1#1, F08.1#2, F09.7#6, F10.5#3, F10.7#3 |
| Filosofia e Sociologia | 606 | 355 | 159 | 92 | 222 | L01.2#3, L01.2#4, L01.4#2, L01.4#4, L01.5#4, L02.2#3, L03.1#3, L03.4#3, L04.4#1, L05.3#2, L05.5#4, L05.6#2, L05.7#4, L06.1#2, L06.3#2, L06.6#1, L06.6#2, L06.6#3, L06.6#4, L06.6#5, L06.6#9:0, L06.6#9:1, L06.6#9:2, L07.1#3, L07.1#9:2, L07.3#9:2, L07.4#4, L08.1#4, L08.1#8:2, L08.4#1, L08.4#2, L08.4#4, L08.4#5, L08.4#9:0, L08.4#9:1, L08.4#9:2, S01.3#3, S01.3#4, S01.4#3, S01.4#8:2, S02.3#3, S02.3#4, S02.3#8:2, S03.6#1, S03.6#2, S04.1#3, S04.2#9:2, S05.1#4, S06.1#4, S06.2#4, S06.2#9:1, S06.3#1, S06.4#3, S06.6#4, S07.1#4, S07.3#2, S07.5#3, S08.4#2 |

Cada matéria tem o seu `<m>.json` (antes, nova, questões, porquê, fonte) e as lentes em `<m>/`.
<!-- /lidas -->

## Pistas abertas (as 127 notas do Ateliê, 01/01/2027)
Lista: `docs/revisao-site/atelie/entrega-6/pistas-abertas.md` (nela o slide conta a partir de 1; aqui, de 0). 45 já tinham caído com as trocas
acima. Das 82 que sobravam, 73 ganharam pista nova, com o mesmo fato e as mesmas questões que a sustentam; passaram por leitura às cegas e por
lente de fatos (`pistas-abertas/<m>.json`). 9 ficaram: 8 em slide que não cai (B02.4#3, G08.2#3, G08.5#3, H03.3#4, H05.7#3, L02.2#3, L06.6#9:1,
S01.3#4) e S06.3#8:2, cuja questão citada (P03acc0c2) trata do direito à moradia, não da função social da propriedade.
Na segunda leitura, 22 das 73 mudaram de novo (`segunda_leitura` em `pistas-abertas/<m>.json`): 10 pediam o que só o roteiro dizia.

## Resposta que o slide não diz (01/01/2027)
Busca por programa nas 2.184 frases: em 110, nenhuma palavra importante da resposta está no texto do slide (nem nos do conteúdo, no "Para
levar"). As 110 foram lidas: 75 dizem o mesmo com outras palavras e ficam; 35 pediam o que o aluno não lê e ganharam frase tirada do texto,
conferida por outro professor, que devolveu 18 (todas refeitas). Depois, as 464 com menos
da metade das palavras no texto: 110 já tinham sido lidas ou refeitas (as sem nenhuma palavra) e as outras 354 foram lidas uma a uma; 53 pediam o
que o aluno não lê e ganharam frase nova. Dois professores que não escreveram leram a versão final das 53 e das 18 refeitas antes, e devolveram 20
(8 pela frase, 12 só pelo motivo); tudo o que mudou foi relido pelo outro. Nas 18, três mudaram de novo: B02.1#9:2, H02.5#5 e L07.4#4.

## A primeira medida (31/12/2026, antes da leitura)
Química, Matemática e Português não têm slides, e por isso nenhuma frase pedida.

| matéria | frases | programa: cai | outro jeito | não cai | lidas às cegas: cai | outro jeito | não cai |
|---|---|---|---|---|---|---|---|
| Física | 383 | 292 | 68 | 23 | 11 | 4 | 1 |
| Filosofia e Sociologia | 606 | 170 | 256 | 180 | 11 | 3 | 2 |
| Geografia | 410 | 220 | 153 | 37 | 11 | 2 | 3 |
| História | 408 | 161 | 189 | 58 | 8 | 4 | 4 |
| Inglês | 186 | 71 | 69 | 46 | 2 | 7 | 7 |

**Quanto vale o programa.** Ele compara palavras. Os limites saíram de 231 frases lidas; nas 40 da amostra B, que não entraram no ajuste,
ele diz o mesmo que o leitor sobre cair ou não em 29, e acerta o grupo exato em 24. Serve para saber por onde começar, não para trocar
frase sem ler. Em Filosofia e Sociologia ele é severo demais (o leitor achou que 11 de 16 caem). Nas 80 lidas, 43 caem, 20 caem de outro jeito
e 17 não caem. São 16 por matéria: dá a ordem de grandeza, não o número exato.
Os leitores das amostras viram o que cada questão mede e a alternativa certa, não as erradas, e até 60 questões por conteúdo.

`medida.json` é a do programa depois da troca (Biologia era 129 / 48 / 14 e passou a 166 / 20 / 5).

## Achado ao lado, não mexido
Em 346 das 1.167 frases de conceito, pelo menos 60% das palavras da lacuna já estão no texto do próprio slide, que fica à vista em cima dela.
