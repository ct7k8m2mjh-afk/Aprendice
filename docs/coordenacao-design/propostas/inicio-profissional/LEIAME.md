# Aba Início com cara mais profissional (proposta do Aaron, 15/12/2026)

Proposta, não é o site. Está na página de aprovação do Aaron (artefato "Alterações Aaron",
https://claude.ai/artifact/MyqTbkWqkEFgJiA9go1gci), nas primeiras propostas da página (a mais nova em cima),
com antes e depois, claro e escuro, 1440 e 1280. Só entra no site com o Sim do Josué.

## Rodada 20: camaleão que acena e inscrição da prova (23/12/2026, 13:23)
Pedido do Aaron: "eu quero que você utilize todos os aplicativos e meios de design e coisa 3D possível que você tem...
para você trabalhar nesse camaleão do início. Eu quero que esse camaleão tenha uma animação... Ele vai estar meio que
invisível, vai estar camuflado, né, ali na caixa. E aí ele vai aparecer e dar um oizinho... bem natural, bem fluido.
Não quero que ele fique travado"; e "Assim que a pessoa escolher a prova dela, eu quero que você coloque a inscrição, o
site de inscrição da prova ali nesse card verde... Independente da prova que for". (O terceiro pedido da mesma
mensagem, a aba Simulados em blocos, está em `../simulados-blocos/LEIAME.md`.) Feito só na opção 2, tema claro, 1440 e
1280, por cima da rodada 19 (`fonte-rodada-20/`: `r20.css` + `r20.js` + `r20.py`).

1. **Camaleão das boas-vindas.** Antes era uma imagem animada (`cm-ola.webp`) que já aparecia pronta. Agora ele começa
   camuflado na caixa (meio transparente, na cor do degradê lima, só o olho nítido) por 1,5 s, a cor volta a partir do
   olho em 1,7 s, ele levanta a pata e acena, e fica num laço parado (respira e pisca). Tocar nele (ou Enter) faz
   acenar de novo. Depois de três voltas do laço (uns 15 s) sem ninguém mexer, ele descansa parado e o mouse em cima
   do banner o acorda. Fora da tela ele dorme; com "reduzir movimento", ou se o vídeo falhar, fica a imagem parada
   (e os vídeos nem são baixados). Em rede lenta ele espera no máximo 2,5 s, aparece sem acenar e acena quando o
   vídeo chega.
   - **De onde veio o aceno:** vídeo gerado no Higgsfield (modelo `seedance_2_5`, 1080p, trabalho
     `4e295fd8-7bdb-42bf-969f-edccfe78dd2b`), com a imagem do próprio mascote do Josué (`adulto-chao.png`, mídia
     `67572d00-f499-4487-b4f2-3dc4369fbc9c`) como primeiro e último quadro, para o laço fechar. Dois rascunhos antes
     (`155d42eb-…`, recusado; `083a6308-829e-4047-a670-7cf86bcd280d`, aceito). **Custo: 132 créditos** (18 + 18 + 96;
     teto declarado do lote: 140).
   - **Como toca:** o fundo foi recortado por programa (`aceno.py`, que usa o `anima_chao.py` do Josué sem mudar) e o
     vídeo guarda a cor em cima e a transparência embaixo (704 × 352, 24 quadros por segundo), em MP4 e WebM; um
     `<canvas>` junta os dois, pinta a camuflagem e a cor que se espalha, e troca do aceno para o laço com 170 ms de
     fusão. Emenda do laço: 0,4 px de diferença média. O desenho acompanha o vídeo (24 pinturas por segundo, não uma
     a cada quadro da tela) e cada vídeo tem um quadro-chave só, para a textura não pulsar. Arquivos novos:
     `cm-aceno.mp4` (0,9 MB) e `.webm` (0,75 MB), `cm-parado.mp4` (0,6 MB) e `.webm` (0,5 MB), `cm-inicio.webp` (42 KB).
   - **Mão do aceno recolorida por programa** (`mao.py`): o vídeo gerado trouxe a palma creme, com dedos e unhas de
     gente; a palma foi levada para o verde-oliva das patas, sem gerar o vídeo de novo.
   - Toque no fim do laço (onde a pose está longe da do aceno): o laço fecha depressa (4×) e só então ele acena, em
     vez de fundir duas poses.
   - A coluna do texto do banner andou 24 px para a direita (22 no 1280), para a pata do aceno não encostar no título.
2. **Inscrição na parte verde.** Depois de escolher a prova, o pé da parte verde vira um cupom com "Inscrição" e o site
   oficial (ex.: fuvest.br), que abre em outra aba; quando outra instituição faz a inscrição, isso fica escrito
   ("Inscrição pela Vunesp", "Inscrição pelo Cebraspe"). A parte verde continua com 296 px nos três estados (sem
   data, campo aberto, com data); para caber, o número dos dias passou de 78 para 70 px. Prova fora da tabela: o
   cupom não aparece.
   Tabela de 19 provas, endereços conferidos em 23/12/2026:

   | Prova | Site que aparece | Observação |
   |---|---|---|
   | ENEM | enem.inep.gov.br | Página do Participante |
   | Fuvest | fuvest.br | |
   | Unesp | vunesp.com.br | a Vunesp faz o vestibular |
   | Unicamp | comvest.unicamp.br | |
   | UFRGS | vestibular.ufrgs.br | |
   | UFMG | ufmg.br | não tem vestibular próprio (SiSU e Seriado): vai para a página de formas de ingresso |
   | UnB | cebraspe.org.br | o Cebraspe faz o vestibular |
   | UERJ | vestibular.uerj.br | |
   | UFPR | nc.ufpr.br | |
   | UFSC | coperve.ufsc.br | |
   | UEL | cops.uel.br | |
   | UECE | cev.uece.br | |
   | UFRR | cpv.ufrr.br | |
   | Santa Casa, Einstein, Famema, São Camilo | vunesp.com.br | a Vunesp faz o vestibular |
   | ITA | vestibular.ita.br | |
   | IME | ime.eb.mil.br | |

Na página de aprovação: botão novo "Ver o camaleão de novo" (repete a entrada e leva a tela até ele) e duas respostas
separadas (camaleão; inscrição), gravadas em `prototipos/inicio-op2-20`. As rodadas 14 a 19 continuam na página, mas
agora só carregam quando a pessoa rola até elas (a página abria 12 telas pesadas de uma vez e ficava lenta).

Conferido: testes `t20.cjs` em três partes (1440: 220 de 220; 1280: 220 de 220; página do artefato:
52 de 52) e `reg16.cjs` com o axe (156 de 156); fotos olhadas das quatro fases do camaleão, do cupom nos estados sem
data, com data e com foco, de 1366 de largura e de "reduzir movimento". Revisão independente (agente `revisor-design`,
que não fez o trabalho): 3 graves, 5 médios e 7 leves; corrigidos os 3 graves (imagem parada encolhida a 96 px com
"reduzir movimento"; camaleão grande demais entre 1361 e 1439 px; laço parado gastando 30% do processador), os 5
médios (fusão com cauda dupla no toque, mão creme, foco cortado nos cantos do cupom, peso e rede lenta, número dos
dias pequeno) e 4 leves. **Não conferido:** Safari, iPad e Firefox de verdade (o caminho WebM), Lighthouse, os 19
endereços abertos de dentro desta rede (o ambiente só alcança alguns) e o tema escuro (fora, por ordem do Aaron).

Para o Josué decidir:
- **Mascote animado no Início** (ainda proposta; o mascote na tela veio por ordem do Aaron na rodada 18) e os 132
  créditos gastos no vídeo.
- **Peso:** 2,8 MB de vídeo a mais no site (o navegador baixa só um dos dois formatos: 1,5 MB em MP4).
- **A entrada repete a cada vez que a tela abre** (camuflado, aparece, acena). Se cansar, dá para mostrar só na
  primeira visita do dia.
- **Mão recolorida por programa:** se o Josué preferir, o aceno pode ser gerado de novo com a pata certa (custa
  créditos).
- **Tabela de inscrição:** hoje são 19 provas; o site tem 57 instituições, então falta completar a tabela e alguém
  conferir os endereços todo ano. Em 23/12/2026 as inscrições de 2027 já estavam fechadas: os links levam à página
  oficial do vestibular de cada uma, não a um formulário aberto. UFMG sem vestibular próprio; Unesp, Santa Casa,
  Einstein, Famema e São Camilo pela Vunesp; UnB pelo Cebraspe.
- **Link para fora do site** dentro do cartão da prova (abre em outra aba).
- O que já estava aberto nas rodadas 17 a 19 (a rodada 19 segue sem resposta do Aaron).

## Rodada 19: novos ajustes (23/12/2026, 01:08)
Sete pedidos do Aaron sobre a rodada 18, com três prints (o cartão Sua preparação vazio, a emenda do preto com o
verde de perto e a cápsula "Plano de hoje"). Feitos só na opção 2, tema claro, 1440 e 1280, por cima da rodada 18
(`fonte-rodada-19/`: `r19.css` + `r19.js` + `r19.py`, que também troca os títulos do plano no texto da página).

1. **Emenda do cartão da prova** ("esta feio a forma como a parte preta conecta coma parte verde"): antes só o verde
   tinha o recorte (um quarto de círculo) e um tracejado escuro na borda, que parecia serrilha. Agora o preto e o
   verde formam um bilhete: meia-lua de 14 px no alto e embaixo, cortada das duas partes, e furinhos de 3 px a cada
   15 px no picote (em número inteiro na altura, para nenhum vazar da meia-lua); o verde ganhou o mesmo filete de luz e de sombra do preto. O fundo do preto passou para uma
   camada de trás (`.in2-ing-a::before`) para o recorte não cortar a lista da busca.
2. **Textos do cartão da prova** ("pedir melhores sugestões de texto"; "sugestões de escrita para a parte verde"):
   título em três opções (`?prova19=1|2|3`, `mudaProva19`): "Onde você quer passar?" (padrão), "Qual é a sua prova?",
   "Estude o que cai na sua prova"; frase verde em três opções (`?verde19=1|2|3`, `mudaVerde19`): "A prova manda no
   seu estudo." (padrão), "Primeiro, o que mais cai na sua prova.", "Tudo aqui se ajusta à sua prova.". Cada frase quebra só entre grupos
   de palavras (`.nq19`), sem artigo pendurado.
