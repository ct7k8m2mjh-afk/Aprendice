import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import type { IndiceProva } from '../dados/provasCompletas';
import { destinoDoAno } from '../logica/inicio';

/**
 * Anos das provas no cartão da prova do Início. Uma fileira só com os anos e uma pílula lima que desliza até o ano em
 * que o mouse para (ou em que está o foco do teclado).
 * Um clique leva direto (Aaron, 24/12/2026: "quero que você só clique no ano e leve já para o que tem que fazer"): o
 * cartão não cresce mais para mostrar as provas do ano. Ano com uma prova só abre o simulado dela; ano com mais de uma
 * abre a aba Simulados já na prova e no ano (logica/inicio.ts, destinoDoAno). Antes (10/12/2026) o ano abria, embaixo,
 * os cartões das provas daquele ano.
 */
export function AnosDaProva({ catalogoId, nome, edicoes, rotulo }: { catalogoId: string; nome: string; edicoes: IndiceProva[]; rotulo: string }) {
  const anos = [...new Set(edicoes.map((e) => e.ano))].sort((a, b) => b.localeCompare(a));
  const [ano, setAno] = useState<string | null>(null);         // o ano sob o mouse ou com o foco
  const atual = ano && anos.includes(ano) ? ano : null;
  const trilho = useRef<HTMLDivElement>(null);
  const [pilula, setPilula] = useState<CSSProperties>({ opacity: 0 });
  const eraFechado = useRef(true);

  // a pílula acompanha o ano, também quando os anos quebram linha (e se reposiciona quando a fonte carrega ou a largura
  // muda); ao aparecer, ela surge no lugar, sem deslizar de onde estava antes
  useLayoutEffect(() => {
    const t = trilho.current;
    if (!t) return;
    if (!atual) { setPilula((p) => ({ ...p, opacity: 0 })); eraFechado.current = true; return; }
    const mede = () => {
      const b = t.querySelector<HTMLElement>(`[data-ano="${atual}"]`);
      if (!b) return;
      setPilula({ left: b.offsetLeft, top: b.offsetTop, width: b.offsetWidth, height: b.offsetHeight, opacity: 1, ...(eraFechado.current ? { transition: 'opacity .2s' } : {}) });
      eraFechado.current = false;
    };
    mede();
    const ro = new ResizeObserver(mede);
    ro.observe(t);
    document.fonts?.ready.then(mede);
    return () => ro.disconnect();
  }, [atual]);

  // setas, Home e End levam o foco de um ano ao outro
  const tecla = (ev: React.KeyboardEvent) => {
    const el = ev.target as HTMLElement;
    if (!el.matches('.in2-anos2-ano')) return;
    const k = Math.max(0, anos.indexOf(el.dataset.ano || ''));
    const novo = ev.key === 'ArrowRight' ? (k + 1) % anos.length : ev.key === 'ArrowLeft' ? (k - 1 + anos.length) % anos.length
      : ev.key === 'Home' ? 0 : ev.key === 'End' ? anos.length - 1 : null;
    if (novo == null) return;
    ev.preventDefault();
    trilho.current?.querySelector<HTMLElement>(`[data-ano="${anos[novo]}"]`)?.focus();
  };
  const mouse = (ev: React.PointerEvent) => ev.pointerType === 'mouse' || ev.pointerType === 'pen';

  return (
    <div className="in2-anos2" onKeyDown={tecla}>
      <div className="in2-anos2-trilho" ref={trilho} role="group" aria-label={rotulo} onPointerLeave={(ev) => { if (mouse(ev) && !trilho.current?.contains(document.activeElement)) setAno(null); }}>
        <span className="in2-anos2-pilula" style={pilula} aria-hidden />
        {anos.map((a) => {
          const n = edicoes.filter((e) => e.ano === a).length;
          return (
            <Link key={a} data-ano={a} to={destinoDoAno(catalogoId, a, edicoes)} className={'in2-anos2-ano' + (a === atual ? ' on' : '')}
              aria-label={n === 1 ? `Simulado ${nome} ${a}` : `${nome} ${a}: ${n} provas, escolher na aba Simulados`}
              onPointerEnter={(ev) => mouse(ev) && setAno(a)} onFocus={() => setAno(a)} onBlur={() => setAno(null)}>
              {a}
            </Link>
          );
        })}
      </div>
    </div>
  );
}
