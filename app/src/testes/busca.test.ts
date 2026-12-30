import { describe, expect, it } from 'vitest';
import { existeNaBusca, ordenaBusca, raiz } from '../logica/busca';

describe('busca: singular e plural, relevância (revisão de 19/11/2026, casca 28)', () => {
  it('raiz casa singular e plural', () => {
    expect(raiz('funções')).toBe(raiz('função'));
    expect(raiz('células')).toBe(raiz('célula'));
    expect(raiz('animais')).toBe(raiz('animal'));
  });
  it('"função" acha o tema no plural e põe conteúdos e temas antes dos cartões', () => {
    const itens = [
      { grupo: 'Flashcards', titulo: 'Função do ribossomo?', det: 'Flashcard · Biologia' },
      { grupo: 'Temas', titulo: 'Funções afim e quadrática', det: 'Matemática' },
      { grupo: 'Conteúdos', titulo: 'Função exponencial', det: 'Matemática · Funções' },
      { grupo: 'Flashcards', titulo: 'O que é ATP?', det: 'Flashcard · Biologia' },
    ];
    const r = ordenaBusca(itens, 'função').map((x) => x.grupo + ':' + x.titulo);
    expect(r).toEqual(['Temas:Funções afim e quadrática', 'Conteúdos:Função exponencial', 'Flashcards:Função do ribossomo?']);
  });
});

/* ---------- erro de grafia (30/12/2026): um erro de letra zerava a busca ---------- */
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { letrasDeDiferenca, mesmaPalavra, somDe, tolerancia } from '../logica/parecidas';
import { monta } from '../dados/conteudo';
import { achaNoSite, livroDaBusca, montaIndiceBusca, type ResultadoBusca } from '../dados/indiceBusca';
import { carregaPalavras, palavrasDasRespostas, toleraErro } from '../dados/palavrasDeVerdade';
import { agrupaPorCapitulo } from '../logica/revisaoGeral';
import { achaTopicos, tokens } from '../logica/revisaoLivro';
import type { MateriaId } from '../dados/tipos';

const it1 = (titulo: string, grupo = 'Conteúdos', nomes?: string[]) => ({ grupo, titulo, det: 'x', nomes });

