import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { areaDe, cacosDe, centroDe, dezesseis, letrasNosTracos, sorteio, tracoEm16, tracosDaPista, type Ponto, type Tracos } from '../logica/pistaForca';

/* A pista do flashcard (pedido do dono, 22/12/2026; aprovada em 23/12/2026): a pergunta sobe um pouco; a lâmpada do botão "Pedir pista" sai dele e
   sobe ("eu quero que a lâmpada suba, exemplificando que a dica foi usada"), acende (o filamento esquenta, o vidro pisca e
   os raios saltam: "eu quero ela animada"), treme, trinca e quebra; cada caco vira o traço de uma letra, como no jogo da
   forca. Toca uma vez, em cerca de 1,7 s, e os traços ficam parados. A caixa de resposta não sai do lugar: a pergunta
   sobe por transform e os traços ficam fora da conta de altura do cartão. */

/** de onde a lâmpada sai: o centro do ícone do botão, medido a partir do canto do cartão */
export type OrigemPista = { x: number; y: number; alt: number };

/* ---------- os tempos (ms) ---------- */
const T = { sobe: 600, acende: 400, raios: 600, treme: 780, quebra: 940, voa: 1060, viagem: 320, fila: 140 };
const FIM = T.voa + T.fila + T.viagem + 160;

/* ---------- a lâmpada, numa caixa de 64 × 100 (no traço das ilustrações dos cartões) ---------- */
const VIDRO = 'M32 3.5C16 3.5 4.5 15.4 4.5 30.6c0 9.6 4.4 16.2 9 22.6 3.6 5 5.6 9 6 15.3h25c.4-6.3 2.4-10.3 6-15.3 4.6-6.4 9-13 9-22.6C59.5 15.4 48 3.5 32 3.5Z';
const FILAMENTO = 'M25.5 68c0-9-.6-17-2.2-23.6-4.6-.6-8.3-5-5.6-8.3 3.3-3.7 8.3 1.6 6.3 7.9 4.8 2.7 11.2 2.7 16 0-2-6.3 3-11.6 6.3-7.9 2.7 3.3-1 7.7-5.6 8.3-1.6 6.6-2.2 14.6-2.2 23.6';
const RAIOS = Array.from({ length: 9 }, (_, i) => -200 + i * 27.5);
const CX = 32, CY = 48;
const CORES_VIDRO = ['#FFE07A', '#FFEBA6', '#FFD655', '#FFF3CB'];
const TINTA_LAMP = '#3C270B';

/** Mede com o cartão reto: na chegada ele ainda está girando, e o giro entraria nas medidas (a animação segue do mesmo ponto). */
export function semGiro<T>(art: HTMLElement, mede: () => T): T {
  art.style.setProperty('transform', 'none', 'important');
  try { return mede(); } finally { art.style.removeProperty('transform'); }
}

const preso = (v: number) => Math.min(1, Math.max(0, v));
const entre = (t: number, a: number, b: number) => preso((t - a) / (b - a));
const sai = (v: number) => 1 - (1 - v) ** 3;
const vaivem = (v: number) => (v < 0.5 ? 4 * v ** 3 : 1 - (-2 * v + 2) ** 3 / 2);
/** sai devagar do botão, sobe e passa um pouco do lugar antes de assentar */
const pula = (v: number) => vaivem(Math.min(1, v * 1.22)) + Math.sin(preso((v - 0.62) / 0.38) * Math.PI) * 0.07;
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const rgb = (c: string): number[] => (c.startsWith('#') ? [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)) : (c.match(/[\d.]+/g) || ['0', '0', '0']).slice(0, 3).map(Number));
const NS = 'http://www.w3.org/2000/svg';

type Alvo = { x: number; y: number; w: number; h: number; el: HTMLElement };

