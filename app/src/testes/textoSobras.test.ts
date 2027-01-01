import { describe, expect, it } from 'vitest';
import { textoDoPrint, textoIncompleto } from '../logica/textoDoPrint';

/** "Ver em texto": sobras do caderno e aspas trocadas pela fonte do PDF (varredura de 31/12/2026). */
describe('Ver em texto sem sobras da página', () => {
  it('a âncora {67} da Fuvest some, e vira o número da questão no simulado da prova inteira', () => {
    expect(textoDoPrint('{67}\nPesquisas e terapias com células-tronco avançam.', { numero: 67, materia: 'bio' })).toBe('Pesquisas e terapias com células-tronco avançam.');
    expect(textoDoPrint('{67}\nPesquisas avançam.', { numero: 67, materia: 'bio', comNumero: true })).toBe('67.\nPesquisas avançam.');
  });
  it('AA, número da página e RASCUNHO da UEL somem', () => {
    expect(textoDoPrint('7\nAA\nA idade da Terra é estimada.\n25 / 27\ne) Somente I é correta.\nR A S C U N H O', { numero: 7, materia: 'geo' })).toBe('A idade da Terra é estimada.\ne) Somente I é correta.');
  });
  it('o quadradinho lido como V ou VI sai com o cabeçalho', () => {
    expect(textoDoPrint('VI Questão 46\nCom relação ao ciclo celular, assinale a correta.', { numero: 46, materia: 'bio' })).toBe('Com relação ao ciclo celular, assinale a correta.');
  });
  it('as pernas da linha cortada no pé somem; em Matemática letras soltas ficam', () => {
    expect(textoDoPrint('Marque.\nD) território.\nE) perseguição da causa final.\nq q p ,\np', { materia: 'fs' })).toBe('Marque.\nD) território.\nE) perseguição da causa final.');
    expect(textoDoPrint('Dados\np q', { materia: 'mat' })).toBe('Dados p q');
  });
  it('aspas da fonte Symbol voltam a ser aspas só em par', () => {
    expect(textoDoPrint('A ―indústria cultural‖ e a ‗cultura de massa‘.', { materia: 'fs' })).toBe('A “indústria cultural” e a ‘cultura de massa’.');
    expect(textoDoPrint('― Não vou, disse ela.', { materia: 'por' })).toBe('― Não vou, disse ela.');
  });
});

/** As alternativas também aparecem em "Ver em texto": expoente e índice que desceram para a linha ("1,0 × 104", "3,0 m3",
 *  "C21H30O5") mudam o valor ou a fórmula (01/01/2027: 13 questões antigas; a conferência só olhava o enunciado). */
describe('alternativas em "Ver em texto"', () => {
  it('nenhuma perdeu expoente ou índice', async () => {
    const { existsSync, readFileSync } = await import('node:fs');
    if (!existsSync('public/conteudo/bio/banco.json')) return;
    const le = (f: string) => JSON.parse(readFileSync(f, 'utf8')), ruins: string[] = [];
    for (const m of ['mat', 'qui', 'fis', 'bio']) {
      const textos = new Map<string, Record<string, { enun?: string; alts?: Record<string, string> }>>();
      for (const q of le(`public/conteudo/${m}/banco.json`) as { id: string; sub: string; txt?: 1; enun: string; alts: Record<string, string>; transcricao?: unknown; pendente?: string }[]) {
        if (q.transcricao || q.pendente) continue;
        const f = `public/conteudo/${m}/txt/${q.sub}.json`;
        if (q.txt && !textos.has(f)) textos.set(f, existsSync(f) ? le(f) : {});
        const x = q.txt ? textos.get(f)![q.id] : q;
        if (!x?.enun || textoIncompleto(x.enun, m)) continue;
        if (Object.values(x.alts || {}).some((v) => /[×x·]\s?10\s?[-–−]?\s?\d|\d\s(?:[mcdk]?m|s)[23]\b|(?:^|[^A-Za-zÀ-ÿ])(?:[A-Z][a-z]?\d*)*[A-Z][a-z]?\d+[A-Z(]|\b\d[spdf]\d/.test(v || ''))) ruins.push(q.id);
      }
    }
    expect(ruins).toEqual([]);
  });
});