3. **Títulos do plano**: "Monte seu plano de estudos" na escolha e "Plano de estudos" na cápsula; "Plano de estudos
   completo." no fim.
4. **Cápsula do plano** ("Ajustar tamanho do monte seu plano, esta comendo espaço"): o objeto 3D tinha 56 px com
   margem negativa e saía da cápsula de 56 px; agora 44 px (42 no 1280), dentro dela, com 16 px de folga à esquerda,
   e 20 px até os cartões (eram 12). O plano inteiro continua com 350 px. Leitura minha do pedido, pelo print.
5. **Meta livre** ("opção de incluir o número que quiser"): campo "Outro (até 999)" e botão "Definir" embaixo das quatro
   teclas, no lugar da frase "Dá para mudar quando quiser."; só algarismos, de 1 a 999 (limite meu), Enter grava;
   em "Mudar", a meta digitada volta no campo e o "Cancelar" fica no canto de cima; a pergunta encurtou para
   "Quantas questões por semana?" e a caixa continua da altura dos Flashcards.
6. **Tecla verde** ("quero que fique verde a box do numero"): a tecla inteira fica lima clara com o número escuro ao
   passar o mouse ou o dedo (antes só o número mudava de cor); a tecla já escolhida é lima cheia com um aro escuro,
   para as duas não se confundirem.
7. **Sua preparação sem prova** ("esta muito vazio, melhore"): "Por onde começar" e a lista de matérias aparecem no
   fundo; o título fica nítido e a lista embaçada e travada (`inert`, fora do leitor de tela, números escondidos), com o botão escuro "Escolher a
   prova" (com cadeado) no meio; ao escolher a prova a lista destrava. O cartão passou a ter a mesma altura com e
   sem prova.

Conferido: `t19.cjs` (393 verificações em 1440, 1280, no toque e no artefato, incluindo axe) e `reg16.cjs` (156),
todas passando; prints vistos nas duas larguras; revisão independente: nenhum defeito grave; 3 médios e 6 leves, corrigidos (furinho do picote vazando 2 px da meia-lua, tecla sob o mouse igual à escolhida, frase verde com artigo pendurado no 1280, limite do campo sem aparecer, borda do campo com pouco contraste, título Por onde começar escondido do leitor de tela, botão da Preparação fora do meio, folgas da Meta); ficou como está: textos de 14,5 px do molde comum da página de aprovação. Não conferido: Safari do iPad de
verdade, Lighthouse (é protótipo no artefato, não é o site) e tema escuro (fora por ordem do Aaron).

Para o Josué decidir: os textos novos; o plano sem "de hoje"; a meta livre e o limite de 999; a lista travada na
Preparação; e o que já estava aberto nas rodadas 17 e 18.

