/**
 * O CADERNO da revisão: a capa num tom suave da matéria, as duas folhas pautadas, as três argolas e as abas da direita.
 * Desenho aprovado pelo dono em 22/12/2026 (`rev-fichario-organizado`; medidas em ORGANIZACAO.md e estilo/folha.css).
 * O livro inteiro é desenhado numa medida só (linha de 30px) e encolhe ou cresce por igual para caber na janela (`zoom`):
 * a arrumação das folhas é a mesma em qualquer computador.
 */
import { useEffect, useLayoutEffect, useRef, useState, type MouseEvent, type ReactNode } from 'react';
import { podeGirar, svgDaFigura, alturaDaFigura, descricaoDaFigura, medidasDoCiclo } from './figura';
import type { ExemploFolha, FigFolha, FigViva } from '../../../logica/folha';
import { reduz } from '../comum';
import { htmlFolha } from './html';
import { assiste, type Sessao } from './assistir';

/** nomes de classe da folha: todos levam o prefixo fo- */
export const kf = (...n: (string | false | null | undefined)[]): string => n.filter(Boolean).map((x) => (x as string).split(' ').filter(Boolean).map((y) => 'fo-' + y).join(' ')).join(' ');

export const IcSeta = () => <svg viewBox="0 0 8 13" aria-hidden="true"><path d="M1.5 1.5l5 5-5 5" /></svg>;

/** um pedaço de texto da folha (marcas de logica/folha.ts) */
export function T({ t, mao, faixas, toks, c, tag: Tag = 'span', ...resto }: { t: string; mao?: boolean; faixas?: [number, number][]; toks?: string[]; c?: string; tag?: 'span' | 'p' | 'div' | 'b' | 'td' | 'th' | 'h1' | 'h2' } & Record<string, unknown>) {
  return <Tag className={c ? kf(c) : undefined} dangerouslySetInnerHTML={{ __html: htmlFolha(t, { mao, faixas, toks }) }} {...resto} />;
}

/* ---------- a mesa ---------- */
const TOPO = 56, MARGEM = 28, PE = 30, LADO = 32, ABAS = 62, FOLHA_W = 668, FOLHA_H = 700, ZOOM_MAX = 1.25;
export interface Mesa { k: number; Wf: number; Hf: number; vez: number }
/** a escala do livro e o tamanho da folha, na medida em que ela é desenhada. A folha estreita (668) quebra mais linhas e precisa de
 *  772 de altura; a de 700 só serve com 819 de largura. As abas crescem com o livro, e o lugar delas também */
