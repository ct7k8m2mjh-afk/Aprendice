/**
 * FICHÁRIO: as peças da folha (desenho aprovado pelo dono em 21/12/2026; protótipo m2b). Toda linha de texto é um
 * `.lv-l` (Familjen 17px em linha de 32px: a base cai a 22px do alto da linha) e senta numa pauta; alturas e margens são
 * múltiplos de 32px. As peças são funções puras das suas propriedades: a mesma folha pode ser montada fora da tela, para
 * medir (plano.tsx).
 */
import { Fragment, useEffect, useLayoutEffect, useRef, useState, type MouseEvent, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import type { BlocoLicao, TabelaLicao } from '../../../logica/revisaoLivro';
import { Formula, semFracaoUnicode } from '../../Formula';
import { comFracoes } from '../../Fracao';
import { k } from '../comum';
import { arremata, folga, medidas, PA, reduz, todos, type Medidas } from './folga';
import { Html, htmlLicao, htmlMao } from './texto';

/* ---------- ícones (traço fino) ---------- */
export const IcSeta = () => <svg viewBox="0 0 9 16" aria-hidden="true"><path d="M1.5 1.5 8 8l-6.5 6.5" /></svg>;
export const IcCuidado = () => <svg viewBox="0 0 20 19" aria-hidden="true"><path d="M10 1.6 18.6 17H1.4L10 1.6Z" /><path d="M10 7.4v4.6M10 14.4v.2" /></svg>;
export const IcLevar = () => <svg viewBox="0 0 14 14" aria-hidden="true"><path d="M2 12 11.5 2.5M5.2 2.2h6.6v6.6" /></svg>;
export const IcCerto = () => <svg viewBox="0 0 14 14" aria-hidden="true"><path d="M2 7.6 5.6 11 12 3.4" /></svg>;
export const IcErrado = () => <svg viewBox="0 0 14 14" aria-hidden="true"><path d="M3 3l8 8M11 3l-8 8" /></svg>;
export const IcLapis = () => <svg viewBox="0 0 18 18" aria-hidden="true"><path d="M2.5 15.5l.9-3.6L12.6 2.7a1.6 1.6 0 0 1 2.3 0l.4.4a1.6 1.6 0 0 1 0 2.3L6.1 14.6l-3.6.9Z" /><path d="M11.2 4.1l2.7 2.7" /></svg>;
export const IcDuvida = () => <svg viewBox="0 0 18 18" aria-hidden="true"><circle cx="9" cy="9" r="7.2" /><path d="M6.9 7.1a2.2 2.2 0 1 1 3.3 1.9c-.8.5-1.2 1-1.2 1.8M9 13.2v.2" /></svg>;
const IcBaixo = () => <svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2 4l4 4 4-4" /></svg>;
/** o clipe que prende a ficha na folha (vetor, dois tons de metal) */
export const Clipe = () => (
  <svg className="lv-clipe" viewBox="0 0 22 50" aria-hidden="true">
    <path className="lv-k0" d="M5.2 27V36.2A6 6 0 0 0 17.2 36.2V16.5" /><path className="lv-k4" d="M4 25V35A6 6 0 0 0 16 35V8.5A4 4 0 0 0 8 8.5V15" />
    <path className="lv-k2" d="M4 25V35A6 6 0 0 0 16 35V8.5A4 4 0 0 0 8 8.5V15" /><path className="lv-k1" d="M3.5 26V35M15.5 34V9" />
  </svg>
);

/* ---------- a régua da pauta ---------- */
/** uma linha da pauta */
export function L({ c, children, ...resto }: { c?: string; children?: ReactNode } & Record<string, unknown>) {
  return <div className={k('l', c)} {...resto}>{children}</div>;
}
/** uma pauta em branco */
export function V1({ c, ...resto }: { c?: string } & Record<string, unknown>) { return <div className={k('v1', c)} {...resto} />; }
/** texto só para o leitor de tela, na linha da própria pauta */
export const SoLeitor = ({ children }: { children: ReactNode }) => <span className="lv-so-leitor">{children}</span>;
/** o texto da lição numa linha (ou parágrafo) da pauta */
export function LT({ t, c, tag = 'div', span, ...resto }: { t: string; c?: string; tag?: 'div' | 'p'; /** classe do texto dentro da linha */ span?: string } & Record<string, unknown>) {
  const h = htmlLicao(t);
  return <Html tag={tag} c={k('l', c)} h={span ? `<span class="${k(span)}">${h}</span>` : h} {...resto} />;
}

/* ---------- cabeçalho de folha ---------- */
/** Matéria, Capítulo e Tópico, sem data (R8). Duas pautas: na 1.ª, a matéria e o capítulo; na 2.ª, o tópico, na largura
 *  toda. Na janela baixa, uma pauta só, os três lado a lado (o capítulo em cinza, o tópico em tinta; o leitor de tela ouve
 *  "Capítulo:" e "Tópico:"). */
export function Cab({ materia, cap, top, baixa }: { materia: string; cap: string; top: string; baixa: boolean }) {
  if (baixa) {
    return (
      <header className="lv-cab lv-cab-1">
        <div className="lv-cab-c"><L><span className="lv-t-nome">{materia}</span></L></div>
        <div className="lv-cab-c"><L c="rel"><SoLeitor>Capítulo: </SoLeitor><span className="lv-t-val lv-cab-cap">{cap}</span></L></div>
        <div className="lv-cab-c"><L c="rel"><SoLeitor>Tópico: </SoLeitor><span className="lv-t-val">{top}</span></L></div>
      </header>
    );
  }
  return (
    <header className="lv-cab">
      <div className="lv-cab-c"><L><span className="lv-t-nome">{materia}</span></L></div>
      <div className="lv-cab-c"><L><span className="lv-t-rot">Capítulo</span><span className="lv-t-val">{cap}</span></L></div>
      <div className="lv-cab-c lv-cab-larga"><L><span className="lv-t-rot">Tópico</span><span className="lv-t-val">{top}</span></L></div>
    </header>
  );
}

/* ---------- a ficha, presa por um clipe ---------- */
/** O que as fichas e as caixas de apoio precisam saber de fora da folha. */
export interface Ferr {
  /** fichas que já estão na Folha de véspera */
  vesp: ReadonlySet<string>;
  /** "Levar para a véspera" (ou tirar de lá) */
  levar?: (chave: string, botao: HTMLElement) => void;
  /** um tópico da revisão geral (docs/revisao/<m>/geral.json): o título e os pontos, palavra por palavra */
  topico: (id: string) => { titulo: string; pontos: string[] } | null;
}
export function AcaoVespera({ chave, f }: { chave: string; f: Ferr }) {
  const na = f.vesp.has(chave);
  return (
    <button className="lv-acao" type="button" data-livre aria-pressed={na} onClick={(e) => f.levar?.(chave, e.currentTarget)}>
      {na ? <><IcCerto />Na véspera</> : <><IcLevar />Levar para a véspera</>}
    </button>
  );
}
export function TabelaFicha({ t }: { t: TabelaLicao }) {
  return (
    <div className="lv-tab" style={{ ['--cols' as string]: `minmax(72px,auto) repeat(${t.cab.length - 1},minmax(0,1fr))` }}>
      <div className="lv-tab-lin lv-cabz">{t.cab.map((c, i) => <LT key={i} t={c} span="t-eti" />)}</div>
      {t.lin.map((r, j) => (
        <div className="lv-tab-lin" key={j}>{r.map((c, i) => (i ? <Html key={i} tag="div" c="lv-l" h={htmlMao(c)} /> : <LT key={i} t={c} span="t-eti" />))}</div>
      ))}
    </div>
  );
}
/** ficha de fórmulas (ou de valores) de uma parada, com "Levar para a véspera" */
export function FichaForm({ b, chave, f }: { b: BlocoLicao; chave: string; f: Ferr }) {
  const nome = b.formula ? 'Ficha de fórmulas' : 'Ficha de valores';
  return (
    <aside className={k('ficha', f.vesp.has(chave) && 'levada')} data-ficha={chave} aria-label={nome}>
      <Clipe />
      <L c="rel"><span className="lv-t-rot lv-cor">{nome}</span><AcaoVespera chave={chave} f={f} /></L>
      {b.formula && <Html tag="div" c="lv-l lv-f-form" h={htmlMao(b.formula)} />}
      {b.tabela && <TabelaFicha t={b.tabela} />}
    </aside>
  );
}

/* ---------- "Antes você precisa saber" ---------- */
/** Os pontos de um tópico de antes que entram numa caixa. Só os números dos pontos ficam aqui (apoio.ts): o texto vem do
 *  tópico, palavra por palavra. `formulas`: os pontos que são só a fórmula, lado a lado; `lista`: os pontos em frase.
 *  `mais*`: entram depois, só se couberem. `opc`: o tópico inteiro só entra se couber, depois dos outros. */
export interface ItemAntes { id: string; formulas?: number[]; maisFormulas?: number[]; lista?: number[]; maisLista?: number[]; opc?: boolean }

/** Um ponto de tópico (docs/revisao/<m>/geral.json) na pauta: o texto na letra da folha e a fórmula à mão (o desenhador de
 *  fórmulas do site, ui/Formula.tsx). O texto do ponto não muda; na conta à mão:
 *  - "=", "+", "≠" e o "−" entre dois termos ganham um respiro de cada lado, como se escreve no caderno (fora dos expoentes,
 *    dos índices e do texto);
 *  - o índice da raiz ("\\sqrt[n]{a}") sai pequeno, em cima do sinal;
 *  - o traço de cima (a dízima "0,3" com o 3 repetido, o complementar de A, a média de X) é desenhado: a letra à mão não tem
 *    o acento U+0305, e o navegador trocava a letra por outra. */
const FORA_DA_CONTA = /([\^_]\{[^{}]*\}|\\text\{[^{}]*\})/, SINAL = /\\neq|[=+]|(?<=[\w)}])-(?=[\w(\\]|$)/g;
const TRACO = /(?:[^<>&;"]\u0305)+(?![^<]*>)/g;
function Conta({ tex, solta }: { tex: string; /** vem um espaço depois: a letra inclinada não encosta na palavra seguinte */ solta: boolean }) {
  const t = tex.replace(/\\sqrt\[([^\]]*)\]/g, '\\,^{$1}\\sqrt').split(FORA_DA_CONTA).map((y, j) => (j % 2 ? y : y.replace(SINAL, (o) => '\\;' + o + '\\;').replace(/^-/, j ? '\\;-\\;' : '-'))).join('');
  const f = <Formula tex={t} bloco={false} className={'fm-em-linha' + (solta ? ' lv-solta' : '')} />;
  if (!/\\(?:overline|bar)\b/.test(t)) return f;
  return <Html h={renderToStaticMarkup(f).replace(TRACO, (x) => `<span class="lv-sobre${/[A-Z]/.test(x) ? ' lv-alto' : ''}">${x.replace(/\u0305/g, '')}</span>`)} />;
}
export function Mat({ t }: { t: string }) {
  const ps = semFracaoUnicode(t).split('$');
  return <>{ps.map((x, i) => (i % 2 ? <Conta key={i} tex={x} solta={/^\s/.test(ps[i + 1] || '')} /> : <Fragment key={i}>{comFracoes(x)}</Fragment>))}</>;
}

/** um ponto em frase: a conta à mão na frente, se tiver, e a frase ao lado (como os pontos do tópico). Se a frase traz outra
 *  conta, o ponto vai corrido na linha: ao lado de uma conta comprida, a coluna da frase ficava estreita demais */
export function PontoFrase({ p, c }: { p: string; c?: string }) {
  const m = p.match(/^\$([^$]+)\$([^$]+)$/);
  return m
    ? <div className={k('pt-mf', c && c + 'm', /^[:;,.)]/.test(m[2]) && 'cola')}><L><Mat t={`$${m[1]}$`} /></L><p className="lv-l"><Mat t={m[2]} /></p></div>
    : <L c={c}><Mat t={p} /></L>;
}
const Opc = ({ pri, resp, bloco, children }: { pri: number; resp?: number; bloco?: string; children: ReactNode }) => (
  <div className="lv-opc" data-pri={pri} data-resp={resp || undefined} data-bloco={bloco}>{children}</div>
);
/** os pontos de um item: os de sempre e, em blocos que só entram se couberem, os outros */
export function PontosAntes({ e, f, pri, resp, bloco }: { e: ItemAntes; f: Ferr; pri: number; resp?: number; bloco?: string }) {
  const P = f.topico(e.id)?.pontos || [];
  const formula = (i: number) => <L c="ant-f" key={i}><Mat t={P[i] || ''} /></L>;
  return (
    <>
      {e.formulas && e.formulas.length > 0 && <div className="lv-ant-fs">{e.formulas.map(formula)}</div>}
      {(e.maisFormulas || []).map((i) => <Opc key={'f' + i} pri={pri} resp={resp} bloco={bloco}><div className="lv-ant-fs">{formula(i)}</div></Opc>)}
      {(e.lista || []).map((i) => <PontoFrase key={'l' + i} p={P[i] || ''} c="ant-p" />)}
      {(e.maisLista || []).map((i) => <Opc key={'m' + i} pri={pri} resp={resp} bloco={bloco ? `${bloco}-${i}` : undefined}><PontoFrase p={P[i] || ''} c="ant-p" /></Opc>)}
    </>
  );
}
function ItemDeAntes({ e, f, pri, nome }: { e: ItemAntes; f: Ferr; pri: number; nome: string }) {
  const corpo = <><L c="ant-t"><span className="lv-t-antt">{f.topico(e.id)?.titulo || ''}</span></L><PontosAntes e={e} f={f} pri={pri} bloco={`${nome}-${e.id}`} /></>;
  return e.opc ? <Opc pri={pri + 1} bloco={`${nome}-${e.id}`}>{corpo}</Opc> : corpo;
}
/** a caixa "Antes você precisa saber" de uma folha da parada (A, a do texto; B, a do exemplo) */
export function BlocoAntes({ itens, f, pri, folha, obrig }: { itens: ItemAntes[] | undefined; f: Ferr; pri: number; folha: 'A' | 'B'; obrig?: boolean }) {
  const its = (itens || []).filter((e) => f.topico(e.id));
  if (!its.length) return null;
  const nome = folha === 'B' ? 'antes-ex' : 'antes', fixo = !!obrig && folha === 'A';
  return (
    <div className={k(!fixo && 'opc', 'pre ant')} data-obrig={fixo ? '' : undefined} data-bloco={nome} data-pri={pri}>
      <V1 data-respiro="" />
      <L><span className="lv-t-rot">Antes você precisa saber</span></L>
      {its.map((e) => <ItemDeAntes key={e.id} e={e} f={f} pri={pri + 6} nome={nome} />)}
    </div>
  );
}
/** "Da parada anterior": a frase para guardar da parada de antes e a ficha dela, se tiver (a ficha só entra junto com a frase) */
export function BlocoAnterior({ a, chave, f, pri, n }: { a: BlocoLicao | undefined; chave: string; f: Ferr; pri: number; n: number }) {
  if (!a) return null;
  const cad = 'ant' + n;
  return (
    <>
      <div className="lv-opc lv-pre" data-bloco="anterior" data-pri={pri} data-cadeia={cad}>
        <V1 data-respiro="" /><L><span className="lv-t-rot">Da parada anterior</span></L><LT t={a.guarde} span="t-ant" />
      </div>
      {(a.formula || a.tabela) && <div className="lv-opc lv-pre" data-bloco="ficha-anterior" data-pri={pri + 1} data-cadeia={cad}><V1 /><FichaForm b={a} chave={chave} f={f} /></div>}
    </>
  );
}

/* ---------- a folha, as argolas, as abas e a mesa ---------- */
export function Folha({ lado, children, aoClicar }: { lado: 'esq' | 'dir'; children: ReactNode; aoClicar?: (e: MouseEvent<HTMLElement>) => void }) {
  const ref = useRef<HTMLDivElement>(null), t = useRef(0);
  // a folha que rola por dentro (janela muito baixa) avisa que tem mais e encaixa a rolagem numa pauta
  const aoRolar = () => {
    const r = ref.current;
    if (!r) return;
    r.parentElement!.classList.toggle('lv-tem-mais', r.scrollHeight - r.clientHeight - r.scrollTop > 6);
    clearTimeout(t.current);
    t.current = window.setTimeout(() => { const alvo = Math.min(r.scrollHeight - r.clientHeight, Math.round(r.scrollTop / PA) * PA); if (Math.abs(alvo - r.scrollTop) > .5) r.scrollTo({ top: alvo, behavior: reduz() ? 'auto' : 'smooth' }); }, 140);
  };
  useEffect(() => () => clearTimeout(t.current), []);
  return (
    <section className={k('folha', lado)}>
      <div className="lv-rola" data-pauta="" tabIndex={-1} ref={ref} onScroll={aoRolar}><div className="lv-cont" onClick={aoClicar}>{children}</div></div>
      <button className="lv-mais" type="button" data-livre="" aria-label="Rolar a folha" onClick={() => ref.current?.scrollBy({ top: PA * 5, behavior: reduz() ? 'auto' : 'smooth' })}><IcBaixo />mais abaixo</button>
    </section>
  );
}
/** furos e argolas: três, em vetor, passando pelos furos das duas folhas */
function Argolas({ m }: { m: Medidas }) {
  const ys = [m.y0 + PA * 2 + 16.5, m.y0 + PA * ((m.K - 1) / 2) + 16.5, m.y0 + PA * (m.K - 3) + 16.5];
  return (
    <svg className="lv-argolas" viewBox={`0 0 72 ${m.H}`} aria-hidden="true">
      {ys.map((y) => (
        <g key={y}>
          <circle className="lv-ag-furo" cx="12" cy={y} r="8.5" /><circle className="lv-ag-furo" cx="60" cy={y} r="8.5" />
          <path className="lv-ag-c lv-c4" d={`M12 ${y + 1}Q36 ${y - 19} 60 ${y + 1}`} /><path className="lv-ag-c lv-c2" d={`M12 ${y + 1}Q36 ${y - 19} 60 ${y + 1}`} />
          <path className="lv-ag-c lv-c3" d={`M13 ${y + 3}Q36 ${y - 16.6} 59 ${y + 3}`} /><path className="lv-ag-c lv-c1" d={`M18 ${y - 4.2}Q36 ${y - 19.6} 54 ${y - 4.2}`} />
        </g>
      ))}
    </svg>
  );
}

/** uma aba da direita (divisória do fichário) */
export interface Aba { rot: string; dica?: string; atual?: boolean; lida?: boolean; txt?: boolean; sepAntes?: boolean; ir?: () => void }

/** As medidas da mesa acompanham a janela; quando as letras chegam, a folha é medida de novo. */
export function useMedidas(): Medidas & { vez: number } {
  const [m, setM] = useState(() => ({ ...medidas(innerWidth, innerHeight), vez: 0 }));
  useEffect(() => {
    let t = 0;
    const refaz = () => setM((a) => ({ ...medidas(innerWidth, innerHeight), vez: a.vez + 1 }));
    const r = () => { clearTimeout(t); t = window.setTimeout(refaz, 80); };
    addEventListener('resize', r);
    document.fonts?.ready?.then(refaz).catch(() => {});
    return () => { removeEventListener('resize', r); clearTimeout(t); };
  }, []);
  return m;
}

/**
 * O FICHÁRIO: a capa num tom suave da matéria, as folhas de trás, as duas folhas pautadas com o fio no lugar da dobra,
 * as três argolas e as abas da direita. Depois de cada desenho, a folha é medida (`aoMedir`, ou a medida comum).
 */
export function Fichario({ M, esq, dir, abas, area, rotuloAbas, pronto = true, troca, aoMedir, aoClicarEsq }: {
  M: Medidas; esq: ReactNode; dir: ReactNode; abas: Aba[];
  /** tom da área do capítulo nas abas (1 a 6) */ area: number; rotuloAbas: string;
  /** falso enquanto o plano da folha ainda vai ser medido: a folha não é distribuída nesse desenho */ pronto?: boolean;
  /** muda quando a folha é outra: ela entra com o movimento curto de encaixe */ troca: string;
  aoMedir?: (raiz: HTMLElement) => void;
  aoClicarEsq?: (e: MouseEvent<HTMLElement>) => void;
}) {
  const raiz = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const r = raiz.current;
    if (!r || !pronto) return;
    if (aoMedir) aoMedir(r); else todos('.folha', r).forEach((f) => folga(f, { M }));
    arremata(r);
  });
  const ultTroca = useRef(troca);
  useLayoutEffect(() => {
    const r = raiz.current;
    if (ultTroca.current === troca) return;
    ultTroca.current = troca;
    if (!r || reduz()) return;
    r.classList.remove('lv-troca'); void r.offsetWidth; r.classList.add('lv-troca');
  }, [troca]);
  return (
    <div className={k('fich', M.estreito && 'estreito', M.baixa && 'baixa')} ref={raiz}
      style={{ ['--H' as string]: M.H + 'px', ['--Wf' as string]: M.Wf + 'px', ['--top' as string]: M.top + 'px', ['--y0' as string]: M.y0 + 'px' }}>
      <div className="lv-capa" /><div className="lv-pilha" />
      <nav className={`lv-divs lv-a${Math.max(1, Math.min(6, area))}`} aria-label={rotuloAbas}>
        {abas.map((a, i) => [
          a.sepAntes && <span className="lv-div-sep" key={'s' + i} />,
          <button key={i} type="button" className={k('div', a.txt && 'txt', a.lida && 'ok')} aria-current={a.atual ? 'true' : undefined} onClick={a.ir}
            aria-label={(a.dica ? `${a.rot}. ${a.dica}` : a.rot) + (a.lida ? ', lida' : '')}>
            <span>{a.rot}</span>{a.dica && <span className="lv-dica">{a.dica}</span>}
          </button>,
        ])}
      </nav>
      <Folha lado="esq" aoClicar={aoClicarEsq}>{esq}</Folha><i className="lv-fio" /><Folha lado="dir">{dir}</Folha>
      <Argolas m={M} />
    </div>
  );
}

/** O "Guarde" que fecha a parada: o rótulo numa pauta e a frase na seguinte; se a folha não couber nem com o texto
 *  apertado, o rótulo entra na linha da frase (a medida liga `lv-guarde-junto`). */
export function Guarde({ t }: { t: string }) {
  return (
    <>
      <L c="gd-rot"><span className="lv-t-rot lv-cor">Guarde</span></L>
      <Html tag="div" c="lv-l lv-gd" h={`<span class="lv-t-rot lv-cor lv-gd-in">Guarde</span><span class="lv-t-guarde">${htmlLicao(t)}</span>`} />
    </>
  );
}
export function Cuidado({ t }: { t: string }) {
  return <div className="lv-cuid"><IcCuidado /><L><span className="lv-t-rot lv-err">Cuidado</span></L><LT tag="p" t={t} /></div>;
}
