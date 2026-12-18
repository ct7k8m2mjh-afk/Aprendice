/**
 * Figura do ciclo trigonométrico (um motor só para todas as paradas). Levada do protótipo aprovado
 * (docs/revisao-site/atelie/revisao-livro/prototipo/kit/ciclo.js) para o site, sem mudar a matemática.
 * Cenas: giro, radiano, arco, quadrantes, coordenadas, sinais, notaveis, reducao, voltas, pitagoras, livre.
 * Cores por variável CSS (estilo/livro.css): --lv-sen (seno), --lv-cos (cosseno), --tinta, --lapis, --lv-p.
 * Acessível: o ponto P é um controle deslizante (role="slider", aria-valuenow, aria-valuetext) que anda com as setas.
 */
import type { EventoFigura, MotorFigura, TipoFigura } from './tipos';

const NS = 'http://www.w3.org/2000/svg', C = 210, RAIO = 150;
const rad = (g: number) => g * Math.PI / 180;
const mk = <K extends keyof SVGElementTagNameMap>(t: K, a: Record<string, string | number>, pai?: Element): SVGElementTagNameMap[K] => {
  const e = document.createElementNS(NS, t);
  for (const k in a) e.setAttribute(k, String(a[k]));
  if (pai) pai.appendChild(e);
  return e;
};

const NOT: Record<number, [string, string]> = { 0: ['1', '0'], 30: ['√3/2', '1/2'], 45: ['√2/2', '√2/2'], 60: ['1/2', '√3/2'], 90: ['0', '1'] };

/** [cos, sen] exatos para múltiplos de 30 e 45 (com "/" entre numerador e denominador), senão null */
export function exato(g: number): [string, string] | null {
  const n = ((g % 360) + 360) % 360, q = Math.floor(n / 90), esp = q === 0 ? n : q === 1 ? 180 - n : q === 2 ? n - 180 : 360 - n;
  if (!(esp in NOT)) return null;
  const [c, s] = NOT[esp], neg = (v: string, m: boolean) => (m && v !== '0' ? '−' : '') + v;
  return [neg(c, n > 90 && n < 270), neg(s, n > 180 && n < 360)];
}

const EM_PI: Record<number, string> = { 0: '0', 30: 'π/6', 45: 'π/4', 60: 'π/3', 90: 'π/2', 120: '2π/3', 135: '3π/4', 150: '5π/6', 180: 'π', 210: '7π/6', 225: '5π/4', 240: '4π/3', 270: '3π/2', 300: '5π/3', 315: '7π/4', 330: '11π/6', 360: '2π' };
/** o ângulo em radianos, com π, quando é um dos notáveis */
export function emPi(g: number): string | null { return EM_PI[g] || null; }

/** escreve "a/b" como fração empilhada (as mesmas peças do site: .frac, .frac-n, .frac-d) dentro de `pai` */
function poeValor(pai: HTMLElement, s: string) {
  if (!s.includes('/')) { pai.append(s); return; }
  const m = s[0] === '−', [a, b] = (m ? s.slice(1) : s).split('/');
  if (m) pai.append('−');
  const f = document.createElement('span'); f.className = 'frac lv-fr';
  const n = document.createElement('span'); n.className = 'frac-n'; n.textContent = a;
  const sr = document.createElement('span'); sr.className = 'sr'; sr.textContent = ' sobre ';
  const d = document.createElement('span'); d.className = 'frac-d'; d.textContent = b;
  f.append(n, sr, d); pai.append(f);
}
function el(tag: string, cl?: string, ...filhos: (Node | string)[]): HTMLElement {
  const e = document.createElement(tag); if (cl) e.className = cl; e.append(...filhos); return e;
}
const forte = (s: string) => el('b', '', s);

