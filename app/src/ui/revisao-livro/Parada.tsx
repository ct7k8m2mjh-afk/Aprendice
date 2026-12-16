import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { chaveMarca, miniOnda, nrm, ondaD, palavrasInteiras, PALPITE_MAX, passosDaParada, rotuloAvanca, textoPuro, type BlocoLicao, type Mov, type PassoParada, type Spread, type TabelaLicao } from '../../logica/revisaoLivro';
import { criaCaderno, type MotorCaderno } from './caderno';
import { IcoCuidado, k, PaginaDupla, reduz, Seta, SetaE, TeclaDir, useGanchos, useLivro, usePapel, type OpcAbre } from './comum';
import { figura } from './figuras/registro';
import { Tocador } from './figuras/tocador';
import { TextoLicao } from './TextoLicao';

/** O caminho do capítulo em miniatura, no rodapé da página da parada (alvos de 24 px). */
function MiniMapa({ iAtual }: { iAtual: number }) {
  const L = useLivro();
  const B = L.licao.blocos, W = 258, H = 34, P = miniOnda(B.length, W, H, 12);
  return (
    <nav className="lv-mini-mapa" aria-label="Mapa do capítulo em miniatura">
      <svg viewBox={`0 0 ${W} ${H}`} aria-hidden="true"><path d={ondaD(P)} /></svg>
      {B.map((b, i) => (
        <button key={b.id} type="button" className={k(L.vista.est[b.id])} style={{ left: P[i].x, top: P[i].y }} title={`${i + 1}. ${b.titulo}`}
          aria-label={`Parada ${i + 1}: ${b.titulo}`} aria-current={i === iAtual ? 'true' : undefined} onClick={() => L.ir('s' + (i + 1))}><i /></button>
      ))}
    </nav>
  );
}

function Tabela({ t, col, visivel, linhas, aoLevar }: { t: TabelaLicao; col: number; visivel: boolean; linhas: number; aoLevar: (c: number) => void }) {
  const cel = (c: string) => (c === '+' ? <span className="lv-pos">+</span> : c === '−' ? <span className="lv-neg">−</span> : <TextoLicao t={c} />);
  return (
    <div className="lv-tab-w" hidden={!visivel}>
      <table className="lv-tab">
        <thead><tr>{t.cab.map((c, j) => (j
          ? <th key={j} scope="col" data-c={j} className={k(col === j && 'on')} tabIndex={0} role="button" aria-label={`${textoPuro(c)}: mostrar na figura`}
              onClick={() => aoLevar(j)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); aoLevar(j); } }}><TextoLicao t={c} /></th>
          : <th key={j}><TextoLicao t={c} /></th>))}</tr></thead>
        <tbody>{t.lin.map((l, i) => (
          <tr key={i} className={k('r-' + nrm(textoPuro(l[0])).replace(/[^a-z0-9]+/g, '-'), i > linhas && 'fut')}>
            {l.map((c, j) => (j ? <td key={j} data-c={j} className={k(col === j && 'on')} onClick={() => aoLevar(j)}>{cel(c)}</td> : <th key={j} scope="row"><TextoLicao t={c} /></th>))}
          </tr>
        ))}</tbody>
      </table>
    </div>
  );
}

interface Est { p: number; tudo: boolean; ajuda: boolean; livre: boolean; anim: boolean; n: number }

/**
 * PARADA: uma página dupla do livro lida no ritmo da aula. À esquerda, a pergunta primeiro, depois um parágrafo por
 * clique, o exemplo passo a passo e o fecho ("Guarde", "Cuidado", "Entendi" ou "Ainda não"). À direita, a figura
 * animada acompanha cada passo, e o caderno escreve a conta do exemplo.
 * → e Enter: um passo adiante; no fecho valem "Entendi" (marcam e viram a página). ← volta um passo.
 */
