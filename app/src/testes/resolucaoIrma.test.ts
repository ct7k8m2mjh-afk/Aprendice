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
  it('letras que só mudam na maiúscula ou na vírgula (genótipo, algarismo romano): vale o texto como está impresso', () => {
    const gen = { ...irma, alts: { A: '8 e ABDE.', B: '8 e aBDe.', C: '16 e aBde.', D: '16 e AbDe.' } }, g = ['8 e ABDE.', '8 e aBDe.', '16 e \naBde.', '16 e AbDe.\nVunesp 12'];
    const rom = { ...irma, alts: { A: 'III, I e II.', B: 'III, II e I.', C: 'I, III e II.', D: 'II, III e I.' } }, r = ['III, I e II.', 'III, II e I.', 'I, III e II.', 'II, III e I.'];
    expect(motivo({ gab: 'B', texto: texto(g) }, gen)).toBeNull();
    expect(motivo({ gab: 'B', texto: texto(r) }, rom)).toBeNull();
    expect(motivo({ gab: 'B', texto: texto([g[0], g[1], '16 e AbDe.', '16 e aBde.']) }, gen)).toBe('alternativas quase iguais em A, B, C, D');
    expect(motivo({ gab: 'B', texto: texto([r[2], r[1], r[0], r[3]]) }, rom)).toBe('alternativas quase iguais em A, B, C, D');
    // nem o texto impresso separa as duas (a diferença era só o sublinhado): fica de fora
    expect(motivo({ gab: 'B', texto: texto(['o rio corre.', certas[1], 'o rio corre.', certas[3]]) }, { ...irma, alts: { ...irma.alts, A: 'o rio corre.', C: 'o __rio__ corre.' } })).toBe('alternativas quase iguais em A, C');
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

// a função solta não basta: quem a chama é o converte.py. O `main` roda aqui com todos os passos trocados por dublês que só
// anotam o nome (nada é lido nem gravado)
describe('converte.py', () => {
  it('o main põe a resolução das irmãs nas provas, depois de copiar as provas e ligar as questões, e guarda a lista no relatório', () => {
    const r = py(`
import types, converte as c
passos, relatorio = [], {}
class D(dict):
    def __missing__(self, k): return D()
def duble(nome):
    def f(*a, **k):
        passos.append(nome)
        if nome == 'gravar' and a[0].endswith('relatorio.json'): relatorio.update(a[1])
        return D(embutidas=7, fora=[1, 2]) if nome == 'resolucoes_das_irmas' else D()
    return f
class Modulo:
    def __init__(self, nome): self.nome = nome
    def __getattr__(self, k): return duble(self.nome + '.' + k)
for nome in c.main.__code__.co_names:
    v = vars(c).get(nome)
    if isinstance(v, types.FunctionType): setattr(c, nome, duble(nome))
    elif isinstance(v, types.ModuleType) and nome not in ('os', 'sys', 'json', 'hashlib'): setattr(c, nome, Modulo(nome))
c.DESTINO, c.AMOSTRA = x['d'], False
import io, contextlib
with contextlib.redirect_stdout(io.StringIO()): c.main()
print(json.dumps({'passos': passos, 'irmas': relatorio.get('resolucoes_das_irmas')}))`, { d: join(pasta, 'main') }) as { passos: string[]; irmas: object };
    const em = (p: string) => r.passos.indexOf(p);
    expect(r.passos.filter((p) => p === 'resolucoes_das_irmas')).toHaveLength(1);
    for (const antes of ['copia_provas', 'liga_provas']) { expect(em(antes), antes).toBeGreaterThan(-1); expect(em('resolucoes_das_irmas'), antes).toBeGreaterThan(em(antes)); }
    expect(r.irmas).toEqual({ embutidas: 7, fora: [1, 2] });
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
