import { Fragment, type ReactNode } from 'react';
import type { NoMat } from '../../logica/latex';
import { matPura, partesTexto, realca } from '../../logica/revisaoLivro';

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
}

/** pedaços de um texto com os trechos de `fortes` em negrito (a primeira vez que cada um aparece) e as palavras da busca */
function comFortes(v: string, d: Desenho, k: string): ReactNode {
  const marcado = (t: string, kk: string): ReactNode => (d.toks && d.toks.length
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
    // fração e raiz são inteiras: no recorte, entram por completo se o trecho pegar um pedaço delas
    let dentro = inteiro;
    if ((n.t === 'frac' || n.t === 'raiz') && d.recorte && !inteiro) {
      const tam = matPura([n]).length;
      if (d.pos + tam <= d.recorte[0] || d.pos >= d.recorte[1]) { d.pos += tam; return null; }
      dentro = true;
    }
    switch (n.t) {
      case 'txt': return folha(n.v, d, c, inteiro);
      case 'frac': return <span key={c} className="frac lv-fr"><span className="frac-n">{mat(n.n, d, c + 'n', dentro)}</span>{oculto(' sobre ', d, c + 's', dentro)}<span className="frac-d">{mat(n.d, d, c + 'd', dentro)}</span></span>;
      case 'raiz': return (
        <span key={c} className="lv-rz">
          <svg className="lv-rz-s" viewBox="0 0 10 20" preserveAspectRatio="none" aria-hidden="true"><path d={RAIZ_D} /></svg>
          {oculto('raiz de ', d, c + 's', dentro)}<span className="lv-rz-v">{mat(n.v, d, c + 'r', dentro)}</span>
        </span>
      );
      case 'sup': return <sup key={c}>{mat(n.v, d, c + 's', inteiro)}</sup>;
      case 'sub': return <sub key={c}>{mat(n.v, d, c + 's', inteiro)}</sub>;
      case 'esp': return folha(n.w === 1 ? ' ' : ' ', d, c, inteiro);
      case 'vet': return <Fragment key={c}>{mat(n.v, d, c + 'v', inteiro)}</Fragment>;
      case 'sobre': return <Fragment key={c}>{mat(n.v, d, c + 'v', inteiro)}</Fragment>;
    }
  });
}

export function TextoLicao({ t, marca, fortes, faixas, recorte }: {
  t: string;
  /** palavras da busca a destacar */ marca?: string[];
  /** trechos em negrito além dos marcados no texto (Folha de véspera) */ fortes?: string[];
  /** marca-texto do aluno: trechos [começo, fim) do texto corrido (`textoPuro`) */ faixas?: [number, number][];
  /** desenha só este trecho do texto corrido */ recorte?: [number, number];
}) {
  const d: Desenho = { pos: 0, faixas, recorte, toks: marca, fortes };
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
function matDom(ns: NoMat[]): (Node | string)[] {
  return ns.flatMap((n): (Node | string)[] => {
    switch (n.t) {
      case 'txt': return [n.v];
      case 'frac': return [span('frac lv-fr', span('frac-n', ...matDom(n.n)), span('sr', ' sobre '), span('frac-d', ...matDom(n.d)))];
      case 'raiz': {
        const svg = document.createElementNS(NS, 'svg');
        svg.setAttribute('class', 'lv-rz-s'); svg.setAttribute('viewBox', '0 0 10 20'); svg.setAttribute('preserveAspectRatio', 'none'); svg.setAttribute('aria-hidden', 'true');
        const p = document.createElementNS(NS, 'path'); p.setAttribute('d', RAIZ_D); svg.appendChild(p);
        return [span('lv-rz', svg, span('sr', 'raiz de '), span('lv-rz-v', ...matDom(n.v)))];
      }
      case 'sup': { const e = document.createElement('sup'); e.append(...matDom(n.v)); return [e]; }
      case 'sub': { const e = document.createElement('sub'); e.append(...matDom(n.v)); return [e]; }
      case 'esp': return [n.w === 1 ? ' ' : ' '];
      case 'vet': case 'sobre': return matDom(n.v);
    }
  });
}

/** O texto da lição como nós do documento (para o motor do caderno). */
export function domLicao(t: string): (Node | string)[] {
  return partesTexto(t).flatMap((p): (Node | string)[] => {
    const dentro = p.t === 'txt' ? [p.v] : matDom(p.nos);
    if (!p.forte) return dentro;
    const b = document.createElement('b'); b.append(...dentro); return [b];
  });
}