export function Parada({ s, opc }: { s: Spread; opc: OpcAbre }) {
  const L = useLivro();
  const papel = usePapel();
  const b = s.bloco as BlocoLicao, n = s.n as number, ex = b.exemplo, N = L.licao.blocos.length;
  const PASSOS = useMemo(() => passosDaParada(b), [b]);
  const ULTP = PASSOS.length - 1, P_E0 = PASSOS.findIndex((x) => x.t === 'e0');
  const tipo = figura(L.licao.figura);

  const [st, setSt] = useState<Est>(() => {
    // sem passo pedido no endereço, a parada reabre onde o aluno estava (voltar do mapa não recomeça do passo 1)
    let p = Math.max(0, Math.min(ULTP, opc.passo ?? L.passoDe(b.id)));
    if (opc.onde) { const o = opc.onde; const j = PASSOS.findIndex((x) => x.t === o.t && (!('i' in x) || ('i' in o && x.i === o.i))); if (j >= 0) p = j; }
    return { p, tudo: !!opc.tudo, ajuda: false, livre: false, anim: false, n: 0 };
  });
  const { p: kp, tudo, ajuda, livre } = st;
  const passo: PassoParada = PASSOS[kp];
  const fase = passo.t === 'q' || passo.t === 'p' ? 'texto' : passo.t === 'f' ? 'fecho' : 'ex';
  const lado = tudo ? !!ex : passo.t === 'e0' || passo.t === 'e';
  const pi = tudo ? 99 : passo.t === 'p' ? passo.i : passo.t === 'q' ? -1 : 99;
  const ei = passo.t === 'e' ? passo.i : passo.t === 'e0' ? -1 : 99;

  const scRef = useRef<HTMLElement>(null), rdRef = useRef<HTMLDivElement>(null), figCRef = useRef<HTMLDivElement>(null), motorRef = useRef<HTMLDivElement>(null);
  const cadRef = useRef<HTMLDivElement>(null), acoesRef = useRef<HTMLDivElement>(null);
  const fig = useRef<Tocador | null>(null), cad = useRef<MotorCaderno | null>(null);
  const [valor, setValor] = useState(0), [faixa, setFaixa] = useState(0);
  const focoAcoes = useRef(false);
  const primeira = useRef(true);

  /* os dois motores (figura e caderno) nascem com a página e morrem com ela */
  useLayoutEffect(() => {
    const el = motorRef.current;
    if (!el || !tipo) return;
    const m = tipo.cria(el, { arrastar: true, cena: b.cena });
    m.aoMudar((ev) => { setValor(ev.valor); setFaixa(ev.faixa); });
    const t = new Tocador(m, b.cena);
    fig.current = t;
    return () => { t.para(); fig.current = null; el.replaceChildren(); primeira.current = true; };
  }, [b, tipo]);
  useLayoutEffect(() => {
    const el = cadRef.current;
    if (!el || !ex) return;
    const c = criaCaderno(ex, (m: Mov) => fig.current?.rota(m));
    cad.current = c; el.replaceChildren(c.el);
    return () => { c.para(); cad.current = null; el.replaceChildren(); };
  }, [ex]);

  /* a figura usa o espaço que a página tem: encolhe até caber na largura e na altura; abaixo do mínimo, a página rola */
  const mede = useCallback(() => {
    const rd = rdRef.current, el = figCRef.current, pin = rd?.parentElement;
    if (!rd || !el || !pin || !pin.clientWidth) return;
    const antes = el.style.getPropertyValue('--fig'), lg = rd.clientWidth, min = lado ? 200 : 250;
    let t = Math.min(lado ? 240 : b.tabela ? 372 : 436, lado ? Math.round(lg * .47) : lg - 6);
    rd.classList.add('lv-medindo');
    const poe = (v: number) => { el.style.setProperty('--fig', v + 'px'); el.style.setProperty('--fk', (420 / v).toFixed(3)); };
    poe(t);
    while (pin.scrollHeight > pin.clientHeight + 1 && t > min) { t = Math.max(min, t - 8); poe(t); }
    const c = cad.current?.el;
    if (c) { let ps = 96; c.style.removeProperty('--passo'); while (!tudo && pin.scrollHeight > pin.clientHeight + 1 && ps > 76) { ps -= 4; c.style.setProperty('--passo', ps + 'px'); } }
    if (antes && !reduz()) { el.style.setProperty('--fig', antes); void el.offsetWidth; }
    rd.classList.remove('lv-medindo'); poe(t);
    fig.current?.motor.escala(420 / t);
  }, [lado, tudo, b.tabela]);

  /* página que rola por dentro: a esquerda volta ao topo a cada passo; a direita mostra a linha do caderno que está sendo escrita */
  const sobe = useCallback(() => {
    const pe = scRef.current?.parentElement, pd = rdRef.current?.parentElement;
    if (pe) pe.scrollTop = 0;
    if (!pd) return;
    const c = cad.current?.el;
    if (!tudo && passo.t === 'e' && c) {
      const lis = [...c.querySelectorAll<HTMLElement>('.lv-passo')], alvo = passo.i === lis.length - 1 ? c.querySelector<HTMLElement>('.lv-cad-resp')! : lis[passo.i];
      const r = alvo.getBoundingClientRect(), cx = pd.getBoundingClientRect();
      if (r.bottom > cx.bottom - 8) pd.scrollTop += r.bottom - cx.bottom + 14; else if (lis[passo.i].getBoundingClientRect().top < cx.top) pd.scrollTop = 0;
    } else pd.scrollTop = 0;
  }, [tudo, passo]);

  /* o passo fica guardado (na parada que está saindo na virada, não) */
  useEffect(() => { if (papel.estado !== 'sai') L.guardaPasso(b.id, kp); }, [kp]); // eslint-disable-line react-hooks/exhaustive-deps

  /* figura e caderno acompanham o passo */
  const entrou = papel.estado === 'fixo';
  useLayoutEffect(() => {
    if (papel.estado === 'sai') { fig.current?.para(); cad.current?.para(); return; }
    // ao abrir, a página chega parada; quando a folha termina de virar, o passo é tocado
    const chegou = entrou && primeira.current;
    const anim = entrou && (primeira.current || st.anim);
    if (entrou) primeira.current = false;
    const f = fig.current, c = cad.current;
    if (tudo) { c?.tudo(); if (anim) f?.cena(b.cena, true); }
    else {
      if (c) { if (fase === 'ex') c.ate(passo.t === 'e' ? passo.i : -1, anim); else c.para(); }
      if (anim && !livre && f) {
        if (passo.t === 'q') f.toca();
        else if (passo.t === 'p') { const m = (b.mov || [])[passo.i]; if (m) f.rota(m); else f.toca(); }
        else if (passo.t === 'f' || passo.t === 'e0') f.cena(b.cena, true);
        else if (passo.t === 'e' && ex && !ex.passos[passo.i].mov) {
          // passagem sem movimento próprio: a figura fica onde a passagem anterior a deixou
          const ant = ex.passos.slice(0, passo.i).map((x) => x.mov).filter(Boolean).pop();
          if (ant) { const a = ant[ant.length - 1][0]; if (Math.abs(f.motor.valor() - a) > .5) f.rota([[a, 500]]); }
        }
      }
    }
    if (anim) {
      L.fala(passo.t === 'q' ? b.pergunta : passo.t === 'p' ? textoPuro(b.texto[passo.i]) : passo.t === 'e0' ? 'Exemplo. ' + textoPuro(ex!.enunciado)
        : passo.t === 'e' ? `Passo ${passo.i + 1}. ${textoPuro(ex!.passos[passo.i].faz)} ${textoPuro(ex!.passos[passo.i].conta)}` : `Guarde: ${textoPuro(b.guarde)}`);
    }
    // na chegada a medida é feita duas vezes: a figura se acerta primeiro com o caderno ainda na altura cheia e depois
    // com ele na altura que coube (o mesmo resultado, com ou sem a folha virando)
    mede(); if (chegou) mede();
    sobe();
    if (focoAcoes.current) { focoAcoes.current = false; acoesRef.current?.querySelector('button')?.focus({ preventScroll: true }); }
    // o que tinha o foco saiu da tela neste passo (o campo do palpite, um botão): o foco fica no livro, não no corpo da página
    const ativo = document.activeElement;
    if (entrou && (!ativo || ativo === document.body)) scRef.current?.closest<HTMLElement>('.lv-livro')?.focus({ preventScroll: true });
  }, [st, entrou, papel.estado]); // eslint-disable-line react-hooks/exhaustive-deps

  const muda = (x: Partial<Est>, anim = true) => {
    salvaRef.current(); L.mostraPop(null);
    focoAcoes.current = !!acoesRef.current?.contains(document.activeElement);
    setSt((a) => ({ ...a, ...x, anim, n: a.n + 1 }));
  };
  const vai = (p2: number) => { const p = Math.max(0, Math.min(ULTP, p2)); muda(PASSOS[p].t !== 'f' ? { p, ajuda: false, livre: false } : { p }); };
  const seguinte = () => L.ir(L.spreads[n + 1].id);
  const entendi = () => { L.marca(b.id, 'ok'); L.guardaPasso(b.id, 0); if (L.rota === n - 1) L.defineRota(null); if (L.reler === b.id) L.defineReler(null); seguinte(); };
  const aindaNao = () => { L.marca(b.id, 'dep'); muda({ ajuda: true }, false); };
  const alterna = () => muda({ tudo: !tudo });
  const avanca = (d: 1 | -1): boolean => {
    if (tudo) return false;
    if (d > 0) { if (kp < ULTP) vai(kp + 1); else if (ajuda) seguinte(); else entendi(); return true; }
    if (kp > 0) { vai(kp - 1); return true; }
    return false;
  };

  /* ---------- palpite: o que o aluno acha, escrito na pergunta; reaparece no fecho, junto do Guarde (não é corrigido) ---------- */
  const [palpite, setPalpite] = useState(() => L.vista.palpites[b.id] || '');
  const palpiteRef = useRef(palpite); palpiteRef.current = palpite;
  const salvaPalpite = () => L.guardaPalpite(b.id, palpiteRef.current);
  const salvaRef = useRef(salvaPalpite); salvaRef.current = salvaPalpite;
  useEffect(() => () => salvaRef.current(), []);
  const palpiteSalvo = L.vista.palpites[b.id] || '';

  /* ---------- marca-texto do aluno: selecionar um trecho do texto e passar o marca-texto (botão junto da seleção, ou M) ---------- */
  const paragrafos = useCallback(() => [...(scRef.current?.querySelectorAll<HTMLElement>('.lv-par[data-i]') || [])].filter((p) => p.offsetParent !== null), []);
  /** o trecho da seleção dentro de um parágrafo, em posições do texto corrido, já em palavras inteiras */
  const faixaEm = (p: HTMLElement, r: Range): [number, number] | null => {
    if (!r.intersectsNode(p)) return null;
    const base = document.createRange(); base.selectNodeContents(p);
    const t = p.textContent || '';
    let s = 0, e = t.length;
    if (p.contains(r.startContainer)) { const a = base.cloneRange(); a.setEnd(r.startContainer, r.startOffset); s = a.toString().length; }
    if (p.contains(r.endContainer)) { const a = base.cloneRange(); a.setEnd(r.endContainer, r.endOffset); e = a.toString().length; }
    return palavrasInteiras(t, s, e);
  };
  const selecao = (): { r: Range; ps: [HTMLElement, [number, number]][] } | null => {
    const sel = typeof getSelection === 'function' ? getSelection() : null;
    if (!sel || !sel.rangeCount || sel.isCollapsed) return null;
    const r = sel.getRangeAt(0);
    const ps = paragrafos().map((p): [HTMLElement, [number, number] | null] => [p, faixaEm(p, r)]).filter((x): x is [HTMLElement, [number, number]] => !!x[1]);
    return ps.length ? { r, ps } : null;
  };
  const passaMarca = (ps: [HTMLElement, [number, number]][]) => {
    ps.forEach(([p, [s, e]]) => { const pi = +p.dataset.i!; L.marcaTexto(b.id, pi, textoPuro(b.texto[pi]), s, e); });
    getSelection()?.removeAllRanges();
    L.fala('Trecho marcado. Ele aparece na Folha de véspera, nesta parada.');
  };
  const olhaRef = useRef<() => void>(() => {});
  olhaRef.current = () => {
    if (papel.estado === 'sai') return;
    const x = selecao();
    if (!x) { L.mostraPop((a) => (a && a.modo === 'marcar' ? null : a)); return; } // sem seleção: some só o balão de marcar
    const rc = x.r.getBoundingClientRect();
    L.mostraPop({ modo: 'marcar', x: rc.left + rc.width / 2, y: Math.max(50, rc.top), rotulo: 'Passar marca-texto', acao: () => passaMarca(x.ps) });
  };
  useEffect(() => {
    let t = 0;
    const olha = () => { clearTimeout(t); t = window.setTimeout(() => olhaRef.current(), 10); };
    const tecla = (e: KeyboardEvent) => { if (e.shiftKey || e.key === 'Shift') olha(); };
    document.addEventListener('mouseup', olha); document.addEventListener('keyup', tecla);
    return () => { clearTimeout(t); document.removeEventListener('mouseup', olha); document.removeEventListener('keyup', tecla); };
  }, []);
  const cliquePar = (ev: React.MouseEvent<HTMLParagraphElement>, i: number, c: string) => {
    if (typeof getSelection === 'function' && !getSelection()?.isCollapsed) return; // está selecionando: não navega nem apaga
    if (!tudo && (c === 'ant' || c === 'velho')) { vai(1 + i); return; }
    const mk0 = (ev.target as HTMLElement).closest<HTMLElement>('.lv-mt');
    if (!mk0) return;
    const rc = mk0.getBoundingClientRect(), n = +mk0.dataset.f!;
    L.mostraPop({ modo: 'apagar', x: rc.left + rc.width / 2, y: Math.max(50, rc.top), rotulo: 'Apagar a marca', acao: () => L.apagaMarca(b.id, i, n) });
  };
  /** tecla M: só com um trecho selecionado passa o marca-texto; sem seleção, M é o mapa (a moldura cuida). A marca só se apaga pelo balão. */
  const teclaM = (e: KeyboardEvent): boolean => {
    if (e.key !== 'm' && e.key !== 'M') return false;
    const x = selecao();
    if (!x) return false;
    passaMarca(x.ps); L.mostraPop(null);
    return true;
  };

  useGanchos({ avanca, enter: () => { avanca(1); }, mede, tecla: teclaM }, L.ganchos);

  const tecla = <span className="lv-tecla"><kbd>Enter</kbd>ou<kbd><TeclaDir /><span className="sr">seta para a direita</span></kbd></span>;
  const btEntendi = <button className="lv-bt-ir" type="button" onClick={entendi}>Entendi<Seta /></button>;
  let acoes;
  if (tudo) acoes = <>{btEntendi}<button className="lv-bt-2 lv-alto" type="button" onClick={alterna}>Voltar ao passo a passo</button></>;
  else if (passo.t === 'f') {
    acoes = ajuda ? (
      <div className="lv-sc-ajuda"><b>Marquei esta parada para você voltar depois.</b> Quer tentar por outro caminho?
        <div className="lv-ops">
          {tipo && <button className="lv-bt-2" type="button" onClick={() => { fig.current?.cena(tipo.cenaLivre, true); muda({ livre: true }, false); setTimeout(() => fig.current?.motor.foca(), 0); }}>Mexer na figura</button>}
          {ex
            ? <button className="lv-bt-2" type="button" onClick={() => { cad.current?.fator(2.1); muda({ ajuda: false, livre: false, p: P_E0 }); }}>Rever o exemplo devagar</button>
            : <button className="lv-bt-2" type="button" onClick={() => muda({ ajuda: false, livre: false, p: 0 })}>Reler do começo</button>}
          <button className="lv-bt-2" type="button" onClick={seguinte}>Seguir em frente</button>
        </div>
      </div>
    ) : <>{btEntendi}<button className="lv-bt-2 lv-alto" type="button" onClick={aindaNao}>Ainda não</button>{tecla}</>;
  } else acoes = <><button className="lv-bt-ir" type="button" onClick={() => avanca(1)}>{rotuloAvanca(PASSOS[kp + 1])}<Seta /></button>{kp === 0 && tecla}</>;

  const classePar = (i: number) => (i > pi ? 'fut' : i === pi ? 'atual' : i === pi - 1 ? 'ant' : 'velho');
  const classeFaz = (i: number) => (i > ei ? 'fut' : i === ei ? 'atual' : i === ei - 1 ? 'ant' : 'velho');
  const mk = opc.marca;
  const tab = b.tabela;
  const colTab = !tab ? -1 : tab.acende === 'quadrante' ? faixa : (tab.valores || []).indexOf(valor) + 1 || -1;
  const levaTab = (c: number) => { const v = tab?.valores?.[c - 1]; if (v != null) fig.current?.rota([[v, 650]]); };

  return (
    <PaginaDupla
      esq={
        <article className={k('sc', tudo && 'tudo', !tudo && passo.t === 'q' && 'so-perg')} data-fase={fase} ref={scRef}>
          <header className="lv-sc-cab"><div className="lv-sc-num" aria-hidden="true">{String(n).padStart(2, '0')}</div><h2><TextoLicao t={b.titulo} marca={mk} /></h2></header>
          <p className="lv-sc-perg"><TextoLicao t={b.pergunta} marca={mk} /></p>
          <p className="lv-sc-pense">Pense um instante. A resposta vem em seguida.</p>
          {!tudo && passo.t === 'q' && (
            <div className="lv-sc-palpite">
              <label htmlFor={'lv-palpite-' + b.id}>Escreva o que você acha (opcional)</label>
              <input id={'lv-palpite-' + b.id} type="text" autoComplete="off" maxLength={PALPITE_MAX} value={palpite}
                onChange={(e) => setPalpite(e.target.value)} onBlur={salvaPalpite}
                onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); avanca(1); } }} />
            </div>
          )}
          <div className="lv-sc-fluxo">
            <div className="lv-sc-txt">
              {b.texto.map((t, i) => {
                const c = classePar(i);
                return <p key={i} className={k('par', c)} data-n={i + 1} data-i={i}
                  onClick={(ev) => cliquePar(ev, i, c)}><TextoLicao t={t} marca={mk} faixas={L.vista.marcas[chaveMarca(b.id, i)]} /></p>;
              })}
            </div>
            <button className="lv-lk lv-sc-lido" type="button" onClick={() => vai(b.texto.length)}>Reler o texto ({b.texto.length} {b.texto.length === 1 ? 'parágrafo' : 'parágrafos'})</button>
            {ex && (
              <div className="lv-sc-ex">
                <p className="lv-ex-enun"><TextoLicao t={ex.enunciado} marca={mk} /></p>
                <ol className="lv-ex-faz">
                  {ex.passos.map((p, i) => {
                    const c = classeFaz(i);
                    return <li key={i} className={k(c)} onClick={() => { if (c === 'ant' || c === 'velho') vai(P_E0 + 1 + i); }}><span className="lv-n" aria-hidden="true">{i + 1}</span><span><TextoLicao t={p.faz} marca={mk} /></span></li>;
                  })}
                </ol>
              </div>
            )}
            <div className={k('sc-fecho', !b.cuidado && 'um')}>
              <span className="lv-rot">Guarde</span>
              <p className="lv-guarde"><span><TextoLicao t={b.guarde} marca={mk} /></span></p>
              {b.cuidado && <div className="lv-cuidado"><IcoCuidado /><p><b>Cuidado</b><TextoLicao t={b.cuidado} marca={mk} /></p></div>}
              {palpiteSalvo && <p className="lv-sc-tinha">Você tinha escrito: <q>{palpiteSalvo}</q> Compare com a frase acima.</p>}
            </div>
          </div>
          <footer className="lv-sc-pe">
            <div className="lv-sc-acoes" ref={acoesRef}>{acoes}</div>
            <div className="lv-sc-linha">
              <div className="lv-trilho">
                {PASSOS.map((_, i) => <i key={i} aria-hidden="true" className={k(i < kp ? 'feito' : i === kp ? 'atual' : '')} />)}
                <span>{tudo ? `Parada ${n} de ${N}` : `Parada ${n} de ${N} · passo ${kp + 1} de ${PASSOS.length}`}</span>
              </div>
              <button className="lv-lk" type="button" hidden={tudo} onClick={alterna}>ver a seção inteira</button>
            </div>
          </footer>
        </article>
      }
      dir={
        <div className={k('rd', tudo && 'tudo', lado && 'lado')} data-fase={fase} ref={rdRef}>
          <figure className={k('fig', livre && 'livre')}>
            <figcaption className="lv-fig-cab">
              <span className="lv-dica">{tipo ? (livre ? tipo.dicaLivre : tipo.dica) : ''}</span>
              <button className="lv-mini" type="button" onClick={() => { setSt((a) => ({ ...a, livre: false })); fig.current?.toca(); }}>Tocar de novo</button>
            </figcaption>
            <div className={k('fig-c', !b.formula && 'sem-f')} ref={figCRef}>
              <div ref={motorRef} />
              {b.formula && <div className="lv-formula" hidden={!(tudo || pi >= (b.formula_em || 0))} role="group" aria-label="Fórmula"><span className="lv-f"><TextoLicao t={b.formula} /></span></div>}
            </div>
          </figure>
          {tipo && (
            <div className="lv-chips" hidden={!(livre && fase === 'fecho' && !tudo)}>
              <span className="lv-rt">{tipo.atalhos.texto}</span>
              {tipo.atalhos.valores.map((v) => <button key={v} className={k('chip', valor === v && 'on')} type="button" onClick={() => fig.current?.rota([[v, 650]])}>{tipo.atalhos.rotulo(v)}</button>)}
            </div>
          )}
          {tab && <Tabela t={tab} col={colTab} visivel={tudo || pi >= (tab.em || 0)} linhas={tudo || !tab.linha_por_paragrafo ? 99 : pi} aoLevar={levaTab} />}
          {ex && <div ref={cadRef} className="lv-cad-w" />}
        </div>
      }
      folioE={<><b>{2 * n + 1}</b><button className="lv-volta-mapa" type="button" onClick={() => L.ir('mapa')}><SetaE />Mapa</button><span className="lv-enche" /><MiniMapa iAtual={n - 1} /></>}
      folioD={<><span>{L.licao.titulo}</span><b>{2 * n + 2}</b></>}
    />
  );
}
