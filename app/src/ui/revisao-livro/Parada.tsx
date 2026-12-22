import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  chaveFicha, chaveMarca, folhasDaParada, palavrasInteiras, PALPITE_MAX, roteiroDaParada, textoPuro,
  type BlocoLicao, type FolhaParada, type Licao, type Mov, type Spread, type VistaLicao,
} from '../../logica/revisaoLivro';
import { k, reduz, useGanchos, useLivro, type OpcAbre } from './comum';
import { apoioDe, type ApoioLicao } from './fichario/apoio';
import { folga, todos, um, type FiguraViva, type InfoFigura, type Medidas } from './fichario/folga';
import { BlocoAnterior, BlocoAntes, Cab, Clipe, Cuidado, Fichario, FichaForm, Guarde, IcLapis, IcSeta, L, LT, useMedidas, V1, type Aba, type Ferr } from './fichario/pecas';
import { criaPlanejador, type PlanoFolha } from './fichario/plano';
import { aplicaRiscas, escreveDeNovo } from './fichario/riscas';
import { Html, htmlConta, htmlLicao, htmlMao } from './fichario/texto';
import { ROTEIRO } from './figuras/ciclo';

const dois = (n: number) => String(n).padStart(2, '0');

/** O ângulo da figura em cada passo do exemplo: o fim do movimento do passo; o passo sem movimento fica onde o anterior
 *  deixou (os primeiros, sem movimento antes, já ficam no primeiro ângulo do exemplo). null = o exemplo não move a figura. */
export function angulosDoExemplo(b: BlocoLicao): number[] | null {
  const ps = b.exemplo?.passos || [], fim = (m: Mov | null | undefined) => (m && m.length ? m[m.length - 1][0] : null);
  const prim = ps.map((p) => fim(p.mov)).find((a) => a != null);
  if (prim == null) return null;
  let at = prim;
  return ps.map((p) => { const a = fim(p.mov); if (a != null) at = a; return at; });
}

/** Onde a folha está: o passo, a folha mostrada e o que já entrou nela. */
export interface Vista { passo: number; tudo: boolean; folha: FolhaParada; corte: number; excl: string[] }
export function leVista(b: BlocoLicao, v: Vista) {
  const rot = roteiroDaParada(b, v.corte), ordem = folhasDaParada(b, v.corte);
  const passo = Math.max(0, Math.min(rot.length - 1, v.passo)), at = rot[passo];
  const folha: FolhaParada = v.tudo ? (ordem.includes(v.folha) ? v.folha : 'A') : at.f;
  const ate = rot.slice(0, passo + 1);
  const nTxt = v.tudo || folha === 'B' ? b.texto.length : ate.filter((x) => x.t === 'p').length;
  const nEx = !b.exemplo ? 0 : v.tudo ? b.exemplo.passos.length : ate.filter((x) => x.t === 'e').length;
  const ultimaFolha = folha === ordem[ordem.length - 1], noFecho = v.tudo ? ultimaFolha : at.t === 'f';
  return { rot, ordem, passo, at, folha, nTxt, nEx, ultimaFolha, noFecho, soPerg: !v.tudo && passo === 0 };
}

interface PropsEsq {
  licao: Licao; i: number; materia: string; M: Medidas; f: Ferr; ap: ApoioLicao; v: Vista;
  /** o parágrafo (ou o passo do exemplo) da vez acabou de entrar: ele chega com o movimento curto */
  novo?: boolean;
  palpite: string; marcas: VistaLicao['marcas']; toks?: string[];
  aoPalpite?: (t: string) => void; aoPassoEx?: (k: number) => void; vezEx?: number | null;
}

/**
 * A PÁGINA ESQUERDA DA PARADA. Folhas A e C: a pergunta, as caixas de apoio, a explicação e, no fim, o "Guarde", que fecha
 * a parada (depois dele, só o "Cuidado" e o palpite do aluno). Folha B: as caixas de apoio, o exemplo passo a passo, a
 * ficha de fórmulas da parada, o "Cuidado" e o "Guarde". Sem pé: o que mostra onde o aluno está são as abas (R8).
 * Função pura das propriedades: a mesma folha é montada fora da tela para medir (fichario/plano.tsx).
 */