/** Toca a cena uma vez; devolve como parar (o que faltava fica pronto na hora). */
function toca(svg: SVGSVGElement, de: OrigemPista, para: { x: number; y: number; alt: number }, alvos: Alvo[], corFim: string, semente: string): () => void {
  const q = <E extends SVGElement>(c: string) => svg.querySelector<E>('.' + c)!;
  const lamp = q<SVGGElement>('fpl'), aceso = q<SVGPathElement>('fpl-aceso'), quente = q<SVGPathElement>('fpl-quente'), corpo = q<SVGGElement>('fpl-corpo'), base = q<SVGGElement>('fpl-base');
  const halo = q<SVGCircleElement>('fpl-halo'), raios = [...svg.querySelectorAll<SVGLineElement>('.fpl-raio')], gc = q<SVGGElement>('fpl-cacos');
  const S = para.alt / 100, sorte = sorteio(semente), final = rgb(corFim);
  // palavra curta: cada traço é montado por dois ou mais cacos, lado a lado; a partir de 9 letras, um caco por traço
  const rep = Math.max(1, Math.min(5, Math.round(13 / alvos.length)));
  const partes: Alvo[] = alvos.flatMap((a) => Array.from({ length: rep }, (_, k) => ({ ...a, x: a.x - a.w / 2 + ((k + 0.5) * a.w) / rep, w: a.w / rep + (rep > 1 ? 0.6 : 0) })));
  // os cacos, no lugar em que a lâmpada quebra: um ou mais por letra e alguns farelos, que caem e somem
  const vidro = q<SVGPathElement>('fpl-vidro'), comp = vidro.getTotalLength();
  const contorno: Ponto[] = Array.from({ length: 56 }, (_, i) => { const p = vidro.getPointAtLength((i / 56) * comp); return [para.x + (p.x - CX) * S, para.y + (p.y - CY) * S]; });
  const cacos = cacosDe(contorno, Math.max(partes.length + 3, 14), sorte).filter((c) => c.length > 2).sort((a, b) => areaDe(b) - areaDe(a));
  const emX = [...partes].sort((a, b) => a.x - b.x);
  const doTraco = cacos.slice(0, partes.length).sort((a, b) => centroDe(a)[0] - centroDe(b)[0]);
  const miolo: Ponto = [para.x, para.y - 14 * S];
  gc.textContent = '';
  const pecas = [...doTraco, ...cacos.slice(partes.length)].map((pol, i) => {
    const p16 = dezesseis(pol), c = centroDe(p16), alvo = emX[i] as Alvo | undefined;
    const ang = Math.atan2(c[1] - miolo[1], c[0] - miolo[0]), longe = Math.hypot(c[0] - miolo[0], c[1] - miolo[1]) / (30 * S), forca = (6 + 26 * longe * (0.55 + sorte() * 0.75)) * (para.alt / 80);
    const el = document.createElementNS(NS, 'polygon');
    el.setAttribute('stroke-linejoin', 'round');
    gc.appendChild(el);
    return { el, alvo, c, forma: p16.map(([x, y]) => [x - c[0], y - c[1]] as Ponto), fim: alvo ? tracoEm16(alvo.w, alvo.h) : null, cor: rgb(CORES_VIDRO[i % 4]),
      dx: Math.cos(ang) * forca, dy: Math.sin(ang) * forca * (Math.sin(ang) < 0 ? 0.45 : 0.75), // para cima, menos: os cacos não cobrem a pergunta
       giro: (sorte() - 0.5) * 2.6, atraso: alvo ? (i / Math.max(1, partes.length - 1)) * T.fila : 0 };
  });
  const desenha = (t: number) => {
    const antes = t < T.quebra;
    // a subida: uma curva do botão até o lugar, crescendo e balançando
    const s = entre(t, 0, T.sobe), e = pula(s), esc = mix(de.alt / 100, S, vaivem(Math.min(1, s * 1.3)) * 0.8 + sai(s) * 0.2);
    const tremor = antes ? entre(t, T.treme, T.quebra) : 0;
    const x = mix(de.x, para.x, vaivem(s)) + Math.sin(t / 7) * 1.7 * tremor, y = mix(de.y, para.y, e);
    const roda = Math.sin(s * Math.PI * 1.9) * -13 * (1 - s) + Math.sin(t / 9) * 3.2 * tremor;
    lamp.setAttribute('transform', `translate(${x} ${y}) rotate(${roda}) scale(${esc}) translate(${-CX} ${-CY})`);
    corpo.style.opacity = antes ? '1' : '0';
    // acende: o filamento esquenta, o vidro pisca uma vez e fica aceso, os raios saltam
    const calor = entre(t, T.acende - 170, T.acende + 90);
    quente.style.opacity = String(calor);
    const a = entre(t, T.acende, T.acende + 70) * 0.8 - entre(t, T.acende + 70, T.acende + 120) * 0.55 + entre(t, T.acende + 120, T.acende + 230) * 0.75;
    aceso.style.opacity = String(preso(a));
    const estouro = entre(t, T.quebra, T.quebra + 240), pulsa = 1 + Math.sin(t / 55) * 0.05;
    halo.setAttribute('cx', String(antes ? x : para.x));
    halo.setAttribute('cy', String((antes ? y : para.y) - 15 * esc));
    halo.setAttribute('r', String((antes ? 62 * pulsa * mix(0.55, 1, preso(a)) * esc : mix(66, 128, sai(estouro)) * S)));
    halo.style.opacity = String(antes ? preso(a) : 1 - estouro);
    raios.forEach((r, i) => {
      const v = sai(entre(t, T.raios + i * 9, T.raios + 150 + i * 9)), fora = sai(estouro), p = antes ? Math.sin(t / 60 + i) * 1.6 : 0;
      r.setAttribute('x1', String(36 + 22 * fora + p)); r.setAttribute('x2', String(36 + 11 * v + 24 * fora + p));
      r.style.opacity = String(v * (1 - estouro));
    });
    // a rosca solta cai e some
    const cai = entre(t, T.quebra, T.quebra + 380);
    base.setAttribute('transform', `translate(0 ${cai * cai * 40}) rotate(${cai * 26} 32 80)`);
    base.style.opacity = String(1 - entre(t, T.quebra + 110, T.quebra + 310));
    // trinca e quebra
    const trinca = entre(t, T.treme + 20, T.quebra - 20);
    let faltam = 0;
    const presos = new Set<HTMLElement>();
    for (const p of pecas) {
      if (antes) {
        p.el.setAttribute('points', p.forma.map(([u, v]) => `${u + p.c[0] + x - para.x},${v + p.c[1] + y - para.y}`).join(' '));
        p.el.style.cssText = `fill:none;stroke:${TINTA_LAMP};stroke-width:1.1;opacity:${trinca}`;
        continue;
      }
      const ab = sai(entre(t, T.quebra, T.quebra + 190)), ida = p.alvo ? vaivem(entre(t, T.voa + p.atraso, T.voa + p.atraso + T.viagem)) : 0;
      let cx = p.c[0] + p.dx * ab, cy = p.c[1] + p.dy * ab, op = 1;
      const g = p.giro * ab * (1 - ida), cs = Math.cos(g), sn = Math.sin(g);
      if (!p.alvo) { const q2 = entre(t, T.quebra + 60, T.quebra + 480); cy += q2 * q2 * 32; op = 1 - entre(t, T.quebra + 110, T.quebra + 300); }
      else { cx = mix(cx, p.alvo.x, ida); cy = mix(cy, p.alvo.y, ida) - Math.sin(ida * Math.PI) * 7; }
      const pouso = p.alvo ? entre(t, T.voa + p.atraso + T.viagem, T.voa + p.atraso + T.viagem + 140) : 0, gordo = 1 + 0.9 * (1 - sai(pouso));
      p.el.setAttribute('points', p.forma.map(([u, v], i) => {
        let a1 = u * cs - v * sn, b1 = u * sn + v * cs;
        if (p.fim) { a1 = mix(a1, p.fim[i][0], ida); b1 = mix(b1, p.fim[i][1] * gordo, ida); }
        return `${(cx + a1).toFixed(2)},${(cy + b1).toFixed(2)}`;
      }).join(' '));
      // o vidro continua amarelo até perto do pouso e troca de cor depressa (devagar, a mistura passava por um cinza sujo)
      const cor = p.cor.map((k, i) => Math.round(mix(k, final[i], entre(ida, 0.74, 0.94))));
      if (p.alvo && pouso < 1) { faltam++; presos.add(p.alvo.el); }
      p.el.style.cssText = `fill:rgb(${cor.join(',')});stroke:${TINTA_LAMP};stroke-width:${(1.3 * (1 - entre(ida, 0.5, 0.8))).toFixed(2)};stroke-opacity:${ida > 0.8 ? 0 : 1};opacity:${op}`;
    }
    // o traço de verdade entra quando todos os cacos dele pousaram
    if (!antes) for (const p of pecas) if (p.alvo && !presos.has(p.alvo.el)) { p.alvo.el.style.opacity = '1'; p.el.style.opacity = '0'; }
    return antes || faltam > 0 || t < FIM;
  };
  const bloco = alvos[0].el.closest('.fcard-forca')!;
  const fecha = () => { gc.textContent = ''; svg.style.display = 'none'; bloco.classList.remove('fcard-forca-vem'); alvos.forEach((a) => { a.el.style.opacity = ''; }); };
  bloco.classList.add('fcard-forca-vem'); // os traços aparecem um a um, quando o caco chega; o hífen, no fim
  svg.style.display = 'block';
  let quadro = 0, t0 = -1;
  const passo = (agora: number) => {
    if (t0 < 0) t0 = agora;
    if (desenha(agora - t0)) quadro = requestAnimationFrame(passo); else fecha();
  };
  desenha(0);
  quadro = requestAnimationFrame(passo);
  return () => { cancelAnimationFrame(quadro); fecha(); };
}

