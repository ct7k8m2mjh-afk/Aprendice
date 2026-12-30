# Revisão de Matemática: o que a equipe achou e o destino de cada item (27/12/2026)

Nove funções, dois estudantes simulados e três conferentes. Cada achado foi refeito por um conferente que não o fez; o que não se
sustentou saiu ou foi trocado. As funções estão em `EQUIPE-DE-REVISAO.md`, na mesma pasta.

## Consertado direto (conteúdo no molde aprovado e funcionamento)

| O que o aluno sofria | Conserto | Páginas |
|---|---|---|
| Lia gráfico olhando só a coluna mais alta | Página nova "Leitura de tabelas e gráficos": título, eixo, legenda e o segundo dado, antes da conta | M14.2 p.1 |
| Não sabia transformar um acontecimento em gráfico (garrafa, torneira) | Página nova "Uma história em gráfico" | M05.3 p.2 |
| Buscava "unidades de medida", "tonelada", "converter" e não achava nada | Página nova "Unidades de medida" | M01.3 p.3 |
| O exemplo de modelagem era de idades; a prova fala de preço fixo mais preço por hora | Tabela, exemplo e figura novos ("5 a mais que Bia" cruza na conta) | M04.5 p.1 |
| O Cuidado avisava de um erro raro e calava o mais marcado no Enem 2024 | Cuidado novo, com números | M14.2 p.2, M07.2 p.1, M03.1 p.1, M02.3 p.2, M08.4 p.2, M05.5 p.1, M02.4 p.2, M02.3 p.3 |
| Juros compostos e regra de três inversa sem o porquê | Bloco Por quê; pagamento no meio do prazo | M03.4 p.1, M02.2 p.1 |
| "Mínimo" levava a MMC e à parábola | Palavras novas na busca e bloco "Quantidade mínima" | M04.4 p.1 |
| O texto falava em camadas e o prisma era liso | As seis camadas desenhadas | M11.1 p.1 |
| Na balança, a mesma cor marcava o peso que sai e o que fica | Só o que sai fica em terracota | M04.1 p.1 |
| A busca do topo do site não conhecia o livro (386 dos 747 termos davam "Nada encontrado") | Grupo "Revisão" na busca | site todo |
| "Continuar" abria a página 1, e não a página em que o aluno parou | Abre na página (ou parada) certa | 107 tópicos e a lição do ciclo |
| O menu do site piscava a cada troca de tópico (12 de 12 medidas) | O caderno fica na tela enquanto a folha chega; os tópicos vizinhos já vêm prontos | livro e tabuleiro |
| 32 dos 279 títulos, escritos na busca do livro, abriam outra página | O título inteiro abre a página dele (teste com todos os títulos) | livro e tabuleiro |
| O nome do capítulo sumia dentro do livro, e o capítulo acabava sem aviso | Alto com o capítulo, como pede o `DESIGN.md`; "Próximo capítulo" no botão; aba lida mais cheia | 113 tópicos |
| Com o mouse no menu da esquerda, a roda não rolava a página | Volta a rolar | site todo |
| Print da questão 171 do Enem 2024 cortado embaixo | Refeito da prova oficial | 1 questão |

## Aprovadas pelo dono em 28/12/2026 (as seis; na 6, a opção "Maior e com a cor do desenho")

Grupo "Ideias dos revisores". Hoje no código do site; o desenho de cada uma está no `DESIGN.md`.

1. `rev-ideia-assistir`: "Assistir" passo a passo. A solução fica na tela, cada passo para e espera "Próximo"; o botão só aparece nas 48 páginas em que algum termo muda de lugar.
2. `rev-ideia-vaso`: a figura de "Uma história em gráfico" acontece: o vaso enche e a linha nasce junto.
3. `rev-ideia-fim-capitulo`: acabou o capítulo, a casa se completa e o peão pula para a próxima.
4. `rev-ideia-pouco-tempo`: o tabuleiro acende só as casas que mais caem.
5. `rev-ideia-casas`: casa 4 "Razão e proporção", com animação nova, e casa 12 "Ângulos, Pitágoras e semelhança".
6. `rev-ideia-regra`: a regra maior que a conta do exemplo e com a cor do desenho.

**Teste cego antes de ir à página:** uma pessoa de fora viu antes e depois, sem explicação, e disse o que mudou. O que ela não entendeu ou estranhou foi
corrigido na amostra: "Tenho pouco tempo" agora diz por que aquelas casas, e as apagadas continuam legíveis; no "Assistir", a linha 3x = 15 aparece e o 3
passa dividindo; os dois tópicos que saem da casa 4 são mostrados na casa 8; a regra não encosta mais na borda e a cor vale também no quociente, na
potência e na linha do log 6; o ponto do gráfico tem a cor do trecho.

**Como ficou (28/12/2026):** a cor entrou em 180 páginas (2 a 3 agentes por página: quem pinta, quem confere e um revisor de fora no conjunto); a conta do
meio entrou em 65. Em 18 páginas o próprio desenho teria de mudar de cor para cada cor ter um sentido só: ficaram com o desenho de antes e a mudança foi à
página de aprovação (`rev-cor-um-sentido`; a versão pronta está no commit 9de54879b). O "Assistir" aparece em 52 páginas. O revisor de fora achou uma conta
que aparecia sem o expoente por 1,8 s (M06.5 p.2) e mais nove pontos, todos corrigidos antes de publicar.

## Guardado para a próxima rodada (bom, mas seis propostas já é o limite)

- "Assistir" em mais cerca de 19 páginas que dizem "Passe", "Isole" ou "Multiplique em cruz" e o motor ainda não reconhece (M09.1 p.1, M09.3 p.3, M09.5 p.1, G32 p.2, M05.5 p.2, G10 p.1).
- Conta do meio que não coube no notebook: G01 p.3, M02.2 p.2, M02.5 p.2, M03.5 p.1, M05.2 p.1, G07 p.3, M13.4 p.1, M13.5 p.1, G32 p.1, M11.4 p.1.
- Cor dentro de fração (só o numerador ou só o denominador): M14.5 p.2 é a que mais ganharia.

- A conta errada riscada no Cuidado (56 páginas já dizem a conta errada em palavras).
- A palavra que outra página explica abre um bilhete com a definição (198 de 290 páginas usam ao menos uma).
- "Regras do capítulo": a última aba junta as regras, e o aluno pode cobrir para lembrar. Antes, trocar as regras que dependem da figura.
- Carta de capítulo com um tópico só: listar as páginas que há dentro (9 casas).
- Sumário dentro do fichário. Antes, desenhar como a busca aparece nas seis divisórias.
- Casa 18: base vezes altura no lugar do terço do cone. A cena já existe: `camadas`, em `app/src/ui/revisao-livro/cenas/mat-novas.ts` do commit cc991d91e.
- Seis páginas repetem outra até 4 páginas depois (M12.3 p.3 e G13; M15.2 p.3 e G26; M16.1 p.2 e G24; M04.4 p.3 e G07; M14.4 e G22; M16.1 p.3 e G23). Tirar página é apagar conteúdo: precisa da palavra do dono.
- Opiniões soltas dos nove revisores: `OPINIOES.md`, na mesma pasta.

## Recusado pelos conferentes

O "vezes" mais junto nas contas (não se percebe, e ele já pediu mais espaço, não menos); "Assistir" que segue sozinho (mais lento, 42 s); trocar "pelo menos"
por "no mínimo" na tabela de Inequações (a prova usa mais "pelo menos").
