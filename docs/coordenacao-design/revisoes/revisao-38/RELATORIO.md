# Revisão 38: abas Início e Simulados (29/12/2026)

Pedido do Aaron: "revisão pesada com testes para encontrar erros, botões que não estão suaves ao toque, possíveis erros de programação ou de visão", nas abas Início e Simulados.

O que foi revisado: as telas que estão nos artefatos (Início: `inicio/pro37.html`; Simulados: `simulados-mapa-r30.html`) e as duas páginas de artefato em si. Nada foi alterado, nem no artefato nem no site.

Como: cinco revisores independentes, cada um com um assunto, em 1440 e 1280 px, com mouse, teclado e toque simulado. Os defeitos graves e os médios principais foram repetidos depois, um a um, pela coordenação de design (pasta `conferencia/`).

Relatórios completos, com passos e medidas de cada defeito:
- `inicio-funcao.md`
- `inicio-toque-visual.md`
- `simulados-funcao.md`
- `simulados-toque-visual.md`
- `paginas-dos-artefatos.md`

As fotos citadas nesses relatórios ficaram na pasta temporária da sessão; as três principais estão em `conferencia/`.

## Limite desta revisão

Não havia iPad nem Safari: o toque foi simulado no Chromium. Por isso, "o botão responde ao dedo" foi medido forçando o estado de apertado e lendo as regras da tela, e os tempos de animação valem como indicação, não como número do iPad. O tema escuro da tela de Simulados não existe na prévia e não foi testado.

## Aba Início

### Graves
1. **O "x" de tirar a tarefa some com 3 ou 4 tarefas no plano.** Em 1440 fica todo fora do cartão; em 1280, com 4 tarefas, sobra uma lasca. Com o plano cheio o "Adicionar" também some, então não dá mais para mexer no plano. Conferido (foto `conferencia/inicio-plano-4-tarefas-sem-x.png`).
2. **"Marcar como feita" rouba o foco 1,5 s depois.** Quem marca uma tarefa e logo vai digitar em outro campo (meta, busca) perde o que digita: o cursor pula para o botão da tarefa seguinte. Conferido: digitei "120" na meta e ficou "1".

### Médios
3. **Toque duplo numa matéria põe no plano um tema que o aluno não escolheu.** O segundo toque cai no tema que aparece debaixo do dedo. O mesmo com o "x" (tira duas tarefas) e com Flashcards (abre e já volta). Conferido em Química, Biologia e Física.
4. **A passagem automática do plano não para no toque.** Só o mouse em cima pausa. No dedo, o cartão troca e o "Começar" passa a ser de outra tarefa; em certos instantes o toque marca como feita a tarefa errada. Conferido.
5. **Botões sem resposta ao dedo.** Não mudam nada enquanto o dedo está em cima: anos da prova, aba da prova e "+", botão verde do Continuar, "Mudar" e "Cancelar" da meta, "Matérias", pausar, "x", "Adicionar", itens do menu, busca do topo, perfil. "Começar", "Treinar" e os chips de prova respondem de estalo, sem suavidade. Os cartões de matéria e os temas (rodada 37) estão certos e servem de modelo.
6. **Efeito de mouse que pode ficar preso no iPad.** Cerca de 25 regras de "passar o mouse" valem também no toque: o cartão tocado fica levantado, a opção de meta fica verde, até tocar em outro lugar. Lido no código; não visto num iPad.
7. **Alvos pequenos para o dedo.** Anos da prova 82x42 com 4 px entre eles, itens do menu 38 px colados, "Cancelar" da data 64x28, perfil 32 px. A maioria dos botões tem 44 px, que viram 35 px no tamanho em que a tela aparece no artefato.
8. **Dia/Noite some em aparelho de toque.** Uma regra antiga esconde o botão quando o aparelho é de toque. Conferido.
9. **A data informada para uma prova aparece em todas.** Informar a data da Unesp e abrir o ENEM: a mesma data aparece como "sua data". Conferido.
10. **A tela pula.** Abrir Matemática desce tudo 54 px; buscar desce 62; no primeiro acesso, escolher a prova empurra 112 px de uma vez.
11. **A busca do topo não acha o que promete.** "enem", "fuvest", "flashcards", "revisão" dão "Nada encontrado".
12. **Foco de teclado perdido** depois de Continuar e voltar, Esc no perfil e no "+"; a outra aba de prova não se alcança pelo teclado; "Pular para o conteúdo" é invisível.
13. **A passagem automática corre por baixo da tela de destino**; na volta o cartão aberto já é outro.
14. **Voltar do navegador sai da tela; recarregar apaga prova, meta, plano e tema** (só o Continuar fica).
15. **Tema escuro:** "Boas-vindas ao Aprendice" e "Ver todas" ficam ilegíveis.
16. **Meta em 200 e "Ver todas" travam** (a cena 3D é montada dentro do toque). Indicação; confirmar no iPad.

