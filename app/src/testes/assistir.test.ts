// @vitest-environment jsdom
/** "Assistir" no exemplo das páginas do livro: em todas as páginas reais, a conta desenhada é cortada em peças sem perder nem
 *  mostrar nada antes da hora, e nenhum número voa de uma conta para outra que só por acaso tem o mesmo valor. */
import { describe, expect, it } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { htmlFolha } from '../ui/revisao-livro/folha/html';
import { cortaExemplo, leExemplo, temMovimento } from '../ui/revisao-livro/folha/assistir';

const D = resolve(__dirname, '../../../docs/revisao/mat/folhas');
type Ex = { p: string; passos: { faz: string; conta: string }[] };
const folhas = readdirSync(D).filter((f) => f.endsWith('.json')).flatMap((f) => (JSON.parse(readFileSync(join(D, f), 'utf-8')).folhas as { exemplo?: Ex }[]).map((x, i): [string, Ex | undefined] => [`${f.slice(0, -5)} p${i + 1}`, x.exemplo]));
const L = resolve(D, '../licoes');
const paradas = readdirSync(L).filter((f) => f.endsWith('.json')).flatMap((f) => (JSON.parse(readFileSync(join(L, f), 'utf-8')).blocos as { id: string; exemplo?: Ex }[]).map((x): [string, Ex | undefined] => [`${f.slice(0, -5)} ${x.id}`, x.exemplo]));
const exemplos = [...folhas, ...paradas].filter((x): x is [string, Ex] => !!x[1]?.passos);
const desenha = (e: Ex) => e.passos.map((p) => { const d = document.createElement('div'); d.innerHTML = htmlFolha(p.conta, { mao: true }); return d; });

/** o que se vê fora de qualquer peça (apareceria antes da hora) */
function solto(c: HTMLElement): string {
  let out = '';
  const anda = (n: Node) => {
    if (n.nodeType === 3) { out += (n as Text).data; return; }
    const e = n as Element;
    if (e.matches('[data-i],.sr,br')) return;
    if (e.matches('svg')) { out += '⟨desenho⟩'; return; }
    e.childNodes.forEach(anda);
  };
  c.childNodes.forEach(anda);
  return out.replace(/[\s\u2009]/g, '');
}

describe('Assistir: a conta do exemplo', () => {
  it('em todas as páginas e paradas, cada sinal da conta fica dentro de uma peça e o texto não muda', () => {
    const ruins: string[] = [];
    for (const [id, e] of exemplos) {
      const c = desenha(e), antes = c.map((x) => x.textContent);
      cortaExemplo(c, e.passos);
      c.forEach((x, k) => { if (x.textContent !== antes[k]) ruins.push(`${id} passo ${k + 1}: texto mudou`); const s = solto(x); if (s) ruins.push(`${id} passo ${k + 1}: solto ${JSON.stringify(s)} em ${e.passos[k].conta}`); });
    }
    expect(ruins).toEqual([]);
  });
  // exemplos congelados (o conteúdo das páginas muda)
  const voos = (contas: string[]) => { const e = { p: '', passos: contas.map((conta) => ({ faz: 'Faça a conta.', conta })) }, r = leExemplo(desenha(e), e.passos); return { ficam: r.rt.linhas.map((L) => L.planos.map((p) => p.tipo)), tirados: r.tirados.map((x) => x.split(':')[0]) }; };
  it('o que é a mesma conta anda: atravessa o igual, multiplica em cruz, vira resultado', () => {
    expect(voos(['5x − 7 = 2x + 8', '5x − 2x − 7 = 8', '5x − 2x = 8 + 7']).ficam).toEqual([[], ['troca-lado'], ['troca-lado']]);
    expect(voos(['$\\frac{2}{3}$ = $\\frac{12}{x}$', '2 · x = 3 · 12\n2x = 36', 'x = $\\frac{36}{2}$ = [r:18 copos]']).ficam).toEqual([[], ['cruzada'], ['resultado'], ['divide', 'resultado']]);
  });
  it('contas diferentes com os mesmos números não voam uma para a outra', () => {
    expect(voos(['6 − 1 = 5', '√(4² + 3²) = 5: sim'].map((x) => x.replace('√(4² + 3²)', '$\\sqrt{4² + 3²}$')))).toMatchObject({ tirados: ['outra conta'] });
    expect(voos(['14 + 4 + 3 = 21', '21 − 21 = 0']).tirados).toEqual(['sem letra']);
    expect(voos(['x = 5', '5 · 5 − 7 = 18\n2 · (5 + 4) = 18']).tirados).toEqual(['mesmo passo']);
    expect(voos(['S · $2^{2}$ = S · 4', '$\\frac{S}{2^{2}}$ = $\\frac{S}{4}$']).tirados).toEqual(['dois sentidos']);
  });
  it('o expoente com letra anda junto com a base: nunca aparece "2 = 10 000/1 000" sem o t', () => {
    const e = { p: '', passos: ['10 000 = 1 000 · $2^{t}$', '$2^{t}$ = $\\frac{10 000}{1 000}$ = 10', '$(2^{3})^{x − 1}$ = $2^{3x − 3}$'].map((conta) => ({ faz: 'Passe o 1 000 dividindo.', conta })) }, c = desenha(e), r = cortaExemplo(c, e.passos);
    expect(r.roteiro.linhas.map((L) => L.texto).slice(0, 2)).toEqual(['10 000 = 1 000 · 2^t', '2^t = (10 000)/(1 000) = 10']);
    for (const p of c) for (const s of p.querySelectorAll('sup')) expect(s.closest('[data-i]')!.textContent!.length, p.textContent!).toBeGreaterThan(s.textContent!.length);
  });
  it('matriz, binomial e expoente com fração são uma peça só; o risco do cancelamento fica na parte certa', () => {
    const e = { p: '', passos: [{ faz: '', conta: '$\\frac{8 · 7 · 5!}{5!}$ = 8 · 7' }] }, c = desenha(e); cortaExemplo(c, e.passos);
    const r = [...c[0].querySelectorAll('.ra-risco')].map((x) => x.parentElement!.closest('[data-p]')!.getAttribute('data-p')); expect(r.sort()).toEqual(['d', 'n']);
    const m = document.createElement('div'); m.innerHTML = 'A = <span class="fo-mz" style="--n:2"><i>1</i><i>2</i><i>3</i><i>4</i></span>'; cortaExemplo([m], [{ faz: '' }]);
    expect(m.querySelector('.fo-mz')!.closest('[data-i]')).toBeTruthy(); expect(m.querySelector('.fo-mz [data-i]')).toBeNull();
  });
  it('o botão "Assistir" só aparece onde um termo muda de lugar, é cortado ou o sinal vira', () => {
    const com = exemplos.filter(([, e]) => temMovimento(desenha(e), e.passos)).map(([id]) => id);
    expect(com.length).toBeGreaterThan(35); expect(com.length).toBeLessThan(60);
    expect(com.some((x) => x.startsWith('M04.1'))).toBe(true); // o 2x atravessa o igual
    expect(com.some((x) => x.startsWith('M04.4'))).toBe(true); // o sinal da desigualdade vira
    expect(com.some((x) => x.startsWith('G01'))).toBe(false); // nada anda: sem botão
    if (process.env.LISTA) console.log(com.length, com.join(' '));
  });
});