export function EsqParada({ licao, i, materia, M, f, ap, v, novo, palpite, marcas, toks, aoPalpite, aoPassoEx, vezEx }: PropsEsq) {
  const b = licao.blocos[i], ex = b.exemplo, { at, folha, nTxt, nEx, noFecho, soPerg } = leVista(b, v);
  const ant = i > 0 ? licao.blocos[i - 1] : undefined;
  const preenche = (pAntes: number, pAnt: number, fl: 'A' | 'B' = 'A') => (
    <>
      {!v.excl.includes('anterior') && <BlocoAnterior a={ant} chave={ant ? chaveFicha(licao.id, ant.id) : ''} f={f} pri={pAnt} n={i} />}
      <BlocoAntes itens={ap.antes[b.id]?.[fl]} f={f} pri={pAntes} folha={fl} obrig={ap.obrig.includes(b.id)} />
    </>
  );
  const campo = (n0: number) => (
    <div className="lv-palp-c"><IcLapis />
      <textarea className="lv-palp" id="lv-palp" data-livre="" rows={n0} data-n0={n0} maxLength={PALPITE_MAX} placeholder="Escreva o que você acha. Ninguém corrige."
        defaultValue={palpite} onBlur={(e) => aoPalpite?.(e.currentTarget.value)} />
    </div>
  );
  const rotuloPalpite = <L><label className="lv-t-rot" htmlFor="lv-palp">Seu palpite (opcional)</label></L>;
  const cuidado = b.cuidado ? <><V1 c="folga" data-pri={3} /><Cuidado t={b.cuidado} /></> : null;
  let corpo;
  if (folha !== 'B') {
    if (soPerg) {
      corpo = (
        <>
          <V1 /><LT c="perg-g" t={b.pergunta} span="t-pergG" />
          <L style={{ paddingLeft: 20 }}><span className="lv-t-sub">Pense um instante. A resposta vem em seguida.</span></L>
          {preenche(1, 2)}
          <V1 data-respiro="" />{rotuloPalpite}{campo(2)}
        </>
      );
    } else {
      // na folha C (continuação), só os parágrafos que não couberam na folha A, sem a pergunta nem as caixas de apoio
      const ini = folha === 'C' ? v.corte : 0, fim = folha === 'C' ? nTxt : Math.min(nTxt, v.corte);
      corpo = (
        <>
          {folha === 'A' ? <><Html tag="div" c="lv-l lv-perg" h={`<span>${htmlLicao(b.pergunta, { toks })}</span>`} />{noFecho ? preenche(4, 5) : preenche(1, 2)}<V1 c="sep-pre" data-respiro="" /></> : <V1 c="sep-c" />}
          <div className="lv-txt lv-txt-rec" data-folga={Math.max(1, fim - ini - 1)}>
            {b.texto.slice(ini, fim).map((t, j) => (
              <Html key={ini + j} tag="p" c={k('l par', novo && at.t === 'p' && ini + j === nTxt - 1 && 'novo')} data-i={ini + j} h={htmlLicao(t, { faixas: marcas[chaveMarca(b.id, ini + j)], toks })} />
            ))}
          </div>
          {noFecho && <><V1 data-respiro="" /><Guarde t={b.guarde} />{cuidado}{palpite && <L><span className="lv-t-peq">Você tinha escrito: {palpite}</span></L>}</>}
          {/* nos passos do texto, o palpite continua à vista para o aluno completar, se sobrar folha (entra por último) */}
          {!v.tudo && !noFecho && <div className="lv-opc" data-resp={0} data-pri={9}><V1 data-respiro="" />{rotuloPalpite}{campo(2)}</div>}
        </>
      );
    }
  } else if (ex) {
    corpo = (
      <>
        {preenche(1, 5, 'B')}<V1 c="sep-pre" data-respiro="" />
        <L c="ex-ini"><span className="lv-t-rot lv-cor">Exemplo resolvido</span></L>
        <LT t={ex.enunciado} span="t-enun" />
        <V1 c="folga" data-pri={0} data-fixo="folga-ex" />
        {/* os passos que ainda vão ser explicados já ocupam o lugar deles, só com o número tracejado: a folha fica igual de
            um passo para o outro e nada do que já está escrito sobe ou desce */}
        {ex.passos.map((p, j) => {
          const fut = j >= nEx, vez = vezEx != null ? vezEx === j : !v.tudo && j === nEx - 1 && !noFecho;
          return (
            <div key={j} className={k('ex-passo', fut && 'futuro', novo && at.t === 'e' && j === nEx - 1 && 'novo', !fut && vez && 'vez')} aria-hidden={fut || undefined}
              onClick={fut ? undefined : () => aoPassoEx?.(j)}>
              <L c="exn"><span className="lv-t-exn">{j + 1}</span></L><LT tag="p" t={p.faz} />
            </div>
          );
        })}
        {/* no fim da parada, a ficha traz junto a pauta em branco que a separa do Cuidado (ou do Guarde) */}
        {(b.formula || b.tabela) && <div className="lv-opc" data-bloco="ficha" data-pri={2}><V1 data-respiro="" /><FichaForm b={b} chave={chaveFicha(licao.id, b.id)} f={f} />{noFecho && <V1 c="pos-ficha" />}</div>}
        {noFecho && <>{cuidado}<V1 data-respiro="" /><Guarde t={b.guarde} /></>}
      </>
    );
  }
  return (
    <>
      <Cab materia={materia} cap={licao.capitulo} top={licao.titulo} baixa={M.baixa} />
      <div className="lv-tit lv-parada"><L><span className="lv-t-num">{dois(i + 1)}</span></L><LT t={b.titulo} span="t-h2" /></div>
      {corpo}
      <div className="lv-enche" />
    </>
  );
}

