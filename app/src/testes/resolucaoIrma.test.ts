// 30/12/2026: 805 questões de prova diziam "resolução em revisão" com a resolução pronta na irmã (a mesma questão, que já
// estava no banco com outro id). scripts/resolucao_irma.py a embute SÓ quando o gabarito, o enunciado e o texto de cada
// letra são os mesmos; o resto fica na lista `fora`.
import { afterAll, describe, expect, it } from 'vitest';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

const SCRIPTS = join(__dirname, '..', '..', 'scripts');
const PUB = join(__dirname, '..', '..', 'public', 'conteudo');
const pasta = mkdtempSync(join(tmpdir(), 'irma-'));
afterAll(() => rmSync(pasta, { recursive: true, force: true }));
const py = (codigo: string, entrada: unknown) => JSON.parse(execFileSync('python3', ['-c', `import sys, json\nsys.path.insert(0, ${JSON.stringify(SCRIPTS)})\nsys.dont_write_bytecode = True\nimport resolucao_irma as r\nx = json.load(sys.stdin)\n${codigo}`], { input: JSON.stringify(entrada), encoding: 'utf-8' }));

const irma = { gab: 'B', enun: 'A figura mostra uma célula vegetal em divisão. Essa célula está localizada', alts: { A: 'no parênquima foliar.', B: 'no meristema apical – 1,5 cm.', C: 'na coifa da raiz.', D: 'na antera da flor.' } };
const texto = (a: string[], enun = 'A figura mostra uma célula vege-\ntal em divisão.\nEssa célula está localizada') => `44 \n${enun}\n${a.map((t, i) => `(${'ABCD'[i]}) ${t}`).join('\n')}\n`;
const certas = ['no parênquima \nfoliar.', 'no meristema apical –\u20091,5 cm.', 'na coifa da raiz.', 'na antera da flor.'];
const motivo = (pq: object, i: object = irma) => py("print(json.dumps(r.por_que_nao(x['i'], x['pq'], 4)))", { i, pq });

describe('a resolução da irmã só vale para a mesma questão, na mesma ordem', () => {
  it('bate com quebra de linha, hífen, acento, espaço fino e rodapé depois da última letra', () => {
    expect(motivo({ gab: 'B', texto: texto(certas) })).toBeNull();
    expect(motivo({ gab: 'B', texto: texto([...certas.slice(0, 3), certas[3] + '\nVunesp 12']) })).toBeNull();
    expect(motivo({ gab: 'B', texto: '', transcricao: { enun: [{ a: 'e', t: irma.enun }], alts: { ...irma.alts, A: '~~no~~ parênquima foliar' } } })).toBeNull();
  });
  it('não bate: outro gabarito, letras trocadas, número ou sinal diferente, enunciado de outra questão', () => {
    expect(motivo({ gab: 'C', texto: texto(certas) })).toBe('gabarito diferente');
    expect(motivo({ gab: 'B', texto: texto([certas[2], certas[1], certas[0], certas[3]]) })).toBe('texto diferente em A, C');
    expect(motivo({ gab: 'B', texto: texto([certas[0], 'no meristema apical – 15 cm.', certas[2], certas[3]]) })).toBe('texto diferente em B');
    expect(motivo({ gab: 'B', texto: texto([certas[0], 'no meristema apical + 1,5 cm.', certas[2], certas[3]]) })).toBe('texto diferente em B');
    expect(motivo({ gab: 'B', texto: texto(certas, 'Considere outro experimento, com plantas crescendo no escuro completo.') })).toBe('enunciado diferente');
  });
  it('sem texto para conferir (fórmula ou figura), fica de fora', () => {
    expect(motivo({ gab: 'B', texto: texto(['', '', '', '']) })).toBe('alternativas da prova sem texto');
    expect(motivo({ gab: 'B', texto: 'sem alternativas' })).toBe('alternativas da prova sem texto');
    expect(motivo({ gab: 'B', texto: texto(certas) }, { ...irma, alts: {} })).toBe('alternativas da irmã sem texto');
  });
});

describe('gravação no prova.json', () => {
  it('põe a resolução na que bate, não toca na que já tem a sua nem na que não bate, e lista o que ficou de fora', () => {
    const grava = (f: string, x: unknown) => { mkdirSync(dirname(join(pasta, f)), { recursive: true }); writeFileSync(join(pasta, f), JSON.stringify(x)); };
    const questoes = [{ id: 'P1', n: 1, gab: 'B', texto: texto(certas) }, { id: 'P2', n: 2, gab: 'A', texto: texto(certas) }, { id: 'P3', n: 3, gab: 'B', texto: texto(certas), res: { resposta: 'da prova' } }, { id: 'P4', n: 4, gab: 'B', texto: texto(certas) }];
    grava('duplicatas-provas.json', { P1: 'bio/v1', P2: 'bio/v1', P3: 'bio/v1' });
    grava('provas/indice.json', [{ id: 'x-2020' }]);
    grava('provas/x-2020/prova.json', { id: 'x-2020', alternativas: 4, questoes });
    grava('bio/banco.json', [{ id: 'v1', sub: 'B01.1' }]);
    grava('bio/res/B01.1.json', { v1: { resposta: 'da irmã', erradas: { A: 'não' } } });
    const rel = py("print(json.dumps(r.embute(x['d'], {'bio/v1': x['i']}, x['d'] + '/saida')))", { d: pasta, i: irma });
    expect(rel).toEqual({ embutidas: 1, fora: [{ prova: 'x-2020', n: 2, id: 'P2', irma: 'bio/v1', motivo: 'gabarito diferente' }] });
    const p = JSON.parse(readFileSync(join(pasta, 'saida/provas/x-2020/prova.json'), 'utf-8')) as { questoes: { res?: object }[] };
    expect(p.questoes.map((q) => q.res)).toEqual([{ resposta: 'da irmã', erradas: { A: 'não' } }, undefined, { resposta: 'da prova' }, undefined]);
  });
});

// o conteúdo convertido depois desta mudança: a conta fecha e nenhuma das embutidas tem gabarito diferente do da irmã
const rel = existsSync(join(PUB, 'relatorio.json')) ? JSON.parse(readFileSync(join(PUB, 'relatorio.json'), 'utf-8')).resolucoes_das_irmas as { embutidas: number; fora: { id: string }[] } | undefined : undefined;
describe.skipIf(!rel)('provas completas publicadas', () => {
  it('a questão com irmã tem resolução, ou está na lista das que não bateram', () => {
    const dup = JSON.parse(readFileSync(join(PUB, 'duplicatas-provas.json'), 'utf-8')) as Record<string, string>;
    const fora = new Set(rel!.fora.map((x) => x.id));
    for (const { id } of JSON.parse(readFileSync(join(PUB, 'provas/indice.json'), 'utf-8')) as { id: string }[]) {
      for (const q of (JSON.parse(readFileSync(join(PUB, `provas/${id}/prova.json`), 'utf-8')) as { questoes: { id: string; res?: object }[] }).questoes) if (dup[q.id]) expect(!!q.res, `${id} ${q.id}`).toBe(!fora.has(q.id));
    }
  });
});
