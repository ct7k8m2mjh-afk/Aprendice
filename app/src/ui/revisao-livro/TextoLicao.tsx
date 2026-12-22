import { Fragment, type ReactNode } from 'react';
import type { NoMat } from '../../logica/latex';
import { matPura, partesTexto, realca } from '../../logica/revisaoLivro';
import { GLIFOS_MAO } from '../maoGlifos';

/**
 * Texto de uma lição da revisão em livro (docs/revisao/FORMATO-LICAO.md): negrito entre `**…**` e matemática entre
 * `$…$`, com a fração SEMPRE empilhada (as mesmas peças do site: .frac, .frac-n, .frac-d; para o leitor de tela, "sobre")
 * e a raiz com o traço por cima ("raiz de" para o leitor de tela).
 * Dois desenhos do mesmo texto, a partir do mesmo analisador (logica/revisaoLivro.ts, partesTexto):
 * - <TextoLicao>: React, para as páginas;
 * - domLicao(): nós do documento, para o caderno (a conta é escrita e riscada por um motor próprio, caderno.ts).
 */

const RAIZ_D = 'M0.5 12.5 L2.8 11.5 L5.2 19 L9.6 0.8';

/** O que o desenho leva junto: a posição no texto corrido (a mesma de `textoPuro`), as marcas do aluno e o recorte. */
interface Desenho {
  pos: number;
  /** marca-texto do aluno: trechos [começo, fim) do texto corrido */ faixas?: [number, number][];
  /** só este trecho do texto é desenhado (Folha de véspera: o que o aluno marcou) */ recorte?: [number, number];
  /** palavras da busca a destacar */ toks?: string[];
  /** trechos em negrito além dos marcados no texto */ fortes?: string[];
  /** letra à mão (ficha de fórmulas): os sinais que a Caveat não tem saem desenhados no traço da caneta */ mao?: boolean;
}

/** Na letra à mão, os sinais que a Caveat não tem ("≈", "≠", "θ", setas...) saem desenhados no traço da caneta, com as
 *  medidas do site (ui/maoGlifos.tsx). O "π" vem da Kalam, um pouco menor (.lv-pi). O caractere continua no documento,
 *  escondido (leitor de tela, copiar e colar). */
function maoReact(v: string, k: string): ReactNode {
  const out: ReactNode[] = [];
  let texto = '', n = 0;
  const solta = () => { if (texto) { out.push(<Fragment key={`${k}g${n++}`}>{texto}</Fragment>); texto = ''; } };
  for (const ch of v) {
    if (ch === 'π') { solta(); out.push(<span key={`${k}g${n++}`} className="lv-pi">π</span>); continue; }
    const g = GLIFOS_MAO[ch];
    if (!g) { texto += ch; continue; }
    solta();
    out.push(<Fragment key={`${k}g${n++}`}><svg className="mao-g" viewBox={`0 0 ${g.w} 100`} aria-hidden="true" focusable="false" style={{ width: `${g.w / 100}em` }}><path d={g.d} /></svg><span className="sr">{ch}</span></Fragment>);
  }
  solta();
  return out;
}

/** pedaços de um texto com os trechos de `fortes` em negrito (a primeira vez que cada um aparece) e as palavras da busca */
function comFortes(v: string, d: Desenho, k: string): ReactNode {
  const marcado = (t: string, kk: string): ReactNode => (d.mao ? maoReact(t, kk) : d.toks && d.toks.length
    ? realca(t, d.toks).map((x, i) => (x.marca ? <mark key={kk + i}>{x.t}</mark> : <Fragment key={kk + i}>{x.t}</Fragment>))
    : t);
  if (!d.fortes || !d.fortes.length) return marcado(v, k);
  const out: ReactNode[] = [];
  let resto = v, n = 0;
  for (;;) {
    let melhor = -1, qual = '';
    for (const f of d.fortes) { const i = f ? resto.indexOf(f) : -1; if (i >= 0 && (melhor < 0 || i < melhor)) { melhor = i; qual = f; } }
    if (melhor < 0) break;
    if (melhor > 0) out.push(<Fragment key={`${k}f${n++}`}>{marcado(resto.slice(0, melhor), `${k}m${n}`)}</Fragment>);
    out.push(<b key={`${k}f${n++}`}>{qual}</b>);
    resto = resto.slice(melhor + qual.length);
  }
  if (resto) out.push(<Fragment key={`${k}f${n++}`}>{marcado(resto, `${k}m${n}`)}</Fragment>);
  return out;
}

