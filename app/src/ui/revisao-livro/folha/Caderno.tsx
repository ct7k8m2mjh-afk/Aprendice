/**
 * O CADERNO da revisão: a capa num tom suave da matéria, as duas folhas pautadas, as três argolas e as abas da direita.
 * Desenho aprovado pelo dono em 22/12/2026 (`rev-fichario-organizado`; medidas em ORGANIZACAO.md e estilo/folha.css).
 * O livro inteiro é desenhado numa medida só (linha de 30px) e encolhe ou cresce por igual para caber na janela (`zoom`):
 * a arrumação das folhas é a mesma em qualquer computador.
 */
import { useEffect, useLayoutEffect, useRef, useState, type MouseEvent, type ReactNode } from 'react';
import { podeGirar, svgDaFigura, alturaDaFigura, descricaoDaFigura, LARGURA_PRONTA, medidasDoCiclo } from './figura';
import { parteTitulo, type ExemploFolha, type FigFolha, type FigPronta, type FigViva } from '../../../logica/folha';
import { reduz } from '../comum';
import { htmlFolha } from './html';
import { abreTocador, temMovimento, type EstadoToca, type Tocador } from './assistir';
import { FiguraCena, PE_CENA, temCena } from './FiguraCena';
import { soltaVez, tomaVez } from './vez';
import { Icone } from '../../Icone';

/** nomes de classe da folha: todos levam o prefixo fo- */
export const kf = (...n: (string | false | null | undefined)[]): string => n.filter(Boolean).map((x) => (x as string).split(' ').filter(Boolean).map((y) => 'fo-' + y).join(' ')).join(' ');

export const IcSeta = () => <svg viewBox="0 0 8 13" aria-hidden="true"><path d="M1.5 1.5l5 5-5 5" /></svg>;

/** um pedaço de texto da folha (marcas de logica/folha.ts) */
export function T({ t, mao, faixas, toks, c, tag: Tag = 'span', ...resto }: { t: string; mao?: boolean; faixas?: [number, number][]; toks?: string[]; c?: string; tag?: 'span' | 'p' | 'div' | 'b' | 'td' | 'th' | 'h1' | 'h2' } & Record<string, unknown>) {
  return <Tag className={c ? kf(c) : undefined} dangerouslySetInnerHTML={{ __html: htmlFolha(t, { mao, faixas, toks }) }} {...resto} />;
}

/** O QUE IMPORTA É MAIOR (dono, 30/12/2026: "Voce deve organizar e entender quais infrmacoes tem prioridade deixando as com uma fonte maior que as outras").
 *  A moldura do caderno não muda. O texto de apoio fica em cerca de 17 px e a pauta acompanha (a proporção de sempre, 30 para 21); a regra e a resposta
 *  ocupam duas pautas. Os cinco tamanhos e a letra de livro das explicações (`rev-letra-explicacao`, Aprovo de 30/12/2026) estão em folha.css, `.fo-prio`. */
/** o apoio: 0,8 do texto de hoje, sem passar de 14,8 px na tela para baixo */
const miudo = (k0: number) => Math.min(1, Math.max(0.8, 14.8 / (21 * k0)));

/** onde a conta acaba na tela, sem o texto que só o leitor de tela ouve (" sobre ", "raiz de "): ele é mais largo que a fração e fazia a resposta encolher à toa */
const direita = (c: HTMLElement) => {
  let x = 0; const w = document.createTreeWalker(c, NodeFilter.SHOW_TEXT), r = document.createRange();
  for (let n: Node | null; (n = w.nextNode());) if (!n.parentElement!.closest('.sr')) { r.selectNodeContents(n); x = Math.max(x, r.getBoundingClientRect().right); }
  c.querySelectorAll('svg').forEach((e) => { x = Math.max(x, e.getBoundingClientRect().right); });
  return x;
};

/* ---------- a mesa ---------- */
const TOPO = 56, MARGEM = 28, PE = 30, LADO = 32, ABAS = 62, FOLHA_W = 668, FOLHA_H = 700, ZOOM_MAX = 1.25;
export interface Mesa { k: number; /** quanto a pauta encolheu dentro da mesma moldura (1 = nada) */ m: number; Wf: number; Hf: number; vez: number }
/** a escala do livro e o tamanho da folha, na medida em que ela é desenhada. A folha estreita (668) quebra mais linhas e precisa de
 *  772 de altura; a de 700 só serve com 819 de largura. As abas crescem com o livro, e o lugar delas também */
export function medidasDaMesa(w: number, h: number): Omit<Mesa, 'vez'> {
  const W = Math.max(600, w - LADO - Math.max(ABAS, (w - LADO) * ABAS / (2 * FOLHA_W + ABAS))), H = Math.max(380, h - TOPO - MARGEM - PE);
  const k0 = Math.min(ZOOM_MAX, Math.max(Math.min(W / 2 / FOLHA_W, H / 772), Math.min(W / 2 / 819, H / FOLHA_H)));
  const m = miudo(k0), k = k0 * m;
  return { k, m, Wf: Math.floor(W / 2 / k), Hf: Math.floor(H / k) };
}
/** acompanha a janela; quando as letras chegam, a folha é medida de novo */
export function useMesa(): Mesa {
  const [m, setM] = useState<Mesa>(() => ({ ...medidasDaMesa(innerWidth, innerHeight), vez: 0 }));
  useEffect(() => {
    let vivo = true, t = 0;
    const refaz = () => { if (vivo) setM((a) => ({ ...medidasDaMesa(innerWidth, innerHeight), vez: a.vez + 1 })); };
    const r = () => { clearTimeout(t); t = window.setTimeout(refaz, 60); };
    addEventListener('resize', r);
    document.fonts?.ready?.then(refaz).catch(() => {});
    return () => { vivo = false; removeEventListener('resize', r); clearTimeout(t); };
  }, []);
  return m;
}

