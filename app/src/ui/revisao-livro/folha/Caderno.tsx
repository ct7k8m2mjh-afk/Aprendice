/**
 * O CADERNO da revisão: a capa num tom suave da matéria, as duas folhas pautadas, as três argolas e as abas da direita.
 * Desenho aprovado pelo dono em 22/12/2026 (`rev-fichario-organizado`; medidas em ORGANIZACAO.md e estilo/folha.css).
 * O livro inteiro é desenhado numa medida só (linha de 30px) e encolhe ou cresce por igual para caber na janela (`zoom`):
 * a arrumação das folhas é a mesma em qualquer computador.
 */
import { useEffect, useLayoutEffect, useRef, useState, type MouseEvent, type ReactNode } from 'react';
import { podeGirar, svgDaFigura, alturaDaFigura, descricaoDaFigura, LARGURA_PRONTA, medidasDoCiclo } from './figura';
import { parteTitulo, PEQUENA, sobePe, type ExemploFolha, type FigFolha, type FigPronta, type FigViva } from '../../../logica/folha';
import { reduz } from '../comum';
import { htmlFolha } from './html';
import { abreTocador, temMovimento, type EstadoToca, type Tocador } from './assistir';
import { FiguraCena, PE_CENA, temCena } from './FiguraCena';
import { soltaVez, tomaVez } from './vez';
import { abreConta, abreRegra, alinhaIguais, assenta, cartao, fecha, fechaTabelas, reparte, tintaDe, tiraCartao, tocaNaTabela } from './pauta';
import { acertaTitulo } from './titulo';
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

/** "bijetora" na cursiva: os pingos do i e do j, colados, parecem um trema; o i antes do j ganha um respiro */
const ij = (x: string) => x.split(/(?<=[^i])(?=ij)|(?<=i)(?=j)/);
/**
 * O título da página: a letra dos títulos em cima e a cursiva do nome da matéria, grande, embaixo ("Cursiva grande", dono, 01/01/2027). Quem parte é
 * `parteTitulo`; tamanho, lugar e risco, em titulo.ts. Dentro da cursiva, a palavra de ligação fica na letra reta, pequena.
 */
export function Titulo({ t, toks }: { t: string; toks?: string[] }) {
  const [a, b] = parteTitulo(t), g: { liga: boolean; v: string }[] = [];
  for (const w of b.split(' ')) { const liga = a !== '' && PEQUENA.test(w), u = g[g.length - 1]; if (u && u.liga === liga) u.v += ' ' + w; else g.push({ liga, v: w }); }
  return (
    <h1 className={kf('tit')}>
      {a && <><T t={a} toks={toks} c="tr" />{' '}</>}
      <span className="fo-tc">{g.map((y, i) => <span key={i} className={y.liga ? 'fo-tl' : undefined}>{i > 0 && ' '}{y.liga ? <T t={y.v} toks={toks} /> : ij(y.v).map((z, j, v) => <T key={j} t={z} toks={toks} c={j < v.length - 1 && z.endsWith('i') ? 'ti' : undefined} />)}</span>)}</span>
    </h1>
  );
}