/** um pedaço de texto: anda a posição, corta pelo recorte e envolve o que o aluno marcou */
function folha(v0: string, d: Desenho, k: string, inteiro = false): ReactNode {
  const ini = d.pos;
  d.pos += v0.length;
  let v = v0, base = ini;
  if (d.recorte && !inteiro) {
    const a = Math.max(d.recorte[0], ini) - ini, b = Math.min(d.recorte[1], ini + v0.length) - ini;
    if (b <= a) return null;
    v = v0.slice(a, b); base = ini + a;
  }
  if (!d.faixas || !d.faixas.length) return <Fragment key={k}>{comFortes(v, d, k)}</Fragment>;
  const out: ReactNode[] = [];
  let p = 0;
  d.faixas.forEach(([s, e], n) => {
    const a = Math.max(s - base, p), b = Math.min(e - base, v.length);
    if (b <= a) return;
    if (a > p) out.push(<Fragment key={`${k}x${n}`}>{comFortes(v.slice(p, a), d, `${k}x${n}`)}</Fragment>);
    out.push(<mark key={`${k}m${n}`} className="lv-mt" data-f={n}>{v.slice(a, b)}</mark>);
    p = b;
  });
  if (p < v.length) out.push(<Fragment key={`${k}z`}>{comFortes(v.slice(p), d, `${k}z`)}</Fragment>);
  return out;
}
/** texto só para o leitor de tela: conta na posição, não leva marca */
function oculto(v: string, d: Desenho, k: string, inteiro: boolean): ReactNode {
  const ini = d.pos; d.pos += v.length;
  if (d.recorte && !inteiro && (ini + v.length <= d.recorte[0] || ini >= d.recorte[1])) return null;
  return <span key={k} className="sr">{v}</span>;
}

function mat(ns: NoMat[], d: Desenho, k: string, inteiro = false): ReactNode[] {
  return ns.map((n, i) => {
    const c = `${k}${i}`;
    // fração e raiz são inteiras: no recorte, entram por completo se o trecho pegar um pedaço delas; e o marca-texto do
    // aluno pinta a fração (ou a raiz) inteira, como um bloco só, em vez de retalhos no numerador e no denominador
    let dentro = inteiro, marcaN: number | undefined, guardadas: Desenho['faixas'];
    if (n.t === 'frac' || n.t === 'raiz') {
      const tam = matPura([n]).length, ini = d.pos;
      if (d.recorte && !inteiro) {
        if (ini + tam <= d.recorte[0] || ini >= d.recorte[1]) { d.pos += tam; return null; }
        dentro = true;
      }
      const fi = d.faixas ? d.faixas.findIndex(([s, e]) => s < ini + tam && e > ini) : -1;
      if (fi >= 0) { marcaN = fi; guardadas = d.faixas; d.faixas = undefined; }
    }
    const bloco = marcaN !== undefined ? ' lv-mt lv-mt-bloco' : '';
    const fecha = <T,>(x: T): T => { if (marcaN !== undefined) d.faixas = guardadas; return x; };
    switch (n.t) {
      case 'txt': return folha(n.v, d, c, inteiro);
      case 'frac': return fecha(<span key={c} className={'frac lv-fr' + bloco} data-f={marcaN}><span className="frac-n">{mat(n.n, d, c + 'n', dentro)}</span>{oculto(' sobre ', d, c + 's', dentro)}<span className="frac-d">{mat(n.d, d, c + 'd', dentro)}</span></span>);
      case 'raiz': return fecha(
        <span key={c} className={'lv-rz' + bloco} data-f={marcaN}>
          <svg className="lv-rz-s" viewBox="0 0 10 20" preserveAspectRatio="none" aria-hidden="true"><path d={RAIZ_D} /></svg>
          {oculto('raiz de ', d, c + 's', dentro)}<span className="lv-rz-v">{mat(n.v, d, c + 'r', dentro)}</span>
        </span>,
      );
      case 'sup': return <sup key={c}>{mat(n.v, d, c + 's', inteiro)}</sup>;
      case 'sub': return <sub key={c}>{mat(n.v, d, c + 's', inteiro)}</sub>;
      case 'esp': return folha(n.w === 1 ? ' ' : ' ', d, c, inteiro);
      case 'vet': return <Fragment key={c}>{mat(n.v, d, c + 'v', inteiro)}</Fragment>;
      case 'sobre': return <Fragment key={c}>{mat(n.v, d, c + 'v', inteiro)}</Fragment>;
    }
  });
}

