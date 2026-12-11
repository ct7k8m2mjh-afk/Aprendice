// O convite da aba Simulados (aprovado pelo dono em 03/12/2026): a aba abre com a próxima prova do aluno, as partes
// com questões e tempo, e o caderno de provas com a nota de cada uma. Aqui: o que conta como prova feita, qual é a
// próxima e o que o botão e a frase dizem.
import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { IndiceProva, ProvaCompleta } from '../dados/provasCompletas';
import type { SimuladoAndamento, SimuladoFeito } from '../estado/tipos';
import { ORDEM_PARTES, PARTES_ENEM, planoDaProva } from '../logica/simulados';
import { LIMITE_CADERNO, acaoDaParte, andamentoDaEdicao, comRomanos, duracaoDaProva, fraseDoConvite, gruposDoConvite, horasMinutos, linhasDoCaderno, marcaDoCaderno, montaConvite, notaDoBotao, parteDoCaderno, questoesDaParte, rodizioAtivo, rotuloDoBotao, semAcento, sidDaParte, situacaoDaProva, tempoDaProva, tituloDaGrade } from '../logica/simuladoConvite';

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
    expect(fraseDoConvite(c)).toBe('Você já fez o 1º dia (72% de acertos). Falta o 2º dia.');
    expect(rotuloDoBotao(acaoDaParte(c.ed, 'd2', c.sit, []), 'd2')).toBe('Começar o 2º dia');
    expect(rotuloDoBotao(acaoDaParte(c.ed, 'd1', c.sit, []), 'd1')).toBe('Refazer o 1º dia');
    const inv = montaConvite(ENEMS, [feito('prova:enem-2025:d2', 9, 40, 87)], [])!;
    expect(inv.parte).toBe('d1');
    expect(fraseDoConvite(inv)).toBe('Você já fez o 2º dia (46% de acertos). Falta o 1º dia.');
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
    expect(fraseDoConvite(c)).toBe('Você já fez todas. Foi nesta que você menos acertou: 56%.');
    expect(rotuloDoBotao(acaoDaParte(c.ed, 'inteira', c.sit, []), 'inteira')).toBe('Refazer a prova inteira');
    // empate na menor porcentagem: convida a mais recente das empatadas, sem dizer que foi a pior
    const igual = montaConvite(ENEMS, ENEMS.map((x, k) => feito('prova:' + x.id, k + 1, 100, 179)), [])!;
    expect(igual.ed.id).toBe('enem-2025');
    expect(fraseDoConvite(igual)).toBe('Você já fez todas. Nesta você acertou 56%.');
  });
  it('começou a prova inteira do ENEM: a frase diz "a prova inteira"', () => {
    const c = montaConvite(ENEMS, [], [sim('prova:enem-2025', 12, 179)])!;
    expect(c).toMatchObject({ motivo: 'continuar', parte: 'inteira' });
    expect(fraseDoConvite(c)).toBe('Você começou a prova inteira e não entregou: 12 de 179 respondidas.');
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
    expect(fraseDoConvite(um)).toBe('Você já fez esta prova: 70% de acertos.');
    expect(rotuloDoBotao(acaoDaParte(um.ed, null, um.sit, []), null)).toBe('Refazer a prova');
  });
  it('ano com duas provas: I antes de II, e cada uma conta em separado', () => {
    const l = [fuv('x-2026-2', '2026', '2º semestre'), fuv('x-2026-1', '2026', '1º semestre'), fuv('x-2025', '2025')];
    expect(comRomanos(l).map((x) => [x.ed.id, x.romano])).toEqual([['x-2026-1', 'I'], ['x-2026-2', 'II'], ['x-2025', null]]);
    const c = montaConvite(l, [feito('prova:x-2026-1', 9, 45, 90)], [])!;
    expect(c.ed.id).toBe('x-2026-2');
    expect(c.romano).toBe('II');
    expect(c.feitas).toBe(1);
    // com mais de uma prova no ano, a frase não promete "a mais recente" (a I vem antes da II no caderno)
    expect(fraseDoConvite(c)).toBe('Você ainda não fez esta prova de 2026.');
    expect(fraseDoConvite(montaConvite(l, [], [])!)).toBe('Você ainda não fez esta prova de 2026.');
    expect(fraseDoConvite(montaConvite(l, [feito('prova:x-2026-1', 9, 45, 90), feito('prova:x-2026-2', 9, 45, 90)], [])!)).toBe('A prova mais recente que você ainda não fez.');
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

describe('o tempo prometido é o tempo do simulado (revisão de 03/12/2026)', () => {
  it('horas e minutos, sem segundos', () => {
    expect([19800, 18000, 17775, 17800, 2700, 37800].map(horasMinutos)).toEqual(['5 h 30', '5 h', '4 h 56', '4 h 56', '45 min', '10 h 30']);
    expect(horasMinutos(3600 + 5 * 60)).toBe('1 h 05');
  });
  it('prova completa no ar: a duração oficial; faltando questão: questões x tempo oficial por questão', () => {
    const cheia = fuv('fuvest-2026', '2026');
    expect(tempoDaProva({ ...cheia, total_oficial: 90 })).toEqual({ seg: 5 * 3600, oficial: 'prova' });
    // 79 das 90 no ar: 79 x 200 s = 4 h 23, e a frase não diz "tempo oficial da prova"
    const falta = { ...cheia, total_oficial: 90, questoes: 79 };
    expect(tempoDaProva(falta)).toEqual({ seg: 79 * 200, oficial: 'questao' });
    expect(horasMinutos(tempoDaProva(falta).seg)).toBe('4 h 23');
    expect(notaDoBotao('comecar', falta)).toEqual(['Com o tempo oficial por questão.', 'Dá para pausar e continuar depois.']);
    expect(notaDoBotao('refazer', { ...cheia, total_oficial: 90 })[0]).toBe('Com o tempo oficial da prova.');
    // prova completa com divisão que não é exata (70 questões em 5 h = 257,14 s cada): vale a duração oficial inteira
    const setenta = { ...cheia, total_oficial: 70, questoes: 70 };
    expect(tempoDaProva(setenta)).toEqual({ seg: 5 * 3600, oficial: 'prova' });
    expect(horasMinutos(tempoDaProva(setenta).seg)).toBe('5 h');
    expect(horasMinutos(tempoDaProva({ ...cheia, total_oficial: 61, questoes: 61, duracao_horas: 4.5 }).seg)).toBe('4 h 30');
  });
  it('ENEM: cada parte tem o tempo oficial; continuar não promete tempo (o simulado pode ter sido começado sem cronômetro)', () => {
    expect(notaDoBotao('comecar', ENEMS[0])[0]).toBe('Com o tempo oficial da prova.');
    expect(notaDoBotao('continuar', ENEMS[0]).join(' ')).toBe('Continua de onde você parou, com as respostas que você já deu.');
  });
});

describe('o caderno de provas (revisão de 03/12/2026)', () => {
  const muitas = ['2027', '2026', '2025', '2024', '2023', '2022', '2021', '2020'].map((a) => fuv('fuvest-' + a, a));
  it('cabe em 2 linhas de 3: mostra tudo', () => {
    const c = montaConvite(ENEMS, [], [])!;
    expect(LIMITE_CADERNO).toBe(6);
    expect(linhasDoCaderno(c, false)).toMatchObject({ escondidas: 0, inicio: 0 });
    expect(linhasDoCaderno(c, false).linhas).toHaveLength(6);
  });
  it('comprido: as 5 mais recentes e "ver todas"; aberto, todas', () => {
    const c = montaConvite(muitas, [], [])!;
    const f = linhasDoCaderno(c, false);
    expect(f.linhas.map((l) => l.ed.ano)).toEqual(['2027', '2026', '2025', '2024', '2023']);
    expect(f).toMatchObject({ escondidas: 3, inicio: 0 });
    expect(linhasDoCaderno(c, true)).toMatchObject({ escondidas: 0, inicio: 0 });
    expect(linhasDoCaderno(c, true).linhas).toHaveLength(8);
  });
  it('fronteira da janela: 7 provas, convite na 5ª e na 6ª posição', () => {
    const sete = muitas.slice(0, 7);
    const na5 = montaConvite(sete, sete.slice(0, 4).map((x, k) => feito('prova:' + x.id, k + 1, 60, 90)), [])!;
    expect(linhasDoCaderno(na5, false)).toMatchObject({ inicio: 0, escondidas: 2 });
    expect(linhasDoCaderno(na5, false).linhas.map((l) => l.ed.ano)).toEqual(['2027', '2026', '2025', '2024', '2023']);
    const na6 = montaConvite(sete, sete.slice(0, 5).map((x, k) => feito('prova:' + x.id, k + 1, 60, 90)), [])!;
    expect(na6.ed.id).toBe('fuvest-2022');
    expect(linhasDoCaderno(na6, false)).toMatchObject({ inicio: 1, escondidas: 2 });
    expect(linhasDoCaderno(na6, false).linhas.map((l) => l.ed.ano)).toEqual(['2026', '2025', '2024', '2023', '2022']);
  });
  it('a prova do convite nunca fica escondida: a janela anda até ela', () => {
    const feitas = muitas.slice(0, 6).map((x, k) => feito('prova:' + x.id, k + 1, 60, 90));
    const c = montaConvite(muitas, feitas, [])!;
    expect(c.ed.id).toBe('fuvest-2021');
    const f = linhasDoCaderno(c, false);
    expect(f.linhas.map((l) => l.ed.ano)).toEqual(['2025', '2024', '2023', '2022', '2021']);
    expect(f).toMatchObject({ escondidas: 3, inicio: 2 });
  });
  it('a marca de cada casa: nota, a próxima, começada, falta 1 dia, a fazer', () => {
    const c = montaConvite(ENEMS, [feito('prova:enem-2025', 9, 129, 177), feito('prova:enem-2023:d1', 8, 60, 90), feito('prova:enem-2020', 7, 0, 0)], [sim('prova:enem-2022', 3, 179)])!;
    expect(c.ed.id).toBe('enem-2024');
    expect(c.caderno.map((l) => marcaDoCaderno(l, c).texto)).toEqual(['73%', 'a próxima', 'falta 1 dia', 'começada', 'a fazer', 'feita']);
    expect(c.caderno.map((l) => marcaDoCaderno(l, c).certo)).toEqual([true, false, false, false, false, true]);
    // a prova convidada para continuar ou para o dia que falta não é "a próxima"
    const k = montaConvite(ENEMS, [feito('prova:enem-2025:d1', 9, 65, 90)], [])!;
    expect(marcaDoCaderno(k.caderno[0], k).texto).toBe('falta 1 dia');
  });
  it('cada casa abre a parte certa: a em andamento, o dia que falta, ou nenhuma (a tela da prova escolhe)', () => {
    const and = [sim('prova:enem-2022:d2', 3, 89)];
    const c = montaConvite(ENEMS, [feito('prova:enem-2023:d1', 8, 60, 90), feito('prova:enem-2021:d2', 8, 60, 89)], and)!;
    const por = (id: string) => parteDoCaderno(c.caderno.find((l) => l.ed.id === id)!, and);
    expect([por('enem-2025'), por('enem-2023'), por('enem-2022'), por('enem-2021')]).toEqual([null, 'd2', 'd2', 'd1']);
    const f = montaConvite([fuv('fuvest-2026', '2026')], [], [sim('prova:fuvest-2026', 1, 90)])!;
    expect(parteDoCaderno(f.caderno[0], [sim('prova:fuvest-2026', 1, 90)])).toBeNull();
  });
});

describe('quem recebe o convite', () => {
  it('as provas-alvo do aluno; sem nenhuma, o ENEM', () => {
    const alvo: [string, IndiceProva[]][] = [['Fuvest', [fuv('fuvest-2026', '2026')]]];
    expect(gruposDoConvite(alvo, [...ENEMS, ...alvo[0][1]])).toEqual({ grupos: alvo, enemPadrao: false });
    const semAlvo = gruposDoConvite([], [...ENEMS, ...alvo[0][1]]);
    expect(semAlvo.enemPadrao).toBe(true);
    expect(semAlvo.grupos.map(([g, l]) => [g, l.length])).toEqual([['ENEM', 6]]);
    expect(gruposDoConvite([], alvo[0][1])).toEqual({ grupos: [], enemPadrao: false });
  });
  it('título da grade: busca, com ENEM e sem ENEM', () => {
    const g = (ids: string[]): [string, IndiceProva[]][] => ids.map((c) => [c, [ed(c + '-2025', '2025', { catalogoId: c })]]);
    expect(tituloDaGrade(true, [])).toBe('Resultado da busca');
    expect(tituloDaGrade(true, g(['enem']))).toBe('Resultado da busca');
    expect(tituloDaGrade(false, g(['fuvest', 'unesp']))).toBe('Outras faculdades');
    expect(tituloDaGrade(false, g(['enem', 'fuvest']))).toBe('Outras provas');
    expect(tituloDaGrade(false, [])).toBe('Outras faculdades');
  });
  it('busca sem acento', () => { expect(semAcento('São José – Ciências')).toBe('sao jose – ciencias'); });
});

describe('o cronômetro do simulado segue a mesma regra do convite (sem depender do conteúdo montado)', () => {
  const prova = (n: number, extra: Partial<ProvaCompleta> = {}): ProvaCompleta => ({
    id: 'pucc-2026', catalogoId: 'puccampinas', escola: 'PUC-Campinas', ano: '2026', fase: '', titulo: 'PUC-Campinas 2026', banca: 'PUC', duracao_horas: 5, alternativas: 5, total_oficial: 70,
    fontes: {}, nota: '', questoes: Array.from({ length: n }, (_, k) => ({ id: 'q' + k, n: k + 1, area: 'Conhecimentos gerais', gab: 'A', paginas: [], texto: '', print: '' })), ...extra,
  } as unknown as ProvaCompleta);
  it('prova completa: a duração oficial inteira, mesmo quando a divisão por questão não é exata', () => {
    const pl = planoDaProva(prova(70));
    expect(pl.limiteSeg).toBe(18000);
    expect(pl.tempoOficial).toBe('o tempo oficial da prova');
    expect(tempoDaProva({ questoes: 70, duracao_horas: 5, total_oficial: 70, catalogoId: 'puccampinas' })).toEqual({ seg: 18000, oficial: 'prova' });
  });
  it('faltando questão: sem limite fixo, questões no ar x tempo oficial por questão', () => {
    const pl = planoDaProva(prova(79, { total_oficial: 80 }));
    expect(pl.limiteSeg).toBeUndefined();
    expect(pl.tempoOficial).toBeUndefined();
    expect(pl.segPorQuestao).toBe(225);
    expect(tempoDaProva({ questoes: 79, duracao_horas: 5, total_oficial: 80, catalogoId: 'puccampinas' })).toEqual({ seg: 79 * 225, oficial: 'questao' });
  });
  it('a duração do cartão da grade é a do convite: ENEM com os dois dias, as outras com o tempo do simulado', () => {
    expect(duracaoDaProva(ENEMS[0])).toBe(horasMinutos(PARTES_ENEM.inteira.seg));
    expect(duracaoDaProva(ENEMS[0])).toBe('10 h 30');
    expect(duracaoDaProva({ questoes: 79, duracao_horas: 5, total_oficial: 80, catalogoId: 'fuvest' })).toBe('4 h 56');
    expect(duracaoDaProva({ questoes: 70, duracao_horas: 5, total_oficial: 70, catalogoId: 'puccampinas' })).toBe('5 h');
  });
});

describe('rodízio do quadro entre as provas-alvo', () => {
  const base = { n: 3, sobre: false, foco: false, mexeu: false, toque: false, menosMovimento: false };
  it('roda com mais de uma prova e ninguém mexendo', () => { expect(rodizioAtivo(base)).toBe(true); });
  it('uma prova só não roda', () => { expect(rodizioAtivo({ ...base, n: 1 })).toBe(false); expect(rodizioAtivo({ ...base, n: 0 })).toBe(false); });
  it('para com o mouse em cima, com o foco dentro e depois de qualquer clique ou tecla', () => {
    expect(rodizioAtivo({ ...base, sobre: true })).toBe(false);
    expect(rodizioAtivo({ ...base, foco: true })).toBe(false);
    expect(rodizioAtivo({ ...base, mexeu: true })).toBe(false);
  });
  it('não roda em tela de toque nem com movimento reduzido', () => {
    expect(rodizioAtivo({ ...base, toque: true })).toBe(false);
    expect(rodizioAtivo({ ...base, menosMovimento: true })).toBe(false);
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
  it('fora do ENEM, o sid e o tempo do convite são os do simulado que abre', () => {
    const todas = (JSON.parse(readFileSync(join(PUB, 'indice.json'), 'utf-8')) as IndiceProva[]).filter((x) => x.catalogoId !== 'enem');
    expect(todas.length).toBeGreaterThan(0);
    for (const x of todas) {
      const p = JSON.parse(readFileSync(join(PUB, x.id, 'prova.json'), 'utf-8')) as ProvaCompleta;
      const plano = planoDaProva(p);
      expect(sidDaParte(x, null), x.id).toBe(plano.sid);
      expect(tempoDaProva(x).seg, x.id).toBe(plano.limiteSeg ?? plano.itens.length * plano.segPorQuestao);
      expect(tempoDaProva(x).oficial === 'prova', x.id).toBe(!!plano.tempoOficial);
    }
  });
  it('no ENEM, o sid de cada parte é o do simulado que abre', () => {
    const enems = (JSON.parse(readFileSync(join(PUB, 'indice.json'), 'utf-8')) as IndiceProva[]).filter((x) => x.catalogoId === 'enem');
    for (const x of enems) {
      const p = JSON.parse(readFileSync(join(PUB, x.id, 'prova.json'), 'utf-8')) as ProvaCompleta;
      for (const pt of ORDEM_PARTES) expect(sidDaParte(x, pt), `${x.id} ${pt}`).toBe(planoDaProva(p, pt).sid);
    }
  });
});
