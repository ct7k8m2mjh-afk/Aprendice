import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { Link, Navigate, useLocation, useNavigate, useNavigationType, useSearchParams } from 'react-router-dom';
import { EH_PREVIA, MATERIAS_COM_CONTEUDO, useConteudoMaterias } from '../dados/conteudo';
import { MATERIAS_MENU, materia as infoMateria } from '../dados/materias';
import type { Flashcard, MateriaId } from '../dados/tipos';
import { estadoMateriaVazio } from '../estado/tipos';
import { pegaEstado, useEstado } from '../estado/loja';
import { minutosFlash, montaRodadaFlash, montaSessaoMateria, montaTreinoFlash, N_SESSAO_FLASH, paraHoje, type ItemRodada, type PedidoFlash } from '../logica/sessaoFlash';
import { emDias } from '../logica/revisao';
import { abaFlash } from '../logica/proposta';
import { Carregando, plural, useTitulo } from '../ui/comum';
import { FlashcardView, type Nota } from '../ui/Cartoes';
import { FimRodada, type ItemFim } from '../ui/FimRodada';
import { BaralhoGeral, BaralhoMateria } from '../ui/BaralhoMateria';
import { Icone, type NomeIcone } from '../ui/Icone';
import { defineTelaCheia, useTelaCheia } from '../ui/telaCheia';
import { notaFlash } from './Flashcards';
import { alterna, ehTodas, marcadasIniciais, mudouEscolha, naOrdem } from '../logica/menuMaterias';

/**
 * Aba Flashcards (cartão aprovado pelo dono em 16/12/2026, modelo "Camadas"): abre direto no cartão, com os cartões
 * vencidos e novos de todas as matérias (ou das escolhidas em "Escolha sua matéria"), na mesma agenda da sessão por
 * matéria. Em cima: o título, "Escolha sua matéria" (com destaque calmo só na primeira visita) e a tela cheia; no pé da
 * janela, encostada na borda de baixo, a barra com o progresso, o próximo e "+N cartões" (dono, 22/12/2026).
 */

type Rodada = { k: string; fila: ItemRodada[]; i: number; res: Record<string, Nota> };
const CHAVE_RODADA = 'ap-flash-rodada';
const CHAVE_VISTO = 'ap-flash-escolha-vista';
function leRodada(k: string): Rodada | null {
  try { const x = JSON.parse(sessionStorage.getItem(CHAVE_RODADA) || 'null'); return x && x.k === k && Array.isArray(x.fila) ? x : null; } catch { return null; }
}
function gravaRodada(r: Rodada) { try { sessionStorage.setItem(CHAVE_RODADA, JSON.stringify(r)); } catch { /* sem armazenamento */ } }
function jaViuEscolha() { try { return localStorage.getItem(CHAVE_VISTO) === '1'; } catch { return true; } }
function marcaViuEscolha() { try { localStorage.setItem(CHAVE_VISTO, '1'); } catch { /* sem armazenamento */ } }

/** "Todas as matérias", o nome de uma, "Biologia e Química" ou "3 matérias" (todas = as que têm cartões) */
function nomeFiltro(ids: MateriaId[], todas: MateriaId[]): string {
  if (!ids.length || ids.length === todas.length) return 'Todas as matérias';
  const n = ids.map((m) => infoMateria(m)?.nome || m);
  return n.length === 1 ? n[0] : n.length === 2 ? `${n[0]} e ${n[1]}` : `${n.length} matérias`;
}