## Rodada 18: ajustes finos (22/12/2026, 20:15)
O Aaron fechou a base ("Vamos manter então essa base que a gente já tem construída... a ideia final de como vai ser a
tela de início vai ser assim. Agora a gente tem que só fazer ajustes finos") e pediu oito ajustes. Feitos só na opção
2, tema claro, 1440 e 1280, por cima da rodada 17 (`fonte-rodada-18/`: `r18.css` + `r18.js` + `r18.py`).

1. **Cartão da prova** ("esse card de início tá muito feio... uma barra de pesquisar... melhor esse texto"): título
   novo em três opções (`?prova18=1|2|3`, `mudaProva18`): "Comece pela sua prova" (padrão), "Para qual prova você
   estuda?", "Escolha a sua prova"; campo de busca (caixa de combinação acessível: setas, Enter, Esc, toque; busca sem
   acento por nome, universidade ou cidade; no máximo 5 resultados; "Não achamos essa prova. Tente o nome da
   universidade ou da cidade."); sete atalhos em pílula. Catálogo de 19 provas escolhido por mim, a confirmar com o
   banco. Prova fora das seis que a página já conhecia entra por uma aba criada na hora.
2. **Canhoto lima** ("muda esse texto não tá bom"): "O que mais cai na sua prova vem primeiro.", em Inter Tight 23 px
   escuro (antes era um texto pequeno, difícil de ler).
3. **Boas-vindas** ("mais chamativo, mais bonito... o mascote camaleão que o Josué fez"): faixa mais alta (168 px no
   1440, 150 no 1280), degradê lima, título de 36 px, botão escuro em tecla e o camaleão do Josué animado (parado,
   piscando e olhando em volta), saindo por cima do cartão. Arquivos tirados de `docs/mascote/animacao/` do ramo
   `claude/compassionate-galileo-r6foxn` e reduzidos por programa: `inicio/pista/cm-ola.webp` (640 px, 12 quadros por
   segundo, 1,4 MB; `enc3.py`) e `cm-ola-parado.webp` (para "reduzir movimento"). Nenhuma imagem gerada.
4. **Meta da semana** ("um quadrado preto, como estava antes... botões mais bonitos"): o degradê escuro da rodada 14
   (`#3B352C`, `#2B2722`, `#221F1A`) com letras claras; 50, 100, 150 e 200 em teclas grandes com borda de baixo, que
   afundam ao tocar; a meta atual aparece apertada, em lima; número da meta em lima, barra e colunas dos dias claras.
5. **Meus resultados** ("um quadrado branco, que não tem nada acontecendo... o mascote... um degradê"): degradê lima
   no canto do cartão e, enquanto não há simulado, o camaleão da pista com o balão "Bora correr?" (decorativo, some
   quando há bandeiras). Leitura minha do "quadrado branco": o cabeçalho claro do cartão; não pus um segundo mascote.
6. **Acabamento do cartão da prova** ("quadrado em cima e redondo embaixo"): sem prova não há abas, então os quatro
   cantos de fora ficam com 24 px; com a prova o cartão volta à forma de pasta com a aba.
7. **21st.dev como apoio** (só estrutura e comportamento, busca grátis; nada copiado, tudo construído com o CSS do
   projeto): campo de busca com sugestões — Suggestive Search, https://21st.dev/@user_hardp/components/suggestive-search;
   Autocomplete, https://21st.dev/@cubby-ui/components/autocomplete; Component Search,
   https://21st.dev/@uiable/components/component-search; pílulas de sugestão — Suggestions,
   https://21st.dev/@serafimcloud/components/suggestions; opções em cartão — Radio Card,
   https://21st.dev/@mahmoudilyan/components/radio-card, e Radio Group, https://21st.dev/@originui/components/radio-group;
   teclas que afundam — Press Depth, https://21st.dev/@ddoemonn/components/press-depth, e Tactile 3D Button,
   https://21st.dev/@bidyut10/components/three-d-button; faixa de boas-vindas com ilustração — Welcome Banner,
   https://21st.dev/@uiable/components/welcome-banner.
8. **Cartões fechados do plano** ("ele fica comido... A sombra tá comendo na borda"): medido na rodada 17, o cartão
   fechado tinha 121 a 127 px e a sombra do objeto (144% da largura do objeto) encostava na borda, que corta o que
   passa. Agora 148 px (1440) e 132 px (1280), objeto de 78 e 70 px, e o "Adicionar" mais estreito para compensar.

Conferido: `t18.cjs` (329 verificações em 1440, 1280 e no artefato com toque, incluindo axe) e `reg16.cjs` (156),
todas passando; prints vistos nas duas larguras; revisão independente: feita (nenhum defeito grave; 3 médios e 9 leves, todos corrigidos: a tela pulava ao abrir, a lista vazia da busca, o camaleão em baixa resolução e pouco fluido, entre outros). Não conferido: Safari do iPad de
verdade, Lighthouse (é protótipo no artefato, não é o site) e tema escuro (fora por ordem do Aaron).

Correções vindas da revisão independente: alturas finais reservadas no CSS (o salto de layout ao abrir caiu de 0,187
para 0,08, o mesmo da rodada 17); busca sem resultado mostra a frase fora da lista (axe); camaleão reexportado mais
largo e mais fluido; o rótulo "Sua prova" sai enquanto não há prova (o título já diz); "Escolher a prova" leva o foco
ao campo de busca; o foco só segue para os anos quando a escolha veio do teclado; "rio" traz UERJ e IME primeiro; ao
lado de cada prova aparece sempre a cidade e o estado. Já vinham de antes e ficaram: os anos da prova com 42 px de
altura (abaixo de 44) e o nome acessível do botão de busca do topo.

Para o Josué decidir: o mascote (ainda proposta) nas boas-vindas e na pista; boas-vindas mais altas que o Continue;
Meta escura; botões em tecla, diferentes do botão liso do site; catálogo de provas da busca; textos novos; no site,
trocar o WebP animado pelo vídeo leve do mascote. Conflito já registrado que continua: sombra nos ícones do plano
(DESIGN.md, 09/11: "Sem sombra em nenhum ícone"; o Aaron mandou ter sombra).

## Rodada 17: primeiro acesso (22/12/2026, 17:55)
O Aaron respondeu "certo" à rodada 16 e pediu, pelas palavras dele: "o continue de onde parou, ele só é para aparecer
quando a gente inicia alguma matéria... pode ter alguma mensagem escrita, comece seus estudos... considere você um
profissional de copywriting do mais alto nível... Em plano de hoje... esse plano de hoje escrito, o texto, ele ainda
fica perdido ali... Talvez você pode colocar ele dentro de uma caixinha, um círculozinho... A meta da semana, eu
preciso que você pense uma forma da gente montar essa meta da semana quando a gente quiser... Sua preparação para a
Unesp, isso só deve aparecer quando eu escolher a prova... e meus resultados, eu acho que você pode esticar a tela.
Então, tem algumas coisas que vão aparecer na tela só quando eu começar a fazer."

O que mudou (só opção 2, tema claro, 1440 e 1280), por cima da rodada 16:
- **Primeiro acesso** (`?aluno=novo`, o padrão): o cartão de cima pergunta "Qual prova você vai fazer?" com sete
  provas (ENEM, Unesp, Fuvest, Unicamp, UFRGS, UFMG, UnB); o canhoto lima diz para que serve a escolha.
- **Boas-vindas no lugar do Continue:** cartão `.nv-cont.bv17` com a folha de respostas 3D (objeto que já existia),
  título, uma frase e o botão "Escolher a matéria", que leva ao plano. Três textos para o Aaron escolher
  (`mudaTexto17(1|2|3)`): "Boas-vindas ao Aprendice", "Comece seus estudos", "Sua aprovação começa por uma questão".
  O "Continue de onde parou" só aparece depois que o aluno clica em "Começar" num cartão do plano.
- **Título do Plano de hoje numa cápsula** (`.pc15-cab`): os livros, o título, a contagem e a pausa numa peça só,
  clara (papel) ou escura (a cor da aba da prova), `mudaPlano17('clara'|'escura')`.
- **Meta da semana criada na caixa:** convite "Quantas questões você quer resolver por semana?" com 50, 100, 150 e
  200; criada, mostra 0 de N, o ritmo por dia e o botão "Mudar" (reabre a escolha, com "Cancelar").
- **Preparação com mensagem de início** (ajuste das 18:22; o Aaron viu a primeira versão, em que o bloco sumia, e
  mandou: "Não remova da tela totalmente, substituiria por uma mensagem de início, para começarmos"): sem prova o
  bloco fica na tela, com a rosca apagada, a frase "Escolha a prova e veja aqui os temas que mais caem nela." e o
  botão "Escolher a prova" (`.p15.vazia17`, `.pe17-p`, `.pe17-bt`); "Meus resultados" fica ao lado, sem bandeiras,
  e o botão "Fazer o primeiro simulado" só entra depois da prova (uma chamada por vez). Com a prova, a Preparação
  mostra 0 de 72 temas e "Por onde começar" (as três matérias com mais temas). A forma anterior (sem o bloco, e os
  resultados na linha inteira) continua em `?prep17=some` / `mudaPrep17('some')`, só para comparar.
- **Já estudando** (`?aluno=ativo`): a tela da rodada 16, com a cápsula e o "Mudar" na meta.
- Telas de passagem coerentes: Configurações mostra a meta e a prova escolhidas; Simulados sem notas inventadas
  para quem ainda não fez nenhum.

Para o Josué decidir: a meta criada e mudada no Início (hoje vem do cadastro; os valores são suposição minha); a
prova escolhida no Início; os blocos que só aparecem com o uso; "esticar" lido como "ocupa a linha inteira enquanto
a Preparação não está".

Conferência: `t17.cjs` (232 testes: 1440, 1280 e a página do artefato em iPad deitado, em pé e computador, com
toque) e `reg16.cjs` (156 testes da rodada 16 sobre o estado "já estudando"), todos passando; prints em 1440 e 1280.
Revisor independente (`revisor-design`): 1 grave, 5 médios, 5 leves. Corrigidos: foco invisível do botão de pausa na
cápsula escura (contorno lima) e o brilho branco dele; camaleão na chegada com "reduzir movimento" (agora na
largada); "Escolher a matéria" que ficava na tela com o plano montado (sai) e focava a Revisão (foca a primeira
matéria); três chamadas para a prova (ficou uma); caixa da meta mudando de altura (302 e 295 px fixos); vão entre a
cápsula e os cartões (12 px nas duas larguras); boas-vindas mais alta que o Continue (133 px as duas); provas com
46 px (44, como pede o toque); botões da meta quase brancos (papel da casa); 2 px cortados no fim da prévia.
Ficou como está: com a cápsula (56 px), a tela de quem já estuda desce 8 px abaixo do plano em relação à rodada 16;
o texto 3 das boas-vindas tem duas frases (é uma das opções para o Aaron escolher).
Não conferido: Safari de iPad de verdade (só Chromium com toque), Lighthouse e tema escuro (fora por ordem do Aaron).
Fontes em `fonte-rodada-17/`: `r17.css`, `r17.js`, `r17.py`, `r17_comparacao.py`, `r17_indice.py`, `t17.cjs`,
`reg16.cjs`, `ver17.cjs`, `inicio-pro17.html`.

## Rodada 16: títulos variados e plano sem caixa (22/12/2026, 16:59)
O Aaron viu a rodada 15 (com os títulos no marca-texto) e pediu, pelas palavras dele: "os títulos com um ícone e esse
negócio verde embaixo está muito repetitivo. Eu quero que você dê uma variada... Do flashcards pode tirar. Da meta da
semana pode deixar. A preparação da Unesp pode tirar. E meus resultados também pode tirar esse ícone. Sobre o plano de
hoje, tava mais legal como tava antes, só com os quadrados passando, sem ele estar dentro de uma caixa... tá dando
muita impressão de tela de login da Apple... O retângulo de biologia, quando ele está fechado, está muito grande...
o site está comendo no final, eu não consigo arrastar até o final para ver 100% tudo."

O que mudou (só opção 2, tema claro, 1440 e 1280), por cima da rodada 15:
- **Plano de hoje sem caixa:** `.bp-caixa9.pc15` sem fundo, borda, sombra nem barra dos lados; os cartões ficam sobre
  o papel, com o canto de 18 px e a sombra do cartão do site. Fileira de 272 px (era 320); cartão fechado com 127 px
  no 1440 e 121 no 1280 (`--bp-g: 6` e `4.8`; menos que isso o nome da matéria em 24 px não cabe).
- **Títulos variados:** Plano de hoje e "O que você vai estudar hoje?" com os livros e a marca lima; Continue de onde
  parou só com a marca; Flashcards liso; Meta da semana com o alvo e "da semana" em `--lapis`; Meus resultados sem
  objeto, com a marca virando um traço fino embaixo de "resultados"; Sua preparação / para a Unesp em duas linhas, a
  de baixo em `--lapis`.
- **Prévia de página inteira:** os quadros da comparação têm a altura do conteúdo (sem rolagem por dentro) e o quadro
  do artefato acompanha; quem rola é só a página do artefato. Ao abrir outra tela (Simulados, passagem), a página vai
  para o alto da janela e, na volta, retorna ao ponto anterior. O menu lateral fica com a altura de uma tela.
  Motivo: com a janela de 1440 x 900 rolando dentro da página, no toque o fim ficava fora de alcance.

Arquivos (em `fonte-rodada-16/`): `r16.css`, `r16.py` (monta `inicio/pro16.html` a partir de `pro15.html`),
`r16_indice.py` (seção `inicio-r16` no topo do artefato), `inicio-pro16.html` (comparação), `t16.cjs` (202 testes,
com iPad deitado, em pé e computador, com toque), `fim16.cjs` e `ipad16.cjs` (prints). Resposta do Aaron em
`prototipos/inicio-op2-16`. Nada foi ao site; só entra com o Sim do Josué.

Revisor independente (22/12, 17:20): 1 grave, 2 médios e 4 leves, todos tratados. Grave: ao trocar de tela ou usar os
botões de cima, a barra presa do artefato cobria o alto da prévia; o ponto de chegada agora desconta a altura dela.
Sem Lighthouse (prévia no artefato) e sem Safari de iPad de verdade (o toque foi conferido no Chromium).

## Rodada 15: o Início com a cara do resto do site (22/12/2026, 13:32)
As rodadas 10 a 14 foram feitas pela sessão Designer Início (registro em `../../estado/inicio.md`). O Aaron viu a 14
e pediu, pelas palavras dele: "mantenha a opção que tinha do plano de estudos onde ficava alternando... isso aparece
só após escolher oque vou estudar... diminua um pouco a caixa dos itens quando já estão selecionados e swiping. A
caixa de meus resultados esta gigante, diminua um pouco ou tente colocar a pista de corrida como um png sobre o
fundo, faca apenas um teste. quero que inclua algo sobre os flash cards na tela de inicio, pense em uma forma de
juntar alguns itens na mesma linha como por exemplo nessa imagem da aba de matemática. tambem quero que preste
atenção a variação de detalhes de design como os fades, a borda azul em treino geral de matemática. estamos
avançando mas a tela inicial ainda esta muito diferente do resto do app, parece que estamos fazendo apps diferentes."

O que mudou (opção 2, tema claro, 1440 e 1280; `inicio/pro15.html` nasce da `pro14.html` pelo `r15.py`):
- **Plano de hoje:** começa pela escolha, como já era. Depois de escolher, voltam os cartões que se alternam (um
  largo e os outros estreitos, troca a cada 10 s, para com o mouse ou o foco em cima), agora dentro da caixa, com o
  título dentro. A fileira passou de 380 para 320 px ("um pouco"). A caixa leva a barra de 4 px dos dois lados na
  cor da tarefa da vez, como a do Treino geral (`.capa-tg`).
- **Linhas em par**, na grade da aba da matéria (`.mat-duo`: 1,75 para 1, vão de 22 px): Flashcards + Meta da
  semana; Meus resultados + Sua preparação.
- **Flashcards** (novo no Início): o bloco grande da matéria (`.grande-item`), com cartões de várias matérias
  passando e "24 para revisar hoje". Leva a uma tela de passagem.
- **Meta da semana:** clara, no formato do "Meu progresso" (`.mp`). **Sua preparação:** rosca pequena, o número e
  as três matérias onde falta mais. A lista "As outras matérias" saiu do Início.
- **Meus resultados:** a caixa passou de 1132x575 para 706x396 em 1440 (605x376 em 1280). As letras das bandeiras
  não encolhem com a pista (data em 15 px, nota em 18 px); o nome do simulado vem ao parar o mouse.
- **Teste da pista solta** (botão na página e na resposta): `pista/pista-solta.webp`, recortada por programa
  (`recorta_pista.py`) do cenário que já existia. Nenhuma imagem gerada.
- **Mesmo app:** canto de 18 px, borda e sombra do cartão do site, título de bloco em Inter Tight 800 (32 px em
  1440, 25 px em 1280), botões lisos (`.btn`: canto de 11 px, 46 px). O cartão da prova e o seletor ficam como estavam.

Conferência: `t15.cjs`, 154 de 154 nas duas larguras (clique, teclado, toque, reduzir movimento, axe, sem rolagem
lateral, nenhum texto abaixo de 15 px). Revisão independente (`revisor-design`): 2 graves, 6 médios e 9 leves.
Corrigidos: botão "Começar" sem destino; letra branca sobre lima; nome da matéria na prévia com pouco contraste;
"Revisão" em letra de mão; medidas das caixas estreitas; faixa vazia acima da pista; título desalinhado no teste da
pista solta; ordem do Tab; barra de tempo com o plano completo; medidas pequenas do bloco Flashcards e dos botões.
Ficaram, de propósito: a tela de Simulados da prévia (vem da rodada 14; só o título e os alvos mudaram, porque a
junção com "Alterações simulado Aaron" está pendente); o menu da prévia sem o item Flashcards (casca antiga); o
tamanho do título do tema no cartão, que muda com o comprimento; o degradê lima e os cartões tingidos da prévia
dos flashcards (escolha da rodada, por causa dos "fades" que o Aaron pediu). Sem Lighthouse: é prévia no artefato,
não tela do site.

**Correção dos títulos (22/12/2026, 15:42):** o Aaron viu a rodada 15 e mandou: "arruma esse título, tá muito feio...
Você tinha feito o título de uma forma com um tracinho verde na última palavra que tinha ficado bonito. Todos esses
títulos estão horríveis." Voltou o título marca-texto da rodada 14 em todos os blocos (pincelada lima atrás da última
parte e o objeto 3D ao lado): Plano de hoje (livros), Flashcards (fichas), Meta da semana (alvo), Meus resultados
(cronômetro), Sua preparação para a Unesp (barras, em duas linhas na caixa estreita) e Continue de onde parou.
Tamanhos: 30 px em 1440 e 26 px em 1280; 24 e 22 px nas caixas estreitas. O título liso do site continua à mão em
`?tit=app`. Testes: 162 de 162. Versão do artefato: `1797964939-a368`. Lição: o título liso da aba da matéria não
serve para o Início; "a cara do resto do app" vale para caixas, grade e botões, não para os títulos.