/** uma aba da direita (divisória do caderno) */
export interface Aba { rot: string; dica?: string; atual?: boolean; lida?: boolean; txt?: boolean; sepAntes?: boolean; ir?: () => void }

/** qual dos quatro riscos de giz vai embaixo do título (folha.css): sai das letras dele, sempre o mesmo na página */
const gizDaPagina = (t: string) => ([...t].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 997, 7) % 4) + 1;

/** as três misturas da proposta `titulo-caderno-2`: fica uma, a que o dono escolher (?tit=A, B ou C na página local) */
const MISTURA = (/[?&]tit=([ABC])/.exec(typeof location === 'undefined' ? '' : location.href)?.[1] || 'A').toLowerCase();
/**
 * O título da página: duas linhas, a letra dos títulos e a cursiva do nome da matéria (dono, 31/12/2026). Quem parte é `parteTitulo`;
 * o tamanho e o lugar de cada linha, em folha.css (`fo-n2` a `fo-n5`: quantas pautas o título ocupa). De uma palavra só: a cursiva, maior.
 */
export function Titulo({ t, toks }: { t: string; toks?: string[] }) {
  const [a, b] = parteTitulo(t);
  return <h1 className={kf('tit', 't' + MISTURA, `gz${gizDaPagina(t)}`, !a && 'so')}>{a && <><T t={a} toks={toks} c="l1" />{' '}</>}<T t={b} toks={toks} c="l2" /></h1>;
}

const TELA = typeof document === 'undefined' ? null : document.createElement('canvas').getContext('2d');
/** a tinta de cada letra de uma linha do título, na medida da folha: onde começa, onde acaba, o alto e o baixo */
function tinta(l: HTMLElement, apoio: number, k: number) {
  const e = getComputedStyle(l), fs = parseFloat(e.fontSize), o: { a: number; b: number; cima: number; baixo: number }[] = [], r = document.createRange();
  if (!TELA) return o;
  TELA.font = `${e.fontWeight} 100px ${e.fontFamily}`;
  const w = document.createTreeWalker(l, NodeFilter.SHOW_TEXT), x0 = l.getBoundingClientRect().left;
  for (let n: Node | null; (n = w.nextNode());) for (let i = 0; i < n.nodeValue!.length; i++) {
    const c = n.nodeValue![i]; if (!c.trim()) continue;
    r.setStart(n, i); r.setEnd(n, i + 1); const b = r.getBoundingClientRect(), m = TELA.measureText(c), x = (b.left - x0) / k;
    o.push({ a: x - m.actualBoundingBoxLeft * fs / 100 - 2, b: x + m.actualBoundingBoxRight * fs / 100 + 2, cima: apoio - m.actualBoundingBoxAscent * fs / 100, baixo: apoio + m.actualBoundingBoxDescent * fs / 100 });
  }
  return o;
}
/** o menor respiro entre as duas linhas e entre a de cima e a borda da folha (o título começa 32 abaixo dela) */
const RESPIRO = 3, BORDA = 6, ALTO = 32;
function arruma(h: HTMLElement, ls: HTMLElement[], k: number) {
  h.style.removeProperty('--b1'); h.style.removeProperty('--b2');
  const e = getComputedStyle(h), v = (x: string) => parseFloat(e.getPropertyValue(x)), b2 = v('--b2'); let b1 = v('--b1');
  for (let i = 0; i < 24; i++) {
    const lado = h.classList.contains('fo-n2'); // as duas na mesma linha: só não podem sair da folha
    if (lado) h.style.setProperty('--alta', Math.max(...ls.map((l) => /Dancing/.test(getComputedStyle(l).fontFamily) ? parseFloat(getComputedStyle(l).fontSize) : 0)) + 'px');
    const t = ls.map((l, j) => tinta(l, ls.length > 1 && !j && !lado ? b1 : b2, k));
    const alto = Math.min(...t.flat().map((x) => x.cima)) + ALTO - BORDA; // o que sobra até a borda
    if (ls.length < 2 || lado) { if (alto >= 0) return; } else {
      let vao = 99; for (const x of t[0]) for (const y of t[1]) if (x.a < y.b && y.a < x.b) vao = Math.min(vao, y.cima - x.baixo);
      const sobe = RESPIRO - vao; // quanto a linha de cima tem de subir
      if (sobe <= 0.01 && alto >= -0.01) return;
      if (sobe <= 0 && -alto <= -sobe) { b1 -= alto; h.style.setProperty('--b1', b1 + 'px'); continue; }
      if (sobe > 0 && alto >= sobe) { b1 -= sobe; h.style.setProperty('--b1', b1 + 'px'); continue; }
    }
    for (const l of ls) l.style.fontSize = Math.floor(parseFloat(getComputedStyle(l).fontSize) * 0.97 * 2) / 2 + 'px';
  }
}

