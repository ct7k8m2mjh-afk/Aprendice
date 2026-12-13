import { Fragment, type ReactNode } from 'react';
import type { NoMat } from '../../logica/latex';
import { partesTexto, realca } from '../../logica/revisaoLivro';

/**
 * Texto de uma lição da revisão em livro (docs/revisao/FORMATO-LICAO.md): negrito entre `**…**` e matemática entre
 * `$…$`, com a fração SEMPRE empilhada (as mesmas peças do site: .frac, .frac-n, .frac-d; para o leitor de tela, "sobre")
 * e a raiz com o traço por cima ("raiz de" para o leitor de tela).
 * Dois desenhos do mesmo texto, a partir do mesmo analisador (logica/revisaoLivro.ts, partesTexto):
 * - <TextoLicao>: React, para as páginas;
 * - domLicao(): nós do documento, para o caderno (a conta é escrita e riscada por um motor próprio, caderno.ts).
 */

const RAIZ_D = 'M0.5 12.5 L2.8 11.5 L5.2 19 L9.6 0.8';

function mat(ns: NoMat[], k: string): ReactNode[] {
  return ns.map((n, i) => {
    const c = `${k}${i}`;
    switch (n.t) {
      case 'txt': return <Fragment key={c}>{n.v}</Fragment>;
      case 'frac': return <span key={c} className="frac lv-fr"><span className="frac-n">{mat(n.n, c + 'n')}</span><span className="sr"> sobre </span><span className="frac-d">{mat(n.d, c + 'd')}</span></span>;
      case 'raiz': return (
        <span key={c} className="lv-rz">
          <svg className="lv-rz-s" viewBox="0 0 10 20" preserveAspectRatio="none" aria-hidden="true"><path d={RAIZ_D} /></svg>
          <span className="sr">raiz de </span><span className="lv-rz-v">{mat(n.v, c + 'r')}</span>
        </span>
      );
      case 'sup': return <sup key={c}>{mat(n.v, c + 's')}</sup>;
      case 'sub': return <sub key={c}>{mat(n.v, c + 's')}</sub>;
      case 'esp': return <Fragment key={c}>{n.w === 1 ? ' ' : ' '}</Fragment>;
      case 'vet': return <Fragment key={c}>{mat(n.v, c + 'v')}</Fragment>;
      case 'sobre': return <Fragment key={c}>{mat(n.v, c + 'v')}</Fragment>;
    }
  });
}

/** pedaços de um texto com os trechos de `fortes` em negrito (a primeira vez que cada um aparece) */
function comFortes(v: string, fortes: string[] | undefined, k: string, toks?: string[]): ReactNode {
  const marcado = (t: string, kk: string): ReactNode => (toks && toks.length
    ? realca(t, toks).map((x, i) => (x.marca ? <mark key={kk + i}>{x.t}</mark> : <Fragment key={kk + i}>{x.t}</Fragment>))
    : t);
  if (!fortes || !fortes.length) return marcado(v, k);
  const out: ReactNode[] = [];
  let resto = v, n = 0;
  for (;;) {
    let melhor = -1, qual = '';
    for (const f of fortes) { const i = f ? resto.indexOf(f) : -1; if (i >= 0 && (melhor < 0 || i < melhor)) { melhor = i; qual = f; } }
    if (melhor < 0) break;
    if (melhor > 0) out.push(<Fragment key={`${k}f${n++}`}>{marcado(resto.slice(0, melhor), `${k}m${n}`)}</Fragment>);
    out.push(<b key={`${k}f${n++}`}>{qual}</b>);
    resto = resto.slice(melhor + qual.length);
  }
  if (resto) out.push(<Fragment key={`${k}f${n++}`}>{marcado(resto, `${k}m${n}`)}</Fragment>);
  return out;
}

export function TextoLicao({ t, marca, fortes }: {
  t: string;
  /** palavras da busca a destacar */ marca?: string[];
  /** trechos em negrito além dos marcados no texto (Folha de véspera) */ fortes?: string[];
}) {
  return (
    <>
      {partesTexto(t).map((p, i) => {
        const dentro = p.t === 'txt' ? comFortes(p.v, fortes, `t${i}`, marca) : mat(p.nos, `m${i}`);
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
