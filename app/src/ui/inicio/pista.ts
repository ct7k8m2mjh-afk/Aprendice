/**
 * "Meus resultados" como pista de corrida (Aaron, rodadas 13, 14 e 24 da proposta): o cenário de massinha, uma bandeira
 * por simulado feito e o camaleão 3D, que corre até a chegada (a prova do aluno) quando a pista aparece na tela.
 * Ele anda pelo CHÃO, não pela tela: a cada quadro, o que o corpo andou na pista é a mesma distância que as patas pisam
 * (sem patinar), com arrancada e freada progressivas e a virada antecipando a curva.
 * O motor 3D (three.js e o modelo, em public/inicio/pista) é pesado: só é baixado quando a pista chega perto da tela,
 * ou depois que o camaleão das boas-vindas acenou e descansou. Sem WebGL, as bandeiras aparecem sem o camaleão.
 */
import type { Bandeira } from '../../logica/inicio';
import { estadoCamaleao } from './camaleao';
import { BASE_INICIO } from './pecas';

const VW = 1062;            // largura do palco, em px do cenário
const H = 425;
const ZOOM3 = (1.12 * 260) / 440;
// o meio do asfalto no cenário (medido na imagem), em px do palco de 1062 x 425
const VIA3 = [[-70, 250], [-35, 265], [-3, 284], [28, 291], [60, 305], [92, 316], [124, 323], [156, 325], [188, 320], [220, 301], [251, 279], [283, 262], [315, 243], [347, 220], [379, 205], [411, 200], [443, 205], [474, 221], [506, 243], [538, 257], [570, 277], [602, 298], [634, 319], [666, 327], [697, 326], [729, 307], [761, 283], [793, 268], [825, 247], [857, 219], [889, 205], [920, 207], [952, 214], [984, 227], [1037, 253], [1069, 271], [1101, 286], [1133, 296]];

interface EstadoMotor { rotZ: number; giro: number; orbita: number; quarto: number; incl: number; dist: number; pata: number; pulo: number; falando: boolean; encara: number; expr: string; alvo: null; escala: number; zoom: number; cam: { x: number; y: number } }
interface ApiMotor { pronto: Promise<boolean>; desenha(s: EstadoMotor, dt: number): void; luzes: { luz: { castShadow: boolean; shadow: { mapSize: { set(a: number, b: number): void }; blurSamples: number; radius: number; map: { dispose(): void } | null } } } }
interface Motor { canvas: HTMLCanvasElement; api: ApiMotor; S: EstadoMotor }
type Janela = Window & { __CAMALEAO_GLB?: unknown; Camaleao3D?: { cria(c: HTMLCanvasElement, tam: number, glb: unknown, o: { base: string }): ApiMotor } };

const esc = (t: string | number) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] as string));
const calmo = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { return false; } };
const carrega = (src: string) => new Promise<void>((ok, erro) => { const s = document.createElement('script'); s.src = src; s.onload = () => ok(); s.onerror = () => erro(new Error(src)); document.head.append(s); });

/* uma bandeira (pé do mastro em x, y): res (um resultado, que leva à correção daquele simulado) ou fim (a chegada) */
function bandeira(x: number, y: number, o: { tipo: 'res' | 'fim'; i?: number; nome: string; det: string; n?: number; melhor?: boolean; ts?: number }): string {
  const cor = o.melhor ? 'url(#pv-g-lima)' : 'url(#pv-g-creme)';
  const alto = o.tipo === 'fim' ? 106 : 100;
  const mastro = `<rect x="-3" y="${-alto}" width="6" height="${alto}" rx="3" fill="url(#pv-mad)"/><circle cy="${-alto - 1}" r="5" fill="#F4EEDF"/>`;
  const pano = o.tipo === 'fim' ? '<path class="t" fill="url(#pv-xz)" d="M2,-102 C26,-110 48,-94 78,-102 L78,-54 C48,-46 26,-62 2,-54Z"/>'
    : `<path class="t" fill="${cor}" d="M2,-96 L106,-92 L93,-70 L106,-48 L2,-44Z"/>`;
  const svg = `<svg viewBox="-6 -112 124 112" aria-hidden="true">${mastro}<g class="pf-pano">${pano}</g></svg>`;
  const lugar = `style="left:${x.toFixed(1)}px;top:${y.toFixed(1)}px"`;
  if (o.tipo === 'fim') return `<div class="pf fim on" ${lugar}>${svg}<div class="pf-chip"><b>${esc(o.nome)}</b><span>${esc(o.det)}</span></div></div>`;
  const rotulo = `${o.nome}: ${o.n}%${o.melhor ? ', a sua melhor nota' : ''}`;
  // o nome falado começa pelo que está escrito na bandeira (a nota e o dia), para quem usa comando de voz
  const falado = `${o.n}% ${o.det}, ${o.nome}${o.melhor ? ', a sua melhor nota' : ''}. Ver a correção`;
  return `<a class="pf res" href="#/simulado/resultado/${o.ts}" ${lugar} data-i="${o.i}" title="${esc(rotulo)}" aria-label="${esc(falado)}">
      ${svg}<span class="pf-n" aria-hidden="true"><b>${calmo() ? o.n : 0}</b><small>%</small></span><div class="pf-chip" aria-hidden="true"><b>${esc(o.nome)}</b><span>${esc(o.det)}</span></div></a>`;
}