/** o nome escrito em cima de uma linha (de medida, de seta, de lado): a distância dele até ela, para continuar no mesmo lugar dela quando o desenho cresce */
type Apoio = [number, number] | null;
function apoiosDe(svg: SVGElement): { a: Apoio[]; /** a distância do meio de cada nome até a linha que o toca; Infinity se nenhuma toca */ toca: number[] } {
  const nomes = [...svg.querySelectorAll('text')].map((t) => {
    const b = t.getBBox(), f = parseFloat(getComputedStyle(t).fontSize), x = +(t.getAttribute('x') || 0), y = +(t.getAttribute('y') || 0), m = t.getCTM();
    return { x, y, m, cx: b.x + b.width / 2, cy: y - f * 0.26, rx: Math.max(3, b.width * 0.2), ry: f * 0.34, bx: b.width / 2, by: f * 0.3, d: Infinity, a: null as Apoio, toca: Infinity };
  });
  svg.querySelectorAll<SVGGeometryElement>('line,path,polyline,polygon,rect,circle,ellipse').forEach((g) => {
    const c = getComputedStyle(g), m = g.getCTM(); if (c.stroke === 'none' || !m || g.closest('defs,clipPath,mask,marker,symbol')) return;
    const total = g.getTotalLength(), b = g.getBBox(), meia = (parseFloat(c.strokeWidth) || 1) / 2 + 1;
    const perto = nomes.filter((n) => { if (!n.m || n.m.b) return false; const q = new DOMPoint(n.cx, n.cy).matrixTransform(m.inverse().multiply(n.m)); const w = Math.max(n.bx, n.rx) + meia, h = n.ry + meia; return q.x > b.x - w && q.x < b.x + b.width + w && q.y > b.y - h && q.y < b.y + b.height + h; });
    // longe de todos os nomes, anda de uma vez o que falta para chegar perto de um (o ponto não se afasta mais do que o tanto de linha andado): sem
    // isso, um desenho de linha comprida segurava a página quase um segundo ao abrir
    const voltas = perto.map((n) => { const z = n.m!.inverse(), u = z.multiply(m); return { n, z, passo: Math.hypot(u.a, u.b, u.c, u.d) }; });
    if (perto.length) for (let i = 0; i <= total;) {
      const p = g.getPointAtLength(i).matrixTransform(m); let livre = Infinity;
      for (const { n, z, passo } of voltas) {
        const q = p.matrixTransform(z), dx = q.x - n.cx, dy = q.y - n.cy, d = Math.hypot(dx, dy);
        if (Math.abs(dx) < n.bx + meia && Math.abs(dy) < n.by + meia) n.toca = Math.min(n.toca, d);
        if (Math.abs(dx) <= n.rx && Math.abs(dy) <= n.ry && d < n.d) { n.d = d; n.a = [q.x - n.x, q.y - n.y]; }
        livre = Math.min(livre, Math.hypot(Math.max(0, Math.abs(dx) - Math.max(n.bx + meia, n.rx)), Math.max(0, Math.abs(dy) - Math.max(n.by + meia, n.ry))) / passo);
      }
      i += 1.5 * Math.max(1, Math.floor(livre / 1.5)); // sempre nos mesmos pontos de 1,5 em 1,5
    }
  });
  return { a: nomes.map((n) => n.a), toca: nomes.map((n) => n.toca) };
}
/** o desenho cresceu `g` vezes e a letra não (dono, 31/12/2026: "Os outros NAO!"): cada texto encolhe o mesmo tanto em volta do ponto em que se apoia */
const letraIgual = (svg: string, g: number, apoios: Apoio[] = []) => { let i = -1; return Math.abs(g - 1) < 0.001 ? svg : svg.replace(/<text\b[^>]*>[\s\S]*?<\/text>/g, (t) => {
  const a = apoios[++i] || [0, 0], x = +(/ x="([-\d.]+)"/.exec(t)?.[1] || 0) + a[0], y = +(/ y="([-\d.]+)"/.exec(t)?.[1] || 0) + a[1];
  return `<g transform="translate(${x} ${y}) scale(${(1 / g).toFixed(4)}) translate(${-x} ${-y})">${t}</g>`;
}); };
/** textos escritos como um só ("log" e o 2 da base, 2 e o expoente): com a letra parada e o desenho crescendo, eles se separariam */
const colados = (ts: SVGTextElement[]) => { const b = ts.map((t) => t.getBBox()); return b.some((p, i) => b.slice(0, i).some((q) => {
  const h = Math.min(p.height, q.height), vao = Math.max(p.x, q.x) - Math.min(p.x + p.width, q.x + q.width), junto = Math.min(p.y + p.height, q.y + q.height) - Math.max(p.y, q.y);
  return Math.abs(vao) < 0.35 * h && junto > 0.4 * h;
})); };
/** até onde vai o que está desenhado na figura pronta, na medida dela (sem a beirada vazia, ela pode crescer mais), e se algum nome encosta em outro */
function beirada(fe: HTMLElement, f: FigPronta, H: number, /** a escala em que ela vai sair */ s: number, g = 1, apoios?: Apoio[]) {
  const v = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  v.setAttribute('style', 'position:absolute;visibility:hidden;width:668px;height:10px'); v.innerHTML = `<g>${letraIgual(svgDaFigura(f, LARGURA_PRONTA, H), g, apoios)}</g>`; fe.append(v);
  const b = (v.firstElementChild as SVGGElement).getBBox(), z = (v.getBoundingClientRect().width / 668 || 1) / s, nomes = [...v.querySelectorAll('text')], ts = nomes.map((t) => t.getBoundingClientRect()), colado = g === 1 && colados(nomes);
  const junto = ts.reduce((n, a, i) => n + ts.slice(i + 1).filter((c) => Math.min(a.right, c.right) - Math.max(a.left, c.left) > 2.5 * z && Math.min(a.bottom, c.bottom) - Math.max(a.top, c.top) > 8 * z).length, 0);
  const fs = [...v.querySelectorAll('circle,rect')].filter((e) => !e.closest('defs,clipPath,mask,marker,symbol')).map((e) => e.getBoundingClientRect()), z1 = z * s; let folga = Infinity;
  fs.forEach((a, i) => fs.slice(i + 1).forEach((c) => { const d = Math.hypot(Math.max(0, a.left - c.right, c.left - a.right), Math.max(0, a.top - c.bottom, c.top - a.bottom)) / z1; if (d > 0.5) folga = Math.min(folga, d); }));
  v.remove(); let ap: ReturnType<typeof apoiosDe> | undefined;
  return { /** onde cada nome que corta uma linha se prende a ela */ linhas: () => { if (!ap) { fe.append(v); ap = apoiosDe(v); v.remove(); } return ap; }, larg: 2 * Math.max(LARGURA_PRONTA / 2 - b.x, b.x + b.width - LARGURA_PRONTA / 2) + 36, w: b.width, h: b.height, /** quanto passa por cima ou por baixo da altura dela */ passa: Math.max(0, -b.y, b.y + b.height - H), /** o vazio em cima */ topo: b.y, junto, colado, /** o menor vão entre duas formas */ folga };
}
/** quantos nomes o desenho tem nesta altura: a versão baixa de alguns perde a frase de explicação, e não pode entrar no lugar da inteira */
const nomes = (f: FigFolha, H: number) => (f.tipo === 'svg' ? (f as FigPronta).svgs.find((x) => x.alt === H)?.svg.split('<text').length || 0 : 0);
/** quanto o desenho pode passar do tamanho que já tinha */
const CRESCE = 1.4;

