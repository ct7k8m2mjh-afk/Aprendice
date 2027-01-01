import { describe, expect, it } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { ImgPrint } from '../ui/QuestaoCartao';
import { textoDoPrint, textoIncompleto } from '../logica/textoDoPrint';

/* Número da questão no print só no simulado da prova inteira (dono, 07/12/2026): fora dele o cabeçalho é cortado
   ou o número é coberto; sem `np`, a imagem aparece inteira. */
describe('ImgPrint: número da questão escondido fora do simulado', () => {
  it('sem np: a imagem inteira, sem corte nem tampa', () => {
    const h = renderToStaticMarkup(createElement(ImgPrint, { src: 'a.webp', alt: 'q' }));
    expect(h).toBe('<img src="a.webp" alt="q"/>');
  });
  it('cabeçalho: corta o topo pela largura (margem negativa)', () => {
    const h = renderToStaticMarkup(createElement(ImgPrint, { src: 'a.webp', alt: 'q', np: { cw: 0.05, ch: 0.1 } }));
    expect(h).toContain('np-corte');
    expect(h).toContain('margin-top:-5%');
  });
  it('na lupa, o corte do cabeçalho é um recorte pela altura', () => {
    const h = renderToStaticMarkup(createElement(ImgPrint, { src: 'a.webp', alt: 'q', np: { cw: 0.05, ch: 0.1 }, lupa: true }));
    expect(h).toContain('clip-path:inset(10% 0 0 0)');
  });
  it('número no texto: tampa na caixa, na cor do fundo quando há', () => {
    const h = renderToStaticMarkup(createElement(ImgPrint, { src: 'a.webp', alt: 'q', np: { m: [0, 0, 0.1, 0.05], f: '#DDDDDD' } }));
    expect(h).toContain('np-tampa');
    expect(h).toContain('width:10%');
    expect(h).toContain('background:#DDDDDD');
  });
  // varredura de 22/12/2026: traços da página da prova na beira do print (bordas.py)
  it('traço do pé e traços dos lados: corta embaixo e cobre os lados, junto com a tampa do número', () => {
    const h = renderToStaticMarkup(createElement(ImgPrint, { src: 'a.webp', alt: 'q', np: { m: [0, 0, 0.1, 0.05], pw: 0.02, ph: 0.04, e: 0.01, d: 0.02 } }));
    expect(h).toContain('np-corte'); expect(h).toContain('margin-bottom:-2%');
    expect(h.match(/np-tampa/g)).toHaveLength(3); expect(h).toContain('right:0'); expect(h).toContain('data-fora="0.02"');
    // print de duas partes: cobre só a altura do traço, para não esconder a letra da alternativa mais embaixo
    expect(renderToStaticMarkup(createElement(ImgPrint, { src: 'a.webp', alt: 'q', np: { e: [0.02, 0, 0.5] } }))).toContain('left:0;top:0;width:2%;height:50%');
    // tampas do meio do print (emendas.py), sozinhas ou junto com a do número
    const x = renderToStaticMarkup(createElement(ImgPrint, { src: 'a.webp', alt: 'q', np: { m: [0, 0.4, 0.2, 0.5], x: [[0, 0.25, 1, 0.5], [0.75, 0, 1, 0.25]] } }));
    expect(x.match(/np-tampa/g)).toHaveLength(3); expect(x).toContain('left:75%;top:0;width:25%;height:25%');
    expect(renderToStaticMarkup(createElement(ImgPrint, { src: 'a.webp', alt: 'q', np: { x: [[0, 0.25, 1, 0.5]] } }))).toContain('left:0;top:25%;width:100%;height:25%');
    expect(renderToStaticMarkup(createElement(ImgPrint, { src: 'a.webp', alt: 'q', np: { pw: 0.02, ph: 0.04 }, lupa: true }))).toContain('clip-path:inset(0 0 4% 0)');
  });
});