/**
 * O título cresce e nenhuma outra letra muda (dono, 31/12/2026: "Os outros NAO!"). Começa no espaço que já era dele, duas pautas, com as duas
 * letras lado a lado; ganha a segunda linha e mais pautas, até cinco, enquanto `cabe()` disser que o resto da folha continua inteiro.
 * Linha comprida diminui até caber na largura.
 */
function acertaTitulo(h: HTMLElement, k: number, cabe: () => boolean) {
  const ls = [...h.querySelectorAll<HTMLElement>('.fo-l1,.fo-l2')];
  const poe = (n: number) => {
    h.classList.remove('fo-n2', 'fo-n3', 'fo-n4', 'fo-n5'); h.classList.add('fo-n' + n);
    ls.forEach((l) => { l.style.fontSize = ''; });
    const larg = ls.map((l) => l.offsetWidth), cada = n > 2 ? larg : larg.map(() => larg.reduce((a, b) => a + b, 0) + 16 * (larg.length - 1));
    ls.forEach((l, i) => { if (cada[i] > h.clientWidth) l.style.fontSize = Math.floor(parseFloat(getComputedStyle(l).fontSize) * h.clientWidth / cada[i] * 2) / 2 + 'px'; });
    arruma(h, ls, k);
  };
  poe(2); cabe(); // a medida de partida
  for (const n of [5, 4, 3]) { poe(n); if (cabe()) return; }
  poe(2); cabe();
}

/** quantas pautas inteiras cabem num espaço */
const pautas = (px: number) => Math.max(0, Math.floor(px / 30 + 0.02));

/**
 * Caderno não desperdiça linha (dono, 31/12/2026: "Você desperdiçaria linhas de um caderno se fosse um humano? Nao."): as pautas que sobram no
 * pé da folha da direita vão para entre os blocos e para os passos do exemplo, uma de cada vez, e uma fica antes do botão.
 */
function espalha(d: HTMLElement) {
  const pe = d.querySelector<HTMLElement>('.fo-pe'), ult = pe?.previousElementSibling as HTMLElement | null;
  if (!pe || !ult?.classList.contains('fo-cuid')) return;
  let n = pautas(pe.offsetTop - ult.offsetTop - ult.offsetHeight - 10) - 1;
  const blocos = [...d.querySelectorAll<HTMLElement>('.fo-sec~.fo-sec,.fo-cuid')], lis = [...d.querySelectorAll<HTMLElement>('.fo-ex li')];
  const mais = (e: HTMLElement) => { e.dataset.ar = String(+(e.dataset.ar || 0) + 1); e.style.marginTop = 30 + 30 * +e.dataset.ar + 'px'; n--; };
  for (const b of blocos) if (n > 0) mais(b);
  const passos = () => { if (lis.length && n >= lis.length) for (const l of lis) { l.dataset.justo ??= l.style.height; l.style.height = l.offsetHeight + 30 + 'px'; n--; } };
  passos();
  for (const b of blocos.reverse()) if (n > 0) mais(b);
  passos();
  for (const b of blocos) if (n > 0) mais(b);
}

/** o desenho cresceu `g` vezes e a letra não (dono, 31/12/2026: "Os outros NAO!"): cada texto encolhe o mesmo tanto em volta do próprio apoio, e os
 *  que estão colados ("log" e o 2 da base, 2 e o expoente) em volta do meio deles, para continuar colados */