export function TextoLicao({ t, marca, fortes, faixas, recorte, mao }: {
  t: string;
  /** palavras da busca a destacar */ marca?: string[];
  /** trechos em negrito além dos marcados no texto (Folha de véspera) */ fortes?: string[];
  /** marca-texto do aluno: trechos [começo, fim) do texto corrido (`textoPuro`) */ faixas?: [number, number][];
  /** desenha só este trecho do texto corrido */ recorte?: [number, number];
  /** na letra à mão (a conta da ficha) */ mao?: boolean;
}) {
  const d: Desenho = { pos: 0, faixas, recorte, toks: marca, fortes, mao };
  return (
    <>
      {partesTexto(t).map((p, i) => {
        const dentro = p.t === 'txt' ? folha(p.v, d, `t${i}`) : mat(p.nos, d, `m${i}`);
        return p.forte ? <b key={i}>{dentro}</b> : <Fragment key={i}>{dentro}</Fragment>;
      })}
    </>
  );
}

/* ---------- o mesmo texto em nós do documento (caderno) ---------- */

const NS = 'http://www.w3.org/2000/svg';
function span(cl: string, ...filhos: (Node | string)[]): HTMLSpanElement {
  const e = document.createElement('span'); if (cl) e.className = cl; e.append(...filhos); return e;
}
/** Na letra à mão: os sinais que a Caveat não tem ("≈", "≤", "≥", "≠", setas, letras gregas) saem desenhados no traço da
 *  caneta, com as medidas do site (ui/maoGlifos.tsx; regra do DESIGN.md). O "π" fica de fora: vem da Kalam, com o "L".
 *  O caractere continua no documento, escondido (leitor de tela, copiar e colar). */
function maoDom(v: string): (Node | string)[] {
  const out: (Node | string)[] = [];
  let texto = '';
  for (const ch of v) {
    const g = ch !== 'π' ? GLIFOS_MAO[ch] : undefined;
    if (!g) { texto += ch; continue; }
    if (texto) { out.push(texto); texto = ''; }
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('class', 'mao-g'); svg.setAttribute('viewBox', `0 0 ${g.w} 100`); svg.setAttribute('aria-hidden', 'true'); svg.setAttribute('focusable', 'false');
    svg.style.width = `${g.w / 100}em`;
    const p = document.createElementNS(NS, 'path'); p.setAttribute('d', g.d); svg.appendChild(p);
    out.push(svg, span('sr', ch));
  }
  if (texto) out.push(texto);
  return out;
}
function matDom(ns: NoMat[], mao: boolean): (Node | string)[] {
  const txt = (v: string) => (mao ? maoDom(v) : [v]);
  return ns.flatMap((n): (Node | string)[] => {
    switch (n.t) {
      case 'txt': return txt(n.v);
      case 'frac': return [span('frac lv-fr', span('frac-n', ...matDom(n.n, mao)), span('sr', ' sobre '), span('frac-d', ...matDom(n.d, mao)))];
      case 'raiz': {
        const svg = document.createElementNS(NS, 'svg');
        svg.setAttribute('class', 'lv-rz-s'); svg.setAttribute('viewBox', '0 0 10 20'); svg.setAttribute('preserveAspectRatio', 'none'); svg.setAttribute('aria-hidden', 'true');
        const p = document.createElementNS(NS, 'path'); p.setAttribute('d', RAIZ_D); svg.appendChild(p);
        return [span('lv-rz', svg, span('sr', 'raiz de '), span('lv-rz-v', ...matDom(n.v, mao)))];
      }
      case 'sup': { const e = document.createElement('sup'); e.append(...matDom(n.v, mao)); return [e]; }
      case 'sub': { const e = document.createElement('sub'); e.append(...matDom(n.v, mao)); return [e]; }
      case 'esp': return [n.w === 1 ? '\u2009' : ' '];
      case 'vet': case 'sobre': return matDom(n.v, mao);
    }
  });
}

/** O texto da lição como nós do documento (para o motor do caderno). `mao`: o texto vai na letra à mão (a conta). */
export function domLicao(t: string, mao = false): (Node | string)[] {
  return partesTexto(t).flatMap((p): (Node | string)[] => {
    const dentro = p.t === 'txt' ? (mao ? maoDom(p.v) : [p.v]) : matDom(p.nos, mao);
    if (!p.forte) return dentro;
    const b = document.createElement('b'); b.append(...dentro); return [b];
  });
}