/** a letra da regra, do tamanho que cabe. A Figura chama antes de medir: a altura da regra decide o espaço do título e do desenho */
function acertaRegra(r: HTMLElement) {
  // a regra à mão é a maior letra da página: só diminui quando não cabe na linha
  r.querySelectorAll<HTMLElement>('.fo-regra .fo-g').forEach((g) => {
    g.style.fontSize = '';
    for (let d = 54; d >= 36; d -= 2) { g.style.fontSize = d + 'px'; if (g.scrollWidth <= g.clientWidth) return; }
    g.style.fontSize = '';
  });
  // a regra em tabela é a maior conta da folha (dono, 28/12/2026); a letra só diminui quando a linha não cabe
  r.querySelectorAll<HTMLElement>('.fo-regra.fo-quadro').forEach((q) => {
    const t = q.querySelector('table'); if (!t) return;
    const txt = q.classList.contains('fo-txt'); // a regra ocupa duas pautas por linha
    for (let d = txt ? 54 : 50; d >= (txt ? 24 : 30); d -= 2) { q.style.setProperty('--rt', d + 'px'); t.style.width = 'auto'; const ok = t.offsetWidth <= q.clientWidth; t.style.width = ''; if (ok) return; }
  });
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
    raiz.current?.querySelectorAll<HTMLElement>('h1.fo-tit').forEach((h) => {
      const f = h.closest<HTMLElement>('.fo-folha');
      if (!f?.querySelector('.fo-figura')) acertaTitulo(h, k, () => (!f || f.scrollHeight <= f.clientHeight + 1 ? 1 : 0)); // com desenho, quem acerta é a Figura
    });
    if (raiz.current) acertaRegra(raiz.current);
    raiz.current?.querySelectorAll<HTMLElement>('.fo-dir').forEach((d) => reparte(d, k));
    raiz.current?.querySelectorAll<HTMLElement>('.fo-folha').forEach((f) => { assenta(f, k); fecha(f, k); });
  });
  const ys = [100 / M.m, Hf / 2, Hf - 100 / M.m];
  return (
    <div className="fo-mesa">
      <div className={kf('fich', 'prio', Hf < 810 && 'curta', Hf < 725 && 'baixa')} ref={raiz} onClick={aoClicar} style={{ ['--Wf' as string]: Wf + 'px', ['--H' as string]: Hf + 'px', width: 2 * Wf + 1, height: Hf, zoom: k, ['--k' as string]: k, ['--m' as string]: M.m, ['--sobe-pe' as string]: sobePe(Hf, Hf < 725 ? 8 : 14) + 'px' }}>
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

/** o vazio que o desenho tem em cima e embaixo, na medida da folha (negativo: passa da própria altura) */
function vazioDaFigura(fe: HTMLElement, f: FigFolha, H: number, s: number) {
  const v = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), W = fe.clientWidth / s;
  v.setAttribute('style', `position:absolute;visibility:hidden;width:${W}px;height:${H}px`); v.innerHTML = `<g>${svgDaFigura(f, W, H)}</g>`; fe.append(v);
  const b = (v.firstElementChild as SVGGElement).getBBox(); v.remove();
  return { cima: b.y * s, baixo: (H - b.y - b.height) * s };
}

