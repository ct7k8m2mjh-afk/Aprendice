# Tarefa: flashcards dos conteúdos que mais caem e não têm nenhum (Fábrica; desenhos, Designer dos Flashcards)

Da coordenação geral, 01/01/2027, 01h10. Conteúdo novo: vai ao ar depois das lentes, sem página de aprovação. O cartão em si não muda.

**Por que:** dos 618 conteúdos do site, 225 não têm flashcard. Eles somam 6.227 das 27.624 questões (22%); em Português e em Biologia, um terço. O aluno que escolhe "ciclos dos vírus" ou "relações ecológicas" acha questão e não acha cartão.
Medido com `python3 ferramentas/fabrica/flash_lacunas.py` (antes, `app/scripts/converte.py`). `--max 1` mostra também os que têm um cartão só.

**O lote:** os 57 conteúdos sem cartão e com 30 questões ou mais, das nove matérias. Um cartão por conteúdo; dois, quando houver 90 questões ou mais **e** dois termos que a prova pede de verdade.

**Como escolher o termo de cada cartão** (é aqui que o cartão fica bom ou inútil):
1. Abra as questões reais daquele conteúdo no banco (`ferramentas/fabrica/flash_perguntas_banco.py`) e veja que palavra decide a resposta. O termo sai daí, não do nome do conteúdo.
2. Anote, para cada cartão, duas questões reais em que saber o termo decide, com prova, ano e número. É a R4 do critério, com a prova escrita.
3. Conteúdo que é habilidade, e não termo (achar a tese do texto, ler gráfico, modelar equação), não ganha cartão forçado. Escreva "sem cartão" e o motivo, em uma linha. Melhor 45 cartões bons que 57 com enchimento.
4. Confira contra os 559 que existem: a resposta nova não repete a de outro cartão, e a pergunta nova não serve à resposta de outro.

**Regras:** `fabrica_saida/conteudo/flash-perguntas/CRITERIO.md` inteiro, com atenção a estas, que já falharam:
- a resposta é uma palavra ou palavra composta, e só ela serve (leitor cego);
- nada de conta, fração, expressão ou caso particular com dois lados ("direita" ou "esquerda");
- a pergunta não traduz a palavra da resposta (R6), e isso vale para tudo o que o corretor aceita;
- Português: figura, escola, recurso ou classe com nome firme nas provas. Autor e obra só se a obra é leitura cobrada.

**Lentes, nesta ordem:** fatos (fonte confiável, com o link, fora do cartão) → leitor cego (só a pergunta; se duas pessoas da banca responderem diferente, volta) → utilidade e estilo de prova → fatos de novo no que mudou. O corretor: dez jeitos certos e dez errados de escrever cada resposta, rodados por programa.

**Desenhos (Designer dos Flashcards, depois do texto pronto):**
- A Fábrica manda junto, para cada cartão, uma linha com a cena: o que se vê, sem entregar nem contradizer a resposta.
- **Referência de cada objeto, antes de gerar** (dono, 01/01/2027: "Voce precisa ser especifico atras da busca de referencias"). Para cada desenho, a pergunta exata ("como é a fachada de uma catedral gótica?"), três lugares ou mais, e a foto ou o desenho de verdade aberto e olhado. No `.txt` de origem: `Referência: <pergunta> · <lugares> · <o que tirou> <link>`. Sem isso o `confere.sh` reprova. Ponto de partida dos cinco primeiros, achado pela coordenação:
  - `his-d075`: fachada de Reims, https://commons.wikimedia.org/wiki/Category:West_facade_of_Reims_Cathedral (arcos ogivais, rosácea, duas torres).
  - `bio-d070`: aves comendo mamão, https://commons.wikimedia.org/wiki/Category:Birds_eating_papayas, e dois cambacicas no mesmo galho, https://commons.wikimedia.org/wiki/File:Bananaquits.jpg (como o bico e o pé ficam).
  - `qui-d078`: https://commons.wikimedia.org/wiki/File:Peptidformationball.svg e https://openstax.org/books/biology-2e/pages/3-4-proteins (de onde sai a água).
  - `mat-d073`: mão que traça, coleção de desenho técnico da USF, https://etc.usf.edu/clipart/galleries/358-mechanical-drawing/2.
  - `por-d084`: barraco do Canindé, reportagem e fotos de Audálio Dantas no acervo do IMS, https://carolinamariadejesus.ims.com.br/wp-content/uploads/2024/02/trasncricao_-reportagem_v2.pdf (o lugar e os cadernos, não o rosto dela).
- Depois, o que já temos: procure nos 532 desenhos e nas peças (`conserta.py`, `pecas.py`) antes de gerar.
- Gerar: cinco primeiro, olhados ao lado da pergunta por quem não viu a resposta; só depois o resto. Preço visto: 1,5 crédito cada. **Teto do lote: 60 créditos.** Chegou ao teto, pare e me diga quantos faltam.
- Texto sem desenho pronto espera: nenhum cartão vai ao ar sem desenho.

**Pronto quando (sim ou não, com o número):**
- cada um dos 57 conteúdos tem cartão ou o motivo de não ter;
- cada cartão tem as duas questões reais anotadas;
- zero resposta repetida com os 559;
- leitor cego acerta todos, e nenhum com "depende";
- corretor: certas aceitas e erradas aceitas, em número;
- `confere_flash.ts` e os testes `flash*` passam; ids novos, nenhum id antigo muda;
- a tabela de `flash_lacunas.py`, antes e depois.

**Entrega da Fábrica:** ramo `flash-que-faltam`, `ENTREGA` no formato de `LEIA.md`, só com os textos e as cenas; os cartões ficam num arquivo à parte, sem entrar no conteúdo do site, até o desenho existir. Eu leio, e a Designer dos Flashcards começa os desenhos no mesmo ramo.
