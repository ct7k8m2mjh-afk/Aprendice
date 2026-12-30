/**
 * OS MOTORES DAS CENAS do livro: o do tempo (tempo.mjs: frase, luz, movimento, espera, parada, arrasto), o dos sólidos
 * (solido.mjs: linha escondida e ordem de pintar, conferidas por outra conta) e o tocador (FiguraCena.tsx), com o relógio na mão.
 * O navegador de verdade (60 quadros por segundo, véu, arrasto com o mouse) fica no roteiro de conferência, fora daqui.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { FiguraCena } from '../ui/revisao-livro/folha/FiguraCena';
import { ocupada, soltaVez, tomaVez } from '../ui/revisao-livro/folha/vez';
import type { FigPronta } from '../logica/folha';
import { leQuadro, mede, pontosDoCaminho, raio, igualdades, numerosDe } from './quadro';
// @ts-expect-error motor em .mjs
import * as tempo from '../ui/revisao-livro/folha/vivas/tempo.mjs';
// @ts-expect-error motor em .mjs
import * as solido from '../ui/revisao-livro/folha/vivas/solido.mjs';

const { monta, estado, volta, avanca, arrasta, espera, br, limpa, pronto, assenta, suave } = tempo as Record<string, (...a: any[]) => any>; // eslint-disable-line @typescript-eslint/no-explicit-any
const R = { comeco: { a: 0, luzA: 0, luzB: 0, soma: 0 }, momentos: [
  { fala: 'A tampa levanta.', luz: { luzA: 1 }, move: { a: { ate: 90, em: 1, giro: true } } },
  { fala: ['Seis faces', { com: 'soma', t: ' somam {total} cm².' }], luz: ['luzB'], move: { a: [{ ate: 0, em: 1, reto: true, giro: true }, { ate: 10, em: 0.5, apos: 0.2 }], soma: { ate: 1, em: 0.4, depois: 'a' } } },
] };

describe('o tempo da cena', () => {
  const L = monta(R, () => ({ total: 54 }));
  it('a espera é letras ÷ 24, de 0,6 a 1,3 s; a parada, 0,8 s; e no mínimo letras ÷ 13 na tela', () => {
    expect(espera(5)).toBe(0.6); expect(espera(24)).toBe(1); expect(espera(38)).toBe(1.3);
    const [m, n] = L.M;
    expect(m.espera).toBeCloseTo(16 / 24, 2); expect(m.trilhas.find((x: { nome: string }) => x.nome === 'a')).toMatchObject({ a: m.espera, b: +(m.espera + 1).toFixed(3) }); expect(m.dur).toBeCloseTo(m.espera + 1.8, 2);
    // a segunda frase: a espera conta só o que já está escrito; o último pedaço também tem o tempo dele
    expect(n.espera).toBe(0.6); expect(n.fala).toBe('Seis faces somam 54 cm².'); expect(n.partes[1].a).toBeCloseTo(0.6 + 1.7, 5); expect(n.dur).toBeCloseTo(Math.max(2.3 + 0.4 + 0.8, 2.3 + 14 / 13), 1);
    expect(monta({ comeco: { x: 0 }, momentos: [{ fala: 'Uma frase de trinta e quatro let.', luz: { x: 1 } }] }).dur).toBeGreaterThanOrEqual(33 / 13);
  });
  it('a luz acende com a frase e apaga sozinha no momento seguinte; a do último fica', () => {
    expect(estado(L, 0.25).E.luzA).toBe(1); expect(estado(L, L.M[1].ini).E.luzA).toBe(1); expect(estado(L, L.M[1].ini + 0.25).E).toMatchObject({ luzA: 0, luzB: 1 }); expect(L.fim).toEqual({ a: 10, luzA: 0, luzB: 1, soma: 1 });
  });
  it('a frase troca no segundo 0, o pedaço entra com a trilha dele, e a lista move a mesma peça mais de uma vez', () => {
    const i = L.M[1].ini;
    expect(estado(L, i - 0.001).fala).toBe('A tampa levanta.'); expect(estado(L, i).fala).toBe('Seis faces somam 54 cm².');
    expect(estado(L, i + 0.3).pedacos.map((p: { op: number }) => p.op)).toEqual([1, 0]); expect(estado(L, i + 2.3 + 0.125).pedacos[1].op).toBeCloseTo(0.5, 5);
    expect(estado(L, i + 1.1).E.a).toBeCloseTo(45, 5); expect(estado(L, i + 1.7).E.a).toBe(0); expect(estado(L, i + 2.05).E.a).toBeCloseTo(5, 5); expect(suave(0.5)).toBe(0.5);
  });
  it('voltar, avançar, parar e o fim de cada momento', () => {
    const [m, n] = L.M;
    expect([volta(L, 0.5), volta(L, n.ini + 0.5), volta(L, n.ini + 1), volta(L, L.dur)]).toEqual([0, 0, n.ini, n.ini]); expect([avanca(L, 1), avanca(L, n.ini)]).toEqual([m.fim, L.dur]);
    expect(estado(L, pronto(L, 0)).E.a).toBe(90); expect(estado(L, pronto(L, 0)).k).toBe(0); expect(pronto(L, 1)).toBe(L.dur); expect(assenta(L, n.ini)).toBe(n.ini + 0.25); expect(assenta(L, L.dur)).toBe(L.dur);
  });
  it('o arrasto vai e volta ao mesmo lugar, chega às duas pontas e passa pelas esperas quatro vezes mais depressa', () => {
    expect([arrasta(L, 0, 1), arrasta(L, L.dur, -1), arrasta(L, 1, 5), arrasta(L, 1, -5)]).toEqual([L.dur, 0, L.dur, 0]);
    for (let t = 0; t <= L.dur; t += 0.07) { expect(arrasta(L, t, 0)).toBeCloseTo(t, 6); if (t < L.dur - 1) expect(arrasta(L, arrasta(L, t, 0.05), -0.05)).toBeCloseTo(t, 6); }
    const e = 0.02; expect(arrasta(L, 0.1, e) - 0.1).toBeCloseTo(4 * (arrasta(L, 1, e) - 1), 5);
  });
  it('no arrasto, a frase está acesa em toda posição, e o tempo nunca volta', () => {
    let ant = -1; for (let d = 0; d <= 1.0001; d += 0.002) { const t = assenta(L, arrasta(L, 0, d)); expect(estado(L, t).pedacos[0].op).toBe(1); expect(t).toBeGreaterThanOrEqual(ant); ant = t; }
    expect(ant).toBe(L.dur); expect(assenta(L, arrasta(L, 3, -9))).toBe(0.25);
  });
  it('o ritmo (dono, 29/12): o que só se move leva até 0,8 s; a conta pronta fica parada 1,6 s, e 2,2 s no fim do momento', () => {
    const com = (move: object) => monta({ comeco: { a: 0, b: 0 }, momentos: [{ fala: ['Oi.', { com: 'b', t: ' Tchau.' }], move }] }, {}).M[0];
    expect(() => com({ a: { ate: 1, em: 0.9 }, b: { ate: 1, em: 0.3 } })).toThrow('sem texto novo'); expect(() => com({ a: { ate: 1, em: 1.9, giro: true }, b: { ate: 1, em: 0.3 } })).toThrow('sem texto novo');
    const m = com({ a: { ate: 1, em: 2, conta: true }, b: { ate: 1, em: 0.4, depois: 'a', conta: true } }), [a, b] = m.trilhas; expect(b.a - a.b).toBeCloseTo(1.6, 6); expect(m.dur - b.b).toBeCloseTo(2.2, 1);
    const n = com({ a: { ate: 1, em: 1, conta: 0.3 }, b: { ate: 1, em: 0.4, depois: 'a' } }).trilhas; expect(n[1].a - n[0].b).toBeCloseTo(0.3, 6);
  });
  it('erro de quem escreve aparece na hora', () => {
    const com = (m: object) => () => monta({ comeco: { a: 0 }, momentos: [{ fala: 'Oi.', ...m }] }, {});
    expect(com({ move: { b: { ate: 1, em: 0.5 } } })).toThrow('"b" não está no começo'); expect(com({})).toThrow('sem nada'); expect(com({ fala: 'São {x}.', luz: { a: 1 } })).toThrow('{x}');
    expect(com({ fala: ['Oi', { com: 'a', t: ' b.' }], luz: { a: 1 } })).toThrow('não anda'); expect(com({ move: { a: { ate: 1 } } })).toThrow('duração'); expect(com({ move: { a: { ate: 1, em: 1, depois: 'z' } } })).toThrow('"z"');
  });
  it('número escrito como na folha', () => { expect([br(-4), br(0.5), br(1250), br(54), br('216°')]).toEqual(['−4', '0,5', '1\u2009250', '54', '216°']); expect(limpa('A [sen:raiz] é **0**.')).toBe('A raiz é 0.'); });
});

describe('os sólidos', () => {
  type P3 = [number, number, number];
  const { camera, gira, trechos, ordem, arestas, soma, vez } = solido as Record<string, (...a: any[]) => any>; // eslint-disable-line @typescript-eslint/no-explicit-any
  let sem = 7; const rnd = () => (sem = (sem * 16807) % 2147483647) / 2147483647;
  /** um cubo com quatro faces abertas em ângulos sorteados */
  const cubo = (t: number, u: number): P3[][] => { const T = t * Math.PI / 180, U = u * Math.PI / 180, a = 3, g = (F: P3[], o: P3, k: P3, x: number) => F.map((p) => gira(p, o, k, x)), Y: P3 = [0, 1, 0], X: P3 = [1, 0, 0];
    return [[[0, 0, 0], [0, a, 0], [a, a, 0], [a, 0, 0]], g([[0, 0, 0], [a, 0, 0], [a, 0, a], [0, 0, a]], [0, 0, 0], X, T), g([[a, a, 0], [0, a, 0], [0, a, a], [a, a, a]], [0, a, 0], X, -T), g([[0, a, 0], [0, 0, 0], [0, 0, a], [0, a, a]], [0, 0, 0], Y, -T), g([[a, 0, 0], [a, a, 0], [a, a, a], [a, 0, a]], [a, 0, 0], Y, T), g(g([[0, 0, a], [a, 0, a], [a, a, a], [0, a, a]], [a, 0, a], Y, U), [a, 0, 0], Y, T)]; };
  // cortada pelas duas diagonais: o raio que passa em cima de uma não passa na outra
  const tri = (f: P3[]) => [[f[0], f[1], f[2]], [f[0], f[2], f[3]]], tri4 = (f: P3[]) => [...tri(f), [f[1], f[2], f[3]], [f[1], f[3], f[0]]];
  it('linha escondida: 200 vistas sorteadas conferidas com um raio lançado ponto a ponto', () => {
    let pts = 0, ruins = 0;
    for (let i = 0; i < 200; i++) { const F = i % 4 ? cubo(rnd() * 90, rnd() * 90) : cubo(0, 0), c = camera(rnd() * 360, 5 + rnd() * 80);
      for (const { a, b } of arestas(F)) for (const x of trechos(a, b, F, c)) for (const u of [0.12, 0.5, 0.93]) { const p = soma(vez(x.a, 1 - u), vez(x.b, u)), H = F.flatMap((f) => tri4(f).map((T) => raio(p, c.d, T))).filter((r) => r && r.l > 1e-5); if (H.length && !H.some((q) => q!.borda > 1e-4)) continue; pts++; if (H.some((r) => r!.borda > 1e-4) === x.ve) ruins++; } }
    expect(pts).toBeGreaterThan(5000); expect(ruins).toBe(0);
  });
  it('ordem de pintar: a face que fica por cima é a mais perto do olho', () => {
    let n = 0;
    for (let i = 0; i < 4000; i++) { const F = cubo(rnd() * 90, rnd() * 90), c = camera(rnd() * 360, 5 + rnd() * 80), O: number[] = ordem(F, c), p = soma(vez(c.u, rnd() * 12 - 4), vez(c.v, rnd() * 10 - 4)), H = F.map((f, k): [number, number] | null => { const r = tri(f).map((T) => raio(p, c.d, T)).filter((x) => x && x.borda > 1e-5)[0]; return r ? [k, r.l] : null; }).filter((x): x is [number, number] => !!x).sort((a, b) => b[1] - a[1]); if (H.length < 2 || Math.abs(H[0][1] - H[1][1]) < 1e-5) continue; n++; expect(H[0][0]).toBe([...H].sort((a, b) => O.indexOf(b[0]) - O.indexOf(a[0]))[0][0]); }
    expect(n).toBeGreaterThan(80);
  });
  it('cubo fechado: 12 arestas, 3 atrás; aberto na cruz: 19 arestas, nenhuma atrás', () => {
    for (let i = 0; i < 60; i++) { const F = cubo(0, 0), c = camera(rnd() * 90 + 90 * Math.floor(rnd() * 4), 5 + rnd() * 80), v = arestas(F).map((a: { a: P3; b: P3 }) => trechos(a.a, a.b, F, c)); expect(v.length).toBe(12); expect(v.filter((x: { ve: boolean }[]) => !x[0].ve).length).toBe(3); }
    const C = cubo(90, 90), v = arestas(C).flatMap((a: { a: P3; b: P3 }) => trechos(a.a, a.b, C, camera(0, 90))); expect(v.length).toBe(19); expect(v.every((x: { ve: boolean }) => x.ve)).toBe(true);
  });
});

