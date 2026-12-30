# Comece pelas seis circuladas (`ideia-seis-circuladas`)

Roteiro feito em 30/12/2026 pela coordenação, depois que outro agente tentou derrubar a ideia com dados do banco. **Só vai ao site com o Aprovo do dono.** Sessão: Ateliê — correções visuais.

As imagens da maquete estão nesta pasta: `seis-circuladas-hoje.webp`, `seis-circuladas-depois.webp`, `seis-circuladas-depois-noite.webp`, `seis-circuladas-refeitas.webp`. A maquete mostra a ideia; o desenho final é construído de novo pela sessão, dentro do sistema de design.

## Título na página
Comece pelas seis circuladas

## Texto na página
No fim do simulado, a caneta circula as seis questões mais fáceis que o aluno não acertou, e ele começa por elas. O botão "Refazer erradas" passa a abrir seis por vez, em vez das 38 juntas.

## Telas e medidas
UMA proposta, só computador: 1440 × 900 e 1366 × 768, claro e escuro.

ANTES: o resultado do simulado como está no ar. Em 1366 × 768 a grade só começa a 656 px do alto, e o botão "Refazer erradas" fica a 1.045 px, fora da tela. Foto: a imagem correspondente nesta pasta.

DEPOIS, foto principal: a mesma tela com as seis circuladas.
DEPOIS, segunda foto: a mesma tela com as seis refeitas e as próximas seis circuladas.
VÍDEO (mp4, 12 s, sem botões desenhados). No fim, só "Assistir de novo".

MAQUETE JÁ TESTADA sobre o site no ar. É ponto de partida, não é código para o site. Pasta (arquivos nesta pasta) r2-1440-claro-novo.png, r2-1366-escuro-novo.png, r2-1440-claro-depois.png e o script r2.js. O progresso da aluna de teste está em (arquivos nesta pasta)

ORDEM DA TELA
1. Cartão do resultado, igual ao de hoje, sem a frase de baixo.
2. Título e botão numa linha só.
3. Grade.
4. "Por matéria", que desce para baixo da grade.
5. Pé: "Ir para a revisão" e "Outro simulado", os dois claros. O "Refazer erradas" sai do pé.

MEDIDAS
- Título: Inter Tight 800, 28 px. Frase de apoio: 15 px, lapis, 4 px abaixo.
- À direita, na mesma linha: "Todas", "Só erros (38)" e o botão escuro "Refazer estas seis" (158 × 46 px).
- Grade: 18 casas por linha nas duas larguras, casa de 54 px de altura, 14 px entre linhas e 12 px entre colunas. Em 1366 vai de 402 a 728 px do alto e cabe inteira sem rolar.
- Casas fora do círculo: 42% de força. Voltam a 100% ao passar o mouse ou com o foco do teclado, e continuam abrindo a questão.
- Círculo: cor cad-caneta, traço de 3 px, passa 8 px dos lados e 6 px em cima e embaixo da casa. Cada um com giro diferente (−3°, 0° ou 3°). Nunca encosta na casa vizinha.

## Conteúdo da amostra
PROVA: ENEM 2023, 2º dia. As questões, os gabaritos e os níveis são reais. As respostas são de uma aluna de teste, sorteadas.

CARTÃO: anel "57%", "ENEM 2023 · 2º dia", "51 de 89 certas · 4:35:00 · 27 de dezembro". Sai a frase "Selecione uma questão para ver a imagem da prova e o gabarito. A resolução comentada entra depois de aprovada pela banca do Aprendice." Ela está errada: 97% das questões já têm resolução.

LINHA DO TÍTULO
- "Comece pelas seis circuladas"
- "As mais fáceis que você não acertou."
- Botão: "Refazer estas seis"

