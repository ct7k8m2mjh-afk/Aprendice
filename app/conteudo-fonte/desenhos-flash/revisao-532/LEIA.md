# Revisão dos 532 desenhos antigos dos flashcards (01/01/2027)

Pedido da coordenação: leitura às cegas dos desenhos que já estavam no site. Cinco defeitos contam: leitura maliciosa, objeto trocado, fato errado, acabamento quebrado e desenho ou descrição que entrega a resposta. Gosto não conta. Nada foi gerado: 0 crédito.

**Como foi.** Quatro leitores viram cada desenho sem saber a pergunta ("o que você vê em dois segundos?"); outros quatro compararam com a pergunta e com o fato. Depois dos consertos, duas rodadas com leitores novos, às cegas e com o antes e o depois lado a lado, e o que eles reprovaram foi refeito.

| | |
|---|---|
| Desenhos lidos | 532 |
| Com defeito apontado pelos leitores | 142 (144 achados) |
| Achados por programa em todos os desenhos (`varre.py`), fora os de cima | 35 |
| Consertados | 167 |
| Só a descrição reescrita | 8 |
| Ficaram como estão (não era erro) | 2: `por-d024` e `ing-d074` |
| Descrições trocadas ao todo | 18 |

**Por tipo:** acabamento 128 (borda cortada sem contorno, fio da cor do fundo de geração na borda, traço que some no tema claro, sombra ou brilho que vira argola no escuro), fato errado 34, descrição que não batia com o desenho 9, leitura maliciosa ou ofensiva 5, objeto trocado 2, entrega a resposta 1.

`registro.json` traz cada um: defeito, conserto, peça reaproveitada, o que foi traçado, descrição de antes e de depois e a fonte do fato. O `.txt` de cada desenho ganhou uma linha "revisão de 01/01/2027".

## Onde o programa foi além de retocar
Peça já gerada, repetida, girada ou trazida de outro desenho nosso: `bio-d026`, `bio-d043` (cérebro do `bio-d040`), `bio-d047` (lago do `geo-d064`; é a maior troca de cena), `bio-d053`, `geo-d009`, `geo-d012`, `his-d041` (sapatos do `his-d069`), `mat-d011`, `mat-d057`, `qui-d015` e `qui-d066` (átomos do `qui-d054`), `qui-d030` (seta do `fis-d026` no lugar da mão deformada), `por-d035`, `ing-d002`, `ing-d072`, `fs-d023`.
Pintado ou traçado por programa, porque o erro pedia: a roupa de pedra do `por-d007`, a cor das células do `mat-d045`, a cor do menino e da porta do `por-d004`, o raio da fibra do `fis-d039`, o balcão do `ing-d048`, o painel da mesa do `ing-d067`, o tripé do `por-d046`, a terra arada do `his-d008`, o céu do `ing-d028` e do `geo-d020`, a troca de tom de pele entre dois homens da fila do `fs-d031`.

## Os dois que só gerando de novo (feitos em 01/01/2027, 3 créditos, uma tentativa cada)
| Desenho | Defeito que tinha | Como ficou |
|---|---|---|
| `his-d068` (hilotas) | o rosto de um homem curvado encostava no quadril do outro | três homens separados: um ceifa ajoelhado, outro carrega o feixe de pé, o guerreiro vigia atrás do trigal |
| `qui-d044` (metal de sacrifício) | as placas do casco lembravam queijo furado | três barras de metal em fila: inteira, roída e quase no fim |

Antes e depois: `docs/design/evidencias/flash-dois-gerados.jpg`. Referências, prompt e acertos estão no `.txt` de cada um. `gerados.py` faz os acertos e o recorte a partir da imagem do Higgsfield; `monta.py` não mexe mais nesses dois. Gasto do teto de 90: 85,5; restam 4,5.

## Refazer tudo
```
mkdir -p /tmp/antes && git archive 27a3ac187 app/public/ilustracoes/flash2d | tar -x -C /tmp/antes --strip-components=4
cd app/conteudo-fonte/desenhos-flash/revisao-532 && ENTRA=/tmp/antes SAI=/tmp/depois python3 monta.py      # dois minutos
ENTRA=/tmp/antes SAI=/tmp/depois NODE_PATH=$(npm root -g) node prova.cjs folha.jpg bio-d026 qui-d066       # antes e depois, com o cartão de verdade
```
`ferr.py` são as ferramentas; `grupo0.py` a `grupo4.py`, os consertos; `grupo5.py`, a segunda passada; `varre.py` procura os três defeitos que se repetem em todos os desenhos. Sempre com `ENTRA`: lendo os desenhos já consertados, o conserto entra duas vezes e estraga.