const letraIgual = (svg: string, g: number, apoios: [number, number][]) => { let i = 0; return Math.abs(g - 1) < 0.001 ? svg : svg.replace(/<text\b[^>]*>[\s\S]*?<\/text>/g, (t) => {
  // ao virar a página, o desenho novo sai uma vez com a medida do anterior: sem apoio medido, vale o do próprio texto
  const [x, y] = apoios[i++] || [/ x="([-\d.]+)"/.exec(t)?.[1] || 0, / y="([-\d.]+)"/.exec(t)?.[1] || 0].map(Number);
  return `<g transform="translate(${x} ${y}) scale(${(1 / g).toFixed(4)}) translate(${-x} ${-y})">${t}</g>`;
}); };
/** o ponto em que cada texto se apoia; num grupo de textos colados, o meio do grupo */
function apoiosDe(ts: SVGTextElement[]): [number, number][] {
  const b = ts.map((t) => t.getBBox()), dono = ts.map((_, i) => i), raiz = (i: number): number => (dono[i] === i ? i : raiz(dono[i]));
  b.forEach((p, i) => b.slice(0, i).forEach((q, j) => { // vizinhos de lado, quase encostados, com a altura em comum
    const vao = Math.max(p.x, q.x) - Math.min(p.x + p.width, q.x + q.width), junto = Math.min(p.y + p.height, q.y + q.height) - Math.max(p.y, q.y);
    if (Math.abs(vao) < 0.35 * Math.min(p.height, q.height) && junto > 0.4 * Math.min(p.height, q.height)) dono[raiz(i)] = raiz(j);
  }));
  return ts.map((t, i) => {
    const g = b.filter((_, j) => raiz(j) === raiz(i));
    if (g.length < 2) return [+(t.getAttribute('x') || 0), +(t.getAttribute('y') || 0)];
    const x0 = Math.min(...g.map((q) => q.x)), x1 = Math.max(...g.map((q) => q.x + q.width)), y0 = Math.min(...g.map((q) => q.y)), y1 = Math.max(...g.map((q) => q.y + q.height));
    return [+((x0 + x1) / 2).toFixed(1), +((y0 + y1) / 2).toFixed(1)];
  });
}
/** até onde vai o que está desenhado na figura pronta, na medida dela (sem a beirada vazia, ela pode crescer mais), e se algum nome encosta em outro */
function beirada(fe: HTMLElement, f: FigPronta, H: number, /** a escala em que ela vai sair */ s: number, g = 1, apoios: [number, number][] = []) {
  const v = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  v.setAttribute('style', 'position:absolute;visibility:hidden;width:668px;height:10px'); v.innerHTML = `<g>${letraIgual(svgDaFigura(f, LARGURA_PRONTA, H), g, apoios)}</g>`; fe.append(v);
  const b = (v.firstElementChild as SVGGElement).getBBox(), z = (v.getBoundingClientRect().width / 668 || 1) / s, nomes = [...v.querySelectorAll('text')], ts = nomes.map((t) => t.getBoundingClientRect()), ap = g === 1 ? apoiosDe(nomes) : apoios;
  const junto = ts.reduce((n, a, i) => n + ts.slice(i + 1).filter((c) => Math.min(a.right, c.right) - Math.max(a.left, c.left) > 2.5 * z && Math.min(a.bottom, c.bottom) - Math.max(a.top, c.top) > 8 * z).length, 0);
  v.remove();
  return { larg: 2 * Math.max(LARGURA_PRONTA / 2 - b.x, b.x + b.width - LARGURA_PRONTA / 2) + 36, w: b.width, h: b.height, /** quanto passa por cima ou por baixo da altura dela */ passa: Math.max(0, -b.y, b.y + b.height - H), /** o vazio em cima */ topo: b.y, junto, apoios: ap };
}
/** quantos nomes o desenho tem nesta altura: a versão baixa de alguns perde a frase de explicação, e não pode entrar no lugar da inteira */
const nomes = (f: FigFolha, H: number) => (f.tipo === 'svg' ? (f as FigPronta).svgs.find((x) => x.alt === H)?.svg.split('<text').length || 0 : 0);
/** quanto o desenho pode passar do tamanho que já tinha */
const CRESCE = 1.4;