type Flags = Partial<Record<'arco' | 'rad1' | 'compr' | 'quad' | 'proj' | 'tri' | 'vals' | 'sinal' | 'not' | 'esp' | 'voltas' | 'pit', 1>>;
const FLAGS: Record<string, Flags> = {
  giro: { arco: 1 }, radiano: { arco: 1, rad1: 1 }, arco: { arco: 1, compr: 1 }, quadrantes: { quad: 1, arco: 1 },
  coordenadas: { proj: 1, tri: 1, arco: 1, vals: 1 }, sinais: { proj: 1, quad: 1, sinal: 1, vals: 1 }, notaveis: { proj: 1, not: 1, vals: 1 },
  reducao: { proj: 1, esp: 1, vals: 1, arco: 1 }, voltas: { arco: 1, voltas: 1, vals: 1, proj: 1 }, pitagoras: { tri: 1, proj: 1, pit: 1, vals: 1 },
  livre: { proj: 1, arco: 1, vals: 1, tri: 1 },
};
/** o que cada cena toca ao entrar: [ângulo, ms] */
const ROT: Record<string, [number, number][]> = {
  giro: [[0, 0], [150, 1600], [210, 1100], [330, 1200]], radiano: [[0, 0], [57.3, 1800]], arco: [[0, 0], [120, 1800]],
  quadrantes: [[20, 0], [110, 900], [200, 900], [290, 900]], coordenadas: [[0, 0], [50, 1400]], sinais: [[40, 0], [140, 1000], [220, 1000], [320, 1000]],
  notaveis: [[0, 0], [30, 800], [45, 700], [60, 700]], reducao: [[30, 0], [150, 1300], [210, 1100], [300, 1300]], voltas: [[0, 0], [1110, 4200]],
  pitagoras: [[0, 0], [143, 1800]], livre: [[40, 0]],
};
const NOTAVEIS = [0, 30, 45, 60, 90, 120, 135, 150, 180, 210, 225, 240, 270, 300, 315, 330];
const reduz = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