export function FlashcardsGeral() {
  useTitulo('Flashcards');
  const e = useEstado();
  const conteudos = useConteudoMaterias();
  const [qs, setQs] = useSearchParams();
  const escolhidas = useMemo(() => {
    const l = (qs.get('m') || '').split(',').filter((m): m is MateriaId => MATERIAS_COM_CONTEUDO.includes(m as MateriaId));
    return l.length ? MATERIAS_COM_CONTEUDO.filter((m) => l.includes(m)) : [];
  }, [qs]);

  // os cartões de cada matéria que o aluno não tirou ("Curtiu? Não" tira o cartão das próximas sessões)
  const cartoesDe = useMemo(() => {
    const out: Partial<Record<MateriaId, Flashcard[]>> = {};
    if (!conteudos) return out;
    for (const m of MATERIAS_COM_CONTEUDO) {
      const mc = conteudos[m];
      if (mc) out[m] = [...mc.flash, ...mc.flashImg].filter((c) => !(EH_PREVIA && c.img));
    }
    return out;
  }, [conteudos]);
  // só as matérias que já têm cartões (as que ainda não têm o conjunto de uma palavra ficam fora: dados/conteudo.ts)
  const disponiveis = useMemo(() => (conteudos ? MATERIAS_COM_CONTEUDO.filter((m) => (cartoesDe[m] || []).length) : MATERIAS_COM_CONTEUDO), [conteudos, cartoesDe]);
  const escolhidasDisp = escolhidas.filter((m) => disponiveis.includes(m));
  const ativas = escolhidasDisp.length ? escolhidasDisp : disponiveis;
  // proposta aba=1: com uma matéria só, a aba abre no baralho dela (a capa e os temas); a sessão, com o tema e o tipo
  // pedidos, roda aqui mesmo. Várias matérias seguem direto no cartão
  const aba = abaFlash();
  const uma = aba && escolhidasDisp.length === 1 ? escolhidasDisp[0] : null;
  const so = qs.get('so') || '';
  const pedido: PedidoFlash = { so: aba && (so === 'treino' || (uma && (so === 'venc' || so === 'novos'))) ? so as PedidoFlash['so'] : '', mod: (uma && qs.get('mod')) || '', c: (uma && qs.get('c')) || '' };
  const treino = pedido.so === 'treino';
  const naMesa = !!uma && !pedido.so && !pedido.c;
  const chave = [ativas.join(','), pedido.so, pedido.mod, pedido.c].join('|').replace(/\|+$/, '');
  const nav = useNavigate();
  const loc = useLocation();
  const tipoNav = useNavigationType();
  const ativosDe = (m: MateriaId) => (cartoesDe[m] || []).filter((c) => (pegaEstado().materias[m] || estadoMateriaVazio()).flg[c.id]?.g !== -1);

  // a rodada é montada ao abrir (e ao trocar as matérias) e fica guardada na visita: F5 volta ao mesmo cartão
  const [rodada, setRodada] = useState<Rodada | null>(null);
  const estadoDe = (m: MateriaId) => pegaEstado().materias[m] || estadoMateriaVazio();
  const montaFila = (): ItemRodada[] => {
    // ?c= de um cartão que não existe (link antigo): abre a sessão normal, sem cartão em branco
    if (uma) return montaSessaoMateria(ativosDe(uma), estadoDe(uma).flash, { ...pedido, c: (cartoesDe[uma] || []).some((c) => c.id === pedido.c) ? pedido.c : '' }).map((id) => ({ m: uma, id }));
    const l = ativas.map((m) => ({ m, cartoes: ativosDe(m), flash: estadoDe(m).flash }));
    return treino ? montaTreinoFlash(l) : montaRodadaFlash(l, N_SESSAO_FLASH);
  };
  useEffect(() => {
    if (!conteudos || naMesa) return;
    setRodada((r) => {
      if (r && r.k === chave) return r;
      const salva = leRodada(chave);
      if (salva) return salva;
      return { k: chave, fila: montaFila(), i: 0, res: {} };
    });
  }, [conteudos, chave]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (rodada) gravaRodada(rodada); }, [rodada]);

  const [primeira, setPrimeira] = useState(() => !jaViuEscolha());
  const entendi = () => { setPrimeira(false); marcaViuEscolha(); };
  const [menu, setMenu] = useState(false);
  const telaCheia = useTelaCheia();
  // onde a coluna da aba começa na página: com isso ela ocupa a altura da janela e a barra do pé encosta na borda de baixo
  const col = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const mede = () => { const e = col.current; if (e) e.style.setProperty('--fcard-topo', Math.round(e.getBoundingClientRect().top + scrollY) + 'px'); };
    mede();
    addEventListener('resize', mede);
    return () => removeEventListener('resize', mede);
  });

  const novaRodada = () => {
    try { sessionStorage.removeItem(CHAVE_RODADA); } catch { /* sem armazenamento */ }
    setRodada({ k: chave, fila: montaFila(), i: 0, res: {} });
  };
  /** o endereço da aba com as matérias escolhidas (todas: sem nada) */
  const enderecoDe = (l: MateriaId[]) => '/flashcards' + (l.length && l.length !== disponiveis.length ? '?' + new URLSearchParams({ m: l.join(',') }) : '');
  const comeca = (x: { mod?: string; so: string }) => {
    try { sessionStorage.removeItem(CHAVE_RODADA); } catch { /* sem armazenamento */ }
    setRodada(null);
    const de = enderecoDe(escolhidasDisp), q = new URLSearchParams({ ...(x.mod ? { mod: x.mod } : {}), so: x.so || 'novos' });
    nav(de + (de.includes('?') ? '&' : '?') + q);
  };
  const aplica = (l: MateriaId[]) => {
    if (aba) {
      try { sessionStorage.removeItem(CHAVE_RODADA); } catch { /* sem armazenamento */ }
      setRodada(null); setMenu(false); nav(enderecoDe(l)); window.scrollTo(0, 0);
      return;
    }
    const n = new URLSearchParams(qs);
    if (!l.length || l.length === disponiveis.length) n.delete('m'); else n.set('m', l.join(','));
    try { sessionStorage.removeItem(CHAVE_RODADA); } catch { /* sem armazenamento */ }
    setRodada(null);
    setQs(n, { replace: true });
    setMenu(false);
  };

  const cab = (
    <header className="fcard-cab">
      <h1>Flashcards</h1>
      <div className="fcard-acts">
        {aba && !naMesa && (uma || treino) && !(rodada && rodada.k === chave && rodada.i >= rodada.fila.length) && <button type="button" className="fcard-esc fcard-volta" onClick={() => nav(enderecoDe(escolhidasDisp), { state: { volta: true } })}><Icone nome="esquerda" tam={18} /><span>Voltar</span></button>}
        <div className="fcard-escw">
          <button type="button" className={'fcard-esc' + (menu ? ' fcard-aberto' : '') + (primeira && !uma ? ' fcard-destaque' : '')} aria-haspopup="dialog" aria-expanded={menu}
            onClick={() => { setMenu((x) => !x); if (primeira) entendi(); }}>
            <svg className="ic" width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" aria-hidden><path d="M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4" /></svg>
            <span>Escolha sua matéria</span><Icone nome="baixo" tam={16} className="fcard-seta" />
          </button>
          {primeira && !menu && !uma && (
            <div className="fcard-balao" role="status">
              <p><b>Escolha as matérias desta rodada.</b> Por enquanto: {escolhidasDisp.length ? nomeFiltro(escolhidasDisp, disponiveis).toLowerCase() : 'todas'}.</p>
              <button type="button" className="fcard-entendi" onClick={entendi}>Entendi</button>
            </div>
          )}
          {menu && conteudos && <MenuMaterias habilitadas={disponiveis} inicial={escolhidasDisp} contagem={(m) => paraHoje(ativosDe(m), (e.materias[m] || estadoMateriaVazio()).flash)} aoAplicar={aplica} aoFechar={() => setMenu(false)} />}
        </div>
        <button type="button" className="fcard-tc" onClick={() => defineTelaCheia(!telaCheia)} aria-pressed={telaCheia} aria-label={telaCheia ? 'Sair da tela cheia' : 'Tela cheia'} title={telaCheia ? 'Sair da tela cheia (Esc)' : 'Tela cheia'}>
          <Icone nome={telaCheia ? 'sair' : 'tela'} />
        </button>
      </div>
    </header>
  );

  // uma coluna só dentro da .conteudo: o cabeçalho, a faixa e o cartão ficam nas medidas do cartão aprovado (a grade do
  // caderno só alinha o topo da coluna; ui/gradeTexto.ts)
  if (conteudos && uma && naMesa) return (
    <div className="conteudo fcard-tela"><div className="fcard-col">
      {cab}
      <BaralhoMateria key={uma} aba treinar m={uma} cartoes={ativosDe(uma)} flash={(e.materias[uma] || estadoMateriaVazio()).flash} temas={conteudos[uma]?.modulos || []}
        voltando={tipoNav === 'POP' || !!(loc.state as { volta?: boolean } | null)?.volta} volta="Nenhum cartão disponível agora." ocultos={(cartoesDe[uma] || []).length - ativosDe(uma).length}
        aoComecar={(mod, s) => comeca({ mod, so: s })} />
    </div></div>
  );
  if (!conteudos || !rodada || rodada.k !== chave) return <div className="conteudo fcard-tela"><div className="fcard-col">{cab}<Carregando /></div></div>;
  const { fila, i } = rodada;
  const total = fila.length;
  // sem cartão nenhum para agora: a matéria volta ao baralho dela; várias, a capa "Tudo em dia" com o treino extra
  if (!total && uma) return <Navigate to={enderecoDe([uma])} replace />;
  if (!total && aba && ativas.some((m) => ativosDe(m).length)) return (
    <div className="conteudo fcard-tela"><div className="fcard-col">
      {cab}
      <BaralhoGeral nome={nomeFiltro(escolhidasDisp, disponiveis)} materias={ativas.map((m) => ({ m, nome: infoMateria(m)?.nome || m, cartoes: ativosDe(m), flash: (e.materias[m] || estadoMateriaVazio()).flash }))}
        aoComecar={() => comeca({ so: 'treino' })} aoEscolher={(m) => aplica([m])} />
    </div></div>
  );
  if (!total || i >= total) {
    const v = Object.values(rodada.res);
    const proxVolta = (() => {
      const l = ativas.flatMap((m) => Object.values((e.materias[m] || estadoMateriaVazio()).flash)).filter((x) => x?.hist?.length).map((x) => x.vence);
      return l.length ? Math.min(...l) : null;
    })();
    // os cartões respondidos nesta rodada, na ordem em que vieram, com a nota de cada um
    const itens: ItemFim[] = fila.flatMap((x) => { const c = (cartoesDe[x.m] || []).find((k) => k.id === x.id), nota = rodada.res[x.id]; return c && nota ? [{ m: x.m, c, nota }] : []; });
    if (total && itens.length) return (
      <div className="conteudo fcard-tela"><div className="fcard-col">
        {cab}
        <FimRodada itens={itens}>
          {uma ? (<>
            <Link to={enderecoDe([uma])} state={{ volta: true }} className="btn">Voltar aos flashcards</Link>
            <Link to={`/m/${uma}`} className="btn sec">Ir para {infoMateria(uma)?.nome}</Link>
          </>) : (<>
            <button type="button" className="btn" onClick={novaRodada}>Nova rodada</button>
            <Link to="/" className="btn sec">Ir para o início</Link>
          </>)}
        </FimRodada>
      </div></div>
    );
    return (
      <div className="conteudo fcard-tela"><div className="fcard-col">
        {cab}
        <div className="resultado-fl folha fcard-fim">
          {total ? (<>
            <h2>Rodada concluída</h2>
            <div className="rf-nums">
              <div className="ok"><b className="num">{v.filter((x) => x === 'a').length}</b><span>Acertei</span></div>
              <div className="qs"><b className="num">{v.filter((x) => x === 'q').length}</b><span>Quase</span></div>
              <div className="er"><b className="num">{v.filter((x) => x === 'e').length}</b><span>Errei</span></div>
            </div>
            <p className="miolo">Os cartões que você errou voltam ainda hoje; os demais, na data marcada.</p>
          </>) : (<>
            <h2>Nenhum cartão para agora</h2>
            <p className="miolo">{proxVolta ? `O próximo cartão que você já viu volta ${emDias(proxVolta)}.` : `Não há cartões em ${nomeFiltro(escolhidasDisp, disponiveis).toLowerCase()} por enquanto.`}</p>
          </>)}
          <div className="fc-acoes"><Link to="/" className="btn sec">Ir para o início</Link><button type="button" className="btn" onClick={novaRodada}>Nova rodada</button></div>
        </div>
      </div></div>
    );
  }

  const it = fila[i];
  const mc = conteudos[it.m];
  const todos = cartoesDe[it.m] || [];
  const c = todos.find((x) => x.id === it.id);
  const avanca = (n: Nota) => setRodada((r) => (r ? { ...r, i: r.i + 1, res: { ...r.res, [it.id]: n } } : r));
  const prox = fila[i + 1] ? infoMateria(fila[i + 1].m) : undefined;
  const resto = Math.max(0, total - i - 2);
  return (
    <div className="conteudo fcard-tela"><div className="fcard-col" ref={col}>
      {cab}
      {c && mc ? (
        <FlashcardView m={it.m} c={c} todos={todos} dic={mc.dic} proximos={fila.slice(i + 1, i + 4).map((x) => ({ m: x.m }))} resto={resto} semLinha treino={treino}
          aoNotar={(n, origem) => { notaFlash(it.m, c.id, n, origem, treino); avanca(n); }} />
      ) : (
        <div className="vazio"><p>Este cartão não está mais disponível.</p><button type="button" className="btn sec" onClick={() => setRodada((r) => (r ? { ...r, i: r.i + 1 } : r))}>Pular</button></div>
      )}
      {/* a barra do pé da tela (dono, 22/12/2026: "deixe a informação da quantidade de cartão embaixo dos flashcards na
          horizontal encostando na linha do pc no horizonte"); o próximo e o "+N" já são lidos dentro do cartão */}
      <p className="fcard-info fcard-pe num">
        <Icone nome="cartas" />
        <span>{treino && 'Treino extra · '}Cartão <b>{i + 1}</b> de {total}</span>
        <i className="fcard-prog" role="progressbar" aria-label="Progresso da rodada" aria-valuemin={0} aria-valuemax={total} aria-valuenow={i + 1}><i style={{ width: `${((i + 1) / total) * 100}%` }} /></i>
        <i className="fcard-sep" aria-hidden>·</i><span>{nomeFiltro(escolhidasDisp, disponiveis)}{pedido.mod && ` · ${mc?.modulos.find((x) => x.id === pedido.mod)?.nome || ''}`}</span>
        {prox && <span className="fcard-pe-prox" aria-hidden style={{ '--k': prox.paleta.principal } as CSSProperties}><i />Próximo: <b>{prox.nome}</b></span>}
        {resto > 0 && <span className="fcard-pe-mais" aria-hidden>+{resto} {resto === 1 ? 'cartão' : 'cartões'}</span>}
      </p>
    </div></div>
  );
}

