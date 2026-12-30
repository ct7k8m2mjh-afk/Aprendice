import { describe, expect, it } from 'vitest';
import { ordenaBusca, raiz } from '../logica/busca';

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
import { letrasDeDiferenca, somDe, tolerancia } from '../logica/parecidas';
import { monta } from '../dados/conteudo';
import { montaIndiceBusca, type ResultadoBusca } from '../dados/indiceBusca';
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