function cria(raiz: HTMLElement, op: { arrastar?: boolean; cena?: string } = {}): MotorFigura {
  raiz.classList.add('lv-ciclo'); raiz.replaceChildren();
  const svg = mk('svg', { viewBox: '0 0 420 420', role: 'group', 'aria-label': 'Ciclo trigonométrico' }, raiz);
  const g0 = mk('g', {}, svg);
  const quad = [0, 1, 2, 3].map((q) => mk('path', { d: `M${C},${C} L${C + RAIO * Math.cos(rad(q * 90))},${C - RAIO * Math.sin(rad(q * 90))} A${RAIO},${RAIO} 0 0 0 ${C + RAIO * Math.cos(rad(q * 90 + 90))},${C - RAIO * Math.sin(rad(q * 90 + 90))} Z`, class: 'lv-c-quad' }, g0));
  mk('line', { x1: 20, y1: C, x2: 400, y2: C, class: 'lv-c-eixo' }, g0); mk('line', { x1: C, y1: 20, x2: C, y2: 400, class: 'lv-c-eixo' }, g0);
  mk('circle', { cx: C, cy: C, r: RAIO, class: 'lv-c-circ' }, g0);
  const tx = (x: number, y: number, t: string, cl = '', pai: Element = svg) => { const e = mk('text', { x, y, class: ('lv-c-t ' + cl).trim() }, pai); e.textContent = t; return e; };
  tx(396, C - 8, 'cos', 'lv-c-cos'); tx(C + 8, 30, 'sen', 'lv-c-sen');
  // o nome de cada quadrante fica no canto da figura, fora do ciclo: por dentro, na diagonal, o raio passava por cima
  // dele quando o ponto parava em 45°, 135°, 225° e 315°
  const qRot = ['1.º', '2.º', '3.º', '4.º'].map((t, q) => tx(C + 165 * Math.sign(Math.cos(rad(q * 90 + 45))), C - 165 * Math.sign(Math.sin(rad(q * 90 + 45))) + 5, t, 'lv-c-q'));
  const gNot = mk('g', { class: 'lv-c-not' }, svg);
  NOTAVEIS.forEach((a) => { mk('circle', { cx: C + RAIO * Math.cos(rad(a)), cy: C - RAIO * Math.sin(rad(a)), r: 3 }, gNot); tx(C + (RAIO + 20) * Math.cos(rad(a)), C - (RAIO + 20) * Math.sin(rad(a)) + 4, a + '°', 'lv-c-n', gNot); });
  const arco = mk('path', { class: 'lv-c-arco' }, svg), arcoR = mk('path', { class: 'lv-c-arco lv-c-arcoR' }, svg);
  const esp = mk('g', { class: 'lv-c-esp' }, svg), espR = mk('line', {}, esp), espP = mk('circle', { r: 5 }, esp), espL = mk('line', { class: 'lv-c-liga' }, esp);
  const tri = mk('path', { class: 'lv-c-tri' }, svg);
  const lcos = mk('line', { class: 'lv-c-lcos' }, svg), lsen = mk('line', { class: 'lv-c-lsen' }, svg), raio = mk('line', { class: 'lv-c-raio' }, svg);
  const pj1 = mk('line', { class: 'lv-c-pj' }, svg), pj2 = mk('line', { class: 'lv-c-pj' }, svg);
  mk('circle', { cx: C + RAIO, cy: C, r: 4, class: 'lv-c-A' }, svg); const rotA = tx(C + RAIO + 8, C + 18, 'A', 'lv-c-n');
  const P = mk('circle', { r: 8, class: 'lv-c-P' }, svg), rotP = tx(0, 0, 'P', 'lv-c-rp'), um = tx(0, 0, '1', 'lv-c-um');
  const leg = el('div', 'lv-c-leg'); raiz.appendChild(leg);

  let ang = 40, cenaAt = 'livre', raf = 0, tCena: ReturnType<typeof setTimeout> | undefined, f: Flags = {};
  // fk = quanto as letras da figura foram aumentadas para não ficarem pequenas quando a figura encolhe (420 / largura);
  // acima de 1,15 (figura ao lado do caderno) os rótulos "A", "1" e "P" se afastam do traço na mesma medida
  let fk = 1, focado = false;
  const ouv: ((ev: EventoFigura) => void)[] = [];
  const arcD = (a: number, r: number) => {
    const n = Math.min(Math.abs(a), 359.99) * Math.sign(a || 1), x = C + r * Math.cos(rad(n)), y = C - r * Math.sin(rad(n));
    return `M${C + r},${C} A${r},${r} 0 ${Math.abs(n) > 180 ? 1 : 0} ${n > 0 ? 0 : 1} ${x},${y}`;
  };
  const at = (e: Element, a: Record<string, number>) => { for (const k in a) e.setAttribute(k, String(a[k])); };
  const sh = (e: SVGElement, on: unknown) => { e.style.display = on ? '' : 'none'; };
  const num = (v: number) => (Math.abs(v) < 0.0005 ? 0 : v).toFixed(2).replace('.', ',').replace('-', '−');
  const sg = (v: number) => (Math.abs(v) < 0.0005 ? '0' : v > 0 ? '+' : '−');

  function des() {
    const n = ((ang % 360) + 360) % 360, c = Math.cos(rad(ang)), s = Math.sin(rad(ang)), x = C + RAIO * c, y = C - RAIO * s;
    const q = Math.min(3, Math.floor(n / 90)), noEixo = Math.abs(n / 90 - Math.round(n / 90)) < 0.004;
    raiz.dataset.cena = cenaAt;
    // com o foco do teclado no ponto, o "P" se afasta para o anel de foco não cobrir a letra
    const kp = (focado ? 1.9 : 1) * (fk > 1.15 ? .55 + .45 * fk : 1);
    at(P, { cx: x, cy: y }); at(rotP, { x: x + 12 * kp * (c >= 0 ? 1 : -2.2), y: y - 10 * kp * (s >= 0 ? 1 : -2) });
    at(raio, { x1: C, y1: C, x2: x, y2: y });
    const pequena = fk > 1.15, du = pequena ? 7 + 8 * fk : 12;
    um.setAttribute('dominant-baseline', pequena ? 'central' : 'auto');
    // figura pequena: o "1" fica do lado de fora do triângulo (na grande, a posição aprovada no protótipo)
    const fora = pequena && s * c < 0 ? -1 : 1;
    at(um, { x: C + RAIO * c / 2 - fora * du * s, y: C - RAIO * s / 2 - fora * du * c }); sh(um, f.tri);
    at(rotA, { x: C + RAIO + (pequena ? 3.5 + 4.6 * fk : 8), y: C + (pequena ? 6 + 9.8 * fk : 18) });
    arco.setAttribute('d', arcD(Math.abs(ang) >= 360 ? 359.99 * Math.sign(ang) : ang, f.compr ? RAIO : 34)); sh(arco, f.arco); arco.classList.toggle('lv-c-grosso', !!f.compr);
    arcoR.setAttribute('d', arcD(180 / Math.PI, RAIO)); sh(arcoR, f.rad1);
    [lcos, lsen, pj1, pj2].forEach((e) => sh(e, f.proj));
    at(lcos, { x1: C, y1: C, x2: x, y2: C });
    at(lsen, { x1: f.tri ? x : C, y1: C, x2: f.tri ? x : C, y2: y });
    at(pj1, { x1: x, y1: y, x2: x, y2: C }); at(pj2, { x1: x, y1: y, x2: C, y2: y }); sh(pj2, f.proj && !f.tri);
    tri.setAttribute('d', `M${C},${C} L${x},${C} L${x},${y} Z`); sh(tri, f.tri);
    quad.forEach((p, k) => { sh(p, f.quad); p.classList.toggle('lv-on', k === q && !noEixo); }); qRot.forEach((t) => sh(t, f.quad)); sh(gNot, f.not);
    const al = q === 0 ? n : q === 1 ? 180 - n : q === 2 ? n - 180 : 360 - n, ex = C + RAIO * Math.cos(rad(al)), ey = C - RAIO * Math.sin(rad(al));
    sh(esp, f.esp && q > 0 && !noEixo); at(espR, { x1: C, y1: C, x2: ex, y2: ey }); at(espP, { cx: ex, cy: ey }); at(espL, { x1: ex, y1: ey, x2: x, y2: y });
    const g = Math.round(ang), e = exato(g), pi = emPi(g), gt = String(g).replace('-', '−'), g360 = ((g % 360) + 360) % 360;
    // legenda: o ângulo, e o que a cena mostra
    const linhas: HTMLElement[] = [];
    const a0 = el('span', 'lv-c-ang', forte(gt + '°')); if (pi) { a0.append(' = '); poeValor(a0, pi); a0.append(' rad'); } linhas.push(a0);
    if (f.rad1) linhas.push(el('span', '', 'arco destacado = 1 raio = ', forte('1 rad'), ' ≈ 57,3°'));
    if (f.compr) linhas.push(el('span', '', 'arco = ', forte(num(rad(Math.abs(ang)))), ' raio(s)'));
    if (f.voltas) linhas.push(g < 0 ? el('span', '', 'termina no mesmo ponto que ', forte(g360 + '°')) : el('span', '', `${Math.floor(g / 360)} volta(s) inteira(s) + `, forte(g360 + '°')));
    if (f.esp && q > 0 && !noEixo) linhas.push(el('span', '', 'ângulo espelho: ', forte(Math.round(al) + '°')));
    if (f.vals) {
      const bc = el('b'); poeValor(bc, e ? e[0] : num(c)); const bs = el('b'); poeValor(bs, e ? e[1] : num(s));
      linhas.push(el('span', 'lv-c-cos', 'cos = ', bc, f.sinal ? ` (${sg(c)})` : ''), el('span', 'lv-c-sen', 'sen = ', bs, f.sinal ? ` (${sg(s)})` : ''));
    }
    if (f.sinal) linhas.push(el('span', '', 'tg: ', forte(Math.abs(c) < 0.0005 ? 'não existe' : sg(s / c))));
    if (f.pit) linhas.push(el('span', '', `sen² + cos² = ${num(s * s)} + ${num(c * c)} = `, forte('1')));
    leg.replaceChildren(...linhas);
    P.setAttribute('aria-valuemin', '0'); P.setAttribute('aria-valuemax', '360'); P.setAttribute('aria-valuenow', String(g360));
    P.setAttribute('aria-valuetext', `${gt} graus, cosseno ${num(c)}, seno ${num(s)}`);
    const ev: EventoFigura = { valor: g, faixa: noEixo ? 0 : q + 1, cena: cenaAt };
    ouv.forEach((fn) => fn(ev));
  }
  function anima(ate: number, ms: number, fim?: () => void) {
    cancelAnimationFrame(raf);
    const de = ang, t0 = performance.now();
    if (reduz() || !ms) { ang = ate; des(); fim?.(); return; }
    const passo = (t: number) => {
      const k = Math.min(1, Math.max(0, (t - t0) / ms)), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      ang = de + (ate - de) * e; des();
      if (k < 1) raf = requestAnimationFrame(passo); else fim?.();
    };
    raf = requestAnimationFrame(passo);
  }
  function cena(nome: string, parada = false) {
    cenaAt = FLAGS[nome] ? nome : 'livre'; f = FLAGS[cenaAt];
    const r = ROT[cenaAt]; let i = 0;
    cancelAnimationFrame(raf); clearTimeout(tCena);
    // parada, ou com "reduzir movimento": a figura vai direto ao fim da cena, sem passar de ponto em ponto
    if (parada || reduz()) { ang = r[r.length - 1][0]; des(); return; }
    const prox = () => { if (i >= r.length) return; const [a, ms] = r[i++]; anima(a, ms, () => { tCena = setTimeout(prox, i === 1 ? 250 : 900); }); };
    prox();
  }
  function arrasta(ev: PointerEvent) {
    const b = svg.getBoundingClientRect(), k = 420 / b.width, x = (ev.clientX - b.left) * k - C, y = C - (ev.clientY - b.top) * k;
    let a = Math.atan2(y, x) * 180 / Math.PI; if (a < 0) a += 360;
    for (const n of [...NOTAVEIS, 360]) if (Math.abs(a - n) < 3) a = n;
    cancelAnimationFrame(raf); clearTimeout(tCena); ang = a === 360 ? 0 : a; des();
  }
  if (op.arrastar !== false) {
    let pega = false; svg.style.touchAction = 'none'; raiz.classList.add('lv-arrastavel');
    svg.addEventListener('pointerdown', (e) => { pega = true; try { svg.setPointerCapture(e.pointerId); } catch { /* sem captura: segue */ } arrasta(e); });
    svg.addEventListener('pointermove', (e) => { if (pega) arrasta(e); });
    svg.addEventListener('pointerup', () => { pega = false; }); svg.addEventListener('pointercancel', () => { pega = false; });
    P.setAttribute('tabindex', '0'); P.setAttribute('role', 'slider'); P.setAttribute('aria-label', 'Ângulo do ponto P; use as setas para girar de 5 em 5 graus');
    P.addEventListener('focus', () => { focado = P.matches(':focus-visible'); if (focado) des(); });
    P.addEventListener('blur', () => { if (focado) { focado = false; des(); } });
    P.addEventListener('keydown', (e) => {
      const d = ({ ArrowLeft: 5, ArrowUp: 5, ArrowRight: -5, ArrowDown: -5 } as Record<string, number>)[e.key];
      const fixo = e.key === 'Home' ? 0 : e.key === 'End' ? 355 : null;
      if (!d && fixo === null) return;
      e.preventDefault(); e.stopPropagation(); cancelAnimationFrame(raf); clearTimeout(tCena);
      ang = fixo !== null ? fixo : Math.round(ang / 5) * 5 + d; des();
    });
  }
  const api: MotorFigura = {
    cena,
    vai: (g, ms) => { clearTimeout(tCena); anima(g, ms || 0); },
    aoMudar: (fn) => { ouv.push(fn); },
    para: () => { cancelAnimationFrame(raf); clearTimeout(tCena); },
    valor: () => ang,
    foca: () => { try { (P as unknown as HTMLElement).focus({ preventScroll: true }); } catch { /* sem foco */ } },
    escala: (k) => { const n = k > 0 ? k : 1; if (Math.abs(n - fk) > .005) { fk = n; des(); } },
  };
  cena(op.cena || 'livre', true);
  return api;
}

export const CICLO: TipoFigura = {
  cenas: Object.keys(FLAGS),
  cenaLivre: 'livre',
  dica: 'Arraste o ponto P para testar.',
  dicaLivre: 'Figura livre: arraste o ponto P ou escolha um ângulo.',
  atalhos: { texto: 'Leve o ponto P para', valores: [30, 45, 60, 90, 120, 150, 180, 210, 270, 330], rotulo: (v) => v + '°' },
  cria,
};