type PropsMenu = { habilitadas: MateriaId[]; inicial: MateriaId[]; contagem: (m: MateriaId) => number; aoAplicar: (l: MateriaId[]) => void; aoFechar: () => void };

/** Esc e clique fora fecham; ao abrir, o foco vai para o primeiro controle do menu. */
function useFechaMenu(caixa: React.RefObject<HTMLDivElement | null>, aoFechar: () => void) {
  useEffect(() => { caixa.current?.querySelector<HTMLElement>('button:not(:disabled), input:not(:disabled)')?.focus({ preventScroll: true }); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    // Esc devolve o foco ao botão "Escolha sua matéria"
    const tecla = (ev: KeyboardEvent) => { if (ev.key === 'Escape') { ev.preventDefault(); document.querySelector<HTMLElement>('.fcard-esc')?.focus({ preventScroll: true }); aoFechar(); } };
    const fora = (ev: MouseEvent) => { const t = ev.target as Node; if (caixa.current && !caixa.current.contains(t) && !(t as HTMLElement).closest?.('.fcard-esc')) aoFechar(); };
    addEventListener('keydown', tecla);
    addEventListener('mousedown', fora);
    return () => { removeEventListener('keydown', tecla); removeEventListener('mousedown', fora); };
  }, [aoFechar]); // eslint-disable-line react-hooks/exhaustive-deps
}

