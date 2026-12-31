# atelie-entrega-2 (31/12/2026)

Pedido da coordenação depois de `resposta-antes-da-hora`: três rótulos que entregavam a resposta (só nos casos que entregam) e quatro erros nos
slides da revisão. Contagens por programa no conteúdo montado; "antes" é o que está no ar. Telas em `telas/`.

| O quê | Antes | Depois |
|---|---|---|
| "Revise seus erros": nome do conteúdo que traz a certa e nenhuma outra | 236 questões | a fonte no lugar (tela e leitor de tela) |
| Lista do conteúdo e marcadas: conceito que traz a certa, na questão que volta | 3.005 questões | a fonte no lugar, enquanto ela está na fila |
| Flashcards: pé da sessão de um tema que diz a resposta de um cartão | 13 temas, 15 cartões | o nome da matéria, a rodada inteira |
| Fonte do slide cortada dentro do parêntese | 205 de 3.308 slides | 0 |
| Nome do livro na frente de fonte que não é dele | 55 slides | 0 |
| Fonte à vista cortada com reticências | 266 | 36 (só quando a primeira, sozinha, não cabe) |
| Rótulo da imagem | 36 de 203 mudaram: 5 fotos saíam como "Pintura"; 28 pinturas, gravuras, desenhos e iluminuras, como "Foto"; 3 imagens, como "Mapa" | um rótulo só por imagem; na dúvida, "Imagem" |
| Etiqueta "Gráfico" sem gráfico na tela | 268 slides (todas as matérias) | 0 |
| Nome da matéria quebrado em coluna na barra da questão | 8 temas de Filosofia e Sociologia em 1280, 1 em 1366 (varia com o nível da questão) | 0 |
| Endereço da fonte escrito cru, sem link | 4 slides | 0 |
| "Acertou com dica; acertou com dica" no leitor de tela de "Revise seus erros" | toda questão que entrou por dica | uma vez só |

## O critério de "traz a certa"

Está em `app/scripts/entrega.py`: a alternativa certa tem 3 em cada 4 palavras dentro do rótulo, e as outras no máximo metade. Contam como a mesma
palavra o plural, o gênero e -ismo/-ista ("Realismo" e "realista"). Controle: com uma alternativa errada no lugar da certa, o mesmo teste bate 92 vezes
no nome e 93 no conceito, somando as três ou quatro erradas de cada questão.

- Lidas 25.718 das 27.030 questões no ar. As outras 1.312 não têm todas as alternativas no texto (só na imagem, em fórmula ou fora de ordem) e ficam
  como estão.
- Não vê tradução: em Inglês, o conceito "admirar" entrega "admire", e o programa só pega quando as palavras começam igual.
- Revisão > Questões (`?aba=questoes`), endereço antigo a que nenhum link leva, ainda mostra o nome do tema.

## Para as sessões de conteúdo: anotação de produção na fonte do slide

O código tira "fonte externa:", "fora do livro:" e "sem base nas fichas" do começo. Sobram estas (60), que o aluno ainda lê na fonte ou em
"Outras fontes". Outras 84 fontes dizem "avisos", que é o nome de uma parte da ficha, não do livro.