/* ---------- a figura ---------- */
/**
 * A figura ocupa um número inteiro de pautas, no espaço que o resto da folha deixa. No ciclo com `gira`, o ponto P chega
 * andando pela circunferência ao abrir a folha, e o aluno pode arrastá-lo (ou usar as setas do teclado). A figura com cena
 * (FiguraCena) guarda uma pauta no pé para a frase e os botões; nenhuma outra muda de altura.
 */
export function Figura({ f, M, c }: { f: FigFolha; M: Mesa; /** classe a mais */ c?: string }) {
  const ref = useRef<HTMLDivElement>(null), svg = useRef<SVGSVGElement>(null);
  const [t, setT] = useState<{ W: number; H: number; s: number; /** quanto cresceu além do tamanho de sempre */ g: number; /** beirada vazia que não cabe na folha */ corta: number; apoios: Apoio[] } | null>(null);
  const gira = podeGirar(f), pe = temCena(f) ? PE_CENA : 0, alvo = (f as FigViva).ang || 0;
  const [ang, setAng] = useState(alvo);
  useLayoutEffect(() => {
    const fe = ref.current, fo = fe?.closest<HTMLElement>('.fo-folha');
    if (!fe || !fo) return;
    // a folha anterior usa os mesmos elementos: nada do que foi medido nela fica
    fo.querySelectorAll<HTMLElement>('.fo-regra,.fo-regra *,p,.fo-sec,table').forEach((e) => { e.style.top = e.style.height = e.style.marginTop = e.style.marginBottom = ''; delete e.dataset.solta; });
    fe.style.removeProperty('--ff');
    const regra = fo.querySelector<HTMLElement>('.fo-regra'); regra?.classList.remove('fo-folga', 'fo-cab', 'fo-aberta', 'fo-nota'); if (regra) tiraCartao(regra);
    acertaRegra(fo);
    const resto = ([...fo.children] as HTMLElement[]).filter((e) => e !== fe && fe.compareDocumentPosition(e) & 4)
      .reduce((a, e) => a + e.offsetHeight + (e.classList.contains('fo-sec') ? 30 : 0), 0);
    const larga = fe.clientWidth;
    let piso = 1; // o menor tamanho do desenho; só desce (até 0,8) quando nem a tabela mais justa abre lugar para ele
    /** o desenho que cabe no espaço livre (só a conta, sem mexer na página) */
    const tamanho = (livre: number) => {
      let s = 1, H = Math.max(90, alturaDaFigura(f, livre));
      if (M.m < 1) { // a pauta encolheu, o desenho não: na tela ele fica do tamanho de sempre, ou o maior que couber
        const cabe = Math.floor(livre / 30) * 30, alts = f.tipo === 'svg' ? (f as FigPronta).svgs.map((x) => x.alt) : [H], ate = Math.min(larga / 668, 1.06 / M.m);
        const servem = alts.filter((a) => a * piso <= cabe), o = (servem.length ? servem : [Math.min(...alts)]).map((alt) => ({ alt, s: Math.max(piso, Math.min(ate, cabe / alt)) })).sort((a, b) => b.s * b.alt - a.s * a.alt || b.alt - a.alt)[0]; H = o.alt; s = o.s;
      } else if (piso < 1) s = Math.max(piso, Math.min(1, Math.floor(livre / 30) * 30 / H));
      return { H, s, livre };
    };
    const mede = () => {
      fechaTabelas(fo, M.k);
      // a fórmula alta (fração dentro de fração, matriz) ocupa as linhas de que precisa
      fo.querySelectorAll<HTMLElement>('.fo-regra .fo-g').forEach((g) => { g.style.height = ''; g.style.height = Math.ceil(g.offsetHeight / 30 - 0.1) * 30 + 'px'; });
      fe.style.marginTop = ''; const d = (((fe.offsetTop - 2) % 30) + 30) % 30; // o desenho começa na linha seguinte à da regra
      if (d > 1.6 && d < 28.4 && !fe.classList.contains('fo-topo0')) fe.style.marginTop = (d <= 10 ? 30 - d : 60 - d) + 'px';
      return tamanho(fo.clientHeight - fe.offsetTop - resto - 10 - pe);
    };
    type Medida = ReturnType<typeof mede>;
    let o!: Medida, corta = 0, ref0: Medida | null = null, jeito = '';
    /** arruma a folha com o título do tamanho que ele está, e devolve o tamanho do desenho */
    const h1 = fo.querySelector<HTMLElement>('h1.fo-tit'), pegas = new Map<number, boolean>(), livres = new Map<number, number>(), vazios = new Map<string, ReturnType<typeof vazioDaFigura>>(), vazio = (H: number, s: number) => { const c = H + '|' + s; let v = vazios.get(c); if (!v) vazios.set(c, v = vazioDaFigura(fe, f, H, s)); return v; };
    // o que se mede na tabela (onde ela encosta, de que linha livre precisa) é igual com qualquer título: mede uma vez só. Cada medida refaz o estilo da folha
    let sei: { cab: boolean; aberta: boolean; nota: boolean; justo: boolean; toca?: boolean } | null = null, solta0 = true;
    const firma = () => { if (solta0) { assenta(fo, M.k); solta0 = false; } };
    const abre = () => {
      if (!regra) return; const tem = (c: string) => regra.classList.contains(c);
      if (!sei) { abreRegra(regra, M.k, 0.5); const justo = tem('fo-nota'); abreRegra(regra, M.k); sei = { cab: tem('fo-cab'), aberta: tem('fo-aberta'), nota: tem('fo-nota'), justo }; }
      regra.classList.toggle('fo-cab', sei.cab); regra.classList.toggle('fo-aberta', sei.aberta); regra.classList.toggle('fo-nota', sei.nota);
    };
    const arruma = () => {
    regra?.classList.remove('fo-folga', 'fo-cab', 'fo-aberta', 'fo-nota'); if (regra) tiraCartao(regra);
    piso = 1; let aperta = false; fe.style.marginTop = ''; corta = 0; firma(); abre();
    o = mede();
    if (regra && sei?.nota) { // a linha antes da nota não pode encolher o desenho: sem encostar, ela sai
      if (!sei.justo) { const com = o; regra.classList.remove('fo-nota'); o = mede(); if (com.H * com.s > o.H * o.s * 0.97) { regra.classList.add('fo-nota'); o = mede(); } }
    }
    // corta: a beirada vazia do desenho que passaria do pé da folha
    const naoCabe = (x: Medida) => x.livre < x.H * x.s - 0.5;
    /** o desenho do tamanho de `a` usa o vazio que já existe em volta dele: sobe até duas linhas, e a beirada vazia de baixo não conta */
    const encaixa = (a: Medida) => {
      const v = vazio(a.H, a.s), ant = fe.previousElementSibling as HTMLElement | null, y = fe.offsetTop, vao = y - (ant ? ant.offsetTop + ant.offsetHeight : 0) + v.cima - (pe ? 14 : 0); // na cena, um quadro sobe até 13 acima do último
      const sobra = fo.clientHeight - resto - y - a.H * a.s - pe + (pe ? 0 : v.baixo), cima = fe.classList.contains('fo-topo0') ? undefined : [0, 30, 60].find((c) => (!c || vao - c >= 22) && sobra + c >= (pe ? 4 : 12));
      if (cima === undefined) return false;
      fe.style.marginTop = (parseFloat(getComputedStyle(fe).marginTop) || 0) - cima + 'px'; corta = Math.max(0, y - cima + Math.ceil(a.H * a.s / 30) * 30 + pe - (fo.clientHeight - resto)); o = { ...a, livre: a.H * a.s }; return true;
    };
    if (regra?.classList.contains('fo-quadro')) { // uma linha vazia entre as linhas da tabela: sempre que elas se tocariam, e nas outras se o desenho continuar grande
      const cab = regra.classList.contains('fo-cab'); if (cab) { regra.classList.remove('fo-cab'); o = mede(); } // o tamanho de referência é sem linha a mais
      if (sei && sei.toca === undefined) { assenta(fo, M.k); sei.toca = tocaNaTabela(regra, M.k); }
      const a = o, toca = !!sei?.toca || cab; regra.classList.add('fo-folga'); regra.classList.toggle('fo-cab', cab); o = mede();
      if ((o.H * o.s < a.H * a.s - 0.5 || naoCabe(o)) && !encaixa(a) && (naoCabe(o) || o.H * o.s < a.H * a.s * 0.9)) { // folha cheia
        const solta = o, dobro = regra.matches('.fo-dobro,.fo-nome'); let deu = false;
        // a altura de linha que a tabela sempre teve (42 na de destaque grande, 34 na outra), ou mais alta se o desenho continuar grande
        for (piso of [1, 0.8]) if (!deu) for (const [la, min] of [...(regra.querySelector('tbody .fo-fr,tbody .fo-mz') ? [[76, 0.9], [70, 0.9], [66, 0.9], [76, 0.8], [70, 0.8]] : []), ...(dobro ? [[46, 0.9], [42, 0], [38, 0], [34, 0]] : [[46, 0.9], [42, 0.9], [38, 0.9], [34, 0]])]) { // cada altura de linha é medida uma vez: a tabela é a mesma com qualquer título, e o espaço livre muda só com a altura dele
          if (pegas.get(la)) continue;
          const tit = h1?.offsetHeight || 0, ja = livres.get(la); if (ja !== undefined) { const x = tamanho(ja - tit); if (x.H * x.s < a.H * a.s * min) continue; }
          solta0 = true; const pega = cartao(regra, la, M.k, pegas.get(la)); pegas.set(la, pega); if (pega) continue;
          o = mede(); livres.set(la, o.livre + tit); if (o.H * o.s >= a.H * a.s * min && (!naoCabe(o) || encaixa(o))) { deu = true; break; }
        }
        if (!deu) { piso = 1; // nenhum cartão serve: a folga, se ela couber; senão as linhas juntas
          tiraCartao(regra); regra.classList.remove('fo-folga'); firma(); abre(); const folga = toca && !naoCabe(solta); regra.classList.toggle('fo-folga', folga); o = mede(); aperta = toca && !folga;
        }
      }
    }
    if (naoCabe(o) && !encaixa(o)) { piso = 0.8; o = mede(); }
    // o título cresceu: antes de diminuir, o desenho usa o vazio em volta dele
    if (ref0 && o.H * o.s < ref0.H * ref0.s * 0.995) encaixa(ref0);
    if (ref0 && o.H * o.s < ref0.H * ref0.s * 0.9) { const p = o; piso = 0.8; o = mede(); if (naoCabe(o) || o.H * o.s <= p.H * p.s) { piso = 1; o = mede(); } }
    ref0 ??= o;
    jeito = (regra?.className || '') + (regra?.classList.contains('fo-justa') ? regra.style.getPropertyValue('--la') : '');
    return naoCabe(o) || aperta ? 0 : o.H * o.s;
    };
    if (h1) acertaTitulo(h1, M.k, arruma, () => jeito); else arruma();
    // o desenho usa as linhas que sobraram no pé; a letra de dentro continua do mesmo tamanho na tela (--ff). A cena fica como está
    const s0 = o.s; let apoios: Apoio[] = [];
    if (!pe && !corta && f.tipo === 'svg' && !fe.classList.contains('fo-topo0') && !(f as FigPronta).svgs.some((x) => x.svg.includes('t-raiz'))) { // a raiz é desenhada em volta do número: separada dele, não cresce
      const cabe = Math.floor(o.livre / 30) * 30; fe.style.setProperty('--ff', String(1 / (s0 * M.k))); // a letra, do tamanho que vai sair
      const n0 = nomes(f, o.H), de = beirada(fe, f as FigPronta, o.H, o.s); let area = de.w * de.h * o.s * o.s * 1.01;
      const l0 = de.colado ? null : de.linhas();
      if (!de.colado) for (const { alt } of (f as FigPronta).svgs) {
        const b = beirada(fe, f as FigPronta, alt, s0), s = Math.min(cabe / alt, larga / b.larg, s0 * CRESCE);
        if (s < s0 || nomes(f, alt) < n0 || b.w * s < de.w * s0 - 1 || b.h * s < de.h * s0 - 1 || b.passa * s > Math.max(6, de.passa * s0) || b.w * b.h * s * s <= area || (b.folga * s < 6 / M.k && b.folga * s < de.folga * s0 * 0.75)) continue;
        const c = beirada(fe, f as FigPronta, alt, s, s / s0, b.linhas().a); if (c.junto > Math.min(de.junto, b.junto) || c.linhas().toca.some((d, i) => !l0!.a[i] && d < (l0!.toca[i] ?? 0) - 1)) continue; // crescer não pode levar um nome para cima de outro nem de uma linha
        apoios = b.linhas().a; area = b.w * b.h * s * s; o = { ...o, H: alt, s };
      }
    }
    if (regra && !fe.classList.contains('fo-topo0')) { // o desenho colado na caixa da regra desce uma linha, se ela sobrar no pé
      const v = vazioDaFigura(fe, f, o.H, o.s), y = fe.offsetTop, caixa = (tintaDe(regra, M.k).baixo - fo.getBoundingClientRect().top) / M.k + 10;
      if (y + v.cima - caixa < 14 && fo.clientHeight - resto - y - o.H * o.s - pe + (pe ? 0 : v.baixo) >= 38) {
        fe.style.marginTop = (parseFloat(getComputedStyle(fe).marginTop) || 0) + 30 + 'px'; corta = Math.max(0, y + 30 + Math.ceil(o.H * o.s / 30) * 30 + pe - (fo.clientHeight - resto));
      }
    }
    const { H, s } = o;
    const W = larga / s, g = s / s0; fe.style.setProperty('--ff', String(g / (s * M.k))); setT((a) => (a && a.W === W && a.H === H && a.s === s && a.g === g && a.corta === corta ? a : { W, H, s, g, corta, apoios }));
  }, [f, M, pe]);
  // atrás do nome escrito em cima de uma linha, a linha abre um vão
  useLayoutEffect(() => {
    const s = svg.current; if (!s || !t || gira) return;
    const { a } = apoiosDe(s); s.querySelectorAll('text').forEach((n, i) => n.classList.toggle('t-corta', !!a[i]));
  }, [f, t, gira]);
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
  const sai = t ? Math.max(0, t.corta - (M.m < 1 || t.s > 1 ? Math.ceil(t.H * t.s / 30) * 30 - t.H * t.s : 0)) : 0; // da beirada que não cabe, o que é do próprio desenho
  return (
    <div className={kf('figura', c)} ref={ref} style={t ? { height: (M.m < 1 || t.s > 1 ? Math.ceil(t.H * t.s / 30) * 30 : t.H) + pe - t.corta, ['--ff' as string]: t.g / (t.s * M.k) } : { height: 90 }}>
      {t && pe > 0 && <FiguraCena key={(f as FigPronta).cena} f={f as FigPronta} W={t.W} H={t.H} s={t.s} />}
      {t && !pe && (
        <svg ref={svg} className={gira ? 'fo-gira' : undefined} width={t.W * t.s} height={t.H * t.s - sai} viewBox={`0 0 ${t.W} ${t.H - sai / t.s}`} role={gira ? 'group' : 'img'} aria-label={descricaoDaFigura(f)}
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
    { // a folha anterior usa os mesmos elementos: o aperto dela (Caderno, janela baixa) sai antes de medir esta
      cx.current?.closest('.fo-dir')?.classList.remove('fo-cheia', 'fo-corrido', 'fo-colado', 'fo-rente', 'fo-junto');
      cx.current?.querySelectorAll<HTMLElement>('.fo-q,.fo-conta,li>span').forEach((x) => { x.style.top = ''; });
      // a resposta é a maior letra, mas cabe na caixa
      const fim = (cx.current?.clientWidth || 0) - 12;
      ref.current?.querySelectorAll<HTMLElement>('u.fo-r').forEach((u) => {
        u.style.fontSize = ''; const c = u.closest<HTMLElement>('.fo-conta')!, dir = () => direita(c);
        for (let t = parseFloat(getComputedStyle(u).fontSize) - 4; t >= 32 && (dir() - cx.current!.getBoundingClientRect().left) / M.k > fim; t -= 4) u.style.fontSize = t + 'px';
      });
    }
    if (ref.current) alinhaIguais(ref.current, M.k);
    ref.current?.querySelectorAll<HTMLElement>('.fo-conta').forEach((c) => abreConta(c, M.k));
    // cada passo ocupa linhas inteiras (matriz e fração dentro de fração não dão conta certa)
    ref.current?.querySelectorAll('li').forEach((l) => {
      l.style.height = ''; l.style.height = Math.max(1, Math.ceil(Math.max((l.children[1] as HTMLElement).offsetHeight, (l.children[2] as HTMLElement).offsetHeight) / 30 - 0.3)) * 30 + 'px';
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