describe('busca: a tolerância', () => {
  it('nenhuma letra até 4, uma de 5 a 7, duas acima', () => {
    expect([3, 4, 5, 7, 8, 14].map(tolerancia)).toEqual([0, 0, 1, 1, 2, 2]);
  });
  it('trocada, faltando, sobrando e fora de lugar contam uma letra cada', () => {
    expect(letrasDeDiferenca('mitose', 'meiose').inteira).toBe(2);
    expect(letrasDeDiferenca('logaritimo', 'logaritmo').inteira).toBe(1);
    expect(letrasDeDiferenca('mitocondira', 'mitocondria').inteira).toBe(1);
    expect(letrasDeDiferenca('foto', 'fotossintese').comeco).toBe(0);
  });
  it('o que soa igual não conta', () => {
    for (const [a, b] of [['porcentajem', 'porcentagem'], ['franceza', 'francesa'], ['bascara', 'bhaskara'], ['unicanp', 'unicamp'], ['pitagoraz', 'pitagoras'], ['fotosintese', 'fotossintese']]) expect(somDe(a), a).toBe(somDe(b));
  });
  it('mitose não é meiose: palavra que existe nunca vira outra', () => {
    const l = [it1('Meiose'), it1('Mitose')];
    expect(ordenaBusca(l, 'mitose').map((x) => x.titulo)).toEqual(['Mitose']);
    expect(ordenaBusca(l, 'meiose').map((x) => x.titulo)).toEqual(['Meiose']);
    expect(ordenaBusca(l, 'mitoze').map((x) => x.titulo)).toEqual(['Mitose']);
    // sem o conteúdo certo no site, a palavra certa não traz a parecida
    expect(ordenaBusca([it1('Meiose')], 'mitose')).toEqual([]);
    expect(ordenaBusca([it1('Solução hipotônica')], 'hipertônica')).toEqual([]);
    expect(ordenaBusca([it1('Emersão')], 'imersão')).toEqual([]);
  });
  it('erro demais, ou em palavra curta, não acha nada', () => {
    expect(ordenaBusca([it1('Fotossíntese')], 'fotocinetica')).toEqual([]);
    expect(ordenaBusca([it1('Clima')], 'crina')).toEqual([]);
    expect(ordenaBusca([it1('Gases')], 'gzs')).toEqual([]);
    expect(ordenaBusca([it1('Sequências'), it1('Simulados')], 'zzzzz')).toEqual([]);
  });
  it('os outros nomes valem só quando nenhum título responde, e as palavras têm de estar no mesmo nome', () => {
    const l = [it1('Estado Novo', 'Conteúdos', ['Era Vargas', 'ditadura de 1937']), it1('Ditadura militar'), it1('Cartão sobre Vargas', 'Flashcards')];
    expect(ordenaBusca(l, 'era vargas').map((x) => x.titulo)).toEqual(['Estado Novo']);
    expect(ordenaBusca(l, 'ditadura').map((x) => x.titulo)).toEqual(['Ditadura militar']);
    expect(ordenaBusca(l, 'vargas').map((x) => x.titulo)).toEqual(['Estado Novo', 'Cartão sobre Vargas']);
    expect(ordenaBusca(l, 'era 1937')).toEqual([]);
  });
  // achados do revisor, 30/12/2026
  it('palavra escrita certo que a busca não tem só vale por outra forma dela mesma', async () => {
    const tolera = toleraErro([await carregaPalavras()]);
    const l = [it1('Barroco: capão'), it1('Viroses: zika'), it1('Flor e fruto'), it1('Força sobre carga'), it1('Filosofia política')];
    for (const q of ['japão', 'suíça', 'flúor', 'cobre']) expect(ordenaBusca(l, q, { tolera }), q).toEqual([]);
    expect(ordenaBusca(l, 'filósofa', { tolera }).map((x) => x.titulo)).toEqual(['Filosofia política']);
    // o começo de uma palavra certa também não é erro: quem ainda digita "cisterna" não vê "Sistema nervoso" piscar
    expect(ordenaBusca([it1('Sistema nervoso')], 'cistern', { tolera })).toEqual([]);
    // erro de verdade continua tolerado
    expect(ordenaBusca(l, 'filozofia', { tolera }).map((x) => x.titulo)).toEqual(['Filosofia política']);
  });
  it('as palavrinhas nunca são a palavra certa de um erro, nem sem a lista', () => {
    expect(ordenaBusca([it1('Força sobre carga'), it1('Contra-argumento'), it1('Vossa Excelência')], 'cobre')).toEqual([]);
    expect(ordenaBusca([it1('Contra-argumento')], 'contar')).toEqual([]);
    expect(ordenaBusca([it1('Vossa Excelência')], 'bossa')).toEqual([]);
  });
  it('mesmaPalavra: soa igual ou só muda o fim; não junta palavras de sentido diferente', () => {
    for (const [a, b] of [['franceza', 'francesa'], ['quimico', 'quimica'], ['biologo', 'biologia'], ['geografico', 'geografia']]) expect(mesmaPalavra(a, b), a).toBe(true);
    for (const [a, b] of [['calcario', 'calcio'], ['niquel', 'nivel'], ['porto', 'porta'], ['musico', 'musica'], ['mitose', 'meiose'], ['trinomio', 'binomio']]) expect(mesmaPalavra(a, b), a).toBe(false);
  });
  it('a palavra como foi escrita vem antes da equivalente: "primeiro" acha "Primeiro Reinado", depois "1ª lei"', () => {
    const l = [it1('1ª lei de Mendel'), it1('Equação do 1.º grau'), it1('Primeiro Reinado'), it1('2ª lei de Mendel'), it1('Segundo Reinado')];
    expect(ordenaBusca(l, 'primeiro').map((x) => x.titulo)).toEqual(['Primeiro Reinado', '1ª lei de Mendel', 'Equação do 1.º grau']);
    expect(ordenaBusca(l, 'segundo')[0].titulo).toBe('Segundo Reinado');
    expect(ordenaBusca(l, '1')[0].titulo).toBe('1ª lei de Mendel');
  });
});

