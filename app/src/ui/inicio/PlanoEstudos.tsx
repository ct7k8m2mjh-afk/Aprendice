/**
 * Plano de estudos do Início (Aaron, rodadas 9 a 15 da proposta; no site em 24/12/2026).
 * O aluno monta o plano do dia em dois toques (a matéria, depois o tema; ou a Revisão do dia), até 4 tarefas. Com o
 * plano montado, as tarefas viram cartões que passam sozinhos: a da vez fica larga, as outras estreitas.
 * "Começar" abre direto a próxima questão do tema que o aluno ainda não fez; "Revisar" abre as revisões de hoje.
 * A tarefa se marca como feita sozinha quando o aluno responde as questões dela (e dá para marcar à mão).
 * O plano vale no dia e fica guardado no estado do aluno (Estado.planoEstudos).
 */
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { useNavigate } from 'react-router-dom';
import type { MateriaRevisao } from '../../dados/conteudo';
import { MATERIAS_ATIVAS } from '../../dados/materias';
import type { MateriaConteudo, MateriaId } from '../../dados/tipos';
import { esqueceRespostas } from '../../logica/historico';
import { atualiza } from '../../estado/loja';
import type { Estado, PlanoEstudos as Plano } from '../../estado/tipos';
import { minutosDe, segPorQuestao } from '../../logica/hoje';
import {
  alternaItem, buscaTemas, chaveTema, cumpriuSozinho, destinoDoItem, marcaCumpridos, marcaFeita, MAX_PLANO, planoDoDia, proximaPorFazer, REV,
  tarefaDoTema, temaDaChave, tiraItem,
} from '../../logica/planoEstudos';
import { regiaoDoEstado } from '../FiltroRegiao';
import { IcCerto, IcLupa, IcMais, IcQuestoes, IcTempo, IcVolta, IcX, movimentoReduzido, nomeMateriaDoTema, Objeto, objetoDe, OBJETO_REVISAO } from './pecas';

/** cada tarefa fica na vez por 10 segundos */
const DURACAO = 10000;

export interface RevisaoDoDia {
  /** revisões da sessão de hoje (o que o botão abre) */
  n: number;
  /** para onde o botão leva */
  destino: string;
  /** hoje não é dia de estudo e há revisões na fila: nenhuma prometida */
  livre?: boolean;
}

interface Item {
  k: string; casa: boolean; cls: string; mat: string; titulo: string; obj: string; acao: string;
  nq: number; min: number; destino: string;
  /** o que decide a marca automática de feito */
  respondidas?: number; restam?: number;
  /** tema todo feito: o botão abre estas questões em branco de novo */
  refaz?: string[];
  /** tamanho da sessão se entrasse no plano agora */
  sessao: number;
}

const IcPausa = () => (<>
  <svg className="p" viewBox="0 0 16 16" aria-hidden="true"><rect x="3.5" y="3" width="3.2" height="10" rx="1" /><rect x="9.3" y="3" width="3.2" height="10" rx="1" /></svg>
  <svg className="t" viewBox="0 0 16 16" aria-hidden="true"><path d="M5 3.2v9.6a.6.6 0 0 0 .9.5l7.6-4.8a.6.6 0 0 0 0-1L5.9 2.7a.6.6 0 0 0-.9.5z" /></svg>
</>);

function salva(f: (p: Plano) => Plano) {
  atualiza((x) => {
    const antes = planoDoDia(x.planoEstudos);
    const depois = f(antes);
    return depois === antes && x.planoEstudos ? x : { ...x, planoEstudos: depois };
  });
}

