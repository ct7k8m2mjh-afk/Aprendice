/**
 * As folhas do livro de revisão (aprovadas pelo dono em 22/12/2026): toda página tem as mesmas partes, a fração nunca vai na
 * linha, a resposta do exemplo vem marcada, a figura é só desenho e cabe na pauta. Confere todos os arquivos de docs/revisao.
 */
import { describe, expect, it } from 'vitest';
import { spawnSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { analisaFolha, camposDaFolha, minuscula, paragrafosDaFolha, textoFolha, validaFolha, type FigPronta, type Folha, type FolhasTopico } from '../logica/folha';
import type { Licao } from '../logica/revisaoLivro';
import type { RevisaoGeral } from '../logica/revisaoGeral';
import { FIGURAS_VIVAS, svgDaFigura } from '../ui/revisao-livro/folha/figura';
import { htmlFolha } from '../ui/revisao-livro/folha/html';
import { temCena } from '../ui/revisao-livro/folha/FiguraCena';
import { nomeCurto } from '../ui/revisao-livro/Topico';

const REV = join(resolve(__dirname, '../../..'), 'docs/revisao');
const ler = <T,>(p: string): T => JSON.parse(readFileSync(p, 'utf-8'));
const pasta = join(REV, 'mat/folhas');
const TOPICOS = readdirSync(pasta).filter((f) => f.endsWith('.json')).map((f) => ({ arq: f, d: ler<FolhasTopico>(join(pasta, f)) }));
const LICOES = readdirSync(join(REV, 'mat/licoes')).map((f) => ler<Licao>(join(REV, 'mat/licoes', f)));
const FOLHAS: [string, Folha][] = [...TOPICOS.flatMap(({ d }) => d.folhas.map((f, i): [string, Folha] => [`${d.id}${i ? '-' + (i + 1) : ''}`, f])), ...LICOES.flatMap((l) => l.blocos.map((b): [string, Folha] => [`${l.id}:${b.id}`, b]))];
const geral = ler<RevisaoGeral>(join(REV, 'mat/geral.json')).topicos;
/** o texto que o navegador lê no HTML (textContent) */
const corrido = (h: string) => h.replace(/<br>/g, ' ').replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');

describe('os arquivos das folhas (docs/revisao/FORMATO-LICAO.md)', () => {
  it('todo tópico da revisão de Matemática tem folha ou lição, e nenhum arquivo sobra', () => {
    const tem = new Set([...TOPICOS.map((x) => x.d.id), ...LICOES.map((l) => l.id)]);
    expect(geral.filter((t) => !tem.has(t.id)).map((t) => t.id)).toEqual([]);
    for (const { arq, d } of TOPICOS) {
      expect(d.id + '.json').toBe(arq);
      expect(geral.some((t) => t.id === d.id), arq).toBe(true);
      expect(d.folhas.length, arq).toBeGreaterThanOrEqual(1);
      expect(d.folhas.length, arq).toBeLessThanOrEqual(4);
    }
  });
  it.each(FOLHAS)('%s: as mesmas partes, na mesma ordem, sem fração na linha e com a resposta marcada', (id, f) => {
    expect(validaFolha(f, id, FIGURAS_VIVAS)).toEqual([]);
    const tudo = camposDaFolha(f).map(textoFolha).join('\n');
    expect(tudo).not.toMatch(/entendeu|na prova|(?<!\p{L})dicas?(?!\p{L})|\bbasta\b|note que|é fácil/iu);
    expect(tudo).not.toMatch(/\p{Extended_Pictographic}/u);
    expect(tudo).not.toMatch(/ — /);
  });
  it('o texto corrido do HTML é o mesmo de textoFolha: as posições do marca-texto valem', () => {
    for (const [id, f] of FOLHAS) for (const p of paragrafosDaFolha(f)) expect(corrido(htmlFolha(p)).replace(/\u2009|\u202F|\u00A0/g, ' '), id).toBe(textoFolha(p).replace(/\u2009|\u202F|\u00A0/g, ' '));
  });
  it('a figura pronta está de acordo com o arquivo que a desenha', () => {
    const r = spawnSync(process.execPath, [join(__dirname, '../../scripts/figuras_folha.mjs'), '--confere'], { encoding: 'utf-8' });
    expect(r.stdout + r.stderr).toBe('');
  });
});

describe('a figura que se mexe', () => {
  const aqui = join(__dirname, '../ui/revisao-livro/folha/vivas'), figs = join(pasta, 'figuras');
  it('o desenho que a página toca (cenas, motores e peças) é o mesmo que fez a figura pronta', () => {
    for (const a of readdirSync(aqui)) expect(readFileSync(join(aqui, a), 'utf-8') === readFileSync(join(figs, a), 'utf-8'), `${a} mudou: rode node app/scripts/figuras_folha.mjs <ID>`).toBe(true);
  });
  it('toda cena de figuras/ está na página dela, com a cópia que o site toca e tudo o que ela importa', () => {
    const cenas = readdirSync(figs).filter((a) => a.endsWith('.mjs') && /^export const cena\b/m.test(readFileSync(join(figs, a), 'utf-8'))).map((a) => a.slice(0, -4)).sort();
    const nasPaginas = FOLHAS.filter(([, f]) => (f.fig as FigPronta).cena);
    expect(nasPaginas.map(([id]) => id).sort()).toEqual(cenas);
    const copias = new Set(readdirSync(aqui));
    for (const [id, f] of nasPaginas) {
      expect((f.fig as FigPronta).cena, id).toBe(id); expect(temCena(f.fig), `${id} não está em vivas/`).toBe(true);
      for (const m of readFileSync(join(aqui, id + '.mjs'), 'utf-8').matchAll(/from '\.\/([^']+)'/g)) expect(copias.has(m[1]), `${id} importa ${m[1]}`).toBe(true);
    }
  });
  it('cena sem frases, com frase comprida ou com marca não passa', () => {
    const boa = FOLHAS[0][1], com = (fig: object) => validaFolha({ ...boa, fig: { tipo: 'svg', desc: 'x', svgs: [{ alt: 300, svg: '<path d=""/>' }], ...fig } }, 'f', FIGURAS_VIVAS).join(' | '), f4 = ['Um.', 'Dois.', 'Três.', 'Quatro.'];
    expect(com({ cena: 'X', falas: f4 })).toBe('');
    expect(com({ cena: 'X' })).toContain('4 a 8 frases');
    expect(com({ cena: 'X', falas: [...f4, 'Uma frase com bem mais de trinta e oito letras.'] })).toContain('38 letras');
    expect(com({ cena: 'X', falas: [...f4, 'O **meio**.'] })).toContain('marca');
  });
});

describe('texto com marcas', () => {
  it('conta, negrito, cor, resposta, matriz e trecho que não quebra', () => {
    expect(textoFolha('**giro**: tg θ = $\\frac{sen θ}{cos θ}$')).toBe('giro: tg θ = sen θ sobre cos θ');
    expect(textoFolha('x = [r:−$\\frac{\\sqrt{3}}{2}$]')).toBe('x = −raiz de 3 sobre 2');
    expect(textoFolha('[d:1|2;3|4]')).toBe('1 2; 3 4');
    expect(analisaFolha('intervalo [0, 2] e ]1, 3[')).toEqual([{ t: 'txt', v: 'intervalo [0, 2] e ]1, 3[' }]);
    expect(htmlFolha('[r:$\\frac{1}{2}$]', { mao: true })).toContain('<u class="fo-r"><span class="fo-fr">');
    expect(htmlFolha('o agudo ([n:menor que 90°]).')).toBe('o\u00A0agudo <span class="fo-nw">(<span class="fo-nw">menor que 90°</span>).</span>');
    expect(htmlFolha('x ≤ 3', { mao: true })).toContain('<span class="sr">≤</span>');
    expect(htmlFolha('a < b & c')).toBe('a\u00A0&lt; b\u00A0&amp; c');
    expect(htmlFolha('sen 1 110°')).toContain('<span class="fo-nw">1\u2009110</span>');
  });
  it('o marca-texto pinta a fração inteira, e não um pedaço dela', () => {
    const t = 'vale $\\frac{1}{2}$ aqui', p = textoFolha(t), i = p.indexOf('sobre');
    expect(htmlFolha(t, { faixas: [[i, i + 5]] })).toContain('class="fo-fr lv-mt" data-f="0"');
    expect(htmlFolha(t, { faixas: [[0, 4]] })).toContain('<mark class="lv-mt" data-f="0">vale</mark>');
  });
  it('a validação recusa fração na linha, marca aberta, HTML e figura com peça estranha', () => {
    const boa = FOLHAS[0][1], muda = (f: (x: Folha) => void) => { const x: Folha = JSON.parse(JSON.stringify(boa)); f(x); return validaFolha(x, 'f', FIGURAS_VIVAS).join(' | '); };
    expect(muda((x) => { x.cuidado = 'Some 3/5 e 1/2.'; })).toContain('fração');
    expect(muda((x) => { x.cuidado = 'Veja [n:x = 3.'; })).toContain('sem fechar');
    expect(muda((x) => { x.cuidado = 'Veja <b>x</b>.'; })).toContain('HTML');
    expect(muda((x) => { x.exemplo.passos.forEach((p) => { p.conta = p.conta.replace(/\[r:/g, '[n:'); }); })).toContain('resposta');
    expect(muda((x) => { x.fig = { tipo: 'svg', desc: 'x', svgs: [{ alt: 300, svg: '<script>1</script>' }] }; })).toContain('não é de desenho');
    expect(muda((x) => { x.fig = { tipo: 'svg', desc: 'x', svgs: [{ alt: 300, svg: '<image class="f-img" href="https://fora.com/x.webp" x="0"/>' }] }; })).toContain('não é de desenho');
    expect(muda((x) => { x.fig = { tipo: 'svg', desc: 'x', svgs: [{ alt: 300, svg: '<image class="f-img" href="ilustracoes/cenas/vaso/agua.webp" x="0"/>' }] }; })).not.toContain('não é de desenho');
    expect(muda((x) => { x.fig = { tipo: 'svg', desc: 'x', svgs: [{ alt: 310, svg: '<path d=""/>' }] }; })).toContain('pauta');
  });
});

describe('figura do ciclo', () => {
  it('P fica no ângulo certo, também depois de arrastado', () => {
    const f = { tipo: 'ciclo', ang: 60, proj: true, tri: true, rotAng: 'θ', um: true, gira: true };
    const P = (s: string) => /class="f-P" cx="([\d.]+)" cy="([\d.]+)"/.exec(s)!.slice(1).map(Number);
    const [cx, cy] = [334, 235], [x, y] = P(svgDaFigura(f, 668, 450)), R = Math.hypot(x - cx, y - cy);
    expect(Math.atan2(cy - y, x - cx) * 180 / Math.PI).toBeCloseTo(60, 0);
    const [x2, y2] = P(svgDaFigura(f, 668, 450, 210));
    expect(Math.hypot(x2 - cx, y2 - cy)).toBeCloseTo(R, 0);
    expect(Math.atan2(cy - y2, x2 - cx) * 180 / Math.PI + 360).toBeCloseTo(210, 0);
  });
});

it('depois de "Cuidado:" a frase segue em minúscula, e a letra de conta não muda', () => {
  expect(['Não some.', 'O giro começa.', 'A mediana divide.', 'A − B é outro conjunto.', 'Em x² = 3x', 'P(A) vai até 1.', 'MMC não é MDC.'].map(minuscula)).toEqual(['não some.', 'o giro começa.', 'a mediana divide.', 'A − B é outro conjunto.', 'em x² = 3x', 'P(A) vai até 1.', 'MMC não é MDC.']);
});

it('o nome do próximo tópico cabe no botão', () => {
  expect(nomeCurto('Teorema de Tales', 'x')).toBe('Teorema de Tales');
  expect(nomeCurto('Determinantes: propriedades, Laplace, Chió e Vandermonde', 'Determinantes')).toBe('');
  expect(nomeCurto('Isometrias: translação, rotação e reflexões', 'x')).toBe('Isometrias');
  for (const [i, t] of geral.entries()) if (i) expect(nomeCurto(t.titulo, geral[i - 1].titulo).length, t.titulo).toBeLessThanOrEqual(26);
});

describe('pé da folha: a pauta passa por trás e não risca o texto', () => {
  it('em toda altura de folha, a linha passa embaixo das letras ou por cima delas, nunca no meio', async () => {
    const { sobePe } = await import('../logica/folha');
    for (const respiro of [8, 14]) for (let H = 640; H <= 1100; H++) {
      const sobe = sobePe(H, respiro), base = H - respiro - sobe - 16, falta = ((57 - base) % 30 + 30) % 30;
      expect(falta, `folha de ${H}px`).toBeGreaterThanOrEqual(2);
      expect(falta, `folha de ${H}px`).toBeLessThanOrEqual(15);
      expect(respiro + sobe, `o botão sai da folha de ${H}px`).toBeGreaterThanOrEqual(4);
      expect(sobe).toBeLessThanOrEqual(13);
    }
  });
});
