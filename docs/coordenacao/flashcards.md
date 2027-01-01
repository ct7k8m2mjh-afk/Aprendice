# Flashcards: por onde começar

Uma página para quem pega os flashcards numa conversa nova. As regras do cartão estão no `CLAUDE.md` (Vocabulário, **Flashcard**); as medidas, no `DESIGN.md` (**Flashcards**); o texto das perguntas é da Fábrica (`fabrica_saida/conteudo/flash-perguntas/CRITERIO.md`). Ramo: `flash-cartao`. Hoje são 615 cartões: 588 com desenho nosso e 27 com figura (`flashImg`, Bio, Quí e Mat).

## 1. O cartão aparece em seis lugares
Mudou o cartão (cor, desenho, letra, posição)? Confira os seis.

| | Lugar | Como | Arquivo (em `app/src/`) |
|---|---|---|---|
| 1 | Aba Flashcards, `/flashcards` | desenhado: `FlashcardView` | `telas/FlashcardsGeral.tsx` |
| 2 | Treino geral, `/m/bio/treino` | desenhado: o mesmo `FlashcardView` | `telas/Treino.tsx` |
| 3 | Botão Flashcards da matéria, `/m/bio` | desenhado, encolhido: `PalcoCartoes` | `telas/Materia.tsx` |
| 4 | Botão Flashcards do Início, `/` | desenhado, encolhido: `PalcoCartoes` | `ui/inicio/FlashcardsInicio.tsx` |
| 5 | Baralho, `/flashcards?m=bio` | copiado: capa e montinhos | `ui/BaralhoMateria.tsx` |
| 6 | Fim da rodada | copiado: miniaturas | `ui/FimRodada.tsx` |

Cor, letra e medida mudam juntas nos quatro primeiros, que usam as mesmas classes. Peça nova no cartão (linha, botão, aviso) entra também em `ui/CartaoVitrine.tsx`, que repete a montagem para os botões; `cartaoVitrine.test.ts` compara os dois. Nos dois copiados, com código e medidas próprios, a mudança **não** chega sozinha.
Endereços: `?m=bio&so=venc`, `novos` ou `treino` abre a sessão; `&mod=B08`, um tema; `&c=bio-d004`, um cartão.

## 2. Onde fica cada coisa
- **Cartão:** `ui/Cartoes.tsx` (cartão, leque, correção), `ui/CartaoVitrine.tsx` (o dos botões), `ui/Desenho2D.tsx` (desenho), `ui/PistaForca.tsx` (pista).
- **Estilo:** `estilo/flashcard.css` e `estilo/baralho.css`. Tudo é medida × `--fk` (1,2; 1,06 até 1360 px de largura ou 720 de altura; no baralho, 820 de altura).
- **Cores:** `logica/corCartao.ts` (o tom forte de cada matéria, só do cartão; a paleta do site não muda).
- **Corretor:** `logica/correcao.ts` (certo, quase, errado) e `logica/grafia.ts` (acento e letra trocada).
- **Sessão e revisão:** `logica/sessaoFlash.ts`, `logica/revisao.ts`, `estado/notaFlash.ts`, `estado/tirados.ts` (os do "Não").
- **Texto dos cartões:** `app/conteudo-fonte/flash/<matéria>.json` (Bio, Mat, Por, Quí) e `app/conteudo-fonte/materias/<matéria>.json` (as outras). Trocou o fato, id novo; só a pergunta, mesmo id.
- **Desenhos:** `app/public/ilustracoes/flash2d/<id>.webp` (até 420 px de altura), a descrição em `app/src/dados/desenhos2d.json` e a origem, com o pedido completo, em `app/conteudo-fonte/desenhos-flash/<id>.txt`. Na mesma pasta: `chave.py` tira o fundo; `fecha.py`, logo depois, devolve a cor ao que a chave deixou meio transparente dentro do desenho (marrom em História); `conserta.py`, `pecas.py`, `rede.py`, `cidade.py` e `novos.py` mostram como tirar, repetir ou montar peças de desenhos que já temos, sem gastar crédito.
- **Testes** (`testes/`): `flash*`, `baralhoMateria`, `cartaoVitrine`, `corCartao`, `correcao20`, `fimRodada`, `grafia`, `menuMaterias`, `pistaForca`, `previasFlash`. Conteúdo: `app/scripts/confere_flash.ts`.