export function PistaForca({ verso, semente, origem, anima, texto = '' }: { verso: string; semente: string; origem: OrigemPista | null; anima: boolean; /** o que o aluno já digitou: cada letra aparece em cima do seu traço */ texto?: string }) {
  const raiz = useRef<HTMLDivElement>(null), cena = useRef<SVGSVGElement>(null), tocou = useRef(false);
  const [m, setM] = useState<{ tr: Tracos; pe: number; zona: number; fk: number }>(() => ({ tr: tracosDaPista(verso, 480, 1), pe: 0, zona: 0, fk: 1 }));
  const halo = useId();
  const parar = useRef<(() => void) | null>(null);

  // o lugar dos traços e quanto a pergunta sobe, pela altura que sobra entre o nome da matéria e a caixa de resposta
  useLayoutEffect(() => {
    const art = raiz.current?.closest<HTMLElement>('.fcard');
    const perg = art?.querySelector<HTMLElement>('.fcard-perg'), caixa = art?.querySelector<HTMLElement>('.fcard-caixa'), nome = art?.querySelector<HTMLElement>('.fcard-nome');
    if (!art || !perg || !caixa || !nome || !perg.clientWidth) return;
    let antes = '';
    const mede = () => {
      const fk = parseFloat(getComputedStyle(art).getPropertyValue('--fk')) || 1, cs = getComputedStyle(perg);
      const [pt, pb, pl, pr] = [cs.paddingTop, cs.paddingBottom, cs.paddingLeft, cs.paddingRight].map((v) => parseFloat(v) || 0);
      const teto = nome.offsetTop + nome.offsetHeight, chao = caixa.offsetTop, alto = perg.offsetTop + pt, alt = perg.offsetHeight - pt - pb;
      const chave = [fk, teto, chao, alto, alt, perg.clientWidth].join();
      if (chave === antes) return;
      // o cartão mudou de tamanho no meio da cena (tela cheia, menu, janela): os cacos iriam para o lugar antigo
      if (antes) { parar.current?.(); parar.current = null; }
      antes = chave;
      const tr = tracosDaPista(verso, perg.clientWidth - pl - pr, fk);
      const bloco = ESP * fk + (tr.linhas.length - 1) * PASSO * fk, livre = chao - teto - alt;
      const zona = Math.min(bloco + 78 * fk, Math.max(bloco + 30 * fk, livre - 12 * fk));
      // a pergunta fica no meio do que sobra em cima dos traços, sem encostar no nome da matéria
      const sobe = Math.max(0, Math.min(alto - teto, Math.max(8 * fk, alto + alt / 2 - (teto + (chao - zona - teto) / 2))));
      art.style.setProperty('--fc-sobe', (-sobe).toFixed(1) + 'px');
      setM({ tr, pe: (zona - bloco) * 0.54, zona, fk });
    };
    mede();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(mede) : null;
    ro?.observe(perg); ro?.observe(art);
    return () => { ro?.disconnect(); art.style.removeProperty('--fc-sobe'); };
  }, [verso]);

  // a cena toca uma vez, depois que os traços têm lugar
  useLayoutEffect(() => {
    const r = raiz.current, svg = cena.current, art = r?.closest<HTMLElement>('.fcard');
    if (tocou.current || !anima || !origem || !m.zona || !r || !svg || !art || typeof requestAnimationFrame !== 'function') return;
    tocou.current = true;
    const alvos = semGiro(art, () => {
      const base = art.getBoundingClientRect();
      return [...r.querySelectorAll<HTMLElement>('i')].map((el) => { const b = el.getBoundingClientRect(); return { x: b.left - base.left + b.width / 2, y: b.top - base.top + b.height / 2, w: b.width, h: b.height, el }; });
    });
    if (!alvos.length || typeof SVGPathElement === 'undefined' || typeof SVGPathElement.prototype.getPointAtLength !== 'function') return;
    const caixa = art.querySelector<HTMLElement>('.fcard-caixa')!, x0 = Math.min(...alvos.map((a) => a.x - a.w / 2)), x1 = Math.max(...alvos.map((a) => a.x + a.w / 2));
    const alt = Math.min(92 * m.fk, Math.max(64 * m.fk, m.zona - 9 * m.fk));
    parar.current = toca(svg, origem, { x: Math.max(caixa.offsetLeft + alt * 0.75, (x0 + x1) / 2), y: caixa.offsetTop - m.zona / 2 - 3 * m.fk, alt }, alvos, getComputedStyle(alvos[0].el).backgroundColor, semente);
  }, [m, anima, origem, semente]);
  useEffect(() => () => { parar.current?.(); parar.current = null; }, []);

  const { tr } = m;
  const letras = letrasNosTracos(verso, texto);
  let peca = 0;
  const est = { paddingBottom: m.pe, '--ft': tr.traco + 'px', '--fv': tr.vao + 'px', '--fw': tr.palavra + 'px', '--fh': tr.hifen + 'px' } as CSSProperties;
  return (<>
    <div ref={raiz} className={'fcard-forca' + (tr.linhas.length > 1 ? ' fcard-forca-2' : '')} style={est} aria-hidden>
      {tr.linhas.map((l, i) => (
        <span key={i} className="fcard-fl">
          {l.map((p, j) => { const ls = letras[peca++] || []; return <span key={j} className={'fcard-fp' + (p.junto ? ' fcard-fj' : '')}>{Array.from({ length: p.letras }, (_, k) => <i key={k}>{ls[k] && <em key={ls[k]}>{ls[k]}</em>}</i>)}{p.hifen && <b />}</span>; })}
        </span>
      ))}
    </div>
    {anima && (
      <svg ref={cena} className="fcard-cena" aria-hidden focusable="false">
        <defs><radialGradient id={halo}><stop offset="0" stopColor="#FFFBE8" /><stop offset=".42" stopColor="#FFF1B0" stopOpacity=".72" /><stop offset="1" stopColor="#FFE681" stopOpacity="0" /></radialGradient>
          <radialGradient id={halo + 'v'} cx=".5" cy=".42" r=".56"><stop offset="0" stopColor="#FFFDF0" /><stop offset=".5" stopColor="#FFF0A8" /><stop offset="1" stopColor="#FFD84F" /></radialGradient></defs>
        <circle className="fpl-halo" r="0" fill={`url(#${halo})`} />
        <g className="fpl" strokeLinecap="round" strokeLinejoin="round" fill="none" stroke={TINTA_LAMP} strokeWidth={3}>
          {RAIOS.map((a) => <line key={a} className="fpl-raio" stroke="var(--fc-tx)" x1={36} x2={36} y1={0} y2={0} transform={`translate(32 32) rotate(${a})`} />)}
          <g className="fpl-base">
            <path className="fpl-fio" d="M20 71h24v5l-.5 8-3 6.5c-1.4 4-5 6.5-8.5 6.5s-7.1-2.5-8.5-6.5l-3-6.5-.5-8Z" stroke="#FCFAF5" strokeOpacity={0.82} strokeWidth={6} />
            <path d="M24.5 91.5c1.4 3.8 4.3 5.5 7.5 5.5s6.1-1.7 7.5-5.5Z" fill="#8D7B66" />
            <rect x="19" y="69" width="26" height="8.5" rx="3.6" fill="#B9A78F" /><rect x="19.5" y="77" width="25" height="8.5" rx="3.6" fill="#A8957C" /><rect x="21" y="85" width="22" height="7.5" rx="3.4" fill="#B9A78F" />
          </g>
          <g className="fpl-corpo">
            <path className="fpl-fio" d={VIDRO} stroke="#FCFAF5" strokeOpacity={0.82} strokeWidth={6} />
            <path className="fpl-vidro" d={VIDRO} fill="#E6DDC6" stroke="none" />
            <path className="fpl-aceso" d={VIDRO} fill={`url(#${halo}v)`} stroke="none" />
            <path d={FILAMENTO} stroke="#A0522B" strokeWidth={2.4} />
            <path className="fpl-quente" d={FILAMENTO} stroke="#FF7A1F" strokeWidth={3} />
            <path d="M14.5 25.5c1.6-5.8 5.4-9.7 10.6-11.5" stroke="#FFFBEC" strokeWidth={3.6} />
            <path d={VIDRO} />
          </g>
        </g>
        <g className="fpl-cacos" />
      </svg>
    )}
  </>);
}

/** a espessura do traço e a distância de uma linha de traços à outra (× --fk) */
const ESP = 4.5, PASSO = 26;