/** As matérias, a escolha atual, a marcação para juntar e a conta de cartões. */
function useEscolha({ habilitadas, inicial, contagem }: PropsMenu) {
  const todas = MATERIAS_MENU.filter((m) => MATERIAS_COM_CONTEUDO.includes(m.id));
  const ids = todas.filter((m) => habilitadas.includes(m.id)).map((m) => m.id);
  const eTodas = ehTodas(inicial, ids);
  const antes = useMemo(() => marcadasIniciais(inicial, ids), []); // eslint-disable-line react-hooks/exhaustive-deps
  const [sel, setSel] = useState<MateriaId[]>(antes);
  const conta = useMemo(() => Object.fromEntries(ids.map((m) => [m, contagem(m)])), []) as Record<string, number>; // eslint-disable-line react-hooks/exhaustive-deps
  const hoje = (l: MateriaId[]) => Math.min(N_SESSAO_FLASH, l.reduce((a, m) => a + (conta[m] || 0), 0));
  return { todas, ids, eTodas, antes, sel, setSel, conta, hoje, mudou: mudouEscolha(sel, antes) };
}

/** No Mac a tecla é o ⌘ (Command); nos outros, o Ctrl. */
const TECLA_JUNTA = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/i.test(navigator.platform || navigator.userAgent) ? '⌘' : 'Ctrl';