describe('a leitura do quadro', () => {
  it('nomes, opacidade do grupo, caminho com arco e números', () => {
    const q = leQuadro('<g style="opacity:0.50"><g transform="translate(10 5)"><text class="f-t t-m" x="100" y="50" text-anchor="middle">h = 4</text></g><circle class="f-A" cx="5" cy="6" r="7"/></g><path class="f-arco" d="M0 0A10 10 0 0 1 20 0" style="fill:none"/><polygon class="f-tri" points="0,0 10,0 0,10"/>');
    expect(q.nomes[0]).toMatchObject({ s: 'h = 4', op: 0.5, x: 110, y: 55 }); expect(q.nomes[0].x1 - q.nomes[0].x0).toBeCloseTo(mede('h = 4', 'm', 21).w, 6); expect(q.pontos[0].op).toBe(0.5); expect(q.areas[0].pts.length).toBe(3);
    for (const [x, y] of pontosDoCaminho('M0 0A10 10 0 0 1 20 0')[0]) expect(Math.hypot(x - 10, y)).toBeCloseTo(10, 6);
    expect(() => leQuadro('<path d="MNaN 0"/>')).toThrow('quebrado'); expect(() => mede('√', 'c', 28)).toThrow('à mão');
  });
  it('contas e números escritos', () => {
    for (const [s, v] of [['0² − 6 · 0 + 5 = 5', 5], ['3² + 4² = 25', 25], ['4 + 1 + 1 = 6 faces', 6], ['S = 6 · 9 = 54 cm²', 54], ['3² − 6 · 3 + 5 = −4', -4]] as [string, number][]) expect(igualdades(s).map((x) => [x[1], x[2]]), s).toEqual([[v, v]]);
    expect(numerosDe('(3; −4) e x² − 6x')).toEqual([[3], [-4], [6, -6]]);
  });
});