Resposta do Aaron: `prototipos/inicio-op2-15` (campos `tela`, `pista`, `comentario`). Versão do artefato:
`1797957165-a328`. Fontes em `fonte-rodada-15/`. Custo: nenhum.

## Rodada 9: montar o plano em dois toques, em dois jeitos (18/12/2026, 01:25)
O Aaron viu a rodada 8 e respondeu, pelas palavras dele: "Não gostei, tem muito texto, muita função, muito tempo o
aluno perde procurando oque fazer, pense em formas de agilizar, e facilitar a leitura e entendimento, me apresente
duas opções uma que mantemos na tela de inicio e uma que montando seu plano de estudos te leva a outra tela, mas
preste atenção a facilidade, preciso que seja simples."

O que foi feito (só no bloco "Plano de hoje" da opção 2; tema claro; 1440 e 1280):
- **Dois toques.** O aluno toca na matéria (ou na Revisão, que é um toque só) e depois no tema; a tarefa entra no
  plano. Uma pergunta por vez: "O que você vai estudar?" com Revisão e as 9 matérias (cada uma com o seu objeto);
  ao tocar numa matéria aparecem os temas dela e o botão "‹ Matérias". Até 4 tarefas.
- **Um campo de busca** ("Buscar assunto"): acha temas e conteúdos, sem depender de acento; mostra até 12
  resultados, com a matéria embaixo; Esc ou o "×" limpam; sem resultado mostra "Nada encontrado.".
- **Saíram, para simplificar:** as vagas numeradas, as três formas de navegar, os filtros, o "tema inteiro", as
  contagens de questões, os links "Sugestão do Aprendice", "Limpar" e "Cancelar", o **plano da semana e a folga**
  (pedidos pelo Aaron na rodada 7) e as frases de explicação. Tarefa escolhida pelos toques é o tema inteiro
  (10 questões e 15 min são valores de exemplo); conteúdo específico entra pela busca.
- **Opção A, na tela inicial:** com o plano vazio o bloco já mostra a escolha (sem botão no meio). Depois da
  primeira escolha aparecem os cartões da opção 2, um cartão tracejado "+ Adicionar" enquanto há menos de 4 e um
  "×" no cartão aberto para tirar. O "+" abre a escolha no mesmo lugar, com "‹ Plano" para voltar.
- **Opção B, em outra tela:** na tela inicial fica a caixa "O que você vai estudar hoje?" com o botão "Montar meu
  plano". Ele troca o conteúdo por uma tela só para isso: "‹ Início", o título "Monte o seu plano" e "Pronto" numa
  linha presa no alto; as 4 vagas do plano (com "×"); e a mesma escolha embaixo. O que se escolhe já vale (não há
  rascunho): "‹ Início" e "Pronto" voltam do mesmo jeito, para a mesma rolagem de antes, com os cartões e o botão
  "Editar plano".
- A caixa da escolha tem altura estável (cerca de 420 px, perto dos 380 px dos cartões) e a outra tela cabe em
  uma janela de 780 px de altura.

Conferência:
- `t9.cjs` (clique, teclado, axe, 1440 e 1280): 348 de 348. `toque9.cjs` (toque com o dedo dentro da página de
  aprovação): 27 de 27 nas duas larguras.
- Revisão independente (`revisor-design`): 18 achados (3 altos, 6 médios, 9 baixos). Corrigidos: aviso "Plano
  cheio." sem o desenho; "Pronto" desligado igual ao ligado (deixou de existir estado desligado); "‹ Início"
  descartava as escolhas (agora guarda); palavras partidas com hífen nos temas; nome cortado nas vagas (3 linhas);
  salto de altura do bloco entre os estados; outra tela alta demais; foco do teclado perdido em três situações;
  "×" do cartão pouco visível; três "×" com sentidos diferentes (o de fechar virou "‹ Plano"); campo de busca fora
  do sistema (borda `--campo-borda`, canto 12); anel de marcado abaixo de 3:1; ordem de títulos da outra tela;
  anel de foco fora do padrão; título do cartão pequeno com 1 ou 2 tarefas; volta para a rolagem de antes.
- Não foi rodado o Lighthouse: é proposta no artefato, não uma tela do site.

Para o Josué decidir (ficam como estão na proposta):
- O plano da semana e a folga saíram nas duas opções; voltam fácil se ele quiser.
- A busca mostra só os 12 primeiros resultados, sem dizer que há mais (o aluno refina digitando).
- Tema e conteúdo do mesmo tema não ficam juntos no plano: vale o último toque, sem aviso.
- "Revisão" aparece em Dancing Script (a fonte é reservada ao nome da matéria no DESIGN.md), como desde a rodada 7.
- A outra tela (opção B) não cria entrada no histórico do navegador; no site, o botão Voltar do navegador precisa
  ser tratado.
- Sombra nos objetos continua contrariando o DESIGN.md ("sem sombra em nenhum ícone"), por ordem do Aaron.

Arquivos: `fonte/` (esta rodada: `plano9.js`, `plano9.css`, `op-b.js`, `cat.json`, `r9.py` monta a página,
`r9_pag.py` monta a comparação e a proposta na página de aprovação, testes `t9.cjs`, `toque9.cjs`, `ver9.cjs`);
`fonte-rodada-8/` guarda a rodada anterior (e as sombras, que continuam as mesmas). No artefato: `inicio/pro9.html`
(a prévia), `inicio-pro9.html` (comparação com seletor "Opção A / Opção B") e a seção `inicio-op2-simples` em
`index.html`; resposta do Aaron em `prototipos/inicio-op2-9`. Versão do artefato: `1797567926-3be8`.

## Rodada 8: escolha livre do que estudar, em três formas (17/12/2026, 20:27)
O Aaron testou o montador da rodada 7 com o dedo e pediu, pelas palavras dele:
- "não deixar pré-selecionado as matérias";
- "cuidado com a quantidade de textos que tem nessa aba. Quero que seja algo simples e fácil de entender, que não
  tome muito tempo da pessoa que esteja estudando";
- "uma forma de eu poder pesquisar o que eu quero estudar no dia, não apenas as sugestões"; "me apresente 2 ou 3
  formas de apresentar tudo que tem para estudar e que eu possa escolher abertamente, sem ter que depender das
  sugestões do app";
- "melhora a sombra das imagens. A sombra está horrível."

O que foi feito (só no bloco "Plano de hoje" da opção 2; tema claro; 1440 e 1280):
- **Nada vem marcado.** O montador abre com as quatro vagas vazias e "Montar plano" desligado. A sugestão do
  Aprendice virou um atalho opcional no rodapé ("Sugestão do Aprendice"), ao lado de "Limpar" e "Cancelar".
- **Escolha livre no catálogo inteiro do site**: 9 matérias, 106 temas e 617 conteúdos (tirados de
  `app/public/conteudo/<matéria>/materia.json` e `banco.json`; conteúdo sem questão fica de fora). Dá para pôr no
  plano um conteúdo ou o tema inteiro (os dois do mesmo tema não ficam juntos: vale o último toque). Até 4 tarefas
  por dia; ao tentar a quinta aparece "Plano cheio. Tire uma tarefa para trocar.".
- **Busca** ("Buscar conteúdo"): acha por conteúdo, tema ou matéria, sem depender de acento; Esc ou o "x" limpam;
  sem resultado mostra "Nada encontrado.". A Revisão tem botão próprio ao lado da busca.
- **Três formas de navegar** (o Aaron escolhe uma na página de aprovação; os botões "Forma 1, 2, 3" ficam no topo
  do quadro):
  1. **Lista**: uma fileira de filtros por matéria e os temas em lista; o tema abre e mostra os conteúdos com a
     quantidade de questões.
  2. **Cartões**: um cartão por matéria, com o objeto 3D; ao tocar, as matérias viram uma fileira e os conteúdos
     aparecem em botões, agrupados por tema.
  3. **Colunas**: matéria, tema e conteúdo lado a lado.
- **Menos texto**: a caixa vazia ficou com um título e um botão; o montador perdeu as frases de explicação, o
  "porquê" de cada tarefa e a conta da meta; os cartões ficaram só com matéria, título, questões, minutos e os dois
  botões.
- **Sombras refeitas**: cada objeto ganhou um arquivo de sombra próprio (`s-<nome>.webp`), calculado a partir do
  contorno do próprio objeto por `sombra.py` (sem imagem gerada, custo zero): objeto apoiado tem sombra de contato
  colada na base e sombra projetada para a direita; objeto que flutua tem mancha solta e suave embaixo. Saíram a
  elipse genérica e o halo cinza em volta. A sombra some até zero nas bordas do arquivo (sem corte reto).
- **Objetos novos, da arte do dono** (`docs/capas/`, sem custo): balão vermelho (Inglês), balança e bonecos
  (Filosofia e Sociologia), para toda matéria ter objeto no cartão.