### Leves (23)
Textos no singular ("92 de 1 questões", "Faltam 1"), "3 semanas" para 22 dias, estudo terminado continua em "Continue de onde parou", dois cartões da mesma matéria ficam iguais no plano, "Filosofia e Sociologia" encostada nas bordas em 1280, número da meta treme ao contar, menu lateral segura a rolagem, animações rodando com a tela parada, e outros. Lista completa nos dois relatórios do Início.

## Aba Simulados

### Graves
1. **Buscar "PUC-SP" e apertar Enter abre a PUC-Campinas.** Conferido.
2. **Ingresso de "Meus resultados" abre em corte seco.** A animação está escrita, mas a tela recria o ingresso a cada toque e ela nunca roda. O mesmo motivo faz chips e selos voltarem de estalo. Conferido.
3. **Botões sem resposta ao dedo.** 16 dos 28 tipos: selo de estado, estado do mapa, pino, matéria, quantidade, ingresso, trilha, sugestão da busca, menu e topo. Só teclas, chips e setas respondem. Conferido.
4. **Com o ENEM aberto, os selos dos estados ficam invisíveis mas continuam no teclado**; um Enter neles tira o aluno do ENEM sem ele ver por quê. Conferido. (Só afeta quem usa teclado.)

### Médios
5. **O voo do mapa perde quadros.** Medido sozinho, com a máquina livre: 37 quadros na ida e 28 na volta, contra 56 com a tela parada. O mapa é redesenhado inteiro a cada quadro. O revisor mediu pior (13 a 31) com a máquina ocupada.
6. **Toque perdido durante o voo.** Tocar na seta de voltar do cartão enquanto o mapa se move não faz nada; a seta do título funciona. Cada nível do mapa custa cerca de 1,2 s até o toque seguinte valer. Conferido.
7. **"Começar" foge do dedo ao trocar de ano.** Na UEA, de 2025 para 2024 o cartão encolhe e o botão sobe 212 px. Conferido.
8. **Ano 2027 em 15 instituições, e a Fuvest abre em 2027.** A regra é 2020 a 2026. O dado usa ano de ingresso nos vestibulares e ano de aplicação no ENEM. Conferido (foto `conferencia/simulados-fuvest-2027.png`).
9. **ENEM 2021 e 2022: "1º dia, 91 questões".** O dia é montado pela matéria da questão, não pelo número. Conferido.
10. **Ano com uma prova só esconde qual prova é.** UEA 2024 aparece como "a" prova e é só Conhecimentos Específicos de Biológicas (36 questões); Unifesp 2026 tem 25 questões, só Português e Inglês. Conferido.
11. **Buscar com o ano não acha nada** ("enem 2024", "fuvest 2025"). Conferido.
12. **Selos do mapa disputam o toque.** O do Paraná perde para o de Santa Catarina; Espírito Santo e Rio sem folga; Distrito Federal quase não se toca.
13. **Alvos de 44 a 52 px** viram 35 a 42 px no tamanho do artefato; menu e topo já abaixo de 44.
14. **"Meus resultados" quebra com dados diferentes do exemplo:** nota 0% mostra "NaN de 10"; com mais de 3 resultados o 4º não abre; prova com poucas matérias deixa a tela em branco; "Refazer as 1 erradas".
15. **"Começar", "Continuar", "Refazer" e "Escolher os conteúdos" só mostram uma frase** (é prévia). A escolha de conteúdos do simulado por conteúdo não existe ainda.
16. **Zoom de 125% no navegador cria rolagem lateral** e corta o cartão.
17. **UFT EaD 2022: 30 questões em 9 horas** (tempo copiado de outra prova).