export function medidasDaMesa(w: number, h: number): Omit<Mesa, 'vez'> {
  const W = Math.max(600, w - LADO - Math.max(ABAS, (w - LADO) * ABAS / (2 * FOLHA_W + ABAS))), H = Math.max(380, h - TOPO - MARGEM - PE);
  const k = Math.min(ZOOM_MAX, Math.max(Math.min(W / 2 / FOLHA_W, H / 772), Math.min(W / 2 / 819, H / FOLHA_H)));
  return { k, Wf: Math.floor(W / 2 / k), Hf: Math.floor(H / k) };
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
  // título comprido: a letra diminui até caber na linha
  useLayoutEffect(() => {
    raiz.current?.querySelectorAll<HTMLElement>('h1').forEach((h) => {
      h.style.fontSize = '';
      const cabe = h.clientWidth, tem = h.scrollWidth;
      if (tem > cabe) h.style.fontSize = Math.max(24, Math.floor(36 * cabe / tem * 2) / 2) + 'px';
    });
  });
  const ys = [100, Hf / 2, Hf - 100];
  return (
    <div className="fo-mesa">
      <div className={kf('fich', Hf < 725 && 'baixa')} ref={raiz} onClick={aoClicar} style={{ ['--Wf' as string]: Wf + 'px', ['--H' as string]: Hf + 'px', width: 2 * Wf + 1, height: Hf, zoom: k }}>
        <div className="fo-capa" />
        <section className="fo-folha fo-esq">{esq}</section><i className="fo-fio" /><section className="fo-folha fo-dir">{dir}</section>
        <svg className="fo-argolas" viewBox={`0 0 72 ${Hf}`} aria-hidden="true">
          {ys.map((y) => (
            <g key={y}>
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
 * andando pela circunferência ao abrir a folha, e o aluno pode arrastá-lo (ou usar as setas do teclado).
 */
export function Figura({ f, M, c }: { f: FigFolha; M: Mesa; /** classe a mais */ c?: string }) {
  const ref = useRef<HTMLDivElement>(null), svg = useRef<SVGSVGElement>(null);
  const [t, setT] = useState<{ W: number; H: number } | null>(null);
  const gira = podeGirar(f), alvo = (f as FigViva).ang || 0;
  const [ang, setAng] = useState(alvo);
  useLayoutEffect(() => {
    const fe = ref.current, fo = fe?.closest<HTMLElement>('.fo-folha');
    if (!fe || !fo) return;
    const resto = ([...fo.children] as HTMLElement[]).filter((e) => e !== fe && fe.compareDocumentPosition(e) & 4)
      .reduce((a, e) => a + e.offsetHeight + (e.classList.contains('fo-sec') ? 30 : 0), 0);
    const H = Math.max(90, alturaDaFigura(f, fo.clientHeight - fe.offsetTop - resto - 10)), W = fe.clientWidth;
    setT((a) => (a && a.W === W && a.H === H ? a : { W, H }));
  }, [f, M]);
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
    <div className={kf('figura', c)} ref={ref} style={t ? { height: t.H } : { height: 90 }}>
      {t && (
        <svg ref={svg} className={gira ? 'fo-gira' : undefined} width={t.W} height={t.H} viewBox={`0 0 ${t.W} ${t.H}`} role={gira ? 'group' : 'img'} aria-label={descricaoDaFigura(f)}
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
 *  "Assistir" (no título da parte) faz os passos entrarem um de cada vez, com os números andando de uma linha para a outra. */
export function Exemplo({ e, toks, M }: { e: ExemploFolha; toks?: string[]; M: Mesa }) {
  const ref = useRef<HTMLOListElement>(null), cx = useRef<HTMLDivElement>(null), ses = useRef<Sessao | null>(null);
  const [toca, setToca] = useState(false);
  const para = () => { ses.current?.para(); ses.current = null; setToca(false); };
  useLayoutEffect(() => {
    // a pergunta ocupa meia pauta em cima, meia embaixo e um número inteiro de linhas no meio
    const q = ref.current?.previousElementSibling as HTMLElement | null;
    if (q) { q.style.height = ''; q.style.height = Math.max(1, Math.round((q.offsetHeight - 15) / 30 + .3)) * 30 + 15 + 'px'; }
    ref.current?.querySelectorAll('li').forEach((l) => {
      const alt = Math.max((l.children[1] as HTMLElement).offsetHeight, (l.children[2] as HTMLElement).offsetHeight);
      l.style.height = alt > 62 ? Math.ceil(alt / 30) * 30 + 'px' : '';
    });
    return () => { ses.current?.para(); ses.current = null; setToca(false); };
  }, [e, M]);
  // enquanto toca: Esc mostra tudo (sem sair do livro), e ligar "reduzir movimento" para a animação
  useEffect(() => {
    if (!toca) return;
    const esc = (ev: KeyboardEvent) => { if (ev.key === 'Escape') { ev.preventDefault(); para(); } };
    const mq = matchMedia('(prefers-reduced-motion: reduce)'), menos = () => { if (mq.matches) para(); };
    addEventListener('keydown', esc, true); mq.addEventListener('change', menos);
    return () => { removeEventListener('keydown', esc, true); mq.removeEventListener('change', menos); };
  }, [toca]);
  const clica = () => { if (toca) { para(); return; } if (!cx.current) return; setToca(true); ses.current = assiste(cx.current, e.passos, () => { ses.current = null; setToca(false); }); };
  return (
    <>
      <div className="fo-ex-t"><h2>Exemplo</h2>
        {!reduz() && <button type="button" className="fo-bt-ver" onClick={clica} aria-label={toca ? 'Mostrar tudo do exemplo' : 'Assistir ao exemplo'}>{toca ? <svg viewBox="0 0 12 12" aria-hidden="true"><path d="M1.6 1.2v9.6L8 6zM8.6 1.2h2v9.6h-2z" /></svg> : <svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2.6 1.2v9.6L10.6 6z" /></svg>}{toca ? 'Mostrar tudo' : 'Assistir'}</button>}
      </div>
      <div className="fo-ex" ref={cx}>
        <T tag="div" c="q" t={e.p} toks={toks} />
        <ol ref={ref}>{e.passos.map((p, i) => <li key={i}><i>{i + 1}</i><T t={p.faz} toks={toks} /><T tag="div" c="conta" t={p.conta} mao /></li>)}</ol>
      </div>
    </>
  );
}