describe('o tocador', () => {
  const FIG: FigPronta = { tipo: 'svg', cena: 'M11.1-2', falas: ['Um.'], desc: 'Um cubo.', svgs: [{ alt: 300, svg: '<path class="pronta" d=""/>' }] };
  let raiz: Root, el: HTMLElement, fila: Map<number, FrameRequestCallback>, agora: number, n: number;
  const relogio = async (s: number, q = 60) => { await act(async () => { for (let i = 0; i < Math.round(s * q); i++) { agora += 1000 / q; const f = [...fila.values()]; fila.clear(); f.forEach((x) => x(agora)); } }); };
  const nasce = async (menos = false) => {
    vi.stubGlobal('matchMedia', () => ({ matches: menos, addEventListener() {}, removeEventListener() {} }));
    await act(async () => { raiz.render(createElement(FiguraCena, { key: 'M11.1-2', f: FIG, W: 668, H: 300 })); });
    for (let i = 0; i < 70 && !el.querySelector('.fo-gira'); i++) await act(async () => { await new Promise((r) => setTimeout(r, 20)); });
    expect(el.querySelector('.fo-gira'), 'a cena carregou').not.toBeNull();
  };
  const frase = () => el.querySelector('.fo-cena-pe p')!.textContent, botao = () => el.querySelector('.fo-cena-de')?.textContent, DE_NOVO = 'Assistir de novo', desenho = () => el.querySelector('.fo-gira>g')!.innerHTML, clica = async (s: string) => act(async () => { el.querySelector<HTMLElement>(s)!.click(); });
  beforeEach(() => { (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true; fila = new Map(); agora = 1000; n = 0; vi.stubGlobal('requestAnimationFrame', (f: FrameRequestCallback) => { fila.set(++n, f); return n; }); vi.stubGlobal('cancelAnimationFrame', (i: number) => { fila.delete(i); }); el = document.body.appendChild(document.createElement('div')); raiz = createRoot(el); });
  afterEach(async () => { await act(async () => { raiz.unmount(); }); el.remove(); document.querySelector('.abertura')?.remove(); vi.unstubAllGlobals(); expect(ocupada()).toBe(false); });

  it('com "reduzir movimento": abre pronta, sem botão de tocar, e ‹ mostra o fim do momento anterior', async () => {
    await nasce(true); const fim = desenho(); await relogio(1);
    expect(desenho()).toBe(fim); expect(botao()).toBeUndefined(); expect(frase()).toMatch(/54/);
    await clica('.fo-cena-pe button'); const um = desenho(); await relogio(1); expect(desenho()).toBe(um); expect(um).not.toBe(fim); expect(frase()).not.toMatch(/54/);
  });
  it('espera a abertura do site sair e mais meio segundo; travado, anda só um passo; não tem pausa; "Assistir de novo" recomeça; não toca sozinha de novo', async () => {
    const veu = document.body.appendChild(document.createElement('div')); veu.className = 'abertura';
    await nasce(); const primeiro = desenho(); await relogio(1); expect(desenho()).toBe(primeiro);
    veu.remove(); await relogio(0.45); expect(desenho()).toBe(primeiro); await relogio(0.6); expect(desenho()).not.toBe(primeiro); expect(botao()).toBe(DE_NOVO); expect(el.querySelectorAll('.fo-cena-pe button').length, 'um botão só').toBe(1);
    const L = (window as unknown as { __cena: { r: { t: number }; linha: { dur: number } } }).__cena, t = L.r.t; agora += 1500; await relogio(1 / 60); expect(L.r.t - t).toBeLessThanOrEqual(0.0501);
    // clicar no desenho não para nada; o botão volta ao começo e segue tocando
    const g0 = el.querySelector('.fo-gira') as SVGSVGElement; g0.setPointerCapture = () => {}; await act(async () => { for (const x of ['pointerdown', 'pointerup']) g0.dispatchEvent(new MouseEvent(x, { bubbles: true, clientX: 100, button: 0 })); }); const antes = L.r.t; await relogio(0.5); expect(L.r.t).toBeGreaterThan(antes + 0.4);
    await relogio(2); await clica('.fo-cena-de'); expect(L.r.t).toBeLessThan(0.1); await relogio(1); expect(L.r.t).toBeCloseTo(1, 1);
    // o "Assistir" do exemplo começou: a figura fica pronta
    const exemplo = () => {}; await act(async () => { tomaVez(exemplo); }); expect(L.r.t).toBe(L.linha.dur); soltaVez(exemplo);
    await act(async () => { raiz.unmount(); }); raiz = createRoot(el); await nasce(); const volta = desenho(); await relogio(2); expect(desenho()).toBe(volta);
    await clica('.fo-cena-de'); await relogio(0.6); expect(desenho()).not.toBe(volta);
  });
  const cena = () => (window as unknown as { __cena: { r: { t: number; anda: boolean }; linha: { dur: number } } }).__cena;
  /** `false`: a figura ficou com a tecla (o livro não reage a ela) */
  const aperta = async (alvo: EventTarget, key: string) => { let livre = true; await act(async () => { livre = alvo.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true })); }); return livre; }, esc = (alvo: EventTarget) => aperta(alvo, 'Escape');
  const daCapo = async () => { await aperta(el.querySelector('.fo-gira')!, 'Home'); await relogio(1); };
  it('Esc no meio da história deixa a figura pronta, com o foco em qualquer lugar; com ela pronta, o Esc é do livro', async () => {
    await nasce(); await daCapo(); const L = cena(); expect(L.r.t).toBeCloseTo(1, 1);
    // num campo de texto ou com a lista da véspera aberta por cima, a história segue
    const campo = document.body.appendChild(document.createElement('input')), lista = document.createElement('div'); lista.className = 'lv-vesp-pop';
    expect(await esc(campo)).toBe(true); campo.remove(); document.body.append(lista); expect(await esc(document.body)).toBe(true); lista.remove(); expect(L.r.anda).toBe(true);
    expect(await esc(document.body)).toBe(false); expect(L.r.t).toBe(L.linha.dur); expect(await esc(document.body)).toBe(true); expect(await esc(el.querySelector('.fo-cena-de')!)).toBe(true);
  });
  it('com "reduzir movimento", o Esc só é da figura com o foco nela', async () => {
    await nasce(true); await clica('.fo-cena-pe button'); expect(await esc(document.body)).toBe(true); expect(await esc(el.querySelector('.fo-gira')!)).toBe(false); expect(cena().r.t).toBe(cena().linha.dur);
  });
  it('arrastar até o começo e segurar ali: a frase e a luz continuam acesas', async () => {
    await nasce(); const g = el.querySelector('.fo-gira') as SVGSVGElement, L = cena();
    g.setPointerCapture = () => {}; g.getBoundingClientRect = () => ({ x: 0, y: 0, left: 0, top: 0, right: 668, bottom: 300, width: 668, height: 300, toJSON() {} });
    const mao = async (tipo: string, x: number) => act(async () => { g.dispatchEvent(new MouseEvent(tipo, { bubbles: true, clientX: x, button: 0 })); });
    await mao('pointerdown', 600); for (let x = 590; x >= 20; x -= 10) { await mao('pointermove', x); expect((el.querySelector('.fo-cena-pe p span') as HTMLElement).style.opacity).toBe(''); }
    expect(L.r.t).toBe(tempo.ACENDE); for (let x = 30; x <= 620; x += 10) await mao('pointermove', x); expect(L.r.t).toBe(L.linha.dur); await mao('pointerup', 620);
    // soltou no meio: a história segue dali, sozinha
    await mao('pointerdown', 600); for (let x = 590; x >= 300; x -= 10) await mao('pointermove', x); const t = L.r.t; await relogio(0.5); expect(L.r.t, 'na mão, fica').toBe(t); await mao('pointerup', 300); await relogio(0.5); expect(L.r.t).toBeGreaterThan(t + 0.4);
  });
});
