import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { EH_PREVIA, MATERIAS_COM_CONTEUDO, useConteudoMaterias } from '../dados/conteudo';
import { MATERIAS_MENU, materia as infoMateria } from '../dados/materias';
import type { Flashcard, MateriaId } from '../dados/tipos';
import { estadoMateriaVazio } from '../estado/tipos';
import { pegaEstado, useEstado } from '../estado/loja';
import { minutosFlash, montaRodadaFlash, N_SESSAO_FLASH, paraHoje, type ItemRodada } from '../logica/sessaoFlash';
import { emDias } from '../logica/revisao';
import { Carregando, plural, useTitulo } from '../ui/comum';
import { FlashcardView, type Nota } from '../ui/Cartoes';
import { Icone, type NomeIcone } from '../ui/Icone';
import { defineTelaCheia, useTelaCheia } from '../ui/telaCheia';
import { notaFlash } from './Flashcards';
import { propostaAtual } from '../logica/proposta';
import { alterna, ehTodas, marcadasIniciais, mudouEscolha, naOrdem } from '../logica/menuMaterias';

/**
 * Aba Flashcards (cartão aprovado pelo dono em 16/12/2026, modelo "Camadas"): abre direto no cartão, com os cartões
 * vencidos e novos de todas as matérias (ou das escolhidas em "Escolha sua matéria"), na mesma agenda da sessão por
 * matéria. Em cima: o título, "Escolha sua matéria" (com destaque calmo só na primeira visita), a tela cheia e a faixa
 * fina com o progresso; embaixo do cartão, a pilha dos próximos.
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
  const chave = ativas.join(',');
  const ativosDe = (m: MateriaId) => (cartoesDe[m] || []).filter((c) => (pegaEstado().materias[m] || estadoMateriaVazio()).flg[c.id]?.g !== -1);

  // a rodada é montada ao abrir (e ao trocar as matérias) e fica guardada na visita: F5 volta ao mesmo cartão
  const [rodada, setRodada] = useState<Rodada | null>(null);
  useEffect(() => {
    if (!conteudos) return;
    setRodada((r) => {
      if (r && r.k === chave) return r;
      const salva = leRodada(chave);
      if (salva) return salva;
      const fila = montaRodadaFlash(ativas.map((m) => ({ m, cartoes: ativosDe(m), flash: (pegaEstado().materias[m] || estadoMateriaVazio()).flash })), N_SESSAO_FLASH);
      return { k: chave, fila, i: 0, res: {} };
    });
  }, [conteudos, chave]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (rodada) gravaRodada(rodada); }, [rodada]);

  const [primeira, setPrimeira] = useState(() => !jaViuEscolha());
  const entendi = () => { setPrimeira(false); marcaViuEscolha(); };
  const [menu, setMenu] = useState(false);
  const telaCheia = useTelaCheia();

  const novaRodada = () => {
    try { sessionStorage.removeItem(CHAVE_RODADA); } catch { /* sem armazenamento */ }
    const fila = montaRodadaFlash(ativas.map((m) => ({ m, cartoes: ativosDe(m), flash: (pegaEstado().materias[m] || estadoMateriaVazio()).flash })), N_SESSAO_FLASH);
    setRodada({ k: chave, fila, i: 0, res: {} });
  };
  const aplica = (l: MateriaId[]) => {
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
        <div className="fcard-escw">
          <button type="button" className={'fcard-esc' + (menu ? ' fcard-aberto' : '') + (primeira ? ' fcard-destaque' : '')} aria-haspopup="dialog" aria-expanded={menu}
            onClick={() => { setMenu((x) => !x); if (primeira) entendi(); }}>
            <svg className="ic" width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" aria-hidden><path d="M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4" /></svg>
            <span>Escolha sua matéria</span><Icone nome="baixo" tam={16} className="fcard-seta" />
          </button>
          {primeira && !menu && (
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
  if (!conteudos || !rodada) return <div className="conteudo fcard-tela"><div className="fcard-col">{cab}<Carregando /></div></div>;
  const { fila, i } = rodada;
  const total = fila.length;
  if (!total || i >= total) {
    const v = Object.values(rodada.res);
    const proxVolta = (() => {
      const l = ativas.flatMap((m) => Object.values((e.materias[m] || estadoMateriaVazio()).flash)).filter((x) => x?.hist?.length).map((x) => x.vence);
      return l.length ? Math.min(...l) : null;
    })();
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
  return (
    <div className="conteudo fcard-tela"><div className="fcard-col">
      {cab}
      <p className="fcard-info num">
        <Icone nome="cartas" />
        <span>Cartão <b>{i + 1}</b> de {total}</span>
        <i className="fcard-prog" role="progressbar" aria-label="Progresso da rodada" aria-valuemin={0} aria-valuemax={total} aria-valuenow={i + 1}><i style={{ width: `${((i + 1) / total) * 100}%` }} /></i>
        <i className="fcard-sep" aria-hidden>·</i><span>{nomeFiltro(escolhidasDisp, disponiveis)}</span>
      </p>
      {c && mc ? (
        <FlashcardView m={it.m} c={c} todos={todos} dic={mc.dic} proximos={fila.slice(i + 1, i + 4).map((x) => ({ m: x.m }))} resto={Math.max(0, total - i - 2)}
          aoNotar={(n, origem) => { notaFlash(it.m, c.id, n, origem); avanca(n); }} />
      ) : (
        <div className="vazio"><p>Este cartão não está mais disponível.</p><button type="button" className="btn sec" onClick={() => setRodada((r) => (r ? { ...r, i: r.i + 1 } : r))}>Pular</button></div>
      )}
    </div></div>
  );
}

type PropsMenu = { habilitadas: MateriaId[]; inicial: MateriaId[]; contagem: (m: MateriaId) => number; aoAplicar: (l: MateriaId[]) => void; aoFechar: () => void };

/**
 * O seletor "Escolha sua matéria". Proposta temporária (pedido do dono: escolher matéria sem desmarcar uma por uma):
 * menu=a "Clique escolhe só ela" e menu=b "Botões de matéria" (logica/proposta.ts). Sem a chave, o seletor de hoje.
 */
function MenuMaterias(props: PropsMenu) {
  const v = propostaAtual().menu;
  return v === 'a' ? <MenuSoEla {...props} /> : v === 'b' ? <MenuBotoes {...props} /> : <MenuMateriasHoje {...props} />;
}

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

/** O que as duas propostas têm em comum: as matérias, a escolha atual, a marcação para juntar e a conta de cartões. */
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

/**
 * Proposta a, "Clique escolhe só ela": clicar no nome da matéria escolhe só ela e já aplica; a caixa à direita junta
 * matérias, e com uma escolha nova aparece o Aplicar. "Todas" volta para todas e aplica. O véu da cor da matéria mostra
 * o que vai ser estudado; a caixa, o que está sendo juntado.
 */
function MenuSoEla(props: PropsMenu) {
  const { habilitadas, inicial, aoAplicar, aoFechar } = props;
  const { todas, ids, eTodas, sel, setSel, conta, hoje, mudou } = useEscolha(props);
  const caixa = useRef<HTMLDivElement>(null);
  useFechaMenu(caixa, aoFechar);
  const vale = sel.length ? sel : eTodas ? ids : inicial;
  const n = hoje(vale);
  return (
    <div className="fcard-menu fcard-ma" role="dialog" aria-label="Matérias desta rodada" ref={caixa}>
      <div className="fcard-menu-cab"><b>Matérias desta rodada</b>
        <button type="button" className="fcard-link" onClick={() => aoAplicar([])} aria-pressed={eTodas}>{eTodas && <Icone nome="check" tam={14} />}Todas</button></div>
      <p className="fcard-dica">{eTodas ? 'Todas estão na rodada. Clique numa para estudar só ela; use as caixas para juntar.' : 'Clique numa matéria para estudar só ela. Use as caixas para juntar.'}</p>
      <ul className="fcard-lista">
        {todas.map((m) => {
          const tem = habilitadas.includes(m.id);
          const marcada = tem && sel.includes(m.id);
          const estuda = tem && (sel.length ? marcada : eTodas || inicial.includes(m.id));
          return (
            <li key={m.id} className={`fcard-ra m-${m.id}` + (estuda ? ' fcard-va' : '') + (marcada ? ' fcard-mc' : '') + (tem ? '' : ' fcard-off')}
              title={tem ? undefined : 'Esta matéria ainda não tem flashcards'}>
              <button type="button" className="fcard-so" disabled={!tem} onClick={() => aoAplicar([m.id])}
                aria-label={tem ? `Estudar só ${m.nome}` : `${m.nome}: ainda sem flashcards`}>
                <Icone nome={`m_${m.id}` as NomeIcone} tam={20} className="fcard-mi" />
                <span className="fcard-mn">{m.nome}</span>
                <span className="fcard-mq num">{tem ? Math.min(N_SESSAO_FLASH, conta[m.id] || 0) : 0} hoje</span>
              </button>
              <label className="fcard-cxw" title={tem ? `Juntar ${m.nome}` : undefined}>
                <input type="checkbox" className="sr" checked={marcada} disabled={!tem} onChange={() => setSel((l) => alterna(l, m.id))} aria-label={`Juntar ${m.nome}`} />
                <i className="fcard-cx" aria-hidden><Icone nome="check" tam={14} /></i>
              </label>
            </li>
          );
        })}
      </ul>
      <div className="fcard-menu-pe"><span className="num"><b>{plural(n, 'cartão', 'cartões')}</b> · ≈ {minutosFlash(n)} min</span>
        {mudou && <button type="button" className="fcard-aplica" onClick={() => aoAplicar(naOrdem(ids, sel))}>{sel.length > 1 ? `Aplicar ${sel.length} matérias` : 'Aplicar'}</button>}</div>
    </div>
  );
}

/**
 * Proposta b, "Botões de matéria": grade de 3 colunas com o ícone e o nome de cada matéria e "Todas as matérias" em
 * cima. Um clique escolhe só aquela e aplica; Ctrl ou Shift + clique, ou o interruptor "Juntar várias", marca mais de
 * uma, e aparece o Aplicar. Matéria sem cartões fica apagada e desabilitada.
 */
/** No Mac a tecla é o ⌘ (Command); nos outros, o Ctrl. */
const TECLA_JUNTA = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/i.test(navigator.platform || navigator.userAgent) ? '⌘' : 'Ctrl';

function MenuBotoes(props: PropsMenu) {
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

/**
 * Seletor compacto das matérias da rodada: as nove matérias na ordem do menu (como na maquete aprovada), marcar várias,
 * "Todas", e Aplicar. As que ainda não têm cartões aparecem com "0 hoje", apagadas e sem caixa para marcar.
 * Esc ou clique fora fecham.
 */
function MenuMateriasHoje({ habilitadas, inicial, contagem, aoAplicar, aoFechar }: PropsMenu) {
  const todas = MATERIAS_MENU.filter((m) => MATERIAS_COM_CONTEUDO.includes(m.id));
  const lista = todas.filter((m) => habilitadas.includes(m.id));
  // sem escolha, a rodada é de todas as que têm cartões: essas aparecem marcadas
  const [sel, setSel] = useState<MateriaId[]>(inicial.length ? inicial : lista.map((m) => m.id));
  const caixa = useRef<HTMLDivElement>(null);
  useEffect(() => {
    caixa.current?.querySelector<HTMLElement>('input, button')?.focus({ preventScroll: true });
    const tecla = (ev: KeyboardEvent) => { if (ev.key === 'Escape') { ev.preventDefault(); aoFechar(); } };
    const fora = (ev: MouseEvent) => { const t = ev.target as Node; if (caixa.current && !caixa.current.contains(t) && !(t as HTMLElement).closest?.('.fcard-esc')) aoFechar(); };
    addEventListener('keydown', tecla);
    addEventListener('mousedown', fora);
    return () => { removeEventListener('keydown', tecla); removeEventListener('mousedown', fora); };
  }, [aoFechar]);
  const conta = useMemo(() => Object.fromEntries(lista.map((m) => [m.id, contagem(m.id)])), []); // eslint-disable-line react-hooks/exhaustive-deps
  const vale = sel.length ? sel : lista.map((m) => m.id);
  const n = Math.min(N_SESSAO_FLASH, vale.reduce((a, m) => a + (conta[m] || 0), 0));
  const troca = (m: MateriaId) => setSel((l) => (l.includes(m) ? l.filter((x) => x !== m) : [...l, m]));
  return (
    <div className="fcard-menu" role="dialog" aria-label="Matérias desta rodada" ref={caixa}>
      <div className="fcard-menu-cab"><b>Matérias desta rodada</b><button type="button" className="fcard-link" onClick={() => setSel(lista.map((m) => m.id))}>Todas</button></div>
      <ul className="fcard-lista">
        {todas.map((m) => {
          const tem = habilitadas.includes(m.id);
          const on = tem && sel.includes(m.id);
          return (
            <li key={m.id}>
              <label className={`fcard-li m-${m.id}` + (on ? ' fcard-on' : '') + (tem ? '' : ' fcard-off')} aria-disabled={tem ? undefined : true}
                title={tem ? undefined : 'Esta matéria ainda não tem flashcards'}>
                <input type="checkbox" className="sr" checked={on} disabled={!tem} onChange={() => troca(m.id)} />
                <Icone nome={`m_${m.id}` as NomeIcone} tam={20} className="fcard-mi" />
                <span className="fcard-mn">{m.nome}</span>
                <span className="fcard-mq num">{tem ? Math.min(N_SESSAO_FLASH, conta[m.id] || 0) : 0} hoje</span>
                <i className="fcard-cx" aria-hidden><Icone nome="check" tam={14} /></i>
              </label>
            </li>
          );
        })}
      </ul>
      <div className="fcard-menu-pe"><span className="num"><b>{plural(n, 'cartão', 'cartões')}</b> · ≈ {minutosFlash(n)} min</span><button type="button" className="fcard-aplica" onClick={() => aoAplicar(sel)}>Aplicar</button></div>
    </div>
  );
}
