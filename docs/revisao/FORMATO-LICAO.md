# Formato da lição da revisão em livro (`docs/revisao/<matéria>/licoes/<id>.json`)

A revisão em livro ("O livro com mapa e aula em passos", aprovada pelo dono em 13/12/2026) mostra um capítulo do livro por tópico da revisão geral. O tópico que tem **lição** abre com mapa do capítulo, paradas lidas em passos, Confira e Folha de véspera; o tópico sem lição abre numa página dupla simples, com o que já está em `geral.json`.

Uma lição é um arquivo JSON por tópico. O nome do arquivo e o campo `id` são o **id do tópico em `docs/revisao/<matéria>/geral.json`** (ex.: `M10.4.json`). Esse id e os ids das paradas são a chave do progresso do aluno: **não mudam** (princípio 7).

Primeira lição: `docs/revisao/mat/licoes/M10.4.json` (Ciclo trigonométrico e arcos), levada do protótipo aprovado sem mudar o texto (conferido pela lente de fatos em 12/12/2026; o teste `app/src/testes/revisaoLivro.test.ts` compara palavra por palavra com `docs/revisao-site/atelie/revisao-livro/prototipo/kit/conteudo.js`).

## Como o texto é escrito

Vale para todo campo de texto (título, pergunta, parágrafos, fórmula, células da tabela, exemplo, guarde, cuidado, Confira):

- **Matemática entre `$…$`**, no mesmo LaTeX das revisões do site (`app/src/logica/latex.ts`): fração **sempre** `\frac{a}{b}` (o site empilha: numerador, barra, denominador) e raiz `\sqrt{x}`. Dentro das chaves vai o texto como se lê: `$\frac{π}{180°}$`, `$\frac{\sqrt{3}}{2}$`, `$\frac{cateto adjacente}{hipotenusa}$`. Nunca "3/5" nem "3 ÷ 5" na linha (a validação recusa "número/número" fora de `$…$`).
- **Negrito entre `**…**`**: `um **giro**: um ponto que anda…`.
- Sem HTML. Sinal de menos é "−" (U+2212), grau é "°", espaço de milhar é o espaço fino sem quebra (U+202F), como no resto do site.
- Só a fração e a raiz vão entre `$…$`; o resto da conta é texto: `210° · $\frac{π}{180°}$`, `cos² x = 1 − $\frac{9}{25}$ = $\frac{16}{25}$`.

Para o leitor de tela e para a busca, a fração é lida "a sobre b" e a raiz "raiz de x".

## Estrutura

```
{
 "id": "M10.4",                      // id do tópico em geral.json (= nome do arquivo)
 "materia": "mat",
 "capitulo": "Trigonometria",
 "titulo": "Ciclo trigonométrico e arcos",
 "resumo": "uma ou duas frases: o que o capítulo ensina (aparece como dica do subtítulo do mapa)",
 "resumo_curto": "uma linha para o mapa (opcional; sem ele o mapa mostra o resumo)",
 "figura": "ciclo",                  // nome da figura animada no registro de figuras (ver abaixo)
 "antes":  [ {"id": "M10.1", "titulo": "..."} ],   // tópicos para ler antes (opcional; abrem no livro)
 "depois": [ {"id": "M10.5", "titulo": "..."} ],   // tópicos para ler depois (opcional)
 "na_prova": { "total": 68, "texto": "frase com a contagem e os anos", "provas": ["Unicamp", "UERJ"] },   // opcional
 "blocos": [ <PARADA>, ... ],        // as paradas do capítulo, na ordem do caminho (o mapa foi desenhado com 10)
 "confira": [ <PERGUNTA>, ... ]      // "Confira se entendeu": pelo menos uma
}
```

### PARADA