interface Est { p: number; tudo: boolean; folha: FolhaParada; novo: number; vezEx: number | null; n: number }

/**
 * PARADA: duas folhas do fichário lidas no ritmo da aula. À esquerda, a pergunta primeiro, depois um parágrafo por vez
 * ("Continuar"), o exemplo passo a passo e o "Guarde". À direita, a figura acompanha cada passo; embaixo dela, a ficha de
 * fórmulas (depois da explicação inteira) ou o exemplo à mão. No fim da parada, um botão só, com a próxima pelo nome; na
 * última, "Confira". O livro não pergunta se o aluno entendeu (R9): a parada fica lida quando ele chega ao fim dela.
 * → e Enter: um passo adiante; ← volta. "ver a seção inteira" mostra a parada folha por folha.
 */
export function Parada({ s, opc }: { s: Spread; opc: OpcAbre }) {
  const Lv = useLivro();
  const { licao } = Lv;
  const b = s.bloco as BlocoLicao, n = s.n as number, i = n - 1, ex = b.exemplo, N = licao.blocos.length;
  const M = useMedidas();
  const ap = useMemo(() => apoioDe(licao.id), [licao.id]);
  const angEx = useMemo(() => angulosDoExemplo(b), [b]);

  const [st, setSt] = useState<Est>(() => {
    const nP = roteiroDaParada(b).length;
    // sem passo pedido no endereço, a parada reabre onde o aluno estava (voltar do mapa não recomeça do passo 1)
    let p = Math.max(0, Math.min(nP - 1, opc.passo ?? Lv.passoDe(b.id)));
    if (opc.onde) { const o = opc.onde; const j = roteiroDaParada(b).findIndex((x) => x.t === o.t && (!('i' in x) || ('i' in o && x.i === o.i))); if (j >= 0) p = j; }
    return { p, tudo: !!opc.tudo, folha: opc.folha === 'B' || opc.folha === 'C' ? opc.folha : 'A', novo: -1, vezEx: null, n: 0 };
  });
  const [palpite, setPalpite] = useState(() => Lv.vista.palpites[b.id] || '');

  /* ---------- o plano das folhas (medido fora da tela, depois de a mesa existir) ---------- */
  const chaveBase = [licao.id, b.id, M.w, M.h, M.vez, Math.ceil(palpite.length / 40)].join('|');
  const chavePlano = [chaveBase, st.p, st.tudo, st.folha].join('|');
  const [plano, setPlano] = useState<{ chave: string } & PlanoFolha>({ chave: '', corte: b.texto.length, excl: [], fixa: null });
  const pronto = plano.chave === chavePlano;
  const v: Vista = { passo: st.p, tudo: st.tudo, folha: st.folha, corte: plano.corte, excl: plano.excl };
  const { rot, ordem, passo, at, folha, nTxt, nEx, ultimaFolha, noFecho } = leVista(b, v);

  const esqBase = { licao, i, materia: Lv.materia, M, f: Lv.ferr, ap, palpite, marcas: Lv.vista.marcas };
  const baseRef = useRef(esqBase); baseRef.current = esqBase;
  const viva = useRef<FiguraViva>({ atual: null, chave: '' });
  const raizRef = useRef<HTMLElement | null>(null);
  /** o que a figura faz depois do próximo desenho (o passo novo do exemplo, o movimento do parágrafo novo) */
  const depois = useRef<((fig: NonNullable<FiguraViva['atual']>) => void) | null>(null);
  /** onde o começo da explicação estava antes do passo: se uma caixa de apoio sai no fim da parada, o texto desliza */
  const ancoraY = useRef<number | null>(null);
  const ancora = () => raizRef.current && (um('.folha.esq .txt', raizRef.current) || um('.folha.esq .ex-ini', raizRef.current));

  useLayoutEffect(() => {
    if (pronto) return;
    const host = document.querySelector<HTMLElement>('.lv > .lv-main');
    if (!host) return;
    const pl = criaPlanejador(host, M, b, chaveBase, (r) => <EsqParada {...baseRef.current} v={r} />).plano(st.p, st.tudo, st.folha);
    setPlano({ chave: chavePlano, ...pl });
  });
  useEffect(() => () => { viva.current.atual?.para(); }, []);

  /* ---------- depois de desenhar e medir ---------- */
  const figura: InfoFigura = {
    cena: b.cena, folhaB: folha === 'B', chave: i + (folha === 'B' ? 'B' : 'A'),
    // na folha do exemplo, a figura mostra o ângulo do passo do exemplo (o último, na seção inteira)
    angEx: folha === 'B' && angEx ? angEx[Math.max(0, (st.tudo ? angEx.length : nEx) - 1)] : null,
    op: folha === 'B' ? { exemplo: true, angs: angEx || [], raioEx: ap.raioEx?.[b.id] } : { angs: (b.mov || []).flatMap((m) => (m || []).map((x) => x[0])) },
    mov: (!st.tudo && at.t === 'p' && b.mov?.[at.i]) || null,
  };
  const aoMedir = (raiz: HTMLElement) => {
    raizRef.current = raiz;
    const [e, d] = todos('.folha', raiz);
    if (ex && d) { const fi = um('.ficha-ex', d); if (fi) aplicaRiscas(fi, ex, nEx); }
    if (e) folga(e, { M, fixa: plano.fixa });
    if (d) folga(d, { M, figura, viva: viva.current });
  };
  useLayoutEffect(() => {
    if (!pronto) return;
    const fig = viva.current.atual, acao = depois.current; depois.current = null;
    if (fig && acao) acao(fig);
    // a caixa de apoio que saiu no fim da parada: o texto desliza para o lugar novo, em vez de saltar
    const y0 = ancoraY.current, a1 = ancora(); ancoraY.current = null;
    if (y0 != null && a1 && !reduz()) {
      const dy = y0 - a1.getBoundingClientRect().top;
      if (Math.abs(dy) > 1) for (let el: Element | null = a1; el; el = el.nextElementSibling) if (!el.classList.contains('lv-enche')) el.animate([{ transform: `translateY(${dy}px)` }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.2,.7,.2,1)' });
    }
  }, [pronto, st.n]); // eslint-disable-line react-hooks/exhaustive-deps

  /* R9: a parada fica lida quando o aluno chega ao fim dela (o fecho do passo a passo, ou a última folha da seção inteira) */
  const chegou = pronto && noFecho && ultimaFolha;
  useEffect(() => { if (chegou) Lv.marcaLida(b.id); }, [chegou]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { Lv.guardaPasso(b.id, passo); }, [passo]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (st.n === 0 || st.tudo) return;
    Lv.fala(at.t === 'q' ? textoPuro(b.pergunta) : at.t === 'p' ? textoPuro(b.texto[at.i]) : at.t === 'e' ? `Passo ${at.i + 1}. ${textoPuro(ex!.passos[at.i].faz)} ${textoPuro(ex!.passos[at.i].conta)}` : `Guarde: ${textoPuro(b.guarde)}`);
  }, [st.n]); // eslint-disable-line react-hooks/exhaustive-deps

  /* ---------- palpite: o que o aluno acha, escrito na pergunta; reaparece no fim, junto do Guarde (não é corrigido) ---------- */
  const guardaPalpite = useCallback(() => {
    const el = document.getElementById('lv-palp') as HTMLTextAreaElement | null;
    if (!el) return;
    const t = el.value.replace(/\s+/g, ' ').trim();
    Lv.guardaPalpite(b.id, t); setPalpite(t);
  }, [Lv, b.id]);
  const guardaRef = useRef(guardaPalpite); guardaRef.current = guardaPalpite;
  useEffect(() => () => guardaRef.current(), []);

  /* ---------- andar ---------- */
  const muda = (x: Partial<Est>, mesmaFolha = false) => {
    guardaPalpite(); Lv.mostraPop(null);
    ancoraY.current = mesmaFolha && !st.tudo && !x.tudo ? ancora()?.getBoundingClientRect().top ?? null : null;
    setSt((a) => ({ ...a, novo: -1, vezEx: null, ...x, n: a.n + 1 }));
  };
  const proxima = () => { guardaPalpite(); Lv.guardaPasso(b.id, 0); if (Lv.rota === i) Lv.defineRota(null); if (Lv.reler === b.id) Lv.defineReler(null); Lv.ir(Lv.spreads[n + 1].id); };
  const continuar = () => {
    if (st.tudo) return;
    if (passo >= rot.length - 1) { proxima(); return; }
    const px = rot[passo + 1];
    depois.current = (fig) => { if (px.t === 'e' && angEx) fig.angulo(angEx[px.i], 700); else if (px.t === 'p' && b.mov?.[px.i]) fig.toca(b.mov[px.i]!); };
    muda({ p: passo + 1, novo: passo + 1 }, px.f === at.f);
  };
  const voltar = () => { if (st.tudo || passo === 0) return; muda({ p: passo - 1 }, rot[passo - 1].f === at.f); };
  const vaiFolha = (f: FolhaParada) => muda({ folha: f });
  const avanca = (d: 1 | -1): boolean => {
    if (st.tudo) { const outra = ordem[ordem.indexOf(folha) + d]; if (outra) vaiFolha(outra); else if (d > 0) proxima(); return true; }
    if (d > 0) continuar(); else voltar();
    return true;
  };
  const tocar = () => {
    const fig = viva.current.atual;
    if (!fig) return;
    // na folha do exemplo, "Tocar de novo" passa pelos ângulos do exemplo, um por passo; na folha do texto, repete o
    // movimento do parágrafo da vez (ou a cena)
    if (folha === 'B' && angEx) {
      const lista: Mov = [[(ROTEIRO[b.cena] || [[0, 0]])[0][0], 0]];
      angEx.forEach((g) => { const a = lista[lista.length - 1][0]; if (g !== a) lista.push([g, Math.max(700, Math.min(4200, Math.abs(g - a) * 8))]); });
      fig.cena(b.cena, 'fica'); fig.toca(lista);
    } else if (!st.tudo && at.t === 'p' && b.mov?.[at.i]) fig.toca(b.mov[at.i]!);
    else fig.cena(fig.cenaAtual());
  };
  const passoEx = (j: number) => { if (angEx) depois.current = (fig) => fig.angulo(angEx[j], 700); setSt((a) => ({ ...a, vezEx: j, novo: -1, n: a.n + 1 })); };

  /* ---------- marca-texto do aluno: selecionar um trecho do texto e passar o marca-texto (botão junto da seleção, ou M) ---------- */
  const paragrafos = useCallback(() => (raizRef.current ? todos('.par', raizRef.current).filter((p) => p.dataset.i != null && p.offsetParent !== null) : []), []);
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
  const selecao = (): { r: Range; ps: [HTMLElement, [number, number]][] } | null => {
    const sel = typeof getSelection === 'function' ? getSelection() : null;
    if (!sel || !sel.rangeCount || sel.isCollapsed) return null;
    const r = sel.getRangeAt(0);
    const ps = paragrafos().map((p): [HTMLElement, [number, number] | null] => [p, faixaEm(p, r)]).filter((x): x is [HTMLElement, [number, number]] => !!x[1]);
    return ps.length ? { r, ps } : null;
  };
  const passaMarca = (ps: [HTMLElement, [number, number]][]) => {
    ps.forEach(([p, [s0, e0]]) => { const pi = +p.dataset.i!; Lv.marcaTexto(b.id, pi, textoPuro(b.texto[pi]), s0, e0); });
    getSelection()?.removeAllRanges();
    Lv.fala('Trecho marcado. Ele aparece na Folha de véspera, nesta parada.');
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
  const cliqueTexto = (ev: React.MouseEvent<HTMLElement>) => {
    if (typeof getSelection === 'function' && !getSelection()?.isCollapsed) return; // está selecionando: não apaga
    const mk = (ev.target as HTMLElement).closest<HTMLElement>('.lv-mt'), par = mk?.closest<HTMLElement>('.lv-par');
    if (!mk || !par || par.dataset.i == null || mk.dataset.f == null) return;
    const rc = mk.getBoundingClientRect(), pi = +par.dataset.i, nf = +mk.dataset.f;
    Lv.mostraPop({ modo: 'apagar', x: rc.left + rc.width / 2, y: Math.max(50, rc.top), rotulo: 'Apagar a marca', acao: () => Lv.apagaMarca(b.id, pi, nf) });
  };
  /** tecla M: só com um trecho selecionado passa o marca-texto; sem seleção, M é o mapa (a moldura cuida) */
  const teclaM = (e: KeyboardEvent): boolean => {
    if (e.key !== 'm' && e.key !== 'M') return false;
    const x = selecao();
    if (!x) return false;
    passaMarca(x.ps); Lv.mostraPop(null);
    return true;
  };
  useGanchos({ avanca, enter: () => { avanca(1); }, tecla: teclaM }, Lv.ganchos);

  /* ---------- a página direita: figura, ficha e o botão que leva adiante ---------- */
  // um botão só para andar (R9): "Continuar" no passo a passo; no fim da parada, a próxima pelo nome; na última, "Confira"
  let ac;
  if (noFecho && ultimaFolha) ac = i < N - 1
    ? <button className="lv-bt-ir" type="button" onClick={proxima}><span>Próxima: {n + 1}. {textoPuro(licao.blocos[i + 1].titulo)}</span><IcSeta /></button>
    : <button className="lv-bt-ir" type="button" onClick={proxima}>Confira<IcSeta /></button>;
  else if (st.tudo) ac = ordem[ordem.indexOf(folha) + 1] === 'B'
    ? <button className="lv-bt-ir" type="button" onClick={() => vaiFolha('B')}>Ver o exemplo<IcSeta /></button>
    : <button className="lv-bt-ir" type="button" onClick={() => vaiFolha('C')}>Continuar<IcSeta /></button>;
  else ac = <button className="lv-bt-ir" type="button" onClick={continuar}>Continuar<IcSeta /></button>;
  const link = st.tudo
    ? <button className="lv-lk" type="button" data-livre="" onClick={() => muda({ tudo: false, p: 0 }, true)}>Voltar ao passo a passo</button>
    : <button className="lv-lk" type="button" data-livre="" onClick={() => muda({ tudo: true, folha: 'A' }, true)}>ver a seção inteira</button>;
  let ficha = null;
  if (folha !== 'B') {
    // a ficha de fórmulas só aparece depois da explicação inteira: na pergunta, ela seria a resposta
    if ((st.tudo || nTxt >= b.texto.length) && (b.formula || b.tabela)) ficha = <><V1 c="folga" /><FichaForm b={b} chave={chaveFicha(licao.id, b.id)} f={Lv.ferr} /><V1 /></>;
  } else if (ex) {
    // exemplo à mão: as linhas que ainda vão ser escritas já mostram o número (tracejado) e "Resposta", como uma folha de exercício
    const tudoEx = nEx >= ex.passos.length, comFr = ex.resposta.includes('\\frac'), mostraResp = tudoEx && (noFecho || st.tudo), entrou = st.novo === passo;
    ficha = (
      <>
        <V1 c="folga" data-pri={2} />
        <aside className={k('ficha ficha-ex', comFr && 'justa')} aria-label="Exemplo resolvido à mão">
          <Clipe />
          <L c="rel"><span className="lv-t-rot lv-cor">Exemplo, à mão</span>{nEx > 0 && <button className="lv-acao lv-neutra" type="button" data-livre="" onClick={(e) => { const fi = e.currentTarget.closest<HTMLElement>('.lv-ficha'); if (fi) escreveDeNovo(fi); }}>Escrever de novo</button>}</L>
          {ex.passos.map((p, j) => {
            const it = p.risca?.itens || [];
            return (
              <div key={j} data-exlinha={j} className={k('ex-l', entrou && j === nEx - 1 && !mostraResp && 'novo', j >= nEx && 'futuro', st.vezEx === j && 'vez',
                it.some((x) => x[2] === 'cima') && 'rv-cima', it.some((x) => x[2] === 'baixo') && 'rv-baixo')}>
                <L c="exn"><span className="lv-t-exn">{j + 1}</span></L>
                <Html tag="div" c="lv-l lv-conta" h={htmlConta(p.conta)} aria-hidden={j >= nEx || undefined} />
              </div>
            );
          })}
          <Html tag="div" c={k('l resp', entrou && mostraResp && 'novo', !mostraResp && 'futuro')}
            h={`<span class="lv-t-rot">Resposta</span> &nbsp;<span class="lv-resp-m"${mostraResp ? '' : ' aria-hidden="true"'}>${htmlMao(ex.resposta)}</span>`} />
        </aside>
        <V1 c={comFr ? 'folga' : undefined} data-pri={comFr ? 6 : undefined} />
      </>
    );
  }
  const dir = (
    <>
      <div className="lv-fig-c lv-rel">
        <L c="dica-fig"><span className="lv-t-peq">{ap.dica?.[b.id] || 'Arraste o ponto P para testar.'}</span></L>
        <button className="lv-mini-bt" type="button" data-livre="" onClick={tocar}>Tocar de novo</button>
        <div data-fig="" />
      </div>
      {ficha}
      <div className="lv-enche" />
      <footer className="lv-pe"><div className="lv-pe-cx"><div className="lv-acoes" data-livre="">{ac}</div><L c="pe-lk">{link}</L></div></footer>
    </>
  );
  const abas: Aba[] = Lv.spreads.map((x, j) => ({
    rot: x.aba, dica: x.bloco ? textoPuro(x.titulo) : undefined, txt: !x.bloco, atual: x.id === s.id, lida: !!x.bloco && !!Lv.vista.lida[x.bloco.id],
    sepAntes: j === 1 || j === Lv.spreads.length - 2, ir: () => { guardaPalpite(); Lv.ir(x.id); },
  }));
  return (
    <Fichario M={M} pronto={pronto} aoMedir={aoMedir} area={Lv.area} rotuloAbas="Paradas do capítulo" abas={abas}
      troca={`${s.id}|${st.tudo ? folha : ''}`}
      aoClicarEsq={cliqueTexto}
      esq={<EsqParada {...esqBase} v={{ ...v, passo, folha }} novo={st.novo === passo} toks={opc.marca} aoPalpite={() => guardaPalpite()} aoPassoEx={passoEx} vezEx={st.vezEx} />}
      dir={dir} />
  );
}
