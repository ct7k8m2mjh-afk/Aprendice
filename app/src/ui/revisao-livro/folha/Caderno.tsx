/**
 * O CADERNO da revisão: a capa num tom suave da matéria, as duas folhas pautadas, as três argolas e as abas da direita.
 * Desenho aprovado pelo dono em 22/12/2026 (`rev-fichario-organizado`; medidas em ORGANIZACAO.md e estilo/folha.css).
 * O livro inteiro é desenhado numa medida só (linha de 30px) e encolhe ou cresce por igual para caber na janela (`zoom`):
 * a arrumação das folhas é a mesma em qualquer computador.
 */
import { useEffect, useLayoutEffect, useRef, useState, type MouseEvent, type ReactNode } from 'react';
import { podeGirar, svgDaFigura, alturaDaFigura, descricaoDaFigura, medidasDoCiclo } from './figura';
import type { ExemploFolha, FigFolha, FigPronta, FigViva } from '../../../logica/folha';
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

/** quanto do título o risco de giz ocupa (--gz), da última palavra até o fim; palavra curta puxa a de antes */
function medeRisco(h: HTMLElement) {
  const s = h.firstElementChild as HTMLElement | null, L = s?.getBoundingClientRect();
  if (!s || !L?.width) return;
  const w = document.createTreeWalker(s, NodeFilter.SHOW_TEXT), r = document.createRange(); let parte = 1;
  // em duas linhas, o risco fica na de baixo, embaixo do fim do texto
  r.selectNodeContents(s);
  const fim = [...r.getClientRects()].reduce((a, b) => (b.bottom > a.bottom + 4 || (b.bottom > a.bottom - 4 && b.right > a.right) ? b : a)), duas = h.classList.contains('fo-duas-l');
  s.style.setProperty('--gd', duas ? ((L.right - fim.right) / L.width * 100).toFixed(1) + '%' : '0%');
  for (let n = w.nextNode(); n; n = w.nextNode()) for (const m of n.nodeValue!.matchAll(/\S+/g)) {
    r.setStart(n, m.index!); r.setEnd(n, m.index! + m[0].length);
    const b = r.getBoundingClientRect(), p = ((duas ? fim.right : L.right) - b.left) / L.width;
    if (duas && b.bottom < fim.bottom - 8) continue;
    if (p < parte && p * s.offsetWidth >= 84) parte = p;
  }
  s.style.setProperty('--gz', (parte * 100).toFixed(1) + '%');
}

/**
 * O título cresce e nada mais muda (dono, 31/12/2026: "Eu pedi para mudar o tamanho da fonte apenas em REGRA SIMPLES DE TRES. Os outros NAO!").
 * Ele começa ocupando as duas pautas de antes; ganha uma pauta de ar, ou a segunda linha se for comprido, só enquanto `igual()` disser que o
 * resto da folha continua como estava. Comprido: duas linhas no tamanho cheio; só diminui se elas não couberem. Na folha baixa, diminui até caber.
 */
function acertaTitulo(h: HTMLElement, Hf: number, igual: () => boolean) {
  h.style.fontSize = ''; h.classList.remove('fo-duas-l', 'fo-justo');
  const cabe = h.clientWidth, tem = h.scrollWidth, z = tem > cabe ? Math.max(24, Math.floor(parseFloat(getComputedStyle(h).fontSize) * cabe / tem * 2) / 2) : 0;
  const poe = (duas: boolean, justo: boolean) => { h.classList.toggle('fo-duas-l', duas); h.classList.toggle('fo-justo', justo); h.style.fontSize = z && !duas ? z + 'px' : ''; };
  poe(false, Hf >= 810);
  if (Hf < 810) return;
  igual(); // a medida de partida
  for (const [duas, justo] of z ? [[true, false], [true, true], [false, false]] : [[false, false]]) { poe(duas, justo); if (igual()) return; }
  poe(false, true);
}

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
      if (!f?.querySelector('.fo-figura')) acertaTitulo(h, Hf, () => !f || f.scrollHeight <= f.clientHeight + 1); // com desenho, quem acerta é a Figura
      medeRisco(h);
    });
    // janela baixa: se a folha da direita passa por uma ou duas linhas, os passos do exemplo cedem a sobra que têm em cima e embaixo; a letra não muda
    raiz.current?.querySelectorAll<HTMLElement>('.fo-dir').forEach((d) => {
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
  const [t, setT] = useState<{ W: number; H: number; s: number } | null>(null);
  const gira = podeGirar(f), pe = temCena(f) ? PE_CENA : 0, alvo = (f as FigViva).ang || 0;
  const [ang, setAng] = useState(alvo);
  useLayoutEffect(() => {
    const fe = ref.current, fo = fe?.closest<HTMLElement>('.fo-folha');
    if (!fe || !fo) return;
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
      let antes: typeof o | null = null; // o desenho não muda de tamanho nem passa do pé por causa do título
      acertaTitulo(h1, M.Hf, () => { o = mede(); antes ??= o; return o.H === antes.H && Math.abs(o.s - antes.s) < 0.001 && (o.H * o.s <= o.livre || o.livre === antes.livre); });
      o = mede(); medeRisco(h1);
    }
    const { H, s } = o;
    const W = larga / s; setT((a) => (a && a.W === W && a.H === H && a.s === s ? a : { W, H, s }));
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
    <div className={kf('figura', c)} ref={ref} style={t ? { height: (M.m < 1 ? Math.ceil(t.H * t.s / 30) * 30 : t.H) + pe, ['--ff' as string]: 1 / (t.s * M.k) } : { height: 90 }}>
      {t && pe > 0 && <FiguraCena key={(f as FigPronta).cena} f={f as FigPronta} W={t.W} H={t.H} s={t.s} />}
      {t && !pe && (
        <svg ref={svg} className={gira ? 'fo-gira' : undefined} width={t.W * t.s} height={t.H * t.s} viewBox={`0 0 ${t.W} ${t.H}`} role={gira ? 'group' : 'img'} aria-label={descricaoDaFigura(f)}
          onPointerDown={gira ? (e) => { e.currentTarget.setPointerCapture(e.pointerId); vira(e); } : undefined} onPointerMove={gira ? (e) => { if (e.buttons) vira(e); } : undefined}>
          <g dangerouslySetInnerHTML={{ __html: svgDaFigura(f, t.W, t.H, gira ? ang : undefined) }} />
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