export function Caderno({ M, esq, dir, abas, area, rotuloAbas, troca, aoClicar }: {
  M: Mesa; esq: ReactNode; dir: ReactNode; abas: Aba[]; /** tom da área do capítulo nas abas (1 a 6) */ area: number; rotuloAbas: string;
  /** muda quando a página é outra: ela entra com um movimento curto */ troca: string; aoClicar?: (e: MouseEvent<HTMLElement>) => void;
}) {
  const raiz = useRef<HTMLDivElement>(null), ult = useRef(troca), { Wf, Hf, k } = M;
  useLayoutEffect(() => {
    if (ult.current === troca) return;
    ult.current = troca;
    const r = raiz.current;
    if (!r || reduz()) return;
    r.classList.remove('fo-troca'); void r.offsetWidth; r.classList.add('fo-troca');
  }, [troca]);
  useLayoutEffect(() => {
    raiz.current?.querySelectorAll<HTMLElement>('h1').forEach((h) => {
      const f = h.closest<HTMLElement>('.fo-folha');
      if (!f?.querySelector('.fo-figura')) acertaTitulo(h, k, () => !f || f.scrollHeight <= f.clientHeight + 1); // com desenho, quem acerta é a Figura
    });
    // janela baixa: se a folha da direita passa por uma ou duas linhas, os passos do exemplo cedem a sobra que têm em cima e embaixo; a letra não muda
    raiz.current?.querySelectorAll<HTMLElement>('.fo-dir').forEach((d) => {
      d.querySelectorAll<HTMLElement>('[data-ar]').forEach((e) => { e.style.marginTop = ''; e.removeAttribute('data-ar'); });
      d.querySelectorAll<HTMLElement>('li[data-justo]').forEach((l) => { l.style.height = l.dataset.justo!; l.removeAttribute('data-justo'); });
      d.classList.remove('fo-cheia');
      const passa = () => Math.ceil((d.scrollHeight - d.clientHeight - 1) / 30) * 30;
      const cede = (falta: number, folga: number) => {
        const lis = [...d.querySelectorAll<HTMLElement>('.fo-ex li')].map((l) => { const h = l.offsetHeight; return { l, h, sobra: Math.max(0, h - Math.max(48, (l.children[1] as HTMLElement).offsetHeight + 2, (l.children[2] as HTMLElement).offsetHeight + folga)) }; });
        const total = lis.reduce((a, x) => a + x.sobra, 0), tira = Math.min(falta, Math.floor(total / 30) * 30);
        if (tira > 0) lis.forEach(({ l, h, sobra }) => { l.dataset.justo ??= l.style.height; l.style.height = h - tira * sobra / total + 'px'; });
      };
      if (passa() > 0) cede(passa(), 6); // primeiro com um respiro em volta da fração
      if (passa() > 0) cede(passa(), 2);
      if (passa() > 0) { d.classList.add('fo-cheia'); cede(passa(), 2); }
      espalha(d);
    });
    // a regra à mão é a maior letra da página: só diminui quando não cabe na linha
    raiz.current?.querySelectorAll<HTMLElement>('.fo-regra .fo-g').forEach((g) => {
      g.style.fontSize = '';
      for (let d = 54; d >= 36; d -= 2) { g.style.fontSize = d + 'px'; if (g.scrollWidth <= g.clientWidth) return; }
      g.style.fontSize = '';
    });
    // a regra em tabela é a maior conta da folha (dono, 28/12/2026); a letra só diminui quando a linha não cabe
    raiz.current?.querySelectorAll<HTMLElement>('.fo-regra.fo-quadro').forEach((q) => {
      const t = q.querySelector('table'); if (!t) return;
      const txt = q.classList.contains('fo-txt'); // a regra ocupa duas pautas por linha
      for (let d = txt ? 54 : 50; d >= (txt ? 24 : 30); d -= 2) { q.style.setProperty('--rt', d + 'px'); t.style.width = 'auto'; const ok = t.offsetWidth <= q.clientWidth; t.style.width = ''; if (ok) return; }
    });
  });
  const ys = [100 / M.m, Hf / 2, Hf - 100 / M.m];
  return (
    <div className="fo-mesa">
      <div className={kf('fich', 'prio', Hf < 810 && 'curta', Hf < 725 && 'baixa')} ref={raiz} onClick={aoClicar} style={{ ['--Wf' as string]: Wf + 'px', ['--H' as string]: Hf + 'px', width: 2 * Wf + 1, height: Hf, zoom: k, ['--k' as string]: k, ['--m' as string]: M.m }}>
        <div className="fo-capa" />
        <section className="fo-folha fo-esq">{esq}</section><i className="fo-fio" /><section className="fo-folha fo-dir">{dir}</section>
        <svg className="fo-argolas" viewBox={`0 0 72 ${Hf}`} aria-hidden="true">
          {ys.map((y) => (
            <g key={y} transform={M.m < 1 ? `translate(36 ${y}) scale(${1 / M.m}) translate(-36 ${-y})` : undefined}>
              <circle className="fo-ag-furo" cx="12" cy={y} r="8.5" /><circle className="fo-ag-furo" cx="60" cy={y} r="8.5" />
              <path className="fo-ag-c fo-c4" d={`M12 ${y + 1}Q36 ${y - 19} 60 ${y + 1}`} /><path className="fo-ag-c fo-c2" d={`M12 ${y + 1}Q36 ${y - 19} 60 ${y + 1}`} />
              <path className="fo-ag-c fo-c3" d={`M13 ${y + 3}Q36 ${y - 16.6} 59 ${y + 3}`} /><path className="fo-ag-c fo-c1" d={`M18 ${y - 4.2}Q36 ${y - 19.6} 54 ${y - 4.2}`} />
            </g>
          ))}
        </svg>
        <nav className={kf('divs', `a${Math.max(1, Math.min(6, area))}`)} aria-label={rotuloAbas}>
          {abas.map((a, i) => [
            a.sepAntes && <i className="fo-div-sep" key={'s' + i} />,
            <button key={i} type="button" className={kf('div', a.txt && 'txt', a.lida && 'ok')} aria-current={a.atual ? 'true' : undefined} onClick={a.ir}
              aria-label={(a.dica ? `${a.rot}. ${a.dica}` : a.rot) + (a.lida ? ', lida' : '')}>
              <span>{a.rot}</span>{a.dica && <span className="fo-dica">{a.dica}</span>}
            </button>,
          ])}
        </nav>
      </div>
    </div>
  );
}

/* ---------- a figura ---------- */
/**
 * A figura ocupa um número inteiro de pautas, no espaço que o resto da folha deixa. No ciclo com `gira`, o ponto P chega
 * andando pela circunferência ao abrir a folha, e o aluno pode arrastá-lo (ou usar as setas do teclado). A figura com cena
 * (FiguraCena) guarda uma pauta no pé para a frase e os botões; nenhuma outra muda de altura.
 */