- Semana, folga, cartões que passam a cada 10 s e param com o mouse, verde com o sinal de certo e "Editar plano"
  continuam como na rodada 7.

Conferido: testes `t8.cjs` (clique e teclado, 1440 e 1280) e `toque8.cjs` (toque com o dedo dentro da página de
aprovação, 1440 e 1280), axe sem violação, sem rolagem lateral, nenhum texto abaixo de 15 px.

Revisão independente (agente `revisor-design`, que não fez o trabalho): confirmou nada pré-marcado e sombras sem
retângulo, halo ou corte reto; apontou 15 acertos, todos corrigidos menos o último, que fica para decisão:
nome do conteúdo cortado nas vagas (as vagas ficaram mais altas: objeto e matéria em cima, nome em até 3 linhas);
título do bloco indo para baixo da barra do topo depois de montar ou cancelar; aviso de plano cheio empurrando a
tela (virou aviso por cima); nomes desalinhados na fileira de matérias da forma 2; foco do teclado escondido sob o
nome da matéria na forma 1; "Folga" fora do centro e com alvo pequeno; rolagem sobrando na forma 3 em 1280; número
das vagas vazias com pouco contraste; alvos de toque abaixo de 44 px; ordem dos títulos na forma 2; busca cortando
em 40 resultados sem avisar; "Sugestão do Aprendice" trocava o que o aluno já tinha escolhido (agora só completa as
vagas livres); sombra mudando com "reduzir movimento"; frases parecidas na caixa vazia e título "Plano de hoje" no
modo semana (agora "Plano da semana"). **Ficou para decidir:** nos rótulos pequenos (filtros, colunas, vagas) o nome
da matéria está em Familjen Grotesk de 15 a 16,5 px, como no menu lateral do site, e não em Dancing Script (que não
pode ficar abaixo de 24 px). Lighthouse não foi rodado (é proposta no artefato, não tela do site).

**Para o Josué decidir:**
- O plano montado pelo aluno, com escolha livre no catálogo e busca, é função nova (hoje o site só sugere).
- A sugestão do Aprendice deixa de vir marcada e vira atalho opcional.
- Qual das três formas de navegar fica (o Aaron responde na página; resposta em `prototipos/inicio-op2-8`).
- Sombra nos objetos contraria o DESIGN.md ("Sem sombra em nenhum ícone", 09/11); foi ordem do Aaron.
- Os objetos de Inglês e de Filosofia e Sociologia vieram das capas do dono (`docs/capas/`), recortados.
- Cada tarefa do protótipo vale 10 questões e 15 min (número de exemplo); o tamanho real da tarefa é decisão de
  produto.

Arquivos: `fonte/` (rodada 8: `plano8.js`, `plano8.css`, `op-b.js`, `sombra.py`, `cat.json`, `r8.py`,
`r8_pag.py`, testes; em `sombras/`, as 20 sombras e os 3 objetos novos); a rodada 7 foi para `fonte-rodada-7/`.
No artefato: versão `1797550044-fbb9`, arquivos `inicio-pro8.html` e `inicio/pro8.html`.

## Rodada 7: opção 2 com o plano para montar (17/12/2026, 19:21)
O Aaron escolheu a **opção 2 (Cartões)** da rodada 6 e mandou trabalhar só com ela daqui em diante (as opções 1
e 3 continuam na página de aprovação, sem apagar). Mandou também, como regra para o trabalho dele, **não fazer mais
o tema escuro** nas propostas. Pediu, pelas palavras dele:
- ao entrar no Início, abaixo do cartão de convite, onde ficam os cartões do plano, aparece uma caixa do tamanho
  dos 4 cartões juntos para montar o plano de hoje; clicando nela, escolhe-se o plano de hoje ou da semana;
- mais tempo entre a troca dos cartões;
- ao clicar em "Marcar como feita", a imagem fica esverdeada com um check no meio;
- com o mouse parado em cima dos cartões, a contagem para trocar para, e só volta quando o mouse sai;
- melhorar as sombras dos objetos (estavam sem sombra).

O que foi feito (só no bloco "Plano de hoje"; o resto da opção 2 ficou igual):
- **Caixa "Monte o seu plano de hoje"**, da largura da fila de cartões, com o botão "Montar meu plano" e quatro
  vagas tracejadas com os objetos claros; a caixa inteira é clicável.
- **Montador** dentro da própria tela: "Só hoje" ou "A semana toda"; a sugestão do Aprendice já vem marcada
  (revisão primeiro, depois o que mais cai na Unesp); 11 tarefas para escolher, até 4 por dia, com o número da
  ordem no canto; na semana, um cartão por dia (hoje, sexta, sábado e domingo) com "Folga"; embaixo, o total
  (tarefas, questões e tempo) e quanto o plano faz da meta da semana (150); botões "Voltar à sugestão",
  "Cancelar" e "Montar plano de hoje" (ou "da semana"). Em 1280 a grade fica em 3 colunas.
- **Cartões**: trocam a cada **10 s** (antes 6 s); param com o mouse em cima, com o foco do teclado dentro ou
  com o botão de pausa, e só voltam a contar quando o mouse sai; ao marcar como feita, o objeto fica verde com
  um círculo verde e o check branco no meio, e o cartão passa para a próxima tarefa 1,5 s depois. Com o plano
  da semana aparece uma faixa com os dias; o dia de folga mostra um aviso no lugar dos cartões. "Editar plano"
  reabre o montador com o plano atual.
- **Sombras**: cada objeto ganhou uma sombra no chão (mancha suave embaixo, que diminui quando o cartão abre)
  e uma sombra própria mais marcada.

**Para o Josué decidir:**
- O plano da semana e a folga são **função nova** (hoje o site só tem o plano de hoje, feito pelo Aprendice).
  Os dados da proposta são de exemplo; no site precisam vir do plano real e ser salvos na conta do aluno.
- O DESIGN.md diz "sem sombra em nenhum ícone (09/11)"; o Aaron pediu sombra nos objetos do plano. Feito como
  ele pediu; a regra precisa da sua decisão.