/* o motor 3D: um só para a página, reaproveitado quando o aluno volta ao Início */
let motor: Promise<Motor | null> | null = null;
/** espera a vez de carregar: a pista perto da tela, ou o camaleão das boas-vindas já descansando (o que vier primeiro) */
function vez(pista: Element): Promise<void> {
  return new Promise((ok) => {
    let feito = false, io: IntersectionObserver | null = null;
    const vai = () => { if (feito) return; feito = true; io?.disconnect(); ok(); };
    try { io = new IntersectionObserver((es) => { if (es.some((x) => x.isIntersecting)) vai(); }, { rootMargin: '0px 0px 100px 0px' }); io.observe(pista); } catch { io = null; }
    const t0 = performance.now();
    const olha = () => {
      if (feito) return;
      const e = estadoCamaleao(), dt = performance.now() - t0;
      // sem a entrada das boas-vindas (aluno que já estuda, movimento reduzido, banner fora da tela) não há o que esperar
      const semEntrada = dt > 600 && (!e || calmo() || !e.visivel || !e.motor);
      if (semEntrada || (e && e.fase === 'parado' && (e.descansa || e.semVideo)) || dt > 40000) vai(); else window.setTimeout(olha, 150);
    };
    window.setTimeout(olha, 150);
  });
}
function pegaMotor(pista: Element): Promise<Motor | null> {
  if (motor) return motor;
  motor = (async () => {
    await vez(pista);
    const tem = (() => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; } })();
    if (!tem) return null;
    try {
      const w = window as Janela;
      if (!w.__CAMALEAO_GLB) await carrega(`${BASE_INICIO}pista/camaleao-modelo.js`);
      if (!w.Camaleao3D) await carrega(`${BASE_INICIO}pista/cam3d.js`);
      const canvas = document.createElement('canvas'); canvas.className = 'pv-c3'; canvas.style.width = canvas.style.height = '260px'; canvas.setAttribute('aria-hidden', 'true');
      const api = w.Camaleao3D!.cria(canvas, 260, w.__CAMALEAO_GLB, { base: '#74B53C' });
      if (!(await api.pronto)) return null;
      // a sombra projetada era três quartos do trabalho de cada quadro: mapa de 256 px e 4 amostras dão a mesma sombra macia na tela
      try { const sl = api.luzes.luz.shadow; sl.mapSize.set(256, 256); sl.blurSamples = 4; sl.radius = 3; if (sl.map) { sl.map.dispose(); sl.map = null; } } catch { /* fica a sombra de fábrica */ }
      const S: EstadoMotor = { rotZ: 0, giro: 0, orbita: 0, quarto: 0, incl: 0.5, dist: 0, pata: 0, pulo: 0, falando: false, encara: 0, expr: 'neutro', alvo: null, escala: 1, zoom: ZOOM3, cam: { x: 0, y: 0.47 } };
      return { canvas, api, S };
    } catch { return null; }
  })();
  // falhou por falta de rede: a próxima visita ao Início tenta de novo
  motor.then((m) => { if (!m) motor = null; });
  return motor;
}

