# titulo-caderno-2: título em duas letras, e nenhuma linha desperdiçada

Pedido do dono (`titulo-caderno`, 31/12/2026, 22h22, Peço mudanças): "Voce pode usar a fonte original do aprendice para trazer algo diferente ao titulo primcipal. Ocupar duas linhas misturar a fonte atual com a fonte original do aprendice para fazer um titulo mais dinamico e ocupar um pouco mais espaco do caderno. Veja que tem um espaco sobrando nas ultimas linhas. Você desperdiçaria linhas de um caderno se fosse um humano? Nao."
**Quem põe na página é a coordenação. Não juntar ao site antes do Aprovo.**

Linha para o fim de `const P` (fotos `t2<opção>-<tela>.jpg` desta pasta, em `img/`):

```json
{"id": "titulo-caderno-2", "grupo": "Revisão de Matemática: caderno", "titulo": "Título em duas letras e o pé da folha usado", "texto": "O título mistura a letra atual com a cursiva do Aprendice, e as linhas que sobravam no pé foram usadas. Escolha uma das três misturas.", "opcoes": [["t2Z", "No ar hoje"], ["t2A", "Cursiva embaixo"], ["t2B", "Cursiva em cima"], ["t2C", "Cursiva maior"]], "telas": [["pc", "Caderno"], ["duas", "Duas palavras"], ["longo", "Título comprido"], ["uma", "Uma palavra"], ["note", "Janela de notebook"], ["escuro", "Escuro"]]}
```

Recomendo a C: a cursiva é a maior letra da folha e mostra logo o que diferencia o tema.

## Como funciona
- **Onde o título se parte:** `parteTitulo`, em `app/src/logica/folha.ts`. A segunda parte é a última palavra, a que levava o risco verde, com a preposição dela ("Teorema / de Pitágoras", "Equação / do 1.º grau"). Nada escolhido à mão; 283 títulos conferidos por teste. Uma palavra só: inteira na cursiva, maior.
- **Espaço:** o título ganha de duas a cinco linhas do caderno, só as que o resto da folha deixa. Onde não sobra nenhuma linha, as duas letras ficam lado a lado, na mesma linha: em 1440 x 900 são 14 das 283 páginas; em 1280 x 720, 148; em 1366 x 657, 263, a dos pedreiros entre elas.
- **Pé da folha:** à esquerda, o desenho cresce até 40% e a letra de dentro não; as cenas que se mexem e os 6 desenhos com raiz não crescem. À direita, as linhas vão para entre os blocos e para os passos do exemplo; uma fica antes do botão.
- **As duas linhas nunca se tocam** nem saem da folha: a tinta é medida letra a letra, e o título diminui um pouco quando precisa (`ferramentas/visual/titulo_tinta.cjs`: 0 casos nas três misturas e nas três janelas).
- **Conta dentro do desenho:** textos colados (o 2 de log₂, o expoente) andam juntos quando o desenho cresce.
- **Ver as três:** `/?tit=A`, `?tit=B` ou `?tit=C` antes do `#`. Com a escolha, saem as outras duas do código.

## Ficou de fora
- Ainda sobram 3 linhas ou mais à esquerda em 33 páginas de 1440 x 900 (a maior, 5: M04.1-2 e M01.3-1). O desenho delas já ocupa a largura da folha.
- Mapa, Confira e Véspera da lição M10.4 ganharam o título, e o pé delas continua como estava.