AS SEIS CIRCULADAS (número na grade, id, nível, marcou, certa)
- 38 · Pb60a2553 · Física · nível 2 · A · C
- 40 · P836e9871 · Química · nível 2 · A · D
- 47 · P3a8c16e0 · Matemática · nível 3 · D · C
- 72 · Pf53c2a0f · Matemática · nível 3 · E · D
- 79 · P87fcfa16 · Matemática · nível 3 · B · D
- 89 · Pc20f3ce4 · Matemática · nível 2 · E · C
A casa 74 é a anulada e continua com "Anulada".

QUESTÃO QUE ABRE NO VÍDEO: a 38, Pb60a2553, com o texto que o site já mostra. "(ENEM 2023) É comum em viagens de avião sermos solicitados a desligar aparelhos cujo funcionamento envolva a emissão ou a recepção de ondas eletromagnéticas, como celulares. A justificativa dada para esse procedimento é, entre outras coisas, a necessidade de eliminar fontes de sinais eletromagnéticos que possam interferir nas comunicações, via rádio, dos pilotos com a torre de controle. Essa interferência poderá ocorrer somente se as ondas emitidas pelo celular e as recebidas pelo rádio do avião"
A forem ambas audíveis. · B tiverem a mesma potência. · C tiverem a mesma frequência. · D tiverem a mesma intensidade. · E propagarem-se com velocidades diferentes.

Barra de cima: "ENEM 2023 · 2º dia" e "1 de 6". O quadradinho ao lado de "Física" mostra 38, o mesmo número do círculo. Sem relógio, sem "Folha de respostas" e sem "Entregar".

Correção da 38, como hoje: "Alternativa C: a interferência só ocorre se as ondas do celular e as do rádio do avião tiverem a mesma frequência."

SEGUNDA FOTO, DEPOIS DE REFAZER AS SEIS
- 38 C, 40 D, 47 C, 72 D, 79 D e 89 C ficam verdes, em força cheia, com um ✓ verde pequeno (18 px) no canto.
- Título: "Agora, as próximas seis". Sem frase de apoio. Botão: "Refazer estas seis".
- Novas circuladas: 24 (Pd22d9f82, D), 43 (Pf43be6fe, D), 53 (P9a23e1e1, E), 60 (Pe3c27b4b, E), 65 (P97522f3d, A) e 86 (P28aa8dfc, C).
- O 57% e o "Por matéria" não mudam: são o resultado do dia da prova.

## Passo a passo e vídeo
O QUE O ALUNO FAZ: em vez de encarar 38 questões ou desistir, clica uma vez e refaz seis que já estavam ao alcance dele, com a correção depois de cada uma.

VÍDEO DE 12 s
- 0,0 s: resultado aberto, com título e botão já no lugar e a grade inteira em cor cheia.
- 0,8 a 1,1 s: as casas que não são as seis apagam para 42%.
- 1,1 a 2,3 s: a caneta circula 38, 40, 47, 72, 79 e 89, nessa ordem, 0,2 s cada uma.
- 2,3 a 4,5 s: tudo parado.
- 4,5 s: o cursor clica em "Refazer estas seis". A questão 38 abre direto, com "1 de 6". Não aparece a tela de escolher modo e relógio.
- 6,0 s: escolhe C. 6,6 s: confirma, e o C fica verde.
- 7,8 s: corte para o resultado, já com as seis refeitas.
- 7,8 a 8,8 s: as seis casas ficam verdes uma a uma, com a letra nova e o ✓.
- 8,8 a 10,0 s: a caneta circula as próximas seis, 24, 43, 53, 60, 65 e 86, e o título vira "Agora, as próximas seis".
- 10,0 a 12,0 s: parada. Fim, com "Assistir de novo".

NO SITE, a caneta desenha só na primeira vez que o resultado abre. Nas voltas, os círculos já estão prontos. "Reduzir movimento" ligado: tudo aparece pronto.