### Leves (30)
Recado do rodapé sem transição, aviso de "Continuar" empurra a tela 63 px, "PUC Minas" quebra em duas linhas na busca, lista de edições da UEA cortada, PUC-SP em Sorocaba e UEG em Itumbiara no mapa, "provas do Mato Grosso", anos faltando sem explicação, recarregar apaga a escolha, e outros. Lista completa nos dois relatórios dos Simulados.

## As duas páginas de artefato

### Graves
1. **O comentário escrito depois de marcar a resposta não é gravado.** Só os botões Aprovo / Peço mudanças / Recuso e o "Salvar minha resposta" gravam; a caixa de texto não. Quem marca, escreve e não clica em Salvar perde o texto, e a página diz "Resposta salva". Nas duas páginas. Conferido no código.
2. **A página do Início é pesada demais.** 15 das 34 propostas carregam ao abrir, as antigas animam sem parar fora da tela e nada é descarregado: parada, ocupa 97% do processamento; depois de rolar tudo, 161 telas vivas. A dos Simulados está leve (0%). Estrutura conferida no código.
3. **O desenho 3D vira quadrado branco** depois de descer algumas propostas, às vezes na primeira. O navegador derruba o 3D mais antigo quando há telas demais vivas (foto `conferencia/artefato-3d-quadrado-branco.png`).

### Médios
4. "Peço mudanças" e "Recuso" são gravados sem o porquê.
5. Se o banco não responde, o aviso fica em "Salvando…" para sempre.
6. Depois de recarregar, a resposta demora 5 s para voltar e pode não voltar.
7. "Gerar minha resposta" ignora as rodadas novas.
8. Nos Simulados, o topo diz "ainda não salvo" depois de salvar.
9. "Tirar da página": o botão da proposta seguinte cai debaixo do dedo; toque duplo tira duas.
10. A barra fixa do Início ocupa até 23% da tela e cobre títulos.
11. "Claro / Escuro" do topo não muda as propostas novas.
12. "Só o antes" e voltar apaga o que foi montado na tela "depois".
13. Tocar num exemplo da rodada 36 muda o cartão Continuar das outras propostas (todas guardam no mesmo lugar). Conferido no código.
14. Com o dedo em cima do menu lateral da tela, a página não rola.
15. A tela "1440" nunca aparece em tamanho real: no iPad o texto de 15 px fica com 11,6 px; no "antes e depois" lado a lado, 5,7 px.
16. Rodada 36: tocar num exemplo joga a página 921 px para baixo.
17. 59 Tabs entre "Tirar da página" e a resposta da mesma proposta.

### Leves (16)
Sem resposta ao toque nos botões da moldura, título "Alterações simulado aron", resumo com "Aprovo" numa página e "aprovo" na outra, e outros. Lista completa em `paginas-dos-artefatos.md`.

## O que passou

Nenhum erro de programação no console nas duas telas; nenhum botão morto no Início (331 ações de mouse e teclado); nenhum texto digitado entra como código na página; contraste do tema claro acima do mínimo nas duas abas; fontes certas; sem rolagem lateral em 1440 e 1280; alinhamento das beiras dos blocos; movimento reduzido respeitado; nos Simulados, 57 instituições, 313 anos e 427 edições clicadas com números iguais ao dado; os 57 pontos do mapa dentro do estado certo; o "Continue de onde parou" sempre mostra o último estudo com a questão certa.