export function Figura({ f, M, c }: { f: FigFolha; M: Mesa; /** classe a mais */ c?: string }) {
  const ref = useRef<HTMLDivElement>(null), svg = useRef<SVGSVGElement>(null);
  const [t, setT] = useState<{ W: number; H: number; s: number; /** quanto cresceu além do tamanho de sempre */ g: number; /** onde cada texto do desenho se apoia */ apoios: [number, number][] } | null>(null);
  const gira = podeGirar(f), pe = temCena(f) ? PE_CENA : 0, alvo = (f as FigViva).ang || 0;
  const [ang, setAng] = useState(alvo);
  useLayoutEffect(() => {
    const fe = ref.current, fo = fe?.closest<HTMLElement>('.fo-folha');
    if (!fe || !fo) return;
    // onde entra a linha pulada, se sobrar (no fim); a da medida anterior sai antes de medir
    const ar = [fe, fe.previousElementSibling, fo.querySelector('.fo-ideia>p+p'), fe] as (HTMLElement | null)[];
    ar.slice(1, 3).forEach((e) => { if (e) e.style.marginTop = ''; });
    { // a regra pode acabar no meio de uma pauta: o desenho começa na linha seguinte
      // a fórmula alta (fração dentro de fração, matriz, parêntese grande) ganha as pautas de que precisa: não desce em cima da nota
      const g = fe.previousElementSibling?.querySelector<HTMLElement>(':scope.fo-alta > .fo-g, :scope.fo-mao > .fo-g');
      if (g) {
        g.style.height = ''; const G = g.getBoundingClientRect(), xs = [...g.querySelectorAll('.fo-fr,.fo-mz')].map((e) => e.getBoundingClientRect());
        if (xs.length) { const alto = Math.max(...xs.map((r) => r.bottom), G.top) - Math.min(...xs.map((r) => r.top), G.bottom), falta = alto / M.k + 14 - g.offsetHeight; if (falta > 0) { const h = g.offsetHeight + Math.ceil(falta / 15) * 15; g.style.height = g.style.lineHeight = h + 'px'; } else g.style.lineHeight = ''; }
      }
    }
    const resto = ([...fo.children] as HTMLElement[]).filter((e) => e !== fe && fe.compareDocumentPosition(e) & 4)
      .reduce((a, e) => a + e.offsetHeight + (e.classList.contains('fo-sec') ? 30 : 0), 0);
    const larga = fe.clientWidth;
    const mede = () => {
      fe.style.marginTop = ''; const d = (((fe.offsetTop - 2) % 30) + 30) % 30;
      if (d > 1.6 && d < 28.4 && !fe.classList.contains('fo-topo0')) fe.style.marginTop = (d <= 10 ? 30 - d : 60 - d) + 'px';
      const livre = fo.clientHeight - fe.offsetTop - resto - 10 - pe;
      let s = 1, H = Math.max(90, alturaDaFigura(f, livre));
      if (M.m < 1) { // a pauta encolheu, o desenho não: na tela ele fica do tamanho de sempre, ou o maior que couber
        const cabe = Math.floor(livre / 30) * 30, alts = f.tipo === 'svg' ? (f as FigPronta).svgs.map((x) => x.alt) : [H], ate = Math.min(larga / 668, 1.06 / M.m);
        const servem = alts.filter((a) => a <= cabe), o = (servem.length ? servem : [Math.min(...alts)]).map((alt) => ({ alt, s: Math.max(1, Math.min(ate, cabe / alt)) })).sort((a, b) => b.s * b.alt - a.s * a.alt || b.alt - a.alt)[0]; H = o.alt; s = o.s;
      }
      return { H, s, livre };
    };
    let o = mede();
    const h1 = fo.querySelector<HTMLElement>('h1');
    if (h1) {
      let antes: typeof o | null = null; // o desenho não diminui nem passa do pé por causa do título
      acertaTitulo(h1, M.k, () => { o = mede(); antes ??= o; return nomes(f, o.H) >= nomes(f, antes.H) && o.H * o.s >= antes.H * antes.s - 0.5 && o.s >= antes.s - 0.001 && (Math.ceil(o.H * o.s / 30) * 30 <= o.livre || o.livre === antes.livre); });
    }
    // o desenho ocupa as pautas que sobraram no pé (dono, 31/12/2026); a letra de dentro continua do mesmo tamanho na tela (--ff). A cena fica como está
    const s0 = o.s; let apoios: [number, number][] = [], topo = 0;
    if (h1 && f.tipo === 'svg') {
      const cabe = Math.floor(o.livre / 30) * 30;
      fe.style.setProperty('--ff', String(1 / (s0 * M.k)));
      if (!pe && !(f as FigPronta).svgs.some((x) => x.svg.includes('t-raiz'))) { // a raiz é desenhada em volta do número: separada dele, não cresce
        const n0 = nomes(f, o.H), de = beirada(fe, f as FigPronta, o.H, o.s); let area = de.w * de.h * o.s * o.s * 1.01; topo = de.topo * o.s;
        for (const { alt } of (f as FigPronta).svgs) {
          const b = beirada(fe, f as FigPronta, alt, s0), s = Math.min(cabe / alt, larga / b.larg, s0 * CRESCE);
          if (s < s0 || nomes(f, alt) < n0 || b.w * s < de.w * s0 - 1 || b.h * s < de.h * s0 - 1 || b.passa * s > Math.max(6, de.passa * s0) || b.w * b.h * s * s <= area || beirada(fe, f as FigPronta, alt, s, s / s0, b.apoios).junto > Math.min(de.junto, b.junto)) continue;
          area = b.w * b.h * s * s; o = { ...o, H: alt, s }; apoios = b.apoios; topo = b.topo * s;
        }
      }
      // ainda sobrou: pula uma linha antes do desenho, antes da regra e entre os parágrafos
      let n = Math.floor((cabe - Math.ceil(o.H * o.s / 30) * 30) / 30 + 0.02);
      for (const [i, e] of ar.entries()) if (n > 1 && e && !(e === fe && topo > (i ? 8 : 26))) { // desenho que já começa com um vazio em cima não ganha outro
        e.style.marginTop = (parseFloat(getComputedStyle(e).marginTop) || 0) + 30 + 'px'; n--; }
    }
    const { H, s } = o;
    const W = larga / s, g = s / s0; setT((a) => (a && a.W === W && a.H === H && a.s === s && a.g === g && String(a.apoios) === String(apoios) ? a : { W, H, s, g, apoios }));
  }, [f, M, pe]);
  useEffect(() => {
    if (!gira || reduz()) { setAng(alvo); return; }
    const t0 = performance.now(), dur = Math.min(1500, 500 + alvo * 4); let id = 0;
    const passo = (agora: number) => { const x = Math.min(1, (agora - t0) / dur), e = 1 - (1 - x) ** 3; setAng(alvo * e); if (x < 1) id = requestAnimationFrame(passo); };
    id = requestAnimationFrame(passo);
    return () => cancelAnimationFrame(id);
  }, [f, gira, alvo]);
  const vira = (e: React.PointerEvent) => {
    const s = svg.current; if (!s || !t) return;
    const r = s.getBoundingClientRect(), { cx, cy } = medidasDoCiclo(f as FigViva, t.W, t.H), z = t.W / r.width;
    let g = Math.atan2(cy - (e.clientY - r.top) * z, (e.clientX - r.left) * z - cx) * 180 / Math.PI;
    g = Math.round(g + 360) % 360;
    // perto de um ângulo conhecido, P encosta nele
    const nota = [0, 30, 45, 60, 90, 120, 135, 150, 180, 210, 225, 240, 270, 300, 315, 330, 360].find((n) => Math.abs(n - g) <= 2);
    setAng((nota ?? g) % 360);
  };
  const P = gira && t ? (() => { const { cx, cy, Rr } = medidasDoCiclo(f as FigViva, t.W, t.H), a = ang * Math.PI / 180; return { x: cx + Rr * Math.cos(a), y: cy - Rr * Math.sin(a) }; })() : null;
  return (
    <div className={kf('figura', c)} ref={ref} style={t ? { height: (M.m < 1 || t.s > 1 ? Math.ceil(t.H * t.s / 30) * 30 : t.H) + pe, ['--ff' as string]: t.g / (t.s * M.k) } : { height: 90 }}>
      {t && pe > 0 && <FiguraCena key={(f as FigPronta).cena} f={f as FigPronta} W={t.W} H={t.H} s={t.s} />}
      {t && !pe && (
        <svg ref={svg} className={gira ? 'fo-gira' : undefined} width={t.W * t.s} height={t.H * t.s} viewBox={`0 0 ${t.W} ${t.H}`} role={gira ? 'group' : 'img'} aria-label={descricaoDaFigura(f)}
          onPointerDown={gira ? (e) => { e.currentTarget.setPointerCapture(e.pointerId); vira(e); } : undefined} onPointerMove={gira ? (e) => { if (e.buttons) vira(e); } : undefined}>
          <g dangerouslySetInnerHTML={{ __html: letraIgual(svgDaFigura(f, t.W, t.H, gira ? ang : undefined), t.g, t.apoios) }} />
          {P && <circle className="f-alvo" cx={P.x} cy={P.y} r="16" tabIndex={0} role="slider" aria-label="Ponto P" aria-valuemin={0} aria-valuemax={360} aria-valuenow={Math.round(ang)} aria-valuetext={`${Math.round(ang)} graus`}
            onKeyDown={(e) => { const d = e.key === 'ArrowUp' || e.key === 'ArrowRight' ? 15 : e.key === 'ArrowDown' || e.key === 'ArrowLeft' ? -15 : 0; if (d) { e.preventDefault(); e.stopPropagation(); setAng((a) => (Math.round(a / 15) * 15 + d + 360) % 360); } }} />}
        </svg>
      )}
    </div>
  );
}

