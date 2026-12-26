import { useCallback, useEffect, useRef, type MouseEvent } from 'react';
import { paragrafosDaFolha, textoFolha } from '../../logica/folha';
import { chaveFicha, chaveMarca, palavrasInteiras, type Spread } from '../../logica/revisaoLivro';
import { abasDaLicao, useGanchos, useLivro } from './comum';
import { aula, PeAula } from './folha/Aula';
import { Caderno, useMesa } from './folha/Caderno';

/**
 * PARADA: uma página dupla da lição, na folha organizada (dono, 22/12/2026). Tudo aparece de uma vez, sempre no mesmo lugar:
 * à esquerda a ideia, a regra e a figura; à direita o porquê, o exemplo e o cuidado. Um botão leva à próxima parada, e a
 * parada fica lida quando o aluno segue adiante (R9: o livro não pergunta se ele entendeu). → e Enter avançam; ← volta.
 * O marca-texto do aluno continua: selecionar um trecho abre "Passar marca-texto" (ou a tecla M).
 */
export function Parada({ s, marca }: { s: Spread; /** palavras da busca a destacar */ marca?: string[] }) {
  const Lv = useLivro(), M = useMesa(), raiz = useRef<HTMLDivElement>(null);
  const b = s.bloco!, n = s.n!, N = Lv.licao.blocos.length, chave = chaveFicha(Lv.licao.id, b.id);
  const segue = () => { Lv.marcaLida(b.id); Lv.ir(Lv.spreads[n + 1].id); };
  const volta = () => Lv.ir(Lv.spreads[n - 1].id);

  /* ---------- marca-texto do aluno: selecionar um trecho e passar o marca-texto (botão junto da seleção, ou M) ---------- */
  /** o trecho da seleção dentro de um parágrafo, em posições do texto corrido, já em palavras inteiras */
  const faixaEm = (p: HTMLElement, r: Range): [number, number] | null => {
    if (!r.intersectsNode(p)) return null;
    const base = document.createRange(); base.selectNodeContents(p);
    const t = p.textContent || '';
    let s0 = 0, e0 = t.length;
    if (p.contains(r.startContainer)) { const a = base.cloneRange(); a.setEnd(r.startContainer, r.startOffset); s0 = a.toString().length; }
    if (p.contains(r.endContainer)) { const a = base.cloneRange(); a.setEnd(r.endContainer, r.endOffset); e0 = a.toString().length; }
    return palavrasInteiras(t, s0, e0);
  };
  const selecao = (): { r: Range; ps: [number, [number, number]][] } | null => {
    const sel = typeof getSelection === 'function' ? getSelection() : null;
    if (!sel || !sel.rangeCount || sel.isCollapsed || !raiz.current) return null;
    const r = sel.getRangeAt(0);
    const ps = [...raiz.current.querySelectorAll<HTMLElement>('.fo-folha [data-i]:not(.fo-ex *)')].flatMap((p): [number, [number, number]][] => { const f = faixaEm(p, r); return f ? [[+p.dataset.i!, f]] : []; });
    return ps.length ? { r, ps } : null;
  };
  const passaMarca = (ps: [number, [number, number]][]) => {
    const pars = paragrafosDaFolha(b);
    ps.forEach(([pi, [s0, e0]]) => Lv.marcaTexto(b.id, pi, textoFolha(pars[pi]), s0, e0));
    getSelection()?.removeAllRanges();
    Lv.fala('Trecho marcado. Ele aparece na Folha de véspera.');
  };
  const olhaRef = useRef<() => void>(() => {});
  olhaRef.current = () => {
    const x = selecao();
    if (!x) { Lv.mostraPop((a) => (a && a.modo === 'marcar' ? null : a)); return; } // sem seleção: some só o balão de marcar
    const rc = x.r.getBoundingClientRect();
    Lv.mostraPop({ modo: 'marcar', x: rc.left + rc.width / 2, y: Math.max(50, rc.top), rotulo: 'Passar marca-texto', acao: () => passaMarca(x.ps) });
  };
  useEffect(() => {
    let t = 0;
    const olha = () => { clearTimeout(t); t = window.setTimeout(() => olhaRef.current(), 10); };
    const tecla = (e: KeyboardEvent) => { if (e.shiftKey || e.key === 'Shift') olha(); };
    document.addEventListener('mouseup', olha); document.addEventListener('keyup', tecla);
    return () => { clearTimeout(t); document.removeEventListener('mouseup', olha); document.removeEventListener('keyup', tecla); };
  }, []);
  const clique = useCallback((ev: MouseEvent<HTMLElement>) => {
    if (typeof getSelection === 'function' && !getSelection()?.isCollapsed) return; // está selecionando: não apaga
    const mk = (ev.target as HTMLElement).closest<HTMLElement>('.lv-mt'), par = mk?.closest<HTMLElement>('[data-i]');
    if (!mk || !par || mk.dataset.f == null) return;
    const rc = mk.getBoundingClientRect(), pi = +par.dataset.i!, nf = +mk.dataset.f;
    Lv.mostraPop({ modo: 'apagar', x: rc.left + rc.width / 2, y: Math.max(50, rc.top), rotulo: 'Apagar a marca', acao: () => Lv.apagaMarca(b.id, pi, nf) });
  }, [Lv, b.id]);

  useGanchos({
    avanca: (d) => { if (d > 0) segue(); else volta(); return true; }, enter: segue,
    // M só passa o marca-texto: sem um trecho selecionado, não faz nada (ninguém perde a página por apertar M sem querer)
    tecla: (e) => { if (e.key !== 'm' && e.key !== 'M') return false; const x = selecao(); if (!x) return false; passaMarca(x.ps); Lv.mostraPop(null); return true; },
  }, Lv.ganchos);

  const { esq, dir } = aula({
    f: b, M, toks: marca, faixas: (i) => Lv.vista.marcas[chaveMarca(b.id, i)],
    pe: <PeAula rotulo={n < N ? 'Continuar' : 'Confira o que aprendeu'} ir={segue} naVespera={Lv.ferr.vesp.has(chave)} levar={() => Lv.ferr.levar(chave)} />,
  });
  return <div ref={raiz}><Caderno M={M} area={Lv.area} rotuloAbas="Paradas do capítulo" abas={abasDaLicao(Lv, s.id)} troca={s.id} esq={esq} dir={dir} aoClicar={clique} /></div>;
}