const DEST = join(__dirname, '..', '..', 'public', 'conteudo');
const MATS: MateriaId[] = ['mat', 'por', 'qui', 'bio', 'fis', 'his', 'geo', 'ing', 'fs'];
const tem = MATS.every((m) => existsSync(join(DEST, m, 'banco.json')) && existsSync(join(DEST, m, 'revisao', 'geral.json')));

describe.skipIf(!tem)('busca no índice inteiro do site', () => {
  const ler = (p: string) => JSON.parse(readFileSync(join(DEST, p), 'utf-8'));
  const todas = tem ? MATS.map((m) => monta(m, ler(m + '/banco.json'), ler(m + '/materia.json'), undefined, false)) : [];
  const indice = (comGerais: boolean): ResultadoBusca[] => montaIndiceBusca({
    todas, provas: ler('provas/indice.json').provas ?? ler('provas/indice.json'), regiao: { conj: null, filtro: 'todas', minhas: [] },
    gerais: comGerais ? Object.fromEntries(MATS.map((m) => [m, ler(m + '/revisao/geral.json').topicos])) : undefined,
  });
  const semGerais = tem ? indice(false) : [], completo = tem ? indice(true) : [];
  /** o que se digita e o que tem de vir primeiro */
  const CASOS: [string, RegExp][] = [
    ['fotosintese', /^Fotossíntese/], ['fotossíntece', /^Fotossíntese/], ['pitagoraz', /Pitágoras/], ['estequeometria', /estequiometria/i], ['logaritimo', /logaritmo/i],
    ['porcentajem', /^Porcentagem/], ['revolução franceza', /^Revolução Francesa/], ['unicanp', /^Unicamp/], ['mitocôndrea', /^Mitocôndria/], ['mitocondira', /^Mitocôndria/],
    ['equasao', /^Equações/], ['trigonometira', /^Trigonometria/], ['progressao aritimetica', /^Progressão aritmética/],
    ['era vargas', /Vargas/], ['getulio', /Vargas/], ['MRU', /movimento uniforme/], ['treino geral', /^Treino geral$/], ['início', /^Início$/], ['flashcards', /^Flashcards$/],
    ['equação do segundo grau', /2\.º grau/], ['area do circulo', /círculo/], ['quimca', /^Química$/], ['biologa', /^Biologia$/],
    ['mitose', /^Mitose/], ['meiose', /^Meiose/], ['enem 2023', /^ENEM 2023/],
  ];
  it('cada caso do achado traz o resultado certo primeiro, também antes de os termos da revisão geral chegarem', () => {
    for (const ind of [semGerais, completo]) for (const [q, r] of CASOS) expect(ordenaBusca(ind, q)[0]?.titulo ?? '(nada)', q).toMatch(r);
    expect(ordenaBusca(completo, 'bascara')[0]?.titulo).toMatch(/2\.º grau/);
  });
  it('"flashcards" abre a aba, "treino geral" abre o treino, "início" abre o Início', () => {
    expect(['flashcards', 'treino geral', 'início'].map((q) => ordenaBusca(completo, q)[0].ir)).toEqual(['/flashcards', '/treino-geral', '/']);
  });
  it('pH sai escrito pH', () => {
    const t = ordenaBusca(completo, 'pH')[0].titulo;
    expect(t).toMatch(/^pH, pOH/);
  });
  // a busca do topo inteira: o índice, o livro de Matemática e as palavras de verdade (achados do revisor, 30/12/2026)
  const livro = livroDaBusca(tem ? agrupaPorCapitulo(ler('mat/revisao/geral.json').topicos) : []);
  const busca = async (q: string) => achaNoSite(q, { indice: completo, livro, palavras: [await carregaPalavras(), palavrasDasRespostas(todas.map((x) => x.conteudo))] });
  it('palavra que está no livro de Matemática nunca vira outra: o site não corrige, e o livro responde', async () => {
    const ws = new Set(livro.voc.ord.filter((w) => w.length > 4 && /^[a-z]+$/.test(w)));
    let doLivro = 0;
    for (const w of ws) {
      if (existeNaBusca(completo, w) || !achaTopicos(livro.caps, tokens(w)).length) continue;
      const r = await busca(w);
      doLivro++;
      expect(r.site.map((x) => x.titulo), w).toEqual([]);
      expect(r.paginas.length, w).toBeGreaterThan(0);
    }
    expect(doLivro).toBeGreaterThan(50);
    expect((await busca('trapézio')).paginas[0].t.id).toMatch(/^G/);
  });
  it('palavra certa ausente do índice não traz assunto sem relação', async () => {
    for (const q of ['suíça', 'japão', 'flúor', 'cobre', 'calcário', 'gripe', 'cisterna', 'sionismo', 'níquel', 'hungria', 'estanho', 'moldura', 'hortaliças', 'vôlei']) {
      if (existeNaBusca(completo, q)) continue; // o conteúdo passou a ter a palavra: aí ela acha o que é dela
      const r = await busca(q);
      expect([...r.site.map((x) => x.titulo), ...r.paginas.map((x) => x.t.titulo)], q).toEqual([]);
    }
  });
  it('resposta de flashcard ou de frase, de uma palavra só, nunca é tomada por erro de grafia', async () => {
    const tolera = toleraErro([palavrasDasRespostas(todas.map((x) => x.conteudo))]);
    const resps = new Set(todas.flatMap((x) => [...x.conteudo.flash.map((f) => f.verso), ...x.conteudo.essencial.completar.map((f) => f.resp)]).filter((w) => /^[a-zà-úç]{5,}$/i.test(w)));
    expect(resps.size).toBeGreaterThan(200);
    for (const w of resps) if (!existeNaBusca(completo, w)) for (const x of ordenaBusca(completo, w, { tolera })) {
      expect([x.titulo, x.det, ...(x.nomes || [])].join(' ').split(/[^a-zà-úç]+/i).some((y) => mesmaPalavra(raiz(w), raiz(y))), `${w} → ${x.titulo}`).toBe(true);
    }
  });
  it('com a lista de palavras, os erros de grafia continuam achando o que achavam', async () => {
    for (const [q, r] of CASOS) expect((await busca(q)).site[0]?.titulo ?? '(nada)', q).toMatch(r);
    // plural ainda pela metade ("equações" está no livro): o índice do site continua respondendo
    for (const [q, r] of [['equaçõ', /equaç/i], ['relaçõ', /relaç/i], ['regiõe', /regi/i]] as const) expect((await busca(q)).site.map((x) => x.titulo).join(), q).toMatch(r);
  });
  it('"primeiro", "primeira" e "segundo" trazem primeiro o conteúdo que tem a palavra', async () => {
    for (const [q, r] of [['primeiro', /^Primeiro Reinado/], ['primeira', /^Primeira Guerra Mundial/], ['segundo', /^Segundo Reinado/], ['segunda', /^Segunda Guerra Mundial/]] as const) expect((await busca(q)).site[0].titulo, q).toMatch(r);
  });
  it('é rápida: cada tecla bem abaixo de 50 ms, com o índice inteiro', () => {
    ordenaBusca(completo, 'aquece');
    for (const q of ['fotosintese', 'revolução franceza', 'progressao aritimetica', 'asdfghjkl', 'energia', 'a']) {
      const ts: number[] = [];
      // cada letra digitada, uma por vez, como na tela
      for (let i = 1; i <= q.length; i++) { const t0 = performance.now(); ordenaBusca(completo, q.slice(0, i)); ts.push(performance.now() - t0); }
      ts.sort((a, b) => a - b);
      expect(ts[ts.length >> 1], q).toBeLessThan(50);
    }
  });
});