/**
 * Monta a pista dentro de `janela` > `palco` (vazio). `res`: do mais antigo ao mais novo; `prova`: o nome que fica na
 * chegada. Sem resultados, a pista fica sem bandeiras, com o camaleão na largada e a fala "Bora correr?".
 * Devolve a função que desmonta (para a corrida, solta os observadores e devolve o motor para a próxima vez).
 */
export function montaPista(janela: HTMLElement, palco: HTMLElement, res: Bandeira[], prova: string): () => void {
  const N = res.length, INCL = 0.5, SEN = Math.sin(INCL), XB = [262, 480, 698], X_DE = 58, X_PARA = 866, X_FIM = 958;
  const quieto = calmo();
  // andar: até 300 px por segundo na medida do tutorial (acima disso as pernas ficam afobadas), 380 de arrancada e de freada
  const VMAX = 300 * ZOOM3, AC = 380 * ZOOM3;
  palco.style.height = H + 'px';
  // curva suave pelos pontos (Catmull-Rom em Bézier), só para medir
  const P = VIA3;
  let d = `M${P[0][0]},${P[0][1]}`;
  for (let i = 0; i < P.length - 1; i++) {
    const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], e = P[Math.min(P.length - 1, i + 2)];
    d += `C${(b[0] + (c[0] - a[0]) / 6).toFixed(1)},${(b[1] + (c[1] - a[1]) / 6).toFixed(1)} ${(c[0] - (e[0] - b[0]) / 6).toFixed(1)},${(c[1] - (e[1] - b[1]) / 6).toFixed(1)} ${c[0]},${c[1]}`;
  }
  palco.innerHTML = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><path class="pv-via" d="${d}"/></svg>
    <div class="pv-fundo" style="left:0;width:${VW}px;background-image:url('${BASE_INICIO}pista/fundo3d.webp')"></div><div class="pv-itens"></div>`;
  // a pista medida uma vez só: 900 pontos, com a distância no chão até cada um (subir ou descer na tela vale mais chão,
  // porque o camaleão é visto inclinado)
  const via = palco.querySelector<SVGPathElement>('.pv-via')!, L = via.getTotalLength(), NP = 900;
  const PX = new Float32Array(NP + 1), PY = new Float32Array(NP + 1), PG = new Float32Array(NP + 1);
  for (let i = 0; i <= NP; i++) { const p = via.getPointAtLength((L * i) / NP); PX[i] = p.x; PY[i] = p.y; PG[i] = i ? PG[i - 1] + Math.hypot(PX[i] - PX[i - 1], (PY[i] - PY[i - 1]) / SEN) : 0; }
  const GT = PG[NP];
  const iDe = (g: number) => { let a = 0, b = NP; while (b - a > 1) { const mid = (a + b) >> 1; if (PG[mid] <= g) a = mid; else b = mid; } return a; };
  const em = (g: number) => { g = Math.max(0, Math.min(GT - 0.001, g)); const i = iDe(g), u = (g - PG[i]) / ((PG[i + 1] - PG[i]) || 1); return { x: PX[i] + (PX[i + 1] - PX[i]) * u, y: PY[i] + (PY[i + 1] - PY[i]) * u }; };
  // para onde o corpo aponta no chão, olhando um pouco à frente (ele começa a virar antes da curva)
  const rumo = (g: number) => { const a = em(g - 10), b = em(g + 26); return Math.atan2(-(b.y - a.y) / SEN, b.x - a.x); };
  const gEmX = (x: number) => { let a = 0, b = NP; while (b - a > 1) { const mid = (a + b) >> 1; if (PX[mid] < x) a = mid; else b = mid; } return PG[a] + (PG[b] - PG[a]) * ((x - PX[a]) / ((PX[b] - PX[a]) || 1)); };
  const xDe = (i: number) => (N === 1 ? XB[1] : N <= 3 ? XB[i + (3 - N)] : XB[0] + ((XB[2] - XB[0]) * i) / (N - 1));
  const gB = res.map((_, i) => gEmX(xDe(i))), DE = gEmX(X_DE), PARA = gEmX(X_PARA), FIM = gEmX(X_FIM);
  // o pé do mastro fica na grama, do lado de lá da pista (para cima na tela)
  const pe = (g: number, dist = 42) => { const a = em(g - 12), b = em(g + 12), p = em(g), dx = b.x - a.x, dy = b.y - a.y, n = Math.hypot(dx, dy) || 1; let nx = dy / n, ny = -dx / n; if (ny > 0) { nx = -nx; ny = -ny; } return { x: p.x + nx * dist, y: p.y + ny * dist }; };
  const c = em(FIM), ca = em(FIM - 12), cb = em(FIM + 12), ang = (Math.atan2(cb.y - ca.y, cb.x - ca.x) * 180) / Math.PI;
  palco.querySelector('.pv-itens')!.innerHTML = res.map((r, i) => { const p = pe(gB[i]); return bandeira(p.x, p.y, { tipo: 'res', i, nome: r.nome, det: r.quando, n: r.n, melhor: r.melhor, ts: r.ts }); }).join('')
    + `<div style="position:absolute;left:${c.x - 6}px;top:${c.y - 30}px;width:12px;height:60px;transform:rotate(${ang.toFixed(1)}deg);border-radius:2px;box-shadow:0 1px 2px rgb(0 0 0 / .35);background:repeating-conic-gradient(#2B2722 0 25%, #FCFAF5 0 50%) 0 0 / 12px 12px"></div>`
    + bandeira(pe(FIM, 40).x, pe(FIM, 40).y, { tipo: 'fim', nome: prova, det: 'a chegada' });

  let vivo = true, m: Motor | null = null, rodando = 0, quer = false, giro = 0;
  // a bandeira levanta e o número dela sobe quando o camaleão passa
  const levanta = (i: number, anima: boolean) => {
    const b = palco.querySelector(`.pf[data-i="${i}"]`);
    if (!b || b.classList.contains('on')) return;
    b.classList.add('on');
    const no = b.querySelector('.pf-n b');
    if (!no) return;
    if (!anima) { no.textContent = String(res[i].n); return; }
    const t0 = performance.now(), ate = res[i].n;
    const p = (t: number) => { const u = Math.min(1, (t - t0) / 550); no.textContent = String(Math.round(ate * (1 - Math.pow(1 - u, 3)))); if (u < 1 && vivo) requestAnimationFrame(p); };
    requestAnimationFrame(p);
  };
  // qualidade que se ajusta sozinha: se os quadros demorarem (computador sem placa de vídeo), o desenho fica com menos pontos
  // e, por último, sem a sombra projetada (fica a sombra de contato); o movimento continua na mesma velocidade
  let mq = 16, nq = 0;
  const qualidade = (ms: number) => {
    if (!m) return;
    mq += (Math.min(ms, 250) - mq) * 0.15;
    if (++nq < 8) return;
    if (mq > 28 && m.S.escala > 0.5) { m.S.escala = Math.max(0.5, m.S.escala - 0.25); nq = 0; mq = 20; } else if (mq > 40 && m.api.luzes.luz.castShadow) { m.api.luzes.luz.castShadow = false; nq = 0; mq = 24; }
  };
  const volta = (a: number) => { a = (a + Math.PI) % (2 * Math.PI); if (a < 0) a += 2 * Math.PI; return a - Math.PI; };
  // põe o camaleão no ponto g da pista; a virada segue o rumo com atraso curto, contado em tempo (igual em 30 ou 120 quadros por segundo)
  const poe = (g: number, dt?: number) => {
    if (!m) return;
    const p = em(g);
    m.canvas.style.transform = `translate3d(${(p.x - 125).toFixed(2)}px, ${(p.y - 184).toFixed(2)}px, 0)`;
    giro += volta(rumo(g) - giro) * (dt == null ? 1 : 1 - Math.exp(-dt * 7.5)); m.S.giro = giro;
  };
  const desenhaParado = (g: number, expr: string) => {
    if (!m) return;
    giro = rumo(g); poe(g); Object.assign(m.S, { expr, pulo: 0, encara: expr === 'feliz' ? 1 : 0 });
    for (let i = 0; i < 24; i++) m.api.desenha(m.S, 1 / 30);
  };
  // depois da chegada: assenta, pula comemorando e fica parado (para de desenhar)
  const festa = (minha: number) => {
    if (!m) return;
    const mm = m;
    let t0 = 0, ant = 0; mm.S.encara = 1;
    const q = (t: number) => {
      if (!vivo || minha !== rodando) return;
      t0 = t0 || t;
      const u = (t - t0) / 1000, dt = Math.min(0.05, ant ? (t - ant) / 1000 : 1 / 60); ant = t;
      const pu = (u - 0.35) / 0.85;
      mm.S.expr = u < 0.35 ? 'neutro' : pu < 1 ? 'comemorando' : 'feliz'; mm.S.pulo = pu > 0 && pu < 1 ? pu : 0; mm.api.desenha(mm.S, dt);
      if (u < 3.4) requestAnimationFrame(q);
    };
    requestAnimationFrame(q);
  };
  const fim = () => { rodando++; quer = false; res.forEach((_, i) => levanta(i, false)); if (m) desenhaParado(PARA, 'feliz'); };
  const corre = () => {
    quer = true;
    if (!m) return;
    const mm = m, minha = ++rodando;
    let g = DE, v = 0, ant = 0;
    palco.querySelectorAll('.pf.res').forEach((b) => b.classList.remove('on'));
    desenhaParado(DE, 'neutro');
    const q = (t: number) => {
      if (!vivo || minha !== rodando) return;
      if (ant) qualidade(t - ant);
      const dt = Math.min(0.1, ant ? (t - ant) / 1000 : 1 / 60); ant = t;
      const falta = PARA - g;
      v = Math.min(VMAX, v + AC * dt, Math.max(22, Math.sqrt(2 * AC * falta)));
      const dg = Math.min(v * dt, falta); g += dg;
      mm.S.dist += dg / ZOOM3; poe(g, dt); mm.api.desenha(mm.S, dt);
      res.forEach((_, i) => { if (g >= gB[i] - 14) levanta(i, true); });
      if (falta - dg > 0.4) requestAnimationFrame(q); else festa(minha);
    };
    requestAnimationFrame(q);
  };

  // o palco tem sempre 1062 px de largura e encolhe para caber na janela
  const mede = () => {
    const k = janela.clientWidth / VW;
    if (!k) return;
    palco.style.transform = `scale(${k})`; palco.style.setProperty('--k', k.toFixed(4));
    janela.style.height = Math.round(H * k) + 'px'; janela.style.setProperty('--h15', Math.round(H * k) + 'px');
  };
  const ro = new ResizeObserver(mede); ro.observe(janela); mede();
  // corre uma vez, quando a pista aparece na tela, e fica parado; sem resultado, ele espera na largada
  let io: IntersectionObserver | null = null, relogio = 0;
  if (N && !quieto) {
    io = new IntersectionObserver((es) => { if (es.some((x) => x.isIntersecting)) { io?.disconnect(); relogio = window.setTimeout(corre, 250); } }, { threshold: 0.45 });
    io.observe(janela);
  }
  if (N && quieto) res.forEach((_, i) => levanta(i, false));

  const aoClicar = (ev: MouseEvent) => {
    // o quadro do camaleão fica por cima das bandeiras: o clique que cai numa delas segue para ela
    const b = document.elementsFromPoint(ev.clientX, ev.clientY).find((n) => n.closest && n.closest('.pf.res'));
    if (b) { (b.closest('.pf.res') as HTMLElement).click(); return; }
    if (!quieto && m && m.S.expr === 'feliz') festa(++rodando);
  };
  pegaMotor(janela).then((mm) => {
    if (!vivo) return;
    if (!mm) { res.forEach((_, i) => levanta(i, false)); return; }   // sem o 3D: as bandeiras aparecem sem o camaleão
    m = mm; mm.S.escala = 1; palco.append(mm.canvas);
    mm.canvas.addEventListener('click', aoClicar);
    if (!N) {
      desenhaParado(DE, 'neutro');
      palco.insertAdjacentHTML('beforeend', '<p class="fala18" aria-hidden="true">Bora correr?</p>');
    } else if (quieto) fim(); else { desenhaParado(DE, 'neutro'); if (quer) corre(); }
  });

  return () => {
    vivo = false; rodando++;
    ro.disconnect(); io?.disconnect(); window.clearTimeout(relogio);
    if (m) { m.canvas.removeEventListener('click', aoClicar); m.canvas.remove(); }
    palco.replaceChildren();
  };
}