- O verde do "feita" usa a cor de acerto do site (`--certo`, #0A7550).
- As rodadas 5 a 7 continuam fora da escala do DESIGN.md em letras, vãos e cantos (a pedido do Aaron), e a
  análise completa da opção 2 que o Claude fez para o Aaron (14 melhorias, entre elas: o plano não aparece na
  primeira tela, números que não batem entre si, a troca dos cartões corre mesmo fora da tela) ficou para
  depois, por decisão dele ("depois vemos").
- Só tema claro e só computador (1440 e 1280), por ordem do Aaron.

**Conferência:** 23 verificações em 1440 e 1280 (caixa do tamanho do bloco, teclado no montador, Cancelar,
folga, ordem do plano, troca em 10 s, mouse em cima por 13 s sem trocar, volta a trocar ao sair, check verde,
passa para a próxima, Editar plano, sem rolagem lateral, axe sem avisos nos cartões e no montador, sem erro no
console); conferida também dentro da página de aprovação (antes e depois lado a lado, "Só o depois, para
clicar" abre o montador e a pausa funciona). Custo: nenhum (só objetos que já existiam). Nada foi ao site.

**Ajuste pedido pelo Aaron (17/12/2026, 19:27):** ele pediu para testar o montador com os próprios dedos no
artefato. A comparação agora abre já em "Só o depois, para clicar" (grande), o "depois" aceita mouse e toque
também no modo "Antes e depois", e a explicação de como testar fica em cima do quadro. Conferido com toques
simulados em todo o caminho (caixa, desmarcar e marcar, Voltar à sugestão, semana, troca de dia, folga, Montar,
faixa dos dias, cartão fechado, Marcar como feita, Editar plano, Cancelar): 19 de 19 em 1440 e 1280 (`toque7.cjs`).

**Arquivos:** `fonte/` tem só o que mudou sobre a rodada 6 (`fonte-rodada-6/`): `plano7.js` e `plano7.css`
(caixa, montador e cartões), `op-b.js` (a opção 2 chamando o plano novo); `r7.py` monta a página, `r7_pag.py` a
comparação e a proposta na página de aprovação (resposta em `prototipos/inicio-op2-7`); os testes são
`t7.cjs`, `ver7.cjs` e `idx7.cjs`. Os caminhos dos programas são os do ambiente em que rodaram.

## Rodada 6: três opções do Plano de hoje para baixo (16/12/2026, 23:02)
O Aaron viu a rodada 5 e disse que, do Plano de hoje para baixo, ela "repetia exatamente a mesma coisa que
tinha antes, só tirando as caixas". Pediu três opções que mostrem os mesmos dados de formas diferentes, com
cartões e mais movimento, sem ficar repetitivo. Estão na página de aprovação dele, na primeira proposta
("Aba Início: três opções do Plano de hoje para baixo"): à esquerda a rodada 5, à direita a opção escolhida
no seletor (Opção 1, 2 ou 3). As propostas das rodadas 5 e 4 continuam na página, logo abaixo. Nada foi ao site.

O cartão da Unesp e "Continue de onde parou" não mudaram. Os números são os mesmos nas três opções (92 de 150;
22, 18, 25 e 27; 61, 75 e 68; 199 questões, 66%, 27 dias; 45 de 72).

**Opção 1, Roteiro**
- Plano de hoje: uma linha vertical com quatro paradas. Só uma fica aberta; marcar como feita abre a próxima.
- Meta da semana: uma régua de 0 a 150 com um trecho por dia (hoje em lima, sexta a domingo tracejados com "20").
- Meus resultados: três pontos na altura da nota, com uma linha ligando as duas provas inteiras e o "+7".
- Seu desempenho: uma frase grande ("Em 30 dias você respondeu 199 questões, acertou 66% e está há 27 dias
  seguidos estudando") e uma coluna por matéria.
- Sua preparação: uma barra só com os 72 temas, legenda em três colunas e "Onde falta mais" com o número grande.

**Opção 2, Cartões**
- Plano de hoje: quatro cartões em coluna; o da vez fica aberto e os outros estreitos. Passa sozinho a cada
  6,5 s, com botão de pausa (para também com o mouse ou o foco em cima).
- Meta da semana: cartão escuro com "92 de 150" e um copo por dia que enche.
- Meus resultados: três canhotos de prova, o melhor com o canhoto em lima.
- Seu desempenho: um placar com os três números e seis cartões de matéria com um nível que sobe.
- Sua preparação: anel com um arco por matéria, "Onde falta mais" (com Treinar) e "As outras matérias".

**Opção 3, Palco**
- Plano de hoje: um cartão grande com a tarefa de agora e a fila "Depois" com as outras três.
- Seu progresso: Meta da semana, Meus resultados, Seu desempenho e Sua preparação ficam num quadro só, com a
  lista dos quatro assuntos à esquerda. Troca de assunto sozinho a cada 9 s até a pessoa escolher um; tem
  botão de pausa e as setas do teclado trocam de assunto. A página fica com 2.284 px de altura no 1440
  (a opção 1 tem 3.906 e a opção 2, 3.383).
- Dentro do quadro: a semana num arco de 0 a 150; os três simulados em números grandes por data; as matérias
  como pontos numa régua de 0 a 100%; a preparação com um tracinho por tema.
- **Para o Josué decidir:** esta opção junta quatro blocos sob o título novo "Seu progresso". É mudança de
  estrutura da tela, não só de aparência.

**Movimento:** entradas quando o bloco aparece na tela, números que sobem até o valor, e a passagem automática
das opções 2 e 3. Com "reduzir movimento" ligado no aparelho, nada passa sozinho. Nenhum ícone é animado.

**Referências do 21st.dev** (só estrutura e comportamento, vistas pela busca; nenhum código foi aberto nem
copiado, e o `create` não foi usado; por isso a licença de cada uma não chegou a ser conferida):
- paradas numa linha vertical: https://21st.dev/@shadcnui-blocks/components/timeline-05 (shadcnui-blocks) e
  https://21st.dev/@cubby-ui/components/timeline (cubby-ui);
- colunas que abrem: https://21st.dev/@vaib215/components/expanding-cards (vaib215) e
  https://21st.dev/@educalvolpz/components/hover-expand (educalvolpz);
- lista à esquerda que troca o quadro: https://21st.dev/@0xUrvish/components/vertical-tabs (0xUrvish);
- semana em copos: https://21st.dev/@codeandchill/components/ardeo-streak (codeandchill);
- número que sobe: https://21st.dev/@danielpetho/components/basic-number-ticker (danielpetho).

**Resposta do Aaron:** escolhe Opção 1, Opção 2, Opção 3 ou "Nenhuma, quero mudanças", com comentário. Fica
no documento `prototipos/inicio-opcoes-6` do artefato (`rodada: 6`).

**Conferência**
- `t6.cjs`: 174 verificações por combinação (as três opções em 1440 claro, 1440 escuro, 1280 claro e 1280
  escuro): textos e números, período 7 dias/30 dias/Tudo, marcar e desmarcar as quatro tarefas, passagem
  automática e pausa, teclado com foco visível, nada cortado nem abaixo de 15 px, sem rolagem lateral, axe sem
  avisos, movimento reduzido, sem erro no console.
- `ct6.cjs` + `ct6.py`: contraste de cada texto medido contra o fundo real (473 textos por combinação, nenhum
  abaixo do mínimo).
- `idx6.cjs`: a página de aprovação com a proposta nova e as duas antigas inteiras.
- `rev2.cjs`: 19 medições das correções da revisão, 19 de 19 nas quatro combinações.
- Auditoria do Chrome (Lighthouse) nas três opções: acessibilidade 100, boas práticas 96, SEO 91. Os três
  avisos não são destas opções: o ícone do site que falta no servidor de teste, a descrição da página
  (é um protótipo) e o botão de busca do topo do site (`.busca-btn`, que já veio assim da casca do site).
- Custo: zero (nenhuma imagem gerada; os objetos 3D são os das rodadas 1 e 2).

**Revisão independente (`revisor-design`):** 1 defeito grave, 9 médios e 15 pequenos; 22 corrigidos.
- Grave, corrigido: na opção 2, o contorno de foco do teclado ficava cortado nos cartões estreitos.
- Médios e pequenos corrigidos: números que mostravam o valor final, zeravam e contavam de novo; "a melhor"
  caindo para baixo do 75% na opção 3; cartão aberto da opção 1 com altura diferente no 1280; nome da matéria
  mudando de lugar quando as etiquetas quebravam (opção 2); reticências na fila da opção 3; "Onde falta mais"
  desalinhado no 1280; foco perdido depois da quarta tarefa (opção 1); régua somando 152 em vez de 150;
  "20" nos copos vazios; cartão da meta e canhotos terminando em linhas diferentes; fila que pulava quando o
  plano fechava; rótulo de Biologia descendo sem precisar; palavra sozinha na última linha de subtítulos;
  canhoto saindo da coluna ao passar o mouse; movimento no mouse mesmo com "reduzir movimento"; contraste da
  legenda e do nome da matéria; "+7" sem unidade (agora "+7 pontos"); ordem dos canhotos sem explicação;
  cartão aberto sem o selo de feita e pausa ativa com tudo feito; anel colorido na parada aberta.
- **Ficaram sem corrigir, para o Aaron e o Josué decidirem:** (1) na opção 3 o quadro tem altura fixa e sobra
  espaço vazio em Meta da semana e Meus resultados; (2) na opção 3 há um instante de quadro vazio entre uma
  troca e outra; (3) ainda há repetição dentro de cada opção: na 1, Meta e Preparação são as duas "número
  grande + barra em trechos"; na 3, três dos quatro quadros são números grandes em colunas; na 2, copos e
  cartões de matéria enchem os dois de baixo para cima; (4) na opção 2 a escala do copo (cheio = 30 questões)
  não aparece escrita.
- Fora destas opções, herdado das rodadas anteriores: o fundo com o monograma "A" repetido (o DESIGN.md diz
  que ele saiu do Início) e "Revisão" escrito em Dancing Script (não é nome de matéria).

**Arquivos:** `fonte-rodada-6/` tem as fontes desta rodada: `op-base.js` (dados e peças comuns), `op-a.js`, `op-b.js`,
`op-c.js` e `op-fim.js` (as três opções e a troca), `op-base.css` (comum e opção 1), `op-b.css`, `op-c.css`,
`op-1280.css`; `r6.py` monta a página a partir da rodada 5 (`fonte-rodada-5/src/`), e `r6_pag.py` monta a
comparação e a proposta na página de aprovação; os testes são `t6.cjs`, `ct6.cjs` + `ct6.py`, `idx6.cjs`,
`rev2.cjs`, `ver6.cjs` e `pan6.cjs`. Os caminhos dos programas são os do ambiente em que rodaram.

## Rodada 5: mesmo conteúdo com mais espaço e menos caixas (16/12/2026, 21:41)
O Aaron achou a página inicial com blocos demais e tudo muito colado, e mandou três referências do 21st.dev
(buildify-ai, fintech-payments e geoframe) e um print com o que incomodava: calendário que parecia clicável,
letras pequenas e sombra malfeita nos ícones. Pediu mais espaço, não depender só de caixas, alternar
informação colorida com texto preto normal e manter o que já havia. Está na página de aprovação dele, na
segunda proposta ("Aba Início: novo visual, mais simples de ler"), com a rodada 4 ao lado. Nada foi ao site.

**O que mudou:** as mesmas informações, com 92 px entre as seções no 1440 (80 no 1280), títulos de seção em
32 px, textos em 17 e 18 px, nenhum texto abaixo de 15 px, e a maior parte das caixas trocada por espaço e
fios finos. O calendário do cartão da Unesp virou um canhoto que não parece botão.

**Resposta do Aaron:** ele disse que, do Plano de hoje para baixo, era a mesma coisa sem as caixas. Daí a
rodada 6. A resposta desta proposta fica em `prototipos/inicio-novo` (`rodada: 5`).

**Revisão independente (`revisor-design`):** 1 defeito grave (um texto só para leitor de tela aparecia solto
embaixo do plano e empurrava a página 24 px), corrigido; 4 médios e 10 pequenos, dos quais foram corrigidos o
texto de 12,5 px no cartão dos anos, o contraste da tarefa feita, o selo de 14 px, o "Cancelar" com 23 px de
altura e o recuo do "199". Ficaram sem corrigir, porque a rodada 6 refaz essa parte: a contagem do plano
escrita de três jeitos, o plano abaixo da primeira tela e o vão embaixo de "Meus resultados".

**Para o Josué decidir (vale para as rodadas 5 e 6):** a proposta sai da escala do `DESIGN.md` em alguns
pontos, a pedido do Aaron ("fontes muito pequenas", "tudo muito colado"): título de seção em 32 px e peso 800
(o DESIGN.md dá 21), título de bloco em 22, textos em 17 e 18 (16), secundário em 15 e 16 (14), botões com 60,
56 e 44 px de altura, cantos de 26 a 30 px, vãos de 92 e 80 px entre seções, e o lima como marca-texto atrás
de números.

**Arquivos:** `fonte-rodada-5/` (`main.html`, `ingresso-fim.html`, `nv.css`, `r5.py`, `r5_pag.py`, e os testes
`t8.cjs` e `idx5.cjs`); `fonte-rodada-5/src/` guarda a página da rodada 5 já montada (`main.html`, `pro.css`,
`pro.js`), de onde a rodada 6 parte.

## Rodada 4: sem bolinhas, barras de volta e menos ícones (16/12/2026, 17:40)
O Aaron viu a rodada 3 e pediu quatro mudanças. Estão na mesma página de aprovação, na primeira proposta
("Aba Início: sem bolinhas, barras de volta e menos ícones"): à esquerda a rodada 3, à direita a nova, e
embaixo a barra de opções. Nada foi ao site.

**O que ele pediu e como ficou**
- **Continue de onde parou:** saíram as bolinhas verdes. Ficou só o texto "questão 7 de 18".
- **Meta da semana:** voltou o gráfico de barras em 2D da rodada 2 (anel de 61%, "92 de 150", uma barra por
  dia e o pontilhado "20 por dia"). Saíram os quatro gráficos da rodada 3 (Arco, Tubos, Subida e Bolinhas) e
  a opção de gráfico na barra. Números iguais: 22, 18, 25 e 27.
- **Seu desempenho:** ele achou que tinha ícone demais. Saíram o objeto 3D das barras e as bolinhas dos dias
  da semana (virou a nota "4 dias nesta semana"). Os ícones das matérias viraram uma opção na barra: **Sem
  ícones** (abre marcada) ou **Com ícones**.
- **Sua preparação:** ele achou grande, com ícone demais e não gostou das bolinhas. O bloco caiu de 534 para
  372 px de altura. Saíram o cartão-resposta 3D, as bolinhas e os ícones da lista: agora é uma barra fina por
  matéria com "9 de 12" ao lado, em três colunas. Só as três linhas de "Onde falta mais" têm um ícone pequeno
  (de 13 imagens ficaram 3). A soma continua 45 de 72.
- O resto (cartão da Unesp, Plano de hoje, Meus resultados) ficou igual à rodada 3.

**Opções esperando a escolha do Aaron:** Seu desempenho (2), desenho do plano (3), ícone de Física (4), ícone
de Química (4), calendário (2) e continuar (3). O que ele já tinha marcado na rodada 3 abre marcado: plano
"Vitrine", Química "Tubos", Física "Tomada", calendário "Mês" e continuar "À mão". A escolha fica salva no
documento `prototipos/inicio-pro` do artefato (`rodada: 4`).

**Custo:** nenhum. Nenhuma imagem nova foi gerada e nenhuma referência nova do 21st.dev foi usada.

**Conferência:** renderizado em 1440 e 1280, claro e escuro, nas duas opções de "Seu desempenho": sem rolagem
lateral, nenhum texto cortado e sem erro no console. Testes da rodada: 25 de 25 nas quatro combinações
(bolinhas e objetos fora, barras proporcionais, soma 45 de 72, troca de período, contraste, axe). O teste do
Plano de hoje continua passando (51 de 51; 19 de 19 na vitrine) e a barra de opções cabe numa linha, troca o
"depois" e guarda a escolha. O agente `revisor-design`, que não fez o trabalho, conferiu contra o sistema de
design: os quatro pedidos atendidos, nenhum defeito grave, 4 médios e 5 pequenos. Corrigidos antes de ir ao
artefato: nome da matéria em Dancing Script estava com 23 e 21 px (agora 24 px nas duas larguras, regra do
DESIGN.md); "Onde falta mais" estava em ordem diferente do texto (agora por temas que faltam: Física 5,
Química 4, Filosofia e Sociologia 3); "Filosofia e Sociologia" cabia por meio pixel em 1280 (o nome ganhou a
linha inteira e a contagem foi para o lado da barra); a folga entre "Seu desempenho" e "Sua preparação" estava
em 38 px (agora 24); botão "Treinar" de 32 para 36 px e títulos de bloco de 17 para 19 px, as medidas da
proposta; o subtítulo da preparação voltou ao texto de antes; a nota dos dias ganhou a palavra "dias"; os
ícones ganharam largura e altura. A opção que abre marcada em "Seu desempenho" passou a ser "Sem ícones",
porque só ela atende de fato o "muitos ícones".
Fica como está, por decisão registrada: o contraste das barras na cor da matéria contra o trilho fica abaixo
de 3:1 em algumas matérias (claro: Biologia 2,7, Física 2,4, Filosofia e Sociologia 1,6; escuro: Matemática,
Inglês e História entre 2,0 e 2,6). São as cores da paleta aprovada, o valor está escrito ao lado de cada
barra e a barra não é lida pelo leitor de tela, então a regra de acessibilidade está cumprida. O revisor
sugeriu um fio de 1 px no tom de texto da matéria em volta da barra; não foi feito porque o pedido desta
rodada é menos informação visual. O Josué decide.
Lighthouse (computador): desempenho 97, acessibilidade 100, igual à rodada 3. Resta o mesmo aviso do axe que
não é desta proposta (`.busca-btn` da casca do site).

**Arquivos:** `fonte-rodada-4/` tem as fontes desta rodada. `monta.py` parte das fontes da rodada 3 e da 2 e gera as
desta; `monta_pagina.py` gera a página de comparação e a entrada na página de aprovação. Os caminhos dos dois
são os do ambiente de trabalho e precisam ser ajustados antes de usar. `fonte-rodada-3/` guarda as da rodada
anterior.

## Rodada 3: plano de hoje e gráfico novos (16/12/2026, tarde)
O Aaron viu a rodada 2 e pediu mais três mudanças. Estão na mesma página de aprovação, na primeira proposta
("Aba Início: plano de hoje e gráfico novos"): à esquerda a rodada 2, à direita a nova, e embaixo a barra de
opções. Nada foi ao site.

**O que ele pediu e como ficou**
- **Cartão da Unesp:** saíram todos os ícones de matéria do lado preto (frasco, lâmpada e compasso). O lado
  preto fica só com "Sua prova", Unesp, a chamada escrita à mão e os anos.
- **Plano de hoje:** ele não gostou da caixa separando o ícone dos textos e achou tudo "muito separado". Agora
  o ícone 3D fica solto no cartão, com uma luz da cor da matéria atrás e a sombra no chão, sem quadrado em
  volta; "10 questões" e "15 min" viraram etiquetas com desenho pequeno. Três desenhos para escolher:
  **Abas** (um cartão só: título, tarefa e, embaixo, as 4 tarefas com a barra de tempo de cada uma),
  **Pilha** (fichas empilhadas com a borda na cor da matéria; a de cima vai para o fim da pilha) e
  **Vitrine** (a tarefa da vez no meio e as vizinhas aparecendo dos lados).
- **Passa sozinho:** nos três desenhos o plano troca de tarefa a cada 6 segundos e dá a volta, sem clicar. Há
  um botão de pausar. Também para: com o foco do teclado na tarefa, nas abas, nos pontos ou nas setas, com o
  mouse em cima de um botão da tarefa (para o botão não fugir do clique) e enquanto se arrasta. A troca
  automática nunca tira o foco do teclado de onde está. Com "reduzir movimento" ligado no aparelho, começa
  parado e o botão liga. Setas do teclado, arrastar, abas ou pontos e "Marcar como feita" continuam.
- **Meta da semana:** saíram os dois gráficos da rodada 2. Quatro opções novas, todas com os mesmos números
  (22, 18, 25 e 27 por dia; 92 de 150; 61%; faltam 58, uns 20 por dia até domingo): **Arco** (a semana num arco,
  um pedaço por dia, com o 92 no meio), **Tubos** (um tubo de ensaio por dia; o tracejado marca os 20 que
  faltam), **Subida** (a soma da semana subindo até a meta de 150, com o caminho que falta tracejado) e
  **Bolinhas** (cartão-resposta com 150 bolinhas, uma por questão da meta).
- O resto (Continue de onde parou, Meus resultados, Seu desempenho, Sua preparação) ficou igual à rodada 2.

**Opções esperando a escolha do Aaron:** desenho do plano (3), gráfico da meta (4), ícone de Física (4), ícone
de Química (4), calendário (2) e continuar (3). O que ele já tinha marcado na rodada 2 (calendário "Mês" e
continuar "À mão") abre marcado. A escolha fica salva no documento `prototipos/inicio-pro` do artefato
(`rodada: 3`).

**Referências do 21st.dev (só estrutura e comportamento; nada de código nem de aparência foi copiado, e o
`create` pago não foi usado):** abas com barra de progresso, https://21st.dev/@sean0205/components/c-stepper-11
(sean0205, importado do reui.io); pilha de cartões, https://21st.dev/@ruixen.ui/components/card-stack (Ruixen
UI); carrossel com vizinhos, https://21st.dev/@shadcnspace/components/carousel-07 (shadcnspace); meta semanal
com ritmo por dia, https://21st.dev/@codeandchill/components/ardeo-streak (codeandchill); colunas por dia,
https://21st.dev/@shadcnspace/components/card-12 (shadcnspace). Só as miniaturas da busca foram vistas; nenhum
código foi baixado, então não há licença a cumprir. Tudo foi construído do zero com as fontes, cores, sombras
e medidas do Aprendice.

**Custo:** nenhum. Nenhuma imagem nova foi gerada (os ícones são as artes do dono da rodada 2).

**Conferência:** renderizado em 1440 e 1280, claro e escuro: o plano mede 384 px nos três desenhos e o cartão
da meta 436 px nos quatro gráficos (trocar de opção não empurra a página), sem rolagem lateral e sem erro no
console. Testes de comportamento: passagem automática, pausa, teclado, arrastar, abas e pontos, "Marcar como
feita" e movimento reduzido (51 de 51 em cada tamanho; 19 de 19 na vitrine). O agente `revisor-design`, que
não fez o trabalho, conferiu contra o sistema de design: os quatro pedidos atendidos, nenhum defeito grave, e
uma lista de 4 defeitos médios e 11 pequenos, todos corrigidos antes de ir ao artefato (a troca automática
mexia no foco do teclado; o nome falado das abas não continha o texto visível; contraste de 3:1 nas marcas dos
gráficos no tema claro, agora com um fio mais fechado em volta do lima; as dicas da subida não somavam; anel
de foco cortado; pulo de duas tarefas na vitrine; marca d'água vazando nas vizinhas; seta colada no objeto;
título que pulava; canto de 24 para 22; bordas direitas desalinhadas; a entrada dos gráficos agora repete
quando o cartão aparece e a cada troca; dica de domingo; alvo dos pontos; rótulo "Telescópio" na barra).
Contraste medido depois: todas as marcas dos gráficos e os pontos acima de 3:1 nos dois temas. Lighthouse
(computador), medido antes das correções: desempenho 97 e acessibilidade 100 (a rodada 2 tinha 96 e 96).
Resta um aviso do axe que não é desta proposta: o botão de busca da casca do site (`.busca-btn`) tem nome
falado diferente do texto visível; já existe no site no ar.

**Arquivos:** `fonte/` tem as fontes desta rodada (`monta.py` junta tudo na página; os caminhos dele são os do
ambiente de trabalho e precisam ser ajustados antes de usar); `fonte-rodada-2/` guarda as da rodada anterior.

## Rodada 2: ajustes pedidos pelo Aaron (16/12/2026)
O Aaron gostou da proposta e pediu mudanças. Estão na mesma página de aprovação, na primeira proposta
("Aba Início: com os seus ajustes"): à esquerda a versão de ontem, à direita a nova, e embaixo uma barra de
opções que troca o "depois" na hora. Nada foi ao site.

**O que ele pediu e como ficou**
- **Cartão da prova:** anos lisos, como no site (a faixa `in2-anos2` com a pílula lima que desliza e o cartão
  que cresce com a prova do ano), sem a textura de tecla 3D. Saíram o globo, os livros e a ampulheta; ficaram o
  frasco, a lâmpada e o compasso.
- **Calendário:** saiu o calendário na diagonal. Duas opções 3D de frente: **Folha** (folha em branco; ao
  informar a data, o número de semanas ou dias fica escrito na folha) e **Mês** (grade do mês com um dia marcado).
- **Continue de onde parou:** saiu a etiqueta "nível intermediário". No lugar do botão, três opções: **Seta**
  3D, **Play** 3D e **À mão** ("continuar" escrito à mão com uma seta). O cartão inteiro é clicável.
- **Plano de hoje:** virou carrossel, uma caixa inteira por tarefa (revisão, Física, Química e Matemática, esta
  última acrescentada como no exemplo dele). Passa pelas setas, pelos pontos, arrastando com o mouse e pelas
  setas do teclado. O ícone 3D fica sempre dentro do quadrado. Opções de ícone, todas artes do dono já
  existentes (sem custo): Física: tomada (`docs/icones/fisica/F11`), ímã, pêndulo de Newton
  (`docs/capas/fisica/SEM-NOME-e792b5e0.png`), telescópio; Química: balança (`docs/icones/quimica/Q04`), tubos de
  ensaio, molécula, cristal. Matemática usa o ábaco.
- **Meta da semana:** saiu o dardo 3D. Gráfico refeito, duas opções: **Barras** (barras finas por dia, o dia de
  hoje em lima e a linha pontilhada do ritmo que falta, 20 por dia) e **Faixa** (uma faixa só, somando os dias
  até a meta, com "23 por dia, o seu ritmo" e "20 por dia, o que falta").
- **Seus simulados** passou a se chamar **Meus resultados** e perdeu o cronômetro 3D.
- O resto (Seu desempenho, Sua preparação) ficou igual à rodada 1.

**Opções esperando a escolha do Aaron:** calendário (2), continuar (3), ícone de Física (4), ícone de Química
(4) e gráfico da meta (2). A escolha fica salva na página junto com o Sim ou Não (documento
`prototipos/inicio-pro` do artefato, campo `opcoes`).

**Revisão independente (16/12/2026):** os 7 pedidos conferidos como atendidos, em 1440 e 1280, claro e escuro.
Achou 1 defeito grave (arrastar o carrossel pegando pelo ícone ia sempre para a tarefa seguinte), 5 médios e 12
leves. Corrigidos: o arraste pelo ícone; o número do calendário "Folha" agora é lido por leitor de tela; "hoje"
não aparece mais duas vezes; o nome do botão "Marcar como feita" bate com o texto; pontos do carrossel com
contraste de 3:1 ou mais; dois toques rápidos avançam duas tarefas; "100" centralizado na folha; o cartão da
prova e os blocos não mudam de altura ao informar a data nem ao trocar de opção; data limitada a 5 anos;
"0 de 4 feitas"; "1º de março"; a troca de tarefa é anunciada; a barra de opções cabe em telas mais estreitas.
**Ficou como está, para o dono saber:** os números de exemplo de "Seu desempenho" ("+45 nesta semana") e da
"Meta da semana" (92 na semana) não batem entre si; já vinham do "antes" e o Aaron pediu para manter o resto.
O lima do dia de hoje (barra e anel) tem contraste baixo com o creme no tema claro, mas tem rótulo em texto.
Não foi feito: Lighthouse (só é exigido antes de ir ao site) e teste com leitor de tela real.

**Onde sai do DESIGN.md, além da lista abaixo:** o Plano de hoje em carrossel (no sistema as tarefas ficam
lado a lado); a seta ou o play 3D no lugar do botão "Continuar"; Caveat em "continuar" e nas notas da meta.

**Arquivos da rodada 2:** `fonte/` tem agora a versão nova (`main.html`, `mesa.html`, `ingresso-fim.html`,
`pro.css`, `pro.js`) e `comparacao.html` (a página que põe as duas versões lado a lado); a versão de ontem
ficou em `fonte-rodada-1/`. Em `objetos-novos/` entraram `cal-a`, `cal-b`, `seta-a` e `seta-b` (PNG recortado
e o texto do pedido).

**Custo da rodada 2:** 4 imagens no Nano Banana 2 (2 calendários e 2 setas). Total da proposta: 11 imagens.

## Rodada 1 (15/12/2026): o que o Aaron pediu
Manter os blocos que ele escolheu para o Início (cartão da prova, continue de onde parou, plano de hoje,
meta da semana, seus simulados, seu desempenho, preparação para a prova) e tirar a cara de "feito por IA":
mais elementos de estudo, mais 3D, mais imagem, mais cor das matérias, bordas e sombras trabalhadas, interativo.

## O que mudou em cada bloco
- **Cartão da prova:** mesmo cartão em tinta com canhoto lima. Ganhou uma mesa de objetos 3D do dono
  (livros, globo, frasco, compasso, lâmpada, ampulheta) que acompanham o mouse, anos em forma de tecla que
  afunda e abre a prova do ano, e no canhoto um calendário 3D com a data: ao informar, mostra as semanas que
  faltam (dias, com 3 semanas ou menos) e o selo "sua data", como manda o DESIGN.md.
- **Continue de onde parou:** véu verde da Biologia, a célula 3D grande, "Biologia" em Dancing Script e a
  posição como bolinhas de cartão-resposta (questão 7 de 18).
- **Plano de hoje:** três peças lado a lado, na ordem (1º, 2º, 3º escritos à mão), cada uma com o objeto 3D e a
  cor da matéria; a revisão mostra o número em marca-texto lima ("14 questões para revisar"); a bolinha marca
  como feito e a contagem "0 de 3" acompanha.
- **Meta da semana:** anel e pilares em relevo por dia, as caixas tracejadas dos dias que faltam com a nota
  "20 por dia" à mão; alvo 3D.
- **Seus simulados:** cada simulado é uma tira de papel com a nota escrita à mão e circulada; cronômetro 3D.
- **Seu desempenho:** três números em caixas rebaixadas, troca de período com fundo que desliza, barras em
  relevo com a arte de cada matéria.
- **Preparação para a Unesp:** virou um cartão-resposta em folha de caderno, uma bolinha por tema (72 no
  total, 45 preenchidas); "Onde falta mais" ao lado acende a linha da matéria.

Os números são os mesmos do "antes" (dados de exemplo), com uma correção de conta: o "antes" diz
"faltam 58: 15 por dia até domingo", mas com 3 dias restantes dá uns 20 por dia; a proposta mostra 20.

## Revisão independente (15/12/2026)
Um revisor que não fez o trabalho conferiu em 1440 e 1280, claro e escuro. Apontou 1 defeito grave (anel de
foco do teclado sumia no canhoto lima), 9 médios e alguns leves; foram corrigidos: foco no padrão do sistema
(2 px, afastado 2 px), texto dos botões com contraste de 4,8:1 ou mais, sombras coloridas trocadas por sombra
neutra, etiquetas repetidas reduzidas, textos que quebravam ou vazavam em 1280, foco que se perdia ao salvar
a data, rótulo duplicado no formulário da data.

**Ficou como está, para o dono saber:** a tela ficou mais alta (2.759 px contra 2.013 px do antes, em 1440).
Com isso, os botões do Plano de hoje ficam abaixo da primeira tela (no antes, o primeiro aparecia sem rolar);
o botão "Continuar" segue na primeira tela.

## Onde a proposta sai do DESIGN.md de hoje (para o Josué decidir)
- Cartões com sombra em camadas (o DESIGN.md pede cartão sem sombra por padrão e "borda primeiro"); cantos de
  22 px (o sistema usa 14 e 18).
- Botões em relevo, com base de 4 px, que afundam 3 px ao apertar (o sistema: cor chapada, desce 1 px);
  alturas 44/50/36 (o sistema: 46/56/38).
- Objetos 3D com sombra no chão e que se mexem: os do cartão da prova seguem o mouse e os demais giram um
  pouco no hover (a regra de ícones diz "sem animação" e sem sombra).
- 7 objetos novos, fora das matérias, nas cores da marca (lima, tinta e creme).
- Caveat em notas à mão (notas dos simulados circuladas, "1º/2º/3º", "a melhor", "20 por dia"); o sistema
  reserva a Caveat para contas e fórmulas.
- Lima em mais de um detalhe por tela (anel, pilar de hoje, bolinhas de feito, dias seguidos).
- Título de bloco em 26 px/800 (o sistema: 21 px/700; o antes já usa 24/800).
- "Sua prova" e "Data da prova" deixam de ser em maiúsculas espaçadas; os botões perdem a seta.
- O ano abre um painel com "Fazer este simulado" (no DESIGN.md o ano abre direto o simulado).
- Revisão no Plano de hoje como cartão com objeto e botão (no DESIGN.md: número em marca-texto com seta);
  dias seguidos como sete bolinhas (no DESIGN.md: feixe de luz).

## Arquivos
- `fonte/main.html`, `mesa.html`, `ingresso-fim.html`: o conteúdo novo da aba.
- `fonte/pro.css`, `fonte/pro.js`: estilos e interações.
- `fonte/monta.py`: junta o conteúdo novo com a casca do site (menu, topo, fundo) copiada de
  `inicio/corrigido.html` do artefato e gera `inicio/pro.html`. Os caminhos apontam para a pasta de trabalho
  da sessão; ajustar antes de rodar.
- `fonte/corta.py`: recorta o fundo das imagens geradas (rembg + preenchimento dos miolos claros).
- `objetos-novos/`: os 7 objetos gerados no Nano Banana 2 (PNG recortado e o texto do pedido de cada um):
  cronômetro, alvo, prancheta, cartão-resposta com lápis, calendário, gráfico de barras e fichas de revisão.
  As referências de estilo foram `docs/capas/historia/AMPULHETA.png`, `matematica/ABACO.png` e
  `fisica/LAMPADA.png`. A prancheta foi gerada e não entrou na tela.
- As peças 3D das matérias vêm de `docs/capas/` (artes do dono) e de `app/public/conteudo/capas/ic-*.webp`.

## Custo
7 imagens no Nano Banana 2 (1K). Nenhum outro serviço pago.
