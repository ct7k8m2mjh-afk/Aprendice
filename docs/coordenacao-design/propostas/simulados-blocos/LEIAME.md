# Aba Simulados em blocos, com busca e filtros (proposta do Aaron, 23/12/2026)

Proposta, não é o site. Está na página de aprovação dos Simulados do Aaron (artefato "Alterações simulado aron",
https://claude.ai/artifact/6jgbvqoWt2zxoZZDdkmyGQ), primeira proposta da página, com antes (a aba no ar, que não muda
desde 15/12) e depois, só computador (1440 e 1280) e só tema claro. Só entra no site com o Sim do Josué.

Pedido do Aaron: "Na parte de simulados a gente vai usar um meio de pesquisa como filtros. Tem uma opção lá que estava
de filtros. Porém, eu quero que você padronize a aba de simulados igual todas as páginas do app já estão padronizadas
meio em bloco, sabe? E isso eu preciso que fique o mais simples possível, porque a parte de simulados está muito
confusa ainda."

## O que é
Uma tela só, sem abas, em três blocos, com as medidas dos blocos da aba Início do Aaron (canto de 18 px, sombra do
cartão, título em Inter Tight com a pincelada lima, fundo do site com a aguada e o "A"):

1. **Encontre sua prova** (bloco grande, cabeçalho escuro de 200 px): busca grande (sem acento; acha por sigla, nome,
   cidade ou estado; "usp" acha a Fuvest), uma linha de filtros (Minha região ou Todas; Pública ou Particular; Ano) e
   uma linha por instituição, com ano, questões, tempo e "Começar". As provas do aluno (ENEM e Fuvest, no exemplo)
   ficam em cima com "Sua prova". Instituição com mais de uma prova no ano mostra pílulas com o nome de cada uma
   embaixo do nome ("I · Enfermagem e demais cursos", "II · Medicina"; ENEM: "1º dia", "2º dia", "Prova inteira").
   Oito linhas e "Mostrar todas as N".
2. **Simulado por conteúdo**: as 9 matérias com a bolinha na cor de cada uma, 10, 20, 30 ou 45 questões, "Escolher os
   conteúdos".
3. **Seus simulados** (escuro): o começado com "Continuar"; os feitos com "Refazer erradas". Aluno novo: o bloco fica
   no lugar com "Seu primeiro simulado aparece aqui, com a nota e as questões para refazer."

"Começar" leva direto à tela de configuração do simulado, que já existe no site (na prévia aparece só um recado na
própria linha: "Aqui o simulado começa: Fuvest 2027, 79 questões, 5 h.").

## Como foi feito
Um construtor fez a primeira versão; um revisor independente achou 1 defeito grave, 9 médios e 8 leves; o construtor
refez; eu conferi os prints e rodei os testes de novo. O que a revisão mudou:
- saiu a barra de confirmação no pé (repetia a linha, pedia um segundo clique e cobria conteúdo);
- as edições I, II, III ganharam nome e foram para baixo do nome da instituição (antes eram uma coluna de 250 px que
  só 11 das 57 linhas usavam e espremia o nome; hoje nenhum nome quebra de linha, nas duas larguras);
- o ano tem uma fonte só: com o filtro num ano, as linhas mostram esse ano fixo; ano digitado na busca liga o filtro;
- "Mostrar todas" abre a lista inteira de uma vez (antes, de 8 em 8: sete cliques para ver as 57);
- botão em tecla só na ação principal ("Continuar" do simulado começado e "Escolher os conteúdos"); o resto é o botão
  liso do site;
- fundo do site (aguada lima e "A"), contorno dos controles com 3:1, estado de aluno novo, tela que não pula ao abrir
  (CLS 0 com processador 4 vezes mais lento; era 0,23);
- na página de aprovação o quadro tem a altura da tela inteira, sem rolagem por dentro (lição de 22/12).

Fontes em `fonte/`: `sim.html`, `sim.css`, `sim.js`, `monta.py` (junta tudo num arquivo só, com as fontes e os dados de
`../simulados-provas/dados.js` embutidos; não pede nada à rede), `t-sim.cjs` (testes) e `sim_indice.py` (põe a seção
no topo da página de aprovação, sem tirar as anteriores). Resposta do Aaron: `respostas/simulados-blocos-20` (Aprovo,
Peço mudanças ou Recuso, com comentário).

## Conferido
`t-sim.cjs`: 412 de 412, em 1440 × 900 e 1280 × 800, com mouse, teclado e toque, aluno novo, página inteira, movimento
reduzido e axe sem violação em 9 estados por largura; pior contraste de texto 6,50:1; todos os textos da proposta com
15 px ou mais e todos os alvos com 44 px ou mais; nenhum branco ou preto puro, nenhum pedido de rede. Página de
aprovação conferida no toque (busca, filtro, "Começar", aluno novo, lado a lado, 1280). Não conferido: Safari e iPad de
verdade (só Chromium), Lighthouse (é protótipo no artefato, não é o site), leitor de tela de verdade, tema escuro
(fora por ordem do Aaron). A segunda versão não passou por um segundo revisor independente: foi conferida por mim.

## Para o Josué decidir
- **Estrutura nova da aba:** somem as abas "Provas" e "Por conteúdo"; tudo fica numa tela, e o histórico entra nela.
- **A busca troca a região para "Todas"** enquanto há texto (quem busca quer achar a prova onde ela estiver); o X
  devolve "Minha região". "Limpar" limpa só tipo e ano.
- **Sem confirmação antes de começar:** a proposta conta com a tela de configuração que já existe.
- **Nomes das edições por extenso** ao lado de I, II, III (a regra de 03/12 pede I, II, III sem "fase"; os nomes vêm
  dos dados do site; a palavra "fase" só ficou onde é ela que separa as provas: UECE 2020 a 2022).
- **Botões:** "Começar" é o liso escuro cheio (o liso do site é na cor da matéria; aqui não há matéria).
- **Dados de exemplo:** aluno de São Paulo com ENEM e Fuvest; FMJ tratada como pública; ENEM 2025 com 177 questões na
  prova inteira e 87 no 2º dia, e Fuvest 2027 como ano mais novo, como estão no banco; "UFT 2022: 73 questões, 9 h"
  vem assim do `dados.js` (conferir).
- **Casos altos:** UEA tem 5 provas no ano com nomes longos (a linha chega a 221 px no 1440 e 271 no 1280).
- **Casca da prévia** (menu e barra de cima) é cópia da casca do site e tem alvos e textos menores que 44 e 15 px:
  ficou como está, não faz parte da proposta. A barra de cima tem a busca geral do site: são duas buscas na primeira
  tela.