/** O exemplo: a pergunta e os passos numerados; à esquerda o que fazer, à direita a conta. Cada passo ocupa pautas inteiras.
 *  "Assistir" (no título da parte) mostra os números andando de uma linha para a outra: um passo por vez, no ritmo do aluno
 *  ("Próximo"), com a solução inteira na tela. O número do passo também é botão: toca aquele passo de novo. O botão só existe
 *  onde a conta tem o que mostrar (temMovimento). */
export function Exemplo({ e, toks, M }: { e: ExemploFolha; toks?: string[]; M: Mesa }) {
  const ref = useRef<HTMLOListElement>(null), cx = useRef<HTMLDivElement>(null), tit = useRef<HTMLDivElement>(null), toc = useRef<Tocador | null>(null);
  const [st, setSt] = useState<EstadoToca | null>(null), n = e.passos.length, [move, setMove] = useState(false), vivo = move && !reduz();
  // a figura que começa a tocar encerra o exemplo, e o contrário (vez.ts)
  const ac = useRef({ ant: () => {}, prox: () => {}, para: () => {} }), encerra = useRef(() => ac.current.para());
  const para = () => {
    // o botão que o aluno apertou some: o foco do teclado vai para "Assistir"
    const foca = !!tit.current?.contains(document.activeElement);
    toc.current?.para(); toc.current = null; setSt(null); soltaVez(encerra.current);
    if (foca) requestAnimationFrame(() => tit.current?.querySelector<HTMLElement>('.fo-toc-bt')?.focus({ preventScroll: true }));
  };
  useLayoutEffect(() => {
    const q = ref.current?.previousElementSibling as HTMLElement | null;
    { // a folha anterior usa os mesmos elementos: o aperto dela (Caderno, janela baixa) sai antes de medir esta
      cx.current?.closest('.fo-dir')?.classList.remove('fo-cheia'); ref.current?.querySelectorAll('li[data-justo]').forEach((l) => l.removeAttribute('data-justo'));
      // a resposta é a maior letra, mas cabe na caixa
      const fim = (cx.current?.clientWidth || 0) - 12;
      ref.current?.querySelectorAll<HTMLElement>('u.fo-r').forEach((u) => {
        u.style.fontSize = ''; const c = u.closest<HTMLElement>('.fo-conta')!, dir = () => direita(c);
        for (let t = parseFloat(getComputedStyle(u).fontSize) - 4; t >= 32 && (dir() - cx.current!.getBoundingClientRect().left) / M.k > fim; t -= 4) u.style.fontSize = t + 'px';
      });
    }
    if (q) { q.style.height = ''; q.style.height = Math.max(1, Math.round((q.offsetHeight - 15) / 30 + .3)) * 30 + 15 + 'px'; }
    ref.current?.querySelectorAll('li').forEach((l) => {
      const alt = Math.max((l.children[1] as HTMLElement).offsetHeight, (l.children[2] as HTMLElement).offsetHeight);
      l.style.height = alt > 62 ? Math.ceil(alt / 30) * 30 + 'px' : '';
    });
    setMove(temMovimento([...ref.current!.children].map((l) => l.children[2] as HTMLElement), e.passos));
    const v = encerra.current;
    return () => { toc.current?.para(); toc.current = null; setSt(null); soltaVez(v); };
  }, [e, M]);
  const vai = (k: number) => { if (!cx.current || !vivo) return; tomaVez(encerra.current); toc.current ||= abreTocador(cx.current, e.passos, setSt); toc.current.vai(Math.max(0, Math.min(n - 1, k))); };
  const k = st ? st.k : -1, fim = k >= n, ativo = !!st && !fim;
  const ant = () => vai(fim ? n - 1 : k - 1), prox = () => vai(k + 1);
  Object.assign(ac.current, { ant, prox, para });
  useEffect(() => {
    if (!st) return;
    const f = (ev: KeyboardEvent) => {
      const a = ev.target as HTMLElement | null;
      if (ev.ctrlKey || ev.metaKey || ev.altKey || (a && (/^(INPUT|TEXTAREA)$/.test(a.tagName) || a.getAttribute('role') === 'slider' || a.closest('.fo-cena')))) return;
      const dentro = !!a && (!!tit.current?.contains(a) || !!cx.current?.contains(a));
      if (ev.key === 'Escape' && ativo) { ev.preventDefault(); ac.current.para(); }
      // no primeiro passo, ← não faz nada: a seta só volta a virar a página do livro quando o exemplo acaba
      else if (ev.key === 'ArrowLeft' && (ativo || (dentro && fim))) { ev.preventDefault(); if (fim || k > 0) ac.current.ant(); }
      // no último passo, → e espaço esperam o exemplo acabar: só depois a seta volta a virar a página do livro
      else if (ev.key === 'ArrowRight' && ativo) { ev.preventDefault(); if (k < n - 1) ac.current.prox(); }
      else if (ev.key === ' ' && ativo && a?.tagName !== 'BUTTON' && a?.tagName !== 'A') { ev.preventDefault(); if (k < n - 1) ac.current.prox(); }
    };
    const mq = matchMedia('(prefers-reduced-motion: reduce)'), menos = () => { if (mq.matches) ac.current.para(); };
    addEventListener('keydown', f, true); mq.addEventListener('change', menos);
    return () => { removeEventListener('keydown', f, true); mq.removeEventListener('change', menos); };
  }, [st, n, k, ativo, fim]);
  return (
    <>
      <div className="fo-ex-t" ref={tit}><h2>Exemplo</h2>
        {vivo && <div className="fo-toc" role="toolbar" aria-label="Controles do exemplo">
          {ativo && <button type="button" className="fo-toc-tudo" onClick={para} title="Mostrar tudo (Esc)">Mostrar tudo</button>}
          {st && <button type="button" className="fo-toc-ic" onClick={() => { if (k > 0) ant(); }} aria-disabled={k <= 0} aria-label="Passo anterior" title="Passo anterior (←)"><Icone nome="esquerda" tam={18} /></button>}
          <button type="button" className="fo-toc-bt" onClick={() => { if (!st || fim) vai(0); else if (k < n - 1) prox(); }} aria-disabled={ativo && k === n - 1} title={ativo ? 'Próximo passo (→)' : undefined}>
            {ativo ? <>Próximo<Icone nome="direita" tam={17} /></> : <><Icone nome="play" tam={14} />{fim ? 'De novo' : 'Assistir'}</>}</button>
        </div>}
      </div>
      <div className="fo-ex" ref={cx}>
        <T tag="div" c="q" t={e.p} toks={toks} />
        <ol ref={ref}>{e.passos.map((p, i) => <li key={i}>{vivo ? <button type="button" className="fo-num" tabIndex={st ? 0 : -1} onClick={() => vai(i)} aria-label={`Ver o passo ${i + 1}`} title="Ver este passo"><b>{i + 1}</b><Icone nome="play" tam={11} /></button> : <i>{i + 1}</i>}<T t={p.faz} toks={toks} /><T tag="div" c="conta" t={p.conta} mao /></li>)}</ol>
      </div>
    </>
  );
}