- B01.1, slide 4: L2-F1-C06 p. 10 (gráfico conferido na ficha)
- B01.4, slide 3: L1-F1-C05 p. 98–99 (no corte da POMC, MSH sem número de aminoácidos, conforme o ponto [conferir] 2 da ficha)
- B01.4, slide 8: L1-F1-C05 p. 97–98 (ponto [conferir] 5 da ficha) e comp. 24 (UEPG 2018, item 04 falso)
- B01.6, slide 1: L2-F1-C08 p. 62 e 65 (pontos [conferir] da ficha)
- B01.6, slide 6: fuso na mitose e na meiose (ponto [conferir] 7 da ficha)
- B04.3, slide 6: conta conferida em Python
- B04.3, slide 7: contas conferidas em Python
- B04.5, slide 3: L2-F1-C09, exercícios ENEM 2018 (p53) e Acafe 2018 sem uso de gabarito
- L01.4, slide 1: FIL-L1-F1-C02 p. 19 (a corda é acréscimo, fora do livro)
- L03.1, slide 1: fato histórico fora do livro: Lei nº 3.353 (Lei Áurea), de 13/05/1888 (Câmara dos Deputados, publicação original) e Câmara dos Deputados, Consultoria Legislativa, ‘mais de 300 anos’ de trabalho escravo
- L03.2, slide 2: datas fora do livro: Stanford Encyclopedia of Philosophy, verbete Aristotle (384 a.C., Estagira – 322 a.C., Cálcis)
- L03.2, slide 9: FIL-L1-F1-C05 (O que as provas cobram; gabaritos conferidos no livro)
- L03.3, slide 4: ano da obra fora do livro: Britannica, ‘Fundamental Principles of the Metaphysics of Morals’ (Grundlegung, 1785)
- L03.3, slide 9: FIL-L1-F1-C10 (O que as provas cobram; gabaritos conferidos no livro)
- L03.4, slide 9: FIL-L1-F1-C10 (O que as provas cobram; gabaritos conferidos no livro)
- L03.5, slide 9: FIL-L1-F1-C14 (O que as provas cobram; gabaritos conferidos no livro)
- L04.2, slide 8: FIL-L1-F1-C12 p. 146 (Avisos da ficha: rótulos trocados no livro)
- L04.4, slide 3: tabelas conferidas em Python
- L04.4, slide 4: tabelas conferidas em Python
- L04.4, slide 5: tabelas conferidas em Python
- L04.4, slide 6: validade das quatro formas conferida em Python
- L04.4, slide 7: equivalência conferida em Python
- L04.4, slide 10: tabelas conferidas em Python
- L05.1, slide 9: FIL-L1-F1-C08 (O que as provas cobram; gabaritos conferidos no livro)
- L05.2, slide 8: FIL-L1-F1-C10 (O que as provas cobram; gabaritos conferidos no livro)
- L05.3, slide 9: FIL-L1-F1-C10 e FIL-L1-F1-C14 (exercícios; gabaritos conferidos no livro)
- L05.4, slide 9: FIL-L1-F1-C10 (O que as provas cobram; gabaritos conferidos no livro)
- L05.6, slide 9: FIL-L1-F1-C13 (O que as provas cobram; gabaritos conferidos no livro)
- L05.7, slide 9: FIL-L1-F1-C14 e SOC-L1-F1-C07 (O que as provas cobram; gabaritos conferidos no livro)
- S01.2, slide 8: SOC-L1-F1-C12, SOC-L1-F1-C14, SOC-L1-F1-C16, SOC-L1-F1-C17 (O que as provas cobram; contagem refeita na lente A)
- S01.5, slide 3: SOC-L1-F1-C02 p. 22–23 (Decreto 3.551/2000 conferido fora do livro)
- S01.5, slide 5: SOC-L1-F1-C02 p. 22–24 (datas de 1937 e 2000 conferidas fora do livro)
- S02.4, slide 5: caput conferido na lente A2 (LegJur, redação vigente)
- S03.4, slide 3: detalhes de Ford fora do livro (ver pendências)
- S03.4, slide 4: detalhes fora do livro (ver pendências)
- S05.2, slide 3: definições de forma, sistema e regime fora do livro (conceitos de Ciência Política)
- S05.3, slide 1: data de promulgação fora do livro
- S05.3, slide 4: art. 14 da CF fora do livro
- S05.5, slide 6: art. 144 da CF/1988 (fora do livro)
- S05.6, slide 6: Gramsci fora do livro
- S05.6, slide 9: Gramsci e Althusser fora do livro
- S06.2, slide 3: correntes fora do livro
- S06.3, slide 2: Lei de Terras fora do livro: Lei nº 601, de 18/9/1850, art. 1º (terras devolutas só por compra)
- S06.3, slide 3: demais marcos fora do livro, conferidos: Contestado (1912–1916)
- S06.3, slide 6: CF/1988 fora do livro
- S06.3, slide 9: marcos fora do livro
- S06.5, slide 5: Chico Mendes fora do livro: líder seringueiro, assassinado em 22/12/1988 em Xapuri (AC)
- S06.6, slide 1: tarifa de R$ 3,00 para R$ 3,20 em ônibus, metrô e trem de São Paulo (fora do livro)
- S06.6, slide 3: datas fora do livro, conferidas: Tunísia, 17/12/2010
- G05.4, slide 5: MapBiomas, fichas do Cerrado da Coleção 9 (70,1% nativo em 1985; 50,9% em 2023)
- G09.2, slide 4: demais traços: sistema Toyota de produção (Taiichi Ohno), conhecimento consolidado, sem base nos livros recebidos
- G09.3, slide 6: termos deseconomias de aglomeração e guerra fiscal: conceitos consolidados de geografia econômica, sem base nos livros recebidos
- G10.4, slide 3: GEO-L3-F2-C07 p. 88–90 (anos de Comecon e Pacto de Varsóvia fora do livro)
- H04.6, slide 4: HIS-L2-F1-C07 p. 79 (o livro data ‘entre 1840 e 1850’; Ibicaba, 1847, conferido na ficha)
- H04.7, slide 3: apresamento do Marquês de Olinda acrescentado (ficha: o livro não o cita)
- H04.9, slide 6: Guarda Negra: libertos e capoeiras que defendiam a princesa Isabel e o Terceiro Reinado (glossário da ficha C07; ‘Black Guard (Brazil)’, com Kraay 2016 e Daniel 2010)
- H07.3, slide 6: revolução permanente: o Estado operário não sobreviveria sem revoluções em outros países (ficha p. 151; Wikipedia, 'Permanent revolution')
- I01.9, slide 3: ING-L2-F1-C16 p. 99–101 (estrutura e métrica corrigidas conforme os Avisos da ficha)
- I03.4, slide 1: alturas fora do livro: Everest 8 848,86 m, medição conjunta Nepal–China de 2020 (Kathmandu Post, 08/12/2020: https://kathmandupost.com/national/2020/12/08/it-s-official-mount-everest-is-8-848-86-metres-tall)
- I03.5, slide 1: o roubo de 21/08/1911 está fora do livro: PBS, Secrets of the Dead (https://www.pbs.org/wnet/secrets/mona-lisa-mystery-theft-mona-lisa-louvre/1769)
