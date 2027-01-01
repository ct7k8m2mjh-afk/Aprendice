// Treino geral de cada matéria: as 9 matérias têm treino, com questões reais de prova que existem no banco.
import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { composicaoRodada, descreveTreino, semItensQueSairam } from '../logica/rodadaTreino';

const DEST = join(__dirname, '..', '..', 'public', 'conteudo');
const TODAS = ['bio', 'qui', 'mat', 'por', 'fis', 'geo', 'his', 'ing', 'fs'];
const NOVAS = ['fis', 'geo', 'his', 'ing', 'fs'];
const ler = (p: string) => JSON.parse(readFileSync(p, 'utf-8'));
const temConteudo = existsSync(join(DEST, 'fis', 'materia.json'));

interface Q { id: string; modulo: string; dif: number; gab: string; alts: unknown[]; origem: string; pendente?: string; retirada?: boolean }

describe('composição da rodada', () => {
  it('matéria completa: 6 questões, 5 flashcards e 4 frases', () => {
    expect(composicaoRodada(40, 60, 40)).toEqual({ q: 6, f: 5, c: 4 });
  });
  it('só questões: a rodada se completa com questões (15)', () => {
    expect(composicaoRodada(40, 0, 0)).toEqual({ q: 15, f: 0, c: 0 });
  });
  it('nunca pede mais questões do que existem', () => {
    expect(composicaoRodada(3, 0, 0)).toEqual({ q: 3, f: 0, c: 0 });
  });
  it('a capa só promete o que a matéria tem', () => {
    expect(descreveTreino(40, 0, 0)).toMatch(/^Questões reais de prova/);
    expect(descreveTreino(40, 0, 0)).not.toMatch(/flashcard|frase/i);
    expect(descreveTreino(40, 40, 60)).toBe('Questões reais de prova, frases para completar e flashcards dos temas que mais caem, em ordem sorteada.');
  });
});

describe.skipIf(!temConteudo)('treino geral em todas as matérias', () => {
  for (const m of TODAS) {
    it(`${m}: tem treino e todo id do treino existe no banco, no ar e com gabarito`, () => {
      const mat = ler(join(DEST, m, 'materia.json'));
      const banco = new Map((ler(join(DEST, m, 'banco.json')) as Q[]).map((q) => [q.id, q]));
      const n = mat.essencial.abc.length + mat.essencial.completar.length + mat.flash.length + mat.flashImg.length;
      expect(n).toBeGreaterThan(0);
      expect(mat.essencial.abc.length).toBeGreaterThan(0);
      expect(new Set(mat.essencial.abc).size).toBe(mat.essencial.abc.length);
      for (const id of mat.essencial.abc) {
        const q = banco.get(id);
        expect(q, `${m}/${id}`).toBeTruthy();
        expect(q!.origem).toBe('prova');
        expect(q!.pendente).toBeFalsy();
        expect(q!.gab).toMatch(/^[A-E]$/);
      }
    });
  }
  /** cartões que as lentes tiraram no lote de uma palavra (16/12/2026): his-d011, geo-d034, fs-d030, fs-d045, ing-d003,
   *  ing-d007, ing-d016, ing-d062 */
  const TIRADOS: Record<string, number> = { his: 1, geo: 1, fs: 2, ing: 4 };
  const NOVOS: Record<string, number> = { fis: 1, geo: 2, his: 3 }; // lote dos conteúdos sem cartão (01/01/2027)
  for (const m of NOVAS) {
    it(`${m}: cerca de 40 questões de prova, níveis 1 a 6, dos temas que mais caem`, () => {
      const mat = ler(join(DEST, m, 'materia.json'));
      const lista = ler(join(DEST, m, 'banco.json')) as Q[];
      const banco = new Map(lista.map((q) => [q.id, q]));
      expect(mat.essencial.abc.length).toBe(40);
      const qs = mat.essencial.abc.map((id: string) => banco.get(id)!);
      for (const q of qs) { expect(q.dif).toBeGreaterThanOrEqual(1); expect(q.dif).toBeLessThanOrEqual(6); }
      expect(qs.some((q: Q) => q.dif <= 3)).toBe(true);
      expect(qs.some((q: Q) => q.dif >= 4)).toBe(true);
      // o tema que mais cai no banco está no treino
      const freq = new Map<string, number>();
      for (const q of lista) freq.set(q.modulo, (freq.get(q.modulo) || 0) + 1);
      const topo = [...freq.entries()].sort((a, b) => b[1] - a[1])[0][0];
      expect(qs.some((q: Q) => q.modulo === topo)).toBe(true);
      // flashcards e frases só entram depois das lentes e da conferência (fábrica de conteúdo, 19/11/2026):
      // vazio, ou 60 cartões e 40 frases com fonte aberta na web e nunca de site didático
      const proibidos = /brasilescola|mundoeducacao|preparaenem|infoescola|todamateria|sofisica|wikipedia/i;
      if (mat.flash.length || mat.essencial.completar.length) {
        // 60 cartões, menos os que as lentes tiraram no lote de uma palavra (dono autorizou, 16/12/2026); os ids não mudam
        expect(mat.flash.length).toBe(60 - (TIRADOS[m] || 0) + (NOVOS[m] || 0));
        expect(mat.essencial.completar.length).toBe(40);
        // o cartão não mostra fonte (dono, 16/12/2026): a fonte do flashcard é apoio da lente de fatos (pode ser só o
        // livro); a da frase continua com endereço aberto na web; nenhuma de site didático
        for (const c of mat.essencial.completar) expect(c.fonte).toMatch(/https?:\/\//);
        for (const c of [...mat.flash, ...mat.essencial.completar]) {
          expect(c.fonte).toBeTruthy();
          expect(c.fonte).not.toMatch(proibidos);
        }
        for (const c of mat.flash) { expect(c.frente.length).toBeGreaterThan(0); expect(c.verso.length).toBeGreaterThan(0); }
        for (const c of mat.essencial.completar) expect(c.frase.split('___').length).toBe(2);
      }
    });
  }
});

describe('rodada salva com cartão que saiu do baralho (22/12/2026)', () => {
  const itens = [{ k: 'q' as const, id: 'q1' }, { k: 'f' as const, id: 'velho' }, { k: 'c' as const, id: 'c1' }, { k: 'f' as const, id: 'f2' }, { k: 'c' as const, id: 'velha' }];
  const existe = (id: string) => !id.startsWith('velh');
  it('tira da rodada só o flashcard ou a frase que não existe mais e ainda não foi respondido', () => {
    const s = { it: itens, i: 1, res: { q1: 'a' as const }, t0: 1 };
    const n = semItensQueSairam(s, existe);
    expect(n.it.map((x) => x.id)).toEqual(['q1', 'c1', 'f2']);
    expect(n.i).toBe(1);
    expect(n.res).toEqual({ q1: 'a' });
  });
  it('o que já foi respondido fica na conta da rodada', () => {
    const s = { it: itens, i: 2, res: { q1: 'a' as const, velho: 'e' as const }, t0: 1 };
    expect(semItensQueSairam(s, existe).it.map((x) => x.id)).toEqual(['q1', 'velho', 'c1', 'f2']);
  });
  it('sem nada para tirar, devolve a mesma rodada (não regrava à toa)', () => {
    const s = { it: itens.filter((x) => existe(x.id)), i: 0, res: {}, t0: 1 };
    expect(semItensQueSairam(s, existe)).toBe(s);
  });
});
