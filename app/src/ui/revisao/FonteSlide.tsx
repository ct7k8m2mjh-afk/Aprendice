import { Fragment, type ReactNode } from 'react';
import { fonteLegivel, partesFonte } from '../../dados/revisao';

const CHAVE = /\b(?:(?:FIL|SOC|ING|GEO|HIS)-)?L\d+-F\d+-C\d+\b/;
// com http, qualquer domínio; sem ele, só o de dois pontos ou mais ("p. 14" não é site)
const URL_RE = /\b(?:https?:\/\/(?:www\.)?([a-z0-9-]+(?:\.[a-z0-9-]+)+)|(?:www\.)?([a-z0-9-]+(?:\.[a-z0-9-]+)+\.[a-z]{2,}))(\/[^\s;,)]*)?/gi;

/**
 * Fonte do slide, curta (auditoria M7): à vista só o livro e a página; o resto (conferências em outras fontes, endereços)
 * fica em "Outras fontes", fechado, com o endereço como link pelo nome do site, nunca a URL crua.
 */
export function FonteSlide({ fonte, obra }: { fonte: string; obra?: string }) {
  const partes = partesFonte(fonte);
  const livro = partes.filter((p) => CHAVE.test(p));
  const outras = partes.filter((p) => !CHAVE.test(p));
  const lidas = (livro.length ? livro : partes.slice(0, 1)).map((p) => fonteLegivel(p, obra));
  const curta = lidas.join('; ');
  const resto = livro.length ? outras : partes.slice(1);
  const longa = curta.length > 140;
  // comprida: à vista ficam as que couberem inteiras, sem a observação entre parênteses do fim; só a primeira, sozinha maior que a linha, é cortada
  const semObs = longa ? lidas.map((p) => p.replace(/ \((?:[^()]|\([^()]*\))*\)$/, '')) : lidas;
  let n = 1;
  while (n < semObs.length && semObs.slice(0, n + 1).join('; ').length <= 140) n++;
  const cabe = semObs.slice(0, n).join('; ');
  const aVista = cabe.length > 140 ? cabe.slice(0, cabe.lastIndexOf(' ', 130)).replace(/ \([^()]*$/, '') + '…' : comLinks(cabe);
  return (
    <div className="rv-fonte">
      <p>Fonte: {aVista}</p>
      {(resto.length > 0 || longa) && (
        <details className="rv-fonte-mais">
          <summary>{longa ? 'Fonte completa' : 'Outras fontes'}</summary>
          <ul>{(longa ? [curta, ...resto] : resto).map((p, i) => <li key={i}>{comLinks(p)}</li>)}</ul>
        </details>
      )}
    </div>
  );
}

function comLinks(t: string): ReactNode {
  const out: ReactNode[] = [];
  let ult = 0;
  URL_RE.lastIndex = 0;
  for (let m = URL_RE.exec(t); m; m = URL_RE.exec(t)) {
    // só endereço de verdade (com caminho ou com http): "R. Fitzpatrick" e "p. 14" não são sites
    if (!m[3] && !/^https?:/i.test(m[0])) continue;
    if (m.index > ult) out.push(<Fragment key={'t' + ult}>{t.slice(ult, m.index)}</Fragment>);
    const href = /^https?:/i.test(m[0]) ? m[0] : 'https://' + m[0];
    out.push(<a key={'a' + m.index} href={href} target="_blank" rel="noreferrer noopener">{m[1] || m[2]}</a>);
    ult = m.index + m[0].length;
  }
  if (ult < t.length) out.push(<Fragment key="fim">{t.slice(ult)}</Fragment>);
  return out;
}