```
{
 "id": "radiano",                    // curto, sem espaço; único na lição; NÃO muda depois de publicado
 "titulo": "Grau e radiano",         // aparece no mapa (1 a 3 linhas de até ~20 letras) e no alto da página
 "pergunta": "O que é 1 radiano, e por que π rad vale 180°?",   // o que o aluno se pergunta; aparece sozinha, antes do texto
 "texto": [ "parágrafo 1", "parágrafo 2", ... ],                // um parágrafo por clique (2 a 4)
 "cena": "radiano",                  // cena da figura nesta parada (tem de existir na figura)
 "mov": [ [[0, 300], [57.3, 1400]], null, ... ],   // opcional: o que a figura faz quando cada parágrafo entra
 "formula": "π rad = 180°",          // opcional: o quadro da fórmula, sob a figura
 "formula_em": 2,                    // opcional: parágrafo (a contar do zero) em que a fórmula chega; padrão 0
 "tabela": <TABELA>,                 // opcional
 "exemplo": <EXEMPLO>,               // opcional: escrito à mão no caderno, uma passagem por clique
 "guarde": "π rad = 180°. O resto sai por regra de três.",      // a frase para levar (fecho e Folha de véspera)
 "guarde_forte": ["π rad = 180°"],   // opcional: trechos do guarde em negrito na Folha de véspera (têm de estar no guarde)
 "cuidado": "a pegadinha (opcional)"
}
```

**Movimento da figura** (`mov`, e `mov` de cada passagem do exemplo): lista de `[valor, milissegundos]`, tocados em sequência. O valor é o que a figura sabe mostrar; na figura `ciclo` é o **ângulo em graus** (pode passar de 360 ou ser negativo). `mov` da parada tem um item por parágrafo; `null` toca a cena do começo.

### TABELA

```
{
 "cab": ["graus", "30°", "45°"],     // a primeira coluna é a do rótulo
 "lin": [ ["radianos", "$\\frac{π}{6}$", "$\\frac{π}{4}$"] ],   // toda linha com o mesmo número de células do cabeçalho
 "em": 2,                            // opcional: parágrafo em que a tabela chega; padrão 0
 "valores": [30, 45],                // opcional: valor da figura que cada coluna mostra ao ser clicada (um por coluna)
 "acende": "quadrante",              // opcional: a coluna acesa acompanha o quadrante da figura (padrão: o valor)
 "linha_por_paragrafo": true         // opcional: as linhas aparecem uma a cada parágrafo
}
```
Célula só com `+` ou `−` sai como sinal (o negativo na cor de erro). Linha cujo rótulo é `cos` leva a cor do cosseno da figura.

### EXEMPLO

```
{
 "enunciado": "Escreva 210° em radianos.",
 "passos": [
   { "faz": "Multiplique por π sobre 180°.", "conta": "210° · $\\frac{π}{180°}$", "mov": [[210, 1200]] },
   { "faz": "Simplifique 210 e 180 por 30.", "conta": "$\\frac{210π}{180}$ = $\\frac{7π}{6}$",
     "risca": { "seg": 0, "itens": [["210", "7", "cima"], ["180", "6", "baixo"]] } }
 ],
 "resposta": "210° = $\\frac{7π}{6}$ rad"
}
```
- `faz`: o que fazer, em palavras (página esquerda). `conta`: a conta daquela passagem (caderno, letra à mão). A conta é escrita **um pedaço por igualdade**: os pedaços são separados por `" = "`.
- `risca` (opcional): o que é riscado depois de escrito. `seg` é o pedaço da conta (a contar do zero); cada item é `[trecho, o que fica no lugar, "cima" | "baixo" | "", ocorrência]`: o trecho é riscado e o valor novo aparece em cima ou embaixo, na caneta de correção (valor vazio = só o risco). `"antes": {"passo": 0, "seg": 1, "t": "3 · 360° +"}` risca um trecho de uma passagem **anterior** antes de esta ser escrita. Se o trecho não for achado, a conta só não ganha o risco.

### PERGUNTA do Confira