## Referências
Vistas hoje; aproveitar só estrutura e comportamento.
- 21st, Seat Picker: https://21st.dev/@infiniterraetincelle/components/seat-picker. Mapa de lugares numerados: os escolhidos saltam porque os outros são claros, e o botão da ação fica ao lado do mapa.
- 21st, Booking Calendar: https://21st.dev/@infiniterraetincelle/components/booking-calendar. O que não interessa agora fica apagado no lugar dele, sem sumir.
- 21st, Annotated Text: https://21st.dev/@iamtoribryan/components/annotated-text. O traço do círculo à mão.
- Web, Inep, "Entenda a sua nota no Enem", páginas 17 e 18: https://download.inep.gov.br/educacao_basica/enem/guia_participante/2013/guia_do_participante_notas.pdf. Com os mesmos 5 acertos em 10, quem acertou as fáceis ficou com 480 e quem acertou as difíceis, com 310. É a razão da ideia e não vai escrita na tela.

## Não fazer
- Não criar bloco, cartão nem tela nova.
- Não deixar dois botões de refazer: ele mandou "deixe apenas ''refazer erradas''" (02/12). "Refazer estas seis" fica no lugar dele.
- Não escrever pontos, nota estimada, TRI, porcentagem nova nem "nível 2".
- Não chamar as questões só de "fáceis": é sempre "as mais fáceis que você não acertou".
- Não circular com linha certinha de computador nem repetir o mesmo desenho seis vezes.
- Não apagar as outras casas a ponto de não se ler a letra, nem tirar o verde e o rosa delas.
- Não mudar o 57%, o "51 de 89" nem o "Por matéria" depois de refazer.
- Não mostrar "1 de 7" nem "Anulada" no refazer. Hoje a anulada entra na conta: vi "Questão 1 de 7" para seis questões.
- Não pôr seta, legenda nem explicação ao lado dos círculos.

## Prova de sim ou não
Mostrar a foto principal em 1366 × 768 por 3 segundos a quem não viu a ideia e perguntar: "por onde esse aluno começa e onde ele clica?". SIM se a pessoa responder "pelas circuladas" e apontar "Refazer estas seis", e se os seis círculos e o botão estiverem inteiros na tela, sem rolar e sem encostar na casa vizinha. Qualquer outra resposta é NÃO.

Antes disso, rodar ferramentas/visual/borrao.cjs: na tela desfocada têm de sobrar os seis círculos, o título e o botão.

## Regra de dados
COMO O SITE ESCOLHE AS SEIS (por programa)
1. Pega as questões erradas e as em branco daquele resultado. Anulada nunca entra.
2. Tira as que ele já refez.
3. Deixa para o fim as que ainda não têm resolução (842 das 26.665, em 415 provas).
4. Ordena do nível mais baixo ao mais alto. Empate: a dificuldade medida pelo Inep (tri.b), quando existe; depois, a ordem da prova.
5. Fica com as seis primeiras e mostra na ordem da prova.

NÍVEL: todas as 26.665 questões têm. No ENEM, vem da dificuldade medida pelo Inep. Nas outras provas, é o nível do Aprendice. No simulado por conteúdo, vale o campo "dif" do banco.

QUANDO NÃO HÁ
- Seis ou menos para refazer: nada a escolher. Sem círculo, sem casa apagada, título "Questões" e o botão "Refazer erradas", que abre todas elas.
- Errou de novo ao refazer: a casa continua rosa, sem círculo, e vai para o fim da fila.
- Acertou tudo: a tela de hoje, sem botão de refazer.

O QUE FICA GUARDADO: o site já guarda cada refazer ligado ao simulado de origem; daí sai quais já foram refeitas. O formato do progresso não muda.

PARA QUEM PROGRAMAR, DEPOIS DO APROVO
- Os erros da prova inteira hoje não entram na revisão (função finaliza, em SimuladoExec.tsx). Entram só as seis refeitas, nunca as 38 de uma vez.
- As seis existem no banco das matérias com o mesmo id (conferido).