describe('"Ver em texto" embaixo do print (varredura de 22/12/2026)', () => {
  it('sem o número da questão, sem a quebra de linha do PDF e sem a marca d’água', () => {
    const t = 'QUESTÃO 165 \nPara melhorar o fluxo de ônibus em uma avenida que \ntem dois semáforos, a prefeitura redu-\nzirá o tempo.\n(A) \n1,35. \n(B) \n3,00.\nENEM2024ENEM2024ENEM2024ENEM2024';
    expect(textoDoPrint(t, { numero: 165, materia: 'mat' })).toBe('Para melhorar o fluxo de ônibus em uma avenida que tem dois semáforos, a prefeitura reduzirá o tempo.\n(A) 1,35.\n(B) 3,00.');
    expect(textoDoPrint('12. O texto fala de um norte-\namericano que chamava-\nse João, na Argenti-\nna.', { numero: 12, materia: 'his' })).toBe('O texto fala de um norte-\namericano que chamava-\nse João, na Argentina.');
    expect(textoDoPrint('12. O texto', { numero: 12, comNumero: true })).toBe('12. O texto');
    // o sinal do fator Rh e a palavra composta partida na linha continuam com o hífen
    expect(textoDoPrint('homem tipo AB Rh-\npoderão ser do tipo AB Rh-.', { numero: 26, materia: 'bio' })).toBe('homem tipo AB Rh-\npoderão ser do tipo AB Rh-.');
    expect(textoDoPrint('a relação patrão-\nempregado e o tro-\nco', { numero: 26, materia: 'his' })).toBe('a relação patrão-\nempregado e o troco');
    expect(textoDoPrint('1.000 pessoas foram ouvidas', { numero: 1 })).toBe('1.000 pessoas foram ouvidas');
  });
  it('linha justificada que o PDF entregou uma palavra por vez volta a ser uma linha, também em Português e Inglês', () => {
    // Unitins 2025/1 q33, 2026/2 q34 e 2025/2 q36
    expect(textoDoPrint('A advogada afirma que envolve menores.\nSó\nque\na\npartir\ndeste\nano\numa\nlei\nproíbe a prática.', { materia: 'por' }))
      .toBe('A advogada afirma que envolve menores.\nSó que a partir deste ano uma lei proíbe a prática.');
    expect(textoDoPrint('estrutura social, política e cognitiva. “Vídeos\nultrarrealistas\nfacilitam\na\nmanipulação\nde narrativas públicas e a disseminação', { materia: 'por' }))
      .toBe('estrutura social, política e cognitiva. “Vídeos ultrarrealistas facilitam a manipulação de narrativas públicas e a disseminação');
    expect(textoDoPrint('O texto expressa\nA) humor.\nB)\nresignação\npassiva\ndiante\ndas\ntransformações.\nC) ironia.', { materia: 'por' }))
      .toBe('O texto expressa\nA) humor.\nB) resignação passiva diante das transformações.\nC) ironia.');
  });
  it('lista em coluna, sigla e letra solta de figura não viram frase', () => {
    for (const t of ['Complete:\nA. into,\nby,\ninto,\nfrom,\nonto,\nof,\nfor', 'Complete:\nB. fast\nhard\ngood\nseldom\nsimple\nquite', 'Observe:\nMORE\nTHAN\nOF\nADULTS', 'Observe:\no,\ne,\ne\na\no\na.', 'Assinale\nA) conformidade.\nB) ironia.\nC) humor.\nD) crítica.'])
      expect(textoDoPrint(t, { materia: 'ing' })).toBe(t);
  });
  it('rótulo de figura e alternativa em coluna, logo abaixo da frase, continuam um por linha', () => {
    // UEA 2026 q1, UFSM 2023 q86 e PUC-SP 2025 q32
    expect(textoDoPrint('A figura ilustra uma célula bacteriana e seus componentes\nestruturais.\nPilus\nRibossomo\nCápsula\nParede\ncelular\nFlagelo\nNucleoide (DNA)', { materia: 'bio' }))
      .toBe('A figura ilustra uma célula bacteriana e seus componentes estruturais.\nPilus\nRibossomo\nCápsula\nParede celular\nFlagelo\nNucleoide (DNA)');
    const coluna = 'I’ve been searching for it\neverywhere” referem-se a\njar.\nlabel.\nmyself.\nhappiness.\neverywhere.\nc\nb\na\ne\nd';
    expect(textoDoPrint(coluna, { materia: 'ing' })).toBe(coluna);
    // as pernas das letras da linha cortada no pé ("j / p / p") não são texto da prova: saem (31/12/2026)
    expect(textoDoPrint('E) desmerecedora da situação do país\nconquistador.\nj\np\np', { materia: 'ing' })).toBe('E) desmerecedora da situação do país\nconquistador.');
  });
  it('frase que começa por artigo, sem palavra de ligação no meio, também volta a ser uma linha', () => {
    // UEG 2021/1 q5 e UFAM 2021 q10
    expect(textoDoPrint('A\nfilosofia\nafricana\ntraz\nencantamento.\nÉ\nvital tornar', { materia: 'fs' })).toBe('A filosofia africana traz encantamento.\nÉ vital tornar');
    expect(textoDoPrint('( ) Os\ngrandes\nnomes\nrepresentativos\ndas\nVanguardas\nsão:\nPablo\nPicasso;\nVladimir\nMaiakóvski; Filippo Tommaso Marinetti', { materia: 'por' }))
      .toContain('das Vanguardas são:\nPablo Picasso; Vladimir\nMaiakóvski');
  });
  it('verso de poema continua em linhas', () => {
    const p = 'Cai a cinta a Vênus bela,\nsem cautela recostada;\ne turbada entre os pesares';
    expect(textoDoPrint(p, { numero: 3, materia: 'por' })).toBe(p);
  });
  // devolução da coordenação (22/12/2026): a limpeza apagava dado da questão. Exemplos congelados; o banco inteiro se confere
  // com scripts/confere-ver-em-texto.ts
  it('tabela e eixo de gráfico ficam; só a numeração das linhas do texto sai', () => {
    const quadro = 'Gasto calórico (cal/h)\n248\n764\n356\n492\nO dia da semana em que se gasta mais é';
    expect(textoDoPrint(quadro, { numero: 166, materia: 'mat' })).toBe(quadro);
    expect(textoDoPrint('Mesada do filho\n120\n700\n400\nNo início do ano', { numero: 167, materia: 'mat' })).toContain('120\n700\n400');
    expect(textoDoPrint('Altura\n5\n10\n15\n20\n25\nTempo', { numero: 3, materia: 'fis' })).toContain('5\n10\n15\n20\n25');
    expect(textoDoPrint('Vendas\n12\n47\n30\n8\nAno', { numero: 3, materia: 'por' })).toContain('12\n47\n30\n8');
    expect(textoDoPrint('TEXTO 1\n1\n5\n10\n15\n20\nThe Oscars', { numero: 3, materia: 'ing' })).toBe('TEXTO 1\nThe Oscars');
    const linhas = Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(2, '0')).join('\n');
    expect(textoDoPrint(`TEXTO\n${linhas}\nEra uma vez`, { numero: 40, materia: 'por' })).toBe('TEXTO\nEra uma vez');
    expect(textoDoPrint('Observe:\n1\n2\n3\n4\nEra uma vez', { numero: 40, materia: 'por' })).toContain('1\n2\n3\n4');
  });
  it('dado do enunciado igual ao número da questão fica', () => {
    expect(textoDoPrint('Questão 07\nUma circunferência tem centro em O\ne\nraio\n7. Uma segunda circunferência', { numero: 7, materia: 'mat' })).toContain('raio\n7. Uma segunda');
    expect(textoDoPrint('7\nConsidere o número irracional\n17\n7\nE =', { numero: 17, materia: 'mat' })).toBe('Considere o número irracional\n17\n7\nE =');
    expect(textoDoPrint('QUESTÃO 28\nSabendo-se que\n18\n,1\n028\n,1', { numero: 28, materia: 'mat' })).toContain('028');
    expect(textoDoPrint('Disponível em: https://a.com\n14\n– O teu Amigo Pintor foi pro inferno.', { numero: 14, materia: 'por' })).toBe('Disponível em: https://a.com\n– O teu Amigo Pintor foi pro inferno.');
    expect(textoDoPrint('Eles eram\n1\nconsiderados', { numero: 1, materia: 'por' })).toContain('1');
    expect(textoDoPrint('Questão 29.\n1 – O Arena conta a história\n2 – História de gente negra', { numero: 29, materia: 'his' })).toBe('1 – O Arena conta a história\n2 – História de gente negra');
  });
  it('o número no pé, depois da última alternativa, sai; na prova inteira ele sobe para a primeira linha', () => {
    const uerj = 'Esse processo de significação recebe o nome de:\n(A) sinonímia\n(B) antonímia\n(C) polissemia\n(D) monossemia\n02';
    expect(textoDoPrint(uerj, { numero: 2, materia: 'por' })).toMatch(/\(D\) monossemia$/);
    expect(textoDoPrint(uerj, { numero: 2, materia: 'por', comNumero: true })).toMatch(/^02\.\nEsse processo[\s\S]*monossemia$/);
    expect(textoDoPrint('Quantos ossos?\n(C) 185.\n(D) 299.\n(E) 308.\n37', { numero: 37, materia: 'bio' })).toMatch(/\(E\) 308\.$/);
    // número da página, depois da última alternativa
    expect(textoDoPrint('QUESTÃO 24\nSão VERDADEIRAS apenas:\n(C) I, III e V.\n(D) II, III, IV e V.\n\n21', { numero: 24, materia: 'bio' })).toMatch(/IV e V\.$/);
  });
  it('no pé, dado da questão fica: fração, letra sem texto, eixo de gráfico e frase que pede número', () => {
    expect(textoDoPrint('A probabilidade é de\n(C) 1 .\n2\n(D) 3 .\n4', { numero: 22, materia: 'bio' })).toMatch(/3 \.\n4$/);
    expect(textoDoPrint('O valor é\n(D) 4\n(E)\n5', { numero: 5, materia: 'geo' })).toMatch(/\(E\) 5$/);
    expect(textoDoPrint('Casos por ano\n0\n5\n10', { numero: 10, materia: 'geo' })).toMatch(/0\n5\n10$/);
    expect(textoDoPrint('Leia o texto para responder à questão\n12', { numero: 12, materia: 'por' })).toMatch(/12$/);
  });
  it('o número sozinho entre o texto de apoio e o enunciado sai, mesmo depois de texto comprido', () => {
    const apoio = 'Leia o texto para responder às questões de 01 a 05.\n' + 'O cronista escreve sobre a cidade e os seus moradores. '.repeat(6);
    expect(textoDoPrint(`${apoio}\n(Quando é dia de futebol, 2014.)\n04\nO narrador relata uma série de eventos`, { numero: 4, materia: 'por' })).toContain('2014.)\nO narrador relata');
    expect(textoDoPrint(`${apoio}\n(Quando é dia de futebol, 2014.)\n04\nO narrador relata uma série de eventos`, { numero: 4, materia: 'por', comNumero: true })).toContain('2014.)\n04\nO narrador');
    // com a numeração das linhas grudada antes dele ("80 / 85 / 90 / 2"), sai a fila inteira
    const fila = `${apoio}\nRetrieved on: July 2, 2019. Adapted.\n70\n75\n80\n85\n90\n2\nIn the fragment “The oldest ice`;
    expect(textoDoPrint(fila, { numero: 2, materia: 'ing' })).toContain('Adapted.\nIn the fragment');
    expect(textoDoPrint(fila, { numero: 2, materia: 'ing', comNumero: true })).toContain('Adapted.\n2\nIn the fragment');
  });
  it('número de fila (linha numerada uma a uma, lista, eixo) igual ao da questão fica', () => {
    const l = (n: number) => `${n}\nA hidratação deve começar imediatamente e o atendimento é fundamental para evitar o agravamento.`;
    expect(textoDoPrint([4, 5, 6, 7, 8].map(l).join('\n'), { numero: 7, materia: 'por' })).toContain('\n7\nA hidratação');
    const longo = 'O texto de apoio conta a história da cidade e dos seus moradores. '.repeat(5);
    expect(textoDoPrint(`${longo}\n50\n40\n30\n20\n10\nIdade`, { numero: 30, materia: 'bio' })).toContain('40\n30\n20');
    expect(textoDoPrint(`${longo}\nTerritórios:\n1\nNorte\n2\nSul`, { numero: 2, materia: 'geo' })).toContain('\n2\nSul');
  });
  it('a instrução não fica pela metade', () => {
    expect(textoDoPrint('Atente para o post, para responder às questões 13 e\n14.\nAnálise do discurso', { numero: 14, materia: 'por' })).toContain('questões 13 e\n14.');
    expect(textoDoPrint('Leia a tirinha para responder a QUESTÃO\n21.\nQUESTÃO 21\nConsiderando a tirinha', { numero: 21, materia: 'ing' })).toBe('Leia a tirinha para responder a QUESTÃO\n21.\nConsiderando a tirinha');
    expect(textoDoPrint('observe a pintura, para responder à\nQUESTÃO 10.\nCessaram os choros.', { numero: 10, materia: 'por' })).toContain('QUESTÃO 10.');
    expect(textoDoPrint('para responder às questões 20 e 21.\nNhô Augusto falou.\nQuestão 20. No contexto, a palavra', { numero: 20, materia: 'por' })).toBe('para responder às questões 20 e 21.\nNhô Augusto falou.\nNo contexto, a palavra');
  });
  it('palavra com hífen de verdade não cola; palavra partida volta a ser uma', () => {
    const f = (t: string) => textoDoPrint(t, { numero: 1, materia: 'bio' });
    for (const [a, b] of [['norma', 'padrão'], ['livre', 'arbítrio'], ['eu', 'lírico'], ['célula', 'tronco'], ['mapa', 'múndi'], ['impedindo', 'o'], ['Baseando', 'nos'], ['mestre-de', 'açúcar'], ['dipolo', 'dipolo'], ['científico', 'informacional'], ['solução', 'padrão'], ['íon', 'sódio']]) expect(f(`${a}-\n${b} x`)).toBe(`${a}-\n${b} x`);
    expect(f('veja em noticias/usinas-nucleares-na-\nucrania.html')).toContain('na-\nucrania');
    for (const [a, b] of [['me', 'nos'], ['inteira', 'mente'], ['independentemen', 'te'], ['america', 'nos'], ['redu', 'zirá'], ['normali', 'zação'], ['ex', 'clua'], ['técni', 'cos']]) expect(f(`${a}-\n${b} x`)).toBe(`${a}${b} x`);
    expect(textoDoPrint('A BFI funding e Molefi Kete; a confi ssão', { numero: 1, materia: 'por' })).toBe('A BFI funding e Molefi Kete; a confissão');
  });
  it('cabeçalho em inglês ("QUESTION 66") também sai', () => {
    expect(textoDoPrint('QUESTION 66\nIn which of the following alternatives', { numero: 66, materia: 'ing' })).toBe('In which of the following alternatives');
  });
  it('texto que perdeu fração ou símbolo não é oferecido', () => {
    expect(textoIncompleto('a probabilidade de que ele escreva com a mão esquerda é\n. O número de alunos', 'mat')).toBe(true);
    expect(textoIncompleto('obtendo 15\n60\n. A partir daí', 'mat')).toBe(true);
    expect(textoIncompleto('o valor de \uf061 é', 'fis')).toBe(true);
    expect(textoIncompleto('A massa de 1010 moléculas de água, a 1,79 × 10–24 g cada', 'mat')).toBe(true);
    expect(textoIncompleto('uma área de 20 m2', 'fis')).toBe(true);
    expect(textoIncompleto('uma área de 20 km2', 'geo')).toBe(false);
    // UFSM 2023: as bolinhas do gabarito em coluna, sem a letra nas alternativas
    expect(textoIncompleto('Está(ão) correta(s)\napenas I.\napenas II.\napenas III.\nI e II.\nII e III.\nc\nb\na\ne\nd\n40', 'bio')).toBe(true);
    expect(textoIncompleto('Observe as figuras\na\nb\nc\nd\ne\ne responda', 'bio')).toBe(false);
    expect(textoIncompleto('Leia o texto.\n(A) um\n(B) dois', 'mat')).toBe(false);
    // letra embaralhada (PUC-SP 2024) e sinal perdido; o travessão invisível volta a ser travessão (PUC-Campinas 2026)
    expect(textoIncompleto('-v0-u-|-vŊ\u0002;l࢛v\u0002ķ-1oul-\u0086uuol7o', 'bio')).toBe(true);
    expect(textoIncompleto('2,4 \u001f 1033', 'bio')).toBe(true);
    expect(textoIncompleto('o sono \u0010 ou a falta \u0010 pode', 'ing')).toBe(false);
    expect(textoDoPrint('o sono \u0010 ou a falta de \u0010 pode ter sono')).toBe('o sono – ou a falta de – pode ter sono');
  });
});