## 3. O que não muda sem Aprovo
Conserto de erro não precisa de Aprovo (`CLAUDE.md`). O resto volta à página de aprovação. As palavras do dono estão em `docs/pedidos-do-dono.md`, na data.

| O que ele aprovou | Proposta | Data |
|---|---|---|
| Uma cor só; verde, âmbar ou vermelho no anel e no ícone; seletor em botões | página de 18/12 | 18/12 |
| Nome da matéria pequeno e apagado no canto | `flash-nome-menor` | 21/12 |
| Fio claro em volta do desenho, só no escuro | `flash-desenho-escuro` | 21/12 |
| O cartão: desenho à esquerda, pergunta e caixa à direita, tom forte | `flash-cartao-foco` | 22/12 |
| Cartas em leque e contagem no pé da tela | `flash-leque` | 22/12 |
| Desenhos atuais; ilustração gerada, nunca por código | `flash-desenhos-novos`, `flash-desenhos-maiores`, `flash-desenho-codigo-2` | 22/12 |
| Pista: lâmpada que quebra e vira tracinhos, a 40% | `flash-pista-opacidade` | 23/12 |
| Letras em cima dos tracinhos | `flash-pista-letras` | 25/12 |
| Fim da rodada | `flash-fim-rodada` | 25/12 |
| Baralho, dentro da aba | `flash-baralho`, `flash-aba-temas` | 30/12 |
| Cartão tirado com "Não" pode voltar | `flash-tirados` | 30/12 |
| Na matéria, só um botão que chama a aba, com o cartão de verdade | ordem direta (`flash-treinar`) | 30/12 |

## 4. Prova de uso, antes de toda entrega
1. Monte o site com `bash ferramentas/coordenacao/confere.sh <pasta>` e abra: em `app/`, `npx vite preview --outDir <pasta> --port 4861 --host 127.0.0.1`.
2. Rode as duas partes ao mesmo tempo (cerca de um minuto cada):
   `PARTE=uso NODE_PATH=$(npm root -g) node ferramentas/visual/uso-flashcards.cjs http://127.0.0.1:4861`
   `PARTE=fotos NODE_PATH=$(npm root -g) node ferramentas/visual/uso-flashcards.cjs http://127.0.0.1:4861 <fotos> geo-d042`
   A primeira faz a rodada até o fim, só com teclado, Enter segurado e clique duplo, em 1440×900, 1366×657 e 1280×720, claro e escuro. A segunda fotografa os seis lugares.
   Mudou `ui/Desenho2D.tsx` ou entrou desenho novo: `python3 ferramentas/visual/fio-flashcards.py` mede o fio claro do tema escuro em todos (reprova se faltar um pedaço de reta).
3. **Olhe as fotos.** O programa não vê desenho feio nem letra apagada.
4. Tamanho, cor ou opacidade: três medidas lado a lado, e a prancha vai no pacote.
5. Desenho novo ou pergunta nova: um agente que não viu a resposta olha o desenho ao lado da pergunta. Ele não entrega nem contradiz a resposta, e **os números batem** (pergunta "2k e 7k", pilhas de 2 e 7). Em geometria, prolongue a linha e meça: em `mat-d073` o gerador fez a bissetriz no lugar da mediana. Onde a pergunta fala em tamanho, meça a pessoa do desenho: em `his-d075` a catedral tinha só 8 homens de altura.

