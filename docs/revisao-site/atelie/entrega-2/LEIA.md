# atelie-entrega-2 (31/12/2026)

Pedido da coordenação depois de `resposta-antes-da-hora`: três rótulos que entregavam a resposta (só nos casos que entregam) e quatro erros nos
slides da revisão. Contagens por programa no conteúdo montado; "antes" é o ramo do site.

| O quê | Antes | Depois |
|---|---|---|
| "Revise seus erros": nome do conteúdo que traz a certa e nenhuma outra | 223 questões | a fonte no lugar (tela e leitor de tela) |
| Lista do conteúdo e marcadas: conceito que traz a certa, na questão que volta | 2.902 questões | a fonte no lugar, enquanto ela está na fila |
| Flashcards: pé da sessão de um tema que diz a resposta de um cartão | 13 temas, 15 cartões | o nome da matéria, a rodada inteira |
| Fonte do slide cortada dentro do parêntese | 205 de 3.308 slides | 0 |
| Nome do livro na frente de fonte que não é dele | 55 slides | 0 |
| Fonte à vista cortada com reticências | 266 | 36 (só quando a primeira, sozinha, não cabe) |
| Rótulo da imagem errado | 39 de 203: 5 fotos saíam como "Pintura"; 31 pinturas, desenhos, iluminuras e retratos, como "Foto"; 3 imagens, como "Mapa" | pelo que a descrição diz que a imagem é; na dúvida, "Imagem" |
| Etiqueta "Gráfico" sem gráfico na tela | 268 slides (todas as matérias) | 0 |
| Nome da matéria quebrado em coluna na barra da questão | 8 temas em 1280, 1 em 1366 | 0 |

O critério de "traz a certa" está em `app/scripts/entrega.py`: a alternativa certa tem 3 em cada 4 palavras dentro do rótulo, e as outras no máximo
metade. Foi lido em 25.957 das 27.032 questões no ar; as outras só têm as alternativas na imagem. Controle: o mesmo teste com uma alternativa errada no
lugar da certa bate 84 vezes no nome (somando três ou quatro erradas por questão) e 92 no conceito.

## Para as sessões de conteúdo: anotação de produção na fonte do slide

O código tira "fonte externa:", "fora do livro:" e "sem base nas fichas". Sobram estas, que o aluno ainda lê em "Outras fontes":

- B04.3, slide 6: conta conferida em Python
- B04.3, slide 7: contas conferidas em Python
- B04.5, slide 3: L2-F1-C09, exercícios ENEM 2018 (p53) e Acafe 2018 sem uso de gabarito
- L01.4, slide 1: FIL-L1-F1-C02 p. 19 (a corda é acréscimo, fora do livro)
- L03.1, slide 1: fato histórico fora do livro: Lei nº 3.353 (Lei Áurea), de 13/05/1888 (Câmara dos Deputados, publicação original) e Câmara dos Deputados, Consultoria Legislativa, ‘mais de 300 anos’ de trabalho escravo
- L03.2, slide 2: datas fora do livro: Stanford Encyclopedia of Philosophy, verbete Aristotle (384 a.C., Estagira – 322 a.C., Cálcis)
- L03.2, slide 9: gabaritos conferidos no livro)
- L03.3, slide 4: ano da obra fora do livro: Britannica, ‘Fundamental Principles of the Metaphysics of Morals’ (Grundlegung, 1785)
- L03.3, slide 9: gabaritos conferidos no livro)
- L03.4, slide 9: gabaritos conferidos no livro)
- L03.5, slide 9: gabaritos conferidos no livro)
- L04.4, slide 3: tabelas conferidas em Python
- L04.4, slide 4: tabelas conferidas em Python
- L04.4, slide 5: tabelas conferidas em Python
- L04.4, slide 6: validade das quatro formas conferida em Python
- L04.4, slide 7: equivalência conferida em Python
- L04.4, slide 10: tabelas conferidas em Python
- L05.1, slide 9: gabaritos conferidos no livro)
- L05.2, slide 8: gabaritos conferidos no livro)
- L05.3, slide 9: gabaritos conferidos no livro)
- L05.4, slide 9: gabaritos conferidos no livro)
- L05.6, slide 9: gabaritos conferidos no livro)
- L05.7, slide 9: gabaritos conferidos no livro)
- S01.2, slide 8: contagem refeita na lente A)
- S01.4, slide 7: conferido fora do livro: Constituição de 1824, art. 5º (religião católica oficial)
- S01.5, slide 3: SOC-L1-F1-C02 p. 22–23 (Decreto 3.551/2000 conferido fora do livro)
- S01.5, slide 5: SOC-L1-F1-C02 p. 22–24 (datas de 1937 e 2000 conferidas fora do livro)
- S02.4, slide 5: caput conferido na lente A2 (LegJur, redação vigente)
- S03.4, slide 3: detalhes de Ford fora do livro (ver pendências)
- S03.4, slide 4: detalhes fora do livro (ver pendências)
- S04.6, slide 10: fora do livro (ver pendências)
- S05.2, slide 3: definições de forma, sistema e regime fora do livro (conceitos de Ciência Política)
- S05.3, slide 1: data de promulgação fora do livro
- S05.3, slide 4: art. 14 da CF fora do livro
- S05.5, slide 6: art. 144 da CF/1988 (fora do livro)
- S05.6, slide 4: fora do livro (o livro não traz Gramsci): Gramsci (1891–1937), preso pelo fascismo em 1926, Cadernos do cárcere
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
- G09.2, slide 2: sem base nos livros recebidos
- G09.2, slide 4: demais traços: sistema Toyota de produção (Taiichi Ohno), conhecimento consolidado, sem base nos livros recebidos
- G09.3, slide 6: termos deseconomias de aglomeração e guerra fiscal: conceitos consolidados de geografia econômica, sem base nos livros recebidos
- G10.4, slide 3: GEO-L3-F2-C07 p. 88–90 (anos de Comecon e Pacto de Varsóvia fora do livro)
- G11.1, slide 2: sem base nas fichas
- G11.6, slide 4: sem base nas fichas (ver pendências)
- G11.6, slide 5: sem base nas fichas (ver pendências)
- I03.4, slide 1: alturas fora do livro: Everest 8 848,86 m, medição conjunta Nepal–China de 2020 (Kathmandu Post, 08/12/2020: https://kathmandupost.com/national/2020/12/08/it-s-official-mount-everest-is-8-848-86-metres-tall)
- I03.5, slide 1: o roubo de 21/08/1911 está fora do livro: PBS, Secrets of the Dead (https://www.pbs.org/wnet/secrets/mona-lisa-mystery-theft-mona-lisa-louvre/1769)
