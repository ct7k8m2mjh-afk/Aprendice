// O convite da aba Simulados (aprovado pelo dono em 03/12/2026): a aba abre com a próxima prova do aluno, as partes
// com questões e tempo, e o caderno de provas com a nota de cada uma. Aqui: o que conta como prova feita, qual é a
// próxima e o que o botão e a frase dizem.
import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { IndiceProva, ProvaCompleta } from '../dados/provasCompletas';
import type { SimuladoAndamento, SimuladoFeito } from '../estado/tipos';
import { ORDEM_PARTES, planoDaProva } from '../logica/simulados';
import { acaoDaParte, andamentoDaEdicao, comRomanos, fraseDoConvite, montaConvite, questoesDaParte, rotuloDoBotao, situacaoDaProva } from '../logica/simuladoConvite';

const ed = (id: string, ano: string, extra: Partial<IndiceProva> = {}): IndiceProva => ({
  id, catalogoId: 'enem', escola: 'ENEM', ano, fase: '', titulo: `ENEM ${ano}`, banca: 'INEP', duracao_horas: 10, alternativas: 5, total_oficial: 180, questoes: 179,
  areas: { 'Linguagens': 45, 'Ciências Humanas': 45, 'Ciências da Natureza': 45, 'Matemática': 44 }, ...extra,
} as IndiceProva);
const fuv = (id: string, ano: string, fase = ''): IndiceProva => ed(id, ano, { catalogoId: 'fuvest', escola: 'Fuvest', fase, titulo: `Fuvest ${ano}`, questoes: 90, duracao_horas: 5, areas: { 'Conhecimentos gerais': 90 } });
const feito = (sid: string, ts: number, acertos: number, total: number): SimuladoFeito => ({ sid, titulo: sid, modo: 'prova', ts, seg: 1, acertos, total, porMateria: {}, itens: [] });
const sim = (sid: string, respondidas: number, total: number): SimuladoAndamento => ({
  sid, titulo: sid, modo: 'prova', itens: Array.from({ length: total }, (_, k) => ({ id: 'q' + k, p: sid })), resp: Object.fromEntries(Array.from({ length: respondidas }, (_, k) => ['q' + k, { letra: 'A', seg: 1 }])),
  marcadas: [], i: 0, limiteSeg: null, usadoSeg: 60, iniciadoEm: 1, pausado: true,
});
const ENEMS = ['2025', '2024', '2023', '2022', '2021', '2020'].map((a) => ed('enem-' + a, a));

describe('prova feita (convite dos Simulados, dono 03/12/2026)', () => {
  it('sem nada entregue, a prova é nova', () => {
    expect(situacaoDaProva(ENEMS[0], [])).toEqual({ estado: 'nova', dias: [], acertos: 0, total: 0, pct: null });
  });
  it('a prova inteira entregue conta como feita, com a nota', () => {
    expect(situacaoDaProva(ENEMS[1], [feito('prova:enem-2024', 5, 129, 179)])).toMatchObject({ estado: 'feita', pct: 72, acertos: 129, total: 179 });
  });
  it('um dia só do ENEM é parcial; os dois dias valem a prova inteira, com a soma', () => {
    const d1 = feito('prova:enem-2024:d1', 5, 60, 90);
    expect(situacaoDaProva(ENEMS[1], [d1])).toMatchObject({ estado: 'parcial', dias: ['d1'], pct: 67 });
    expect(situacaoDaProva(ENEMS[1], [d1, feito('prova:enem-2024:d2', 9, 40, 89)])).toMatchObject({ estado: 'feita', dias: ['d1', 'd2'], acertos: 100, total: 179, pct: 56 });
  });
  it('entregue mais de uma vez, vale a mais recente; entre a inteira e os dois dias, o que veio por último', () => {
    expect(situacaoDaProva(ENEMS[1], [feito('prova:enem-2024', 5, 90, 179), feito('prova:enem-2024', 50, 150, 179)]).pct).toBe(84);
    const dias = [feito('prova:enem-2024:d1', 60, 45, 90), feito('prova:enem-2024:d2', 70, 44, 89)];
    expect(situacaoDaProva(ENEMS[1], [feito('prova:enem-2024', 50, 150, 179), ...dias]).pct).toBe(50);
    expect(situacaoDaProva(ENEMS[1], [feito('prova:enem-2024', 80, 150, 179), ...dias]).pct).toBe(84);
  });
  it('"refazer erradas" e simulado de outra prova não contam', () => {
    const outros = [feito('prova:enem-2024|refazer:123', 9, 3, 10), feito('prova:enem-2024:d1|refazer:5', 9, 1, 4), feito('prova:enem-20245', 9, 1, 2), feito('conteudo:bio:B01.1', 9, 8, 10)];
    expect(situacaoDaProva(ENEMS[1], outros).estado).toBe('nova');
  });
  it('fora do ENEM não há dias: ":d1" de uma prova sem partes não conta', () => {
    expect(situacaoDaProva(fuv('fuvest-2024', '2024'), [feito('prova:fuvest-2024:d1', 9, 1, 2)]).estado).toBe('nova');
    expect(situacaoDaProva(fuv('fuvest-2024', '2024'), [feito('prova:fuvest-2024', 9, 63, 90)])).toMatchObject({ estado: 'feita', pct: 70 });
  });
  it('simulado entregue sem questões não quebra a nota', () => {
    expect(situacaoDaProva(ENEMS[1], [feito('prova:enem-2024', 9, 0, 0)])).toMatchObject({ estado: 'feita', pct: null });
  });
});