/**
 * O seletor "Escolha sua matéria" em botões de matéria (aprovado pelo dono em 18/12/2026): grade de 3 colunas com o ícone
 * e o nome de cada matéria e "Todas as matérias" em cima. Um clique escolhe só aquela e aplica; Ctrl ou Shift + clique, ou
 * o interruptor "Juntar várias", marca mais de uma, e aparece o Aplicar. Matéria sem cartões fica apagada e desabilitada.
 * Esc ou clique fora fecham.
 */
function MenuMaterias(props: PropsMenu) {
  const { habilitadas, inicial, aoAplicar, aoFechar } = props;
  const { todas, ids, eTodas, antes, sel, setSel, conta, hoje, mudou } = useEscolha(props);
  const [junta, setJunta] = useState(false);
  const caixa = useRef<HTMLDivElement>(null);
  useFechaMenu(caixa, aoFechar);
  const trocaJunta = (on: boolean) => { setJunta(on); if (!on) setSel(antes); };
  const clica = (ev: React.MouseEvent, m: MateriaId) => {
    if (junta || ev.ctrlKey || ev.metaKey || ev.shiftKey) { setJunta(true); setSel((l) => alterna(l, m)); } else aoAplicar([m]);
  };
  const vale = junta && sel.length ? sel : eTodas ? ids : inicial;
  const n = hoje(vale);
  return (
    <div className={'fcard-menu fcard-mb' + (junta ? ' fcard-juntando' : '')} role="dialog" aria-label="Matérias desta rodada" ref={caixa}>
      <div className="fcard-menu-cab"><b>Matérias desta rodada</b><span className="fcard-conta num"><b>{plural(n, 'cartão', 'cartões')}</b> · ≈ {minutosFlash(n)} min</span></div>
      <button type="button" className={'fcard-bt fcard-btodas' + (eTodas && !junta ? ' fcard-sel' : '')} aria-pressed={eTodas && !junta} onClick={() => aoAplicar([])}>
        <Icone nome="cartas" tam={20} className="fcard-mi" /><span className="fcard-mn">Todas as matérias</span>
        <span className="fcard-mq num">{hoje(ids)} hoje</span>
      </button>
      <ul className="fcard-grade">
        {todas.map((m) => {
          const tem = habilitadas.includes(m.id);
          const on = tem && (junta ? sel.includes(m.id) : !eTodas && inicial.includes(m.id));
          return (
            <li key={m.id}>
              <button type="button" className={`fcard-bt m-${m.id}` + (on ? ' fcard-sel' : '')} disabled={!tem} aria-pressed={tem ? on : undefined}
                onClick={(ev) => clica(ev, m.id)} title={tem ? (junta ? `Juntar ${m.nome}` : `Estudar só ${m.nome} (${TECLA_JUNTA} ou Shift + clique junta)`) : 'Esta matéria ainda não tem flashcards'}>
                <Icone nome={`m_${m.id}` as NomeIcone} tam={22} className="fcard-mi" />
                <span className="fcard-mn">{m.nome}</span>
                <span className="fcard-mq num">{tem ? Math.min(N_SESSAO_FLASH, conta[m.id] || 0) : 0} hoje</span>
                <i className="fcard-cx" aria-hidden><Icone nome="check" tam={14} /></i>
              </button>
            </li>
          );
        })}
      </ul>
      <div className="fcard-menu-pe">
        <button type="button" role="switch" aria-checked={junta} className="fcard-junta" onClick={() => trocaJunta(!junta)}>
          <i className="fcard-chave" aria-hidden><i /></i><span>Juntar várias</span>
        </button>
        {junta && mudou ? <button type="button" className="fcard-aplica" onClick={() => aoAplicar(naOrdem(ids, sel))}>{sel.length > 1 ? `Aplicar ${sel.length} matérias` : 'Aplicar'}</button>
          : <span className="fcard-dica-pe">{junta ? 'Marque as matérias' : `Ou ${TECLA_JUNTA} + clique`}</span>}
      </div>
    </div>
  );
}