## 5. Erros que já aconteceram
- A pergunta mudou e o desenho ficou: `geo-d042`, `geo-d044`, `fis-d006` e `mat-d053` (01/01/2027).
- A pergunta nova parou de explicar o assunto e o desenho antigo passou a dar a resposta: `geo-d038`, `geo-d033`, `fs-d062`, `fis-d071`, `bio-d001` e `qui-d066` (01/01/2027). Olhe também o que o corretor aceita (`aceita`): se a cena, dita em palavras comuns, vale como certa, o desenho entrega.
- Cartão novo muda a correção dos antigos: as palavras dele entram no vocabulário da matéria e podem ficar perto demais da resposta de outro cartão ("entre" barrava "estre" por "Éster"; "reagentes" fazia "reagent limitante" dar errado). Antes de juntar um lote, compare a correção de todos os cartões, com e sem ele, e rode `prova.sh` (01/01/2027).
- O cartão mudou e os botões da matéria e do Início ficaram 8 dias com o antigo (22 a 30/12).
- Redesenhei por código os blocos e as bolinhas de `qui-d078`, e a coordenação recusou (01/01/2027): o dono quer ilustração gerada (22/12). Por programa, só defeito pequeno: limpar o fundo, fechar um contorno, acertar uma ponta, mudar uma cor. Peça que já foi gerada pode ser recortada e repetida.
- O gerador desenha bem e erra o fato: cigarra com as patas do lado errado, cordão do embrião saindo do traseiro, DNA de bactéria com pontas soltas, poro que não atravessa a parede, lente ampliando o peixe em vez do tentáculo (01/01/2027, cinco em onze). Antes de aceitar, ponha a foto ou o esquema ao lado e confira lado, ligação, contagem e de onde cada coisa sai; depois, um leitor de fatos que não fez o desenho.
- Mostre o desenho a alguém de fora **sem dizer a pergunta** e peça "o que você vê em dois segundos?" (01/01/2027). Foi assim que apareceram um pão de hambúrguer no lugar da enzima, uma leitura maliciosa na peça do escritor, um fio de bordado com cara de arame farpado e pedras com cara de ovo. Nem o fato, nem o acabamento, nem eu tínhamos visto.
- Roupa ou peça da cor do fundo pedido vira furo no cartão (a camisa azul da criança em `mat-d068`, 01/01/2027). Olhe cada desenho no claro e no escuro: o que tem a mesma cor do cartão nos dois é buraco. O recorte certo é `app/conteudo-fonte/desenhos-flash/levas/recorta.py`, com a opção `inteiro` quando há no desenho uma cor parecida com a do fundo. Onde a borda é fina e cheia de pontas (trigo, cabelo) ou não tem traço (água), ele deixa um fio da cor do fundo: use a função `recorte` de `revisao-532/gerados.py`, que separa em cada pixel da borda a cor do fundo da cor do desenho (`his-d068` e `qui-d044`, 01/01/2027).
- Dos 532 desenhos que já estavam no ar, 167 tinham defeito que ninguém tinha visto (01/01/2027): célula com cara de seio, cadeia com cara de espermatozoide, ponteiro no meio do verde em "passou por pouco", anticorpo preso pelo pé, carro na contramão, eleitor com três mãos. A lista, os consertos e como refazer: `app/conteudo-fonte/desenhos-flash/revisao-532/LEIA.md`.
- Conserto por programa também estraga: linha em degraus, sola roída, contorno comido, cor que vaza para o rosto (01/01/2027, 42 casos na primeira conferência). Todo conserto volta a um leitor de fora, com antes e depois ampliados, e parte sempre do desenho original do git: em cima do já consertado, ele entra duas vezes.
- O que mais se repete no acabamento, e o `varre.py` da mesma pasta acha sozinho: fio da cor do fundo na borda da cena, traço creme que some no tema claro, sombra ou brilho meio transparente que vira argola no escuro. Rode nos desenhos novos antes de entregar.
- Sol e tronco cortados pela borda da imagem viram peça serrada no cartão (01/01/2027): o pedido diz "nothing touches the edge of the image", com folga nos quatro lados.
- Clique duplo desfazia o que o primeiro clique fez (30/12): todo botão que troca de função espera 600 ms.