describe('a próxima prova (convite dos Simulados, dono 03/12/2026)', () => {
  it('aluno novo: a prova mais recente, 1º dia já escolhido', () => {
    const c = montaConvite(ENEMS, [], [])!;
    expect(c).toMatchObject({ motivo: 'nova', parte: 'd1', feitas: 0, andamento: null });
    expect(c.ed.id).toBe('enem-2025');
    expect(c.caderno.map((l) => l.ed.ano)).toEqual(['2025', '2024', '2023', '2022', '2021', '2020']);
    expect(fraseDoConvite(c)).toBe('A prova mais recente que você ainda não fez.');
    expect(rotuloDoBotao(acaoDaParte(c.ed, c.parte, c.sit, []), c.parte)).toBe('Começar o 1º dia');
  });
  it('pula as feitas: convida para a mais recente que falta e conta as feitas', () => {
    const c = montaConvite(ENEMS, [feito('prova:enem-2025', 9, 129, 177), feito('prova:enem-2024', 8, 115, 179)], [])!;
    expect(c.ed.id).toBe('enem-2023');
    expect(c).toMatchObject({ motivo: 'nova', feitas: 2 });
    expect(c.caderno.map((l) => l.sit.pct)).toEqual([73, 64, null, null, null, null]);
  });
  it('um dia feito: convida para o dia que falta', () => {
    const c = montaConvite(ENEMS, [feito('prova:enem-2025:d1', 9, 65, 90)], [])!;
    expect(c).toMatchObject({ motivo: 'falta-dia', parte: 'd2', feitas: 0 });
    expect(c.ed.id).toBe('enem-2025');
    expect(fraseDoConvite(c)).toBe('Você já fez o 1º dia (72%). Falta o 2º dia.');
    expect(rotuloDoBotao(acaoDaParte(c.ed, 'd2', c.sit, []), 'd2')).toBe('Começar o 2º dia');
    expect(rotuloDoBotao(acaoDaParte(c.ed, 'd1', c.sit, []), 'd1')).toBe('Refazer o 1º dia');
    const inv = montaConvite(ENEMS, [feito('prova:enem-2025:d2', 9, 40, 87)], [])!;
    expect(inv.parte).toBe('d1');
    expect(fraseDoConvite(inv)).toBe('Você já fez o 2º dia (46%). Falta o 1º dia.');
  });
  it('começou e não entregou: o convite é continuar, na parte começada', () => {
    const and = [sim('prova:enem-2025:d2', 34, 87)];
    const c = montaConvite(ENEMS, [], and)!;
    expect(c).toMatchObject({ motivo: 'continuar', parte: 'd2', andamento: { parte: 'd2', respondidas: 34, total: 87 } });
    expect(fraseDoConvite(c)).toBe('Você começou o 2º dia e não entregou: 34 de 87 respondidas.');
    expect(rotuloDoBotao(acaoDaParte(c.ed, 'd2', c.sit, and), 'd2')).toBe('Continuar o 2º dia');
    expect(rotuloDoBotao(acaoDaParte(c.ed, 'd1', c.sit, and), 'd1')).toBe('Começar o 1º dia');
    expect(c.caderno[0].andamento).toBe(true);
  });
  it('um simulado antigo parado não toma o lugar do convite', () => {
    const c = montaConvite(ENEMS, [], [sim('prova:enem-2021', 3, 179)])!;
    expect(c.ed.id).toBe('enem-2025');
    expect(c.motivo).toBe('nova');
    expect(c.caderno.find((l) => l.ed.id === 'enem-2021')!.andamento).toBe(true);
  });
  it('todas feitas: convida a refazer a de menor nota', () => {
    const tudo = ENEMS.map((x, k) => feito('prova:' + x.id, k + 1, 100 + k * 5, 179));
    const c = montaConvite(ENEMS, tudo, [])!;
    expect(c).toMatchObject({ motivo: 'refazer', feitas: 6, parte: 'd1' });
    expect(c.ed.id).toBe('enem-2025');
    expect(fraseDoConvite(c)).toBe('Você já fez todas. Esta foi a sua menor nota: 56%.');
    expect(rotuloDoBotao(acaoDaParte(c.ed, 'inteira', c.sit, []), 'inteira')).toBe('Refazer a prova inteira');
  });
  it('prova sem partes: sem escolha de dia, botão "a prova"', () => {
    const l = [fuv('fuvest-2026', '2026'), fuv('fuvest-2025', '2025')];
    const c = montaConvite(l, [], [])!;
    expect(c).toMatchObject({ motivo: 'nova', parte: null });
    expect(rotuloDoBotao(acaoDaParte(c.ed, null, c.sit, []), null)).toBe('Começar a prova');
    const and = [sim('prova:fuvest-2026', 10, 90)];
    const k = montaConvite(l, [], and)!;
    expect(k).toMatchObject({ motivo: 'continuar', parte: null });
    expect(fraseDoConvite(k)).toBe('Você começou esta prova e não entregou: 10 de 90 respondidas.');
    expect(rotuloDoBotao(acaoDaParte(k.ed, null, k.sit, and), null)).toBe('Continuar a prova');
    const um = montaConvite([l[0]], [feito('prova:fuvest-2026', 9, 63, 90)], [])!;
    expect(fraseDoConvite(um)).toBe('Você já fez esta prova. Sua nota: 70%.');
    expect(rotuloDoBotao(acaoDaParte(um.ed, null, um.sit, []), null)).toBe('Refazer a prova');
  });
  it('ano com duas provas: I antes de II, e cada uma conta em separado', () => {
    const l = [fuv('x-2026-2', '2026', '2º semestre'), fuv('x-2026-1', '2026', '1º semestre'), fuv('x-2025', '2025')];
    expect(comRomanos(l).map((x) => [x.ed.id, x.romano])).toEqual([['x-2026-1', 'I'], ['x-2026-2', 'II'], ['x-2025', null]]);
    const c = montaConvite(l, [feito('prova:x-2026-1', 9, 45, 90)], [])!;
    expect(c.ed.id).toBe('x-2026-2');
    expect(c.romano).toBe('II');
    expect(c.feitas).toBe(1);
  });
  it('sem provas, sem convite', () => { expect(montaConvite([], [], [])).toBeNull(); });
  it('o simulado em andamento de outra prova não é desta', () => {
    expect(andamentoDaEdicao(ENEMS[0], [sim('prova:enem-2024:d1', 1, 90), sim('prova:enem-2025|refazer:9', 1, 5)])).toBeNull();
    expect(andamentoDaEdicao(ENEMS[0], [sim('prova:enem-2025', 1, 177)])?.parte).toBe('inteira');
  });
});

describe('questões de cada parte do ENEM pelo índice', () => {
  it('1º dia: Linguagens e Humanas; 2º dia: Natureza e Matemática; inteira: o total da prova', () => {
    expect(ORDEM_PARTES.map((pt) => questoesDaParte(ENEMS[0], pt))).toEqual([90, 89, 179]);
  });
});

const PUB = join(__dirname, '..', '..', 'public', 'conteudo', 'provas');
const montado = existsSync(join(PUB, 'indice.json'));
describe.skipIf(!montado)('questões de cada parte do ENEM: o índice diz o mesmo que a prova', () => {
  it('a contagem do convite é a do simulado que abre', () => {
    const enems = (JSON.parse(readFileSync(join(PUB, 'indice.json'), 'utf-8')) as IndiceProva[]).filter((x) => x.catalogoId === 'enem');
    expect(enems.length).toBeGreaterThan(0);
    for (const x of enems) {
      const p = JSON.parse(readFileSync(join(PUB, x.id, 'prova.json'), 'utf-8')) as ProvaCompleta;
      for (const pt of ORDEM_PARTES) expect(questoesDaParte(x, pt), `${x.id} ${pt}`).toBe(planoDaProva(p, pt).itens.length);
    }
  });
});