```
{ "p": "Quanto vale 210° em radianos?", "alts": ["$\\frac{5π}{6}$", "$\\frac{7π}{6}$", "$\\frac{7π}{3}$", "$\\frac{4π}{3}$"],
  "certa": 1, "porque": "210° · $\\frac{π}{180°}$ = $\\frac{7π}{6}$.", "bloco": "radiano" }
```
De 2 a 4 alternativas, **uma certa só** (`certa` é a posição, a contar do zero; alternativas repetidas são recusadas). `porque` aparece na hora. `bloco` é o id da parada de onde a pergunta vem (o aluno pode reler dali).

## Figuras animadas

A lição pede a figura pelo nome (`figura`) e, em cada parada, a `cena`. Os motores ficam em `app/src/ui/revisao-livro/figuras/` atrás de um registro (`registro.ts`); para um tópico ganhar a sua figura, escreve-se o motor (interface em `tipos.ts`) e acrescenta-se uma linha no registro, sem mexer em tela nenhuma.

| Figura | Cenas | Valor do movimento |
|---|---|---|
| `ciclo` (`figuras/ciclo.ts`) | `giro`, `radiano`, `arco`, `quadrantes`, `coordenadas`, `sinais`, `notaveis`, `reducao`, `voltas`, `pitagoras` (e `livre`, usada em "Mexer na figura") | ângulo em graus |

## Do arquivo ao site

- `app/scripts/revisao.py` (`licoes_materia`, chamado pelo `converte.py`) confere o mínimo (campos obrigatórios, id igual ao nome do arquivo e existente em `geral.json`, ids de parada únicos, Confira completo) e grava `app/public/conteudo/<m>/revisao/licoes/<id>.json`. O índice `revisao/indice.json` ganha `licoes: ["M10.4", ...]`: o site só busca a lição que existe, e o sumário do livro marca esses tópicos com "lição completa, em passos".
- A conferência completa é `validaLicao` (`app/src/logica/revisaoLivro.ts`), rodada sobre todos os arquivos pelo teste `app/src/testes/revisaoLivro.test.ts`: campos de cada parada, cenas que existem na figura, movimentos bem formados, tabela retangular, fração nunca em linha, Confira com uma certa só.
- Para ver no site local: `cd app && python3 scripts/revisao.py <matéria>` (ou o `converte.py` inteiro) e abrir `/m/<matéria>/geral/<id>`. Hoje só Matemática abre no livro (`MATERIAS_COM_LIVRO` em `logica/revisaoLivro.ts`); as outras matérias continuam na tela de tópicos.

## Progresso do aluno

Fica no estado do aluno, em `materias[<m>].livro` (campo novo e opcional; a versão do estado não mudou): por tópico, o estado de cada parada (`ok` = Entendi, `dep` = voltar depois), a parada onde ele parou (a fita "parei aqui") e o passo onde estava nela (`parei.p`, opcional: é ali que a parada reabre), as respostas do Confira, os trechos que ele marcou com marca-texto (por parágrafo) e o palpite que escreveu em cada pergunta. Cada parte guarda o momento da mudança; ao juntar dois aparelhos fica a mais recente. "Lido" e "marcado para rever" dos tópicos sem lição continuam em `materias[<m>].geral`, como na revisão geral.

No tabuleiro "A matéria inteira" (`/m/mat/geral/materia`), um tópico com lição conta como estudado quando todas as paradas estão em "Entendi" (ou quando foi marcado como lido no resumo); com pelo menos uma parada entendida, o capítulo aparece como começado. Nenhum campo novo no estado.

## Antes de publicar uma lição

Uma lição é material de estudo: passa pelas lentes do princípio 3 (fatos contra a fonte; utilidade, tamanho e estilo de prova; fatos de novo no que mudou) antes de ir ao ar. Pendências de conteúdo conhecidas do capítulo M10.4: `docs/revisao-site/atelie/revisao-livro/LEIA.md`.