export function PlanoEstudos({ e, todas, conteudos, revisao }: {
  e: Estado; todas: MateriaRevisao[]; conteudos: Partial<Record<MateriaId, MateriaConteudo>> | null; revisao: RevisaoDoDia;
}) {
  const vai = useNavigate();
  const plano = planoDoDia(e.planoEstudos);
  const conj = regiaoDoEstado(e).conj;
  const seg = segPorQuestao(e.materias);
  const [escolhendo, setEscolhendo] = useState(false);
  const [mat, setMat] = useState<MateriaId | ''>('');
  const [q, setQ] = useState('');
  const [aviso, setAviso] = useState('');
  const [atual, setAtual] = useState(0);
  const [pausado, setPausado] = useState(movimentoReduzido);
  const sec = useRef<HTMLElement>(null);
  const fila = useRef<HTMLOListElement>(null);
  const foco = useRef<string | null>(null);        // seletor do que recebe o foco depois do próximo desenho
  const avisoAte = useRef(0);

  /* ---------- o que é cada item ---------- */
  const item = (k: string): Item | null => {
    if (k === REV) {
      return { k, casa: true, cls: 'pz-da-casa', mat: 'Revisão', titulo: 'Revisão do dia', obj: OBJETO_REVISAO, acao: 'Revisar', nq: revisao.n,
        min: revisao.n ? minutosDe(revisao.n, seg) : 0, destino: destinoDoItem(k, { revisao: revisao.destino, destinoTema: null }), restam: revisao.n, sessao: revisao.n };
    }
    const t = temaDaChave(k);
    const mc = t && todas.find((x) => x.id === t.m);
    const mod = t && conteudos?.[t.m]?.modulos.find((x) => x.id === t.mod);
    const info = t && MATERIAS_ATIVAS.find((x) => x.id === t.m);
    if (!t || !mc || !mod || !info) return null;
    const tarefa = tarefaDoTema(mod.subs.map((s) => s.id), (s) => mc.porSub.get(s) || [], e.materias[t.m], conj, seg, plano.marcos?.[k]);
    return { k, casa: false, cls: `m-${t.m}`, mat: nomeMateriaDoTema(t.m, info.nome, t.mod), titulo: mod.nome, obj: objetoDe(t.m, t.mod), acao: 'Começar',
      nq: tarefa.questoes, min: tarefa.minutos, destino: destinoDoItem(k, { revisao: revisao.destino, destinoTema: tarefa.destino }), refaz: tarefa.refaz, respondidas: tarefa.respondidas, sessao: tarefa.sessao };
  };
  const pronto = plano.itens.every((k) => k === REV || !!conteudos?.[temaDaChave(k)?.m as MateriaId]);
  const itens = pronto ? plano.itens.map(item).filter((x): x is Item => !!x) : [];
  const NT = itens.length;
  const feitas = new Set(plano.feitas);
  const nFeitas = itens.filter((x) => feitas.has(x.k)).length;
  const tudoFeito = NT > 0 && nFeitas >= NT;
  const naEscolha = !plano.itens.length || escolhendo;
  const iAtual = Math.min(atual, Math.max(0, NT - 1));

  // a tarefa cumprida se marca sozinha (uma vez por tarefa; se o aluno desmarcar, o site não insiste)
  const cumpridos = itens.filter((x) => cumpriuSozinho(plano, x.k, { respondidas: x.respondidas, restam: x.restam })).map((x) => x.k).join(',');
  useEffect(() => { if (cumpridos) salva((p) => marcaCumpridos(p, cumpridos.split(','))); }, [cumpridos]);

  // ao abrir, a da vez é a primeira por fazer
  const jaAbriu = useRef(false);
  useEffect(() => {
    if (jaAbriu.current || !NT) return;
    jaAbriu.current = true;
    if (feitas.has(itens[0].k)) setAtual(Math.max(0, proximaPorFazer(plano, 0)));
  }); // eslint-disable-line react-hooks/exhaustive-deps

  // o foco pedido pelo último gesto
  useEffect(() => {
    const alvo = foco.current;
    if (!alvo) return;
    foco.current = null;
    sec.current?.querySelector<HTMLElement>(alvo)?.focus({ preventScroll: true });
  });

  const avisa = (txt: string) => {
    avisoAte.current = Date.now() + 2400;
    setAviso(txt);
    window.setTimeout(() => { if (Date.now() >= avisoAte.current) setAviso(''); }, 2500);
  };

  /* ---------- a escolha ---------- */
  const escolhe = (k: string) => {
    const it = item(k);
    const r = alternaItem(plano, k, { t: Date.now(), n: it ? it.sessao : 0 }).r;
    if (r === 'cheio') { avisa('Plano cheio.'); return; }
    salva((p) => alternaItem(p, k, { t: Date.now(), n: it ? it.sessao : 0 }).plano);
    if (r === 'entrou') {
      setEscolhendo(false); setMat(''); setQ('');
      setAtual(plano.itens.length);                 // a tarefa nova é a da vez
      foco.current = '.bp-p[aria-current="true"] .pz-tecla:not(:disabled), .bp-p[aria-current="true"] .pz-feito';
    } else if (plano.itens.length > 1) { setEscolhendo(false); setAtual(0); } else foco.current = '.s9-m';
  };
  const cliqueEscolha = (b: HTMLButtonElement, acao: () => void) => { if (b.getAttribute('aria-disabled') === 'true') avisa('Plano cheio.'); else acao(); };
  const teclaEscolha = (ev: React.KeyboardEvent) => {
    if (ev.key !== 'Escape') return;
    if (q) { setQ(''); foco.current = '#s9a-q'; ev.stopPropagation(); }
    else if (mat) { foco.current = `.s9-m[data-mat="${mat}"]`; setMat(''); ev.stopPropagation(); }
    else if (plano.itens.length) { setEscolhendo(false); foco.current = '.bp-mais9 button, .bp-p[aria-current="true"] .pz-tecla'; }
  };
  const catalogo = useMemo(() => MATERIAS_ATIVAS.map((m) => ({
    id: m.id, nome: m.nome,
    temas: (conteudos?.[m.id]?.modulos || []).map((t) => ({ id: t.id, nome: t.nome, subs: t.subs.map((s) => s.nome) })),
  })), [conteudos]);
  const buscando = q.trim().replace(/\s+/g, '').length >= 2;
  const achados = useMemo(() => (buscando ? buscaTemas(q, catalogo) : []), [buscando, q, catalogo]);
  const cheio = plano.itens.length >= MAX_PLANO;

  const botaoTema = (k: string, cls: string, texto: string, sub?: string) => {
    const on = plano.itens.includes(k);
    return (
      <button key={k} type="button" className={`s9-t ${cls}`} data-k={k} aria-pressed={on} aria-disabled={!on && cheio ? true : undefined}
        onClick={(ev) => cliqueEscolha(ev.currentTarget, () => escolhe(k))}>
        <span><b>{texto}</b>{sub && <small>{sub}</small>}</span><i className="s9-ok" aria-hidden="true"><IcCerto /></i>
      </button>
    );
  };

  /* ---------- os cartões: a largura da tarefa da vez e a passagem automática ---------- */
  const COLS = NT + (NT < MAX_PLANO ? 1 : 0);
  useLayoutEffect(() => {
    const f = fila.current;
    if (!f || naEscolha) return;
    const mede = () => {
      // a largura do cartão aberto, pela mesma conta do navegador: o "Adicionar" tem largura fixa e não entra na divisão
      // (com ele na divisão, o corpo ficava mais largo que o cartão e o botão de tirar saía para fora, cortado)
      const g = parseFloat(getComputedStyle(f).columnGap) || 14, cresce = parseFloat(getComputedStyle(f).getPropertyValue('--bp-g')) || 4.6;
      const mais = f.querySelector<HTMLElement>(':scope > .bp-mais9');
      const fixo = mais && getComputedStyle(mais).flexGrow === '0' ? mais.offsetWidth : 0;
      const partes = fixo ? NT : COLS;
      const livre = f.clientWidth - fixo - g * (COLS - 1);
      // os cartões fechados têm largura mínima: o aberto fica com o que sobra
      const fechado = f.querySelector<HTMLElement>(":scope > .bp-p:not([aria-current='true'])");
      const minimo = fechado ? parseFloat(getComputedStyle(fechado).minWidth) || 0 : 0;
      const cada = Math.max(minimo, livre / (cresce + partes - 1));
      f.style.setProperty('--bp-l', Math.floor(livre - (partes - 1) * cada) + 'px');
    };
    mede();
    const ro = new ResizeObserver(mede);
    ro.observe(f);
    return () => ro.disconnect();
  }, [COLS, NT, naEscolha]);

  // a cor da barra do alto da caixa acompanha a tarefa da vez
  const [barra, setBarra] = useState('');
  useLayoutEffect(() => {
    const p = fila.current?.querySelector<HTMLElement>('.bp-p[aria-current="true"]');
    if (!p) return;
    const cs = getComputedStyle(p);
    setBarra(itens[iAtual]?.casa ? 'var(--marca-lima)' : cs.getPropertyValue('--p').trim() || cs.getPropertyValue('--c').trim());
  }, [iAtual, NT, naEscolha, itens[iAtual]?.k]); // eslint-disable-line react-hooks/exhaustive-deps

  // a passagem: troca a cada 10 s; para com o mouse em cima dos cartões, com o foco do teclado dentro, no botão de pausar,
  // com a aba escondida, com tudo feito e com uma tarefa só
  const vivo = useRef({ atual: iAtual, pausado, tudoFeito, NT, plano });
  vivo.current = { atual: iAtual, pausado, tudoFeito, NT, plano };
  const dentro = useRef(false), comFoco = useRef(false), prog = useRef(0);
  useEffect(() => { prog.current = 0; fila.current?.querySelectorAll<HTMLElement>('.bp-tempo').forEach((x) => x.style.setProperty('--prog', '0')); }, [iAtual, NT, tudoFeito]);
  useEffect(() => {
    if (naEscolha || !NT) return;
    let q2 = 0, ultimo = 0, rodando = true;
    const quadro = (agora: number) => {
      if (!rodando) return;
      const v = vivo.current, dt = Math.min(120, agora - (ultimo || agora)); ultimo = agora;
      if (!(v.pausado || dentro.current || comFoco.current || document.hidden || v.tudoFeito || v.NT < 2)) {
        prog.current += dt / DURACAO;
        if (prog.current >= 1) { prog.current = 0; const j = proximaPorFazer(v.plano, v.atual); setAtual(j < 0 ? (v.atual + 1) % v.NT : j); }
        else fila.current?.querySelector<HTMLElement>('.bp-p[aria-current="true"] .bp-tempo')?.style.setProperty('--prog', prog.current.toFixed(4));
      }
      q2 = requestAnimationFrame(quadro);
    };
    q2 = requestAnimationFrame(quadro);
    return () => { rodando = false; cancelAnimationFrame(q2); };
  }, [naEscolha, NT]);
  const vejaFoco = () => { const f = document.activeElement; comFoco.current = !!f && !!fila.current?.contains(f) && f.matches(':focus-visible'); };
  const relogio = useRef(0);
  useEffect(() => () => window.clearTimeout(relogio.current), []);

  const abre = (i: number, ev: React.MouseEvent) => {
    setAtual(i);
    // quem abriu pela aba (teclado ou clique) segue para o botão da tarefa, depois que ela termina de abrir
    const li = (ev.currentTarget as HTMLElement).closest('.bp-p');
    window.setTimeout(() => (li?.querySelector<HTMLElement>('.pz-tecla:not(:disabled)') || li?.querySelector<HTMLElement>('.pz-feito'))?.focus({ preventScroll: true }), movimentoReduzido() ? 0 : 320);
  };
  const alternaFeita = (i: number) => {
    const k = itens[i].k, on = !feitas.has(k);
    salva((p) => marcaFeita(p, k, on));
    if (!on) return;
    // dá tempo de ver o objeto ficar verde antes de passar para a próxima
    const j = proximaPorFazer(marcaFeita(plano, k, true), i);
    if (j >= 0) relogio.current = window.setTimeout(() => {
      if (vivo.current.atual !== i) return;
      setAtual(j); foco.current = '.bp-p[aria-current="true"] .pz-feito';
    }, movimentoReduzido() ? 0 : 1500);
  };
  const tira = (k: string) => {
    salva((p) => tiraItem(p, k));
    setAtual(0);
    foco.current = plano.itens.length > 1 ? '.bp-p[aria-current="true"] .pz-tecla:not(:disabled), .bp-p[aria-current="true"] .pz-feito' : '.s9-m';
  };

  /* ---------- desenho ---------- */
  const m = MATERIAS_ATIVAS.find((x) => x.id === mat);
  const temasDaMateria = m ? conteudos?.[m.id]?.modulos : undefined;
  const LIM = NT <= 2 ? [40, 80] : [24, 48];
  const tam = (t: string) => (t.length > LIM[1] ? ' t3' : t.length > LIM[0] ? ' t2' : '');
  return (
      <section className="op-sec bp" aria-labelledby={naEscolha ? 's9a-t' : 'bp-t'} data-bloco="plano" ref={sec}>
        {naEscolha ? (
          <div className="bp-caixa9" onKeyDown={teclaEscolha}>
            <div className="s9-cab">
              <div className="s9-tit">
                {m && !buscando ? (<>
                  <button type="button" className="s9-volta" data-volta onClick={() => { foco.current = `.s9-m[data-mat="${mat}"]`; setMat(''); }}><IcVolta />Matérias</button>
                  <h3 className={`pz-mat m-${m.id}`} id="s9a-t">{m.nome}</h3>
                </>) : (<>
                  {plano.itens.length > 0 && <button type="button" className="s9-volta" data-fecha onClick={() => { setEscolhendo(false); foco.current = '.bp-mais9 button'; }}><IcVolta />Plano</button>}
                  <h3 className="tt" id="s9a-t">{buscando ? 'Busca' : <>Monte seu plano <span className="t2">de estudos</span></>}</h3>
                </>)}
              </div>
              <div className="s9-busca">
                <IcLupa /><label className="so-leitor" htmlFor="s9a-q">Buscar o que estudar</label>
                <input type="search" id="s9a-q" placeholder="Buscar assunto" autoComplete="off" spellCheck={false} enterKeyHint="search" value={q} onChange={(ev) => setQ(ev.target.value)} />
                {q && <button type="button" className="s9-limpa" aria-label="Limpar a busca" onClick={() => { setQ(''); foco.current = '#s9a-q'; }}><IcX /></button>}
              </div>
            </div>
            <div className="s9-corpo">
              {buscando ? (
                !conteudos ? <p className="s9-nada" aria-busy="true">Carregando os temas…</p>
                : achados.length ? <div className="s9-temas s9-res" role="group" aria-label="Resultados da busca">{achados.map((a) => botaoTema(a.k, `m-${temaDaChave(a.k)!.m}`, a.titulo, a.alvo))}</div>
                : <p className="s9-nada">Nada encontrado.</p>
              ) : m ? (
                temasDaMateria
                  ? <div className={`s9-temas m-${m.id}`} role="group" aria-labelledby="s9a-t">{temasDaMateria.map((t) => botaoTema(chaveTema(m.id, t.id), `m-${m.id}`, t.nome))}</div>
                  : <p className="s9-nada" aria-busy="true">Carregando os temas…</p>
              ) : (
                <div className="s9-mats" role="group" aria-labelledby="s9a-t">
                  <button type="button" className="s9-m pz-da-casa" data-k={REV} aria-pressed={plano.itens.includes(REV)} aria-disabled={!plano.itens.includes(REV) && cheio ? true : undefined}
                    onClick={(ev) => cliqueEscolha(ev.currentTarget, () => escolhe(REV))}><Objeto nome={OBJETO_REVISAO} /><b>Revisão</b></button>
                  {MATERIAS_ATIVAS.map((x) => (
                    <button key={x.id} type="button" className={`s9-m m-${x.id}`} data-mat={x.id} aria-disabled={cheio ? true : undefined}
                      onClick={(ev) => cliqueEscolha(ev.currentTarget, () => { setMat(x.id); foco.current = '.s9-volta'; })}><Objeto nome={objetoDe(x.id)} /><b>{x.nome}</b></button>
                  ))}
                </div>
              )}
            </div>
            <div className="s9-aviso" role="status">{aviso}</div>
          </div>
        ) : !pronto ? (
          <div className="bp-caixa9 pc15" aria-busy="true"><header className="pc15-cab"><h3 className="tt" id="bp-t">Plano <span className="t2">de estudos</span></h3></header><p className="s9-nada">Carregando o seu plano…</p></div>
        ) : (
          <div className="bp-caixa9 pc15" style={{ '--bar': barra || undefined } as CSSProperties}>
            <header className="pc15-cab">
              <h3 className="tt" id="bp-t">Plano <span className="t2">de estudos</span></h3>
              <div className="op-cab-d">
                <button type="button" className="op-pausa" aria-pressed={pausado} aria-label={pausado ? 'Voltar a passar as tarefas sozinhas' : 'Pausar a passagem automática'}
                  disabled={tudoFeito || NT < 2} onClick={() => setPausado(!pausado)}><IcPausa /></button>
                <p className="pz-plano-conta" aria-live="polite"><b>{nFeitas}</b> de {NT} {NT === 1 ? 'feita' : 'feitas'}</p>
              </div>
            </header>
            <ol className="bp-fila" ref={fila}
              onPointerEnter={(ev) => { dentro.current = true; ev.currentTarget.classList.add('parada'); }} onPointerLeave={(ev) => { dentro.current = false; ev.currentTarget.classList.remove('parada'); }}
              onFocus={vejaFoco} onBlur={() => window.setTimeout(vejaFoco, 0)}>
              {itens.map((t, i) => {
                const ok = feitas.has(t.k), vez = i === iAtual;
                return (
                  <li key={t.k} className={`bp-p ${t.cls}${ok ? ' feita' : ''}`} data-i={i} data-k={t.k} aria-current={vez ? 'true' : 'false'}>
                    <button type="button" className="bp-aba" aria-label={`Abrir ${t.mat}: ${t.titulo}${ok ? ', feita' : ''}`} onClick={(ev) => abre(i, ev)}><Objeto nome={t.obj} /><span className="pz-mat">{t.mat}</span></button>
                    <div className="bp-corpo" ref={(el) => { if (el) { if (vez) el.removeAttribute('inert'); else el.setAttribute('inert', ''); } }}>
                      <Objeto nome={t.obj} />
                      <div className="bp-txt">
                        <p className="pz-mat">{t.mat}</p>
                        <h3 className={'bp-tit' + tam(t.titulo)}>{t.titulo}</h3>
                        <p className="pz-info">
                          {t.nq > 0
                            ? <><span className="pz-chip"><IcQuestoes />{t.nq} {t.nq === 1 ? 'questão' : 'questões'}</span><span className="pz-chip"><IcTempo />{t.min} min</span></>
                            : <span className="pz-chip"><IcQuestoes />{t.casa ? (revisao.livre ? 'dia livre' : 'revisões em dia') : 'sem questões no ar'}</span>}
                        </p>
                        <div className="bp-bts">
                          <button type="button" className={'pz-tecla ' + (t.casa ? '' : 'pz-tecla-mat ') + 'pz-tecla-g'} disabled={ok} onClick={() => { if (t.refaz) esqueceRespostas(t.refaz); vai(t.destino); }}>{t.acao}</button>
                          <button type="button" className="pz-feito" aria-pressed={ok} onClick={() => alternaFeita(i)}><i><IcCerto /></i><span>{ok ? 'Feita' : 'Marcar como feita'}</span></button>
                        </div>
                      </div>
                      <button type="button" className="bp-tira9" aria-label={`Tirar do plano: ${t.mat}, ${t.titulo}`} onClick={() => tira(t.k)}><IcX /></button>
                    </div>
                    <i className="bp-tempo" aria-hidden="true" />
                  </li>
                );
              })}
              {NT < MAX_PLANO && <li className="bp-mais9"><button type="button" onClick={() => { setEscolhendo(true); setMat(''); setQ(''); foco.current = '.s9-m'; }}><IcMais /><span>Adicionar</span></button></li>}
            </ol>
            <p className="bp-fim" hidden={!tudoFeito}>Plano de estudos completo.</p>
          </div>
        )}
      </section>
  );
}
