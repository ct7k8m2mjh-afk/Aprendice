import { Link, useLocation, useNavigate, useNavigationType, useParams, useSearchParams } from 'react-router-dom';
import { useEffect, useMemo, useState } from 'react';
import { EH_PREVIA, useMateria } from '../dados/conteudo';
import { materia as infoMateria } from '../dados/materias';
import { atualizaMateria, pegaEstado, useMateriaEstado } from '../estado/loja';
import { cartoesAtivos } from '../logica/estatisticas';
import { agendaDe, emDias, marcaFlash, marcaFlashTreino } from '../logica/revisao';
import { propostaAtual } from '../logica/proposta';
import { filaTreino, N_SESSAO_FLASH, vencidosENovos } from '../logica/sessaoFlash';
import { Carregando, useTitulo } from '../ui/comum';
import { Icone, type NomeIcone } from '../ui/Icone';
import { BotaoTelaCheia } from '../ui/QuestaoCartao';
import { FlashcardView, type Nota } from '../ui/Cartoes';
import { FimRodada, type ItemFim } from '../ui/FimRodada';
import { BaralhoMateria } from '../ui/BaralhoMateria';
import { CabMateria, FaixaTemas} from './Materia';
import type { Flashcard, MateriaId } from '../dados/tipos';

const N_SESSAO = N_SESSAO_FLASH;

/** treino: o treino extra, com tudo em dia (acertar antes da hora não muda a data; logica/revisao.ts) */
export function notaFlash(m: MateriaId, id: string, n: Nota, origem: string, treino = false) {
  atualizaMateria(m, (s) => ({ ...s, flash: { ...s.flash, [id]: (treino ? marcaFlashTreino : marcaFlash)(s.flash[id], n, Date.now(), origem, agendaDe(pegaEstado())) } }));
}

export function Flashcards({ sessao = false }: { sessao?: boolean }) {
  const { m } = useParams() as { m: MateriaId };
  const [qs] = useSearchParams();
  const nav = useNavigate();
  const mc = useMateria(m);
  const s = useMateriaEstado(m);
  useTitulo('Flashcards');

  const todos = useMemo(() => (mc ? [...mc.conteudo.flash, ...mc.conteudo.flashImg].filter((c) => !(EH_PREVIA && c.img)) : []), [mc]);
  const ativos = useMemo(() => (mc ? cartoesAtivos(mc, pegaEstado().materias[m] || s).filter((c) => !(EH_PREVIA && c.img)) : []), [mc, m, s]);

  // a sessão é montada uma vez ao abrir: vencidos primeiro, depois novos. Ela fica guardada nesta visita (F5 volta ao
  // mesmo cartão, com as notas já dadas; revisão funcional de 15/12/2026); uma visita nova (Começar) monta outra
  const treino = qs.get('so') === 'treino';
  const daLista = `/m/${m}/flashcards${propostaAtual().treinar ? '?treinar=1' : ''}`;
  const loc = useLocation();
  const tipoNav = useNavigationType();
  const chaveSessao = `${m}|${loc.key}|${loc.search}`;
  const [salva] = useState(() => (sessao ? leSessaoFlash(chaveSessao) : null));
  const [fila] = useState<string[]>(() => (salva ? [...salva.fila] : []));
  const [i, setI] = useState(salva?.i || 0);
  const [res, setRes] = useState<Record<string, Nota>>(salva?.res || {});
  useEffect(() => { if (sessao && fila.length) gravaSessaoFlash(chaveSessao, { fila, i, res }); }, [i, res, fila.length]); // eslint-disable-line react-hooks/exhaustive-deps
  const montada = useMemo(() => {
    if (!sessao || !mc) return [];
    if (fila.length) {
      // cartão que saiu do banco desde que a sessão foi guardada: fica de fora
      for (let k = fila.length - 1; k >= 0; k--) if (!todos.some((c) => c.id === fila[k])) fila.splice(k, 1);
      return fila;
    }
    // ?c= de um cartão que não existe (link antigo): abre a sessão normal, sem cartão em branco
    const um0 = qs.get('c');
    const um = um0 && todos.some((c) => c.id === um0) ? um0 : null;
    const est = pegaEstado().materias[m] || s;
    const daArea = mc.conteudo.areas.find((a) => a.id === qs.get('area'))?.mods;
    const base = ativos.filter((c) => (!qs.get('mod') || c.mod === qs.get('mod')) && (!daArea || daArea.includes(c.mod)));
    if (treino && !um) { fila.push(...filaTreino(base, est.flash).slice(0, N_SESSAO).map((c) => c.id)); return fila; }
    const { venc, novos } = vencidosENovos(base, est.flash);
    // "Revisar agora" (so=venc): só os vencidos; os novos ficam para o "Começar" seguinte (antes vinham juntos até 20)
    const l = (um ? [um] : []).concat([...venc, ...(qs.get('so') === 'venc' ? [] : novos)].map((c) => c.id).filter((x) => x !== um)).slice(0, N_SESSAO);
    fila.push(...l);
    return fila;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessao, mc]);

  if (!mc) return <div className="conteudo"><Carregando /></div>;
  const info = infoMateria(m)!;

  // matéria ainda sem cartões (a fábrica está criando; revisão de 19/11/2026, item 6): aviso honesto, nunca "Volte amanhã"
  if (!todos.length) return (
    <div className={`conteudo m-${m}`}>
      <CabMateria m={m} nome={info.nome} titulo={false} />
      <FaixaTemas mc={mc} s={s} compacta />
      <section className="bloco preparo">
        <span className="preparo-ic" aria-hidden><Icone nome="cartas" tam={28} /></span>
        <h2>Flashcards de {info.nome} em preparação</h2>
        <p className="miolo">Os flashcards desta matéria estão sendo escritos e revisados pela banca do Aprendice. Entram no site depois de aprovados.</p>
        <div className="preparo-acoes"><Link to={`/m/${m}`} className="btn sec">Voltar para {info.nome}</Link></div>
      </section>
    </div>
  );
  // quando volta o próximo cartão já visto (o "Volte …" só com a data certa)
  const proxVence = (est: typeof s) => {
    const l = ativos.map((c) => est.flash[c.id]).filter((x) => x?.hist?.length).map((x) => x!.vence);
    return l.length ? Math.min(...l) : null;
  };
  const voltaTxt = (est: typeof s) => { const v = proxVence(est); return v ? `O próximo cartão que você já viu volta ${emDias(v)}.` : 'Nenhum cartão disponível agora.'; };

  // a tela da matéria: o baralho (aprovado pelo dono em 30/12/2026, flash-baralho; ui/BaralhoMateria.tsx)
  if (!sessao) return (
    <div className={`conteudo m-${m}`}>
      <CabMateria m={m} nome={info.nome} titulo={false} />
      {/* faixa de temas sempre no topo da matéria (CLAUDE.md; revisão de 19/11/2026, item 14) */}
      <FaixaTemas mc={mc} s={s} compacta />
      <BaralhoMateria m={m} cartoes={ativos} flash={s.flash} temas={mc.conteudo.modulos} voltando={tipoNav === 'POP' || !!(loc.state as { volta?: boolean } | null)?.volta} volta={voltaTxt(s)} ocultos={todos.filter((c) => s.flg[c.id]?.g === -1).length}
        treinar={propostaAtual().treinar}
        aoComecar={(t, so) => { const q = new URLSearchParams({ ...(t ? { mod: t } : {}), ...(so ? { so } : {}), ...(propostaAtual().treinar ? { treinar: '1' } : {}) }).toString(); nav(`/m/${m}/flashcards/sessao${q ? `?${q}` : ''}`); }} />
    </div>
  );

  const ids = montada;
  if (!ids.length) return (
    <div className={`conteudo estreito m-${m}`}><div className="vazio"><h3>Nenhum cartão para agora</h3><p>{voltaTxt(pegaEstado().materias[m] || s)}</p><Link to={daLista} className="btn sec">Voltar</Link></div></div>
  );
  const fim = i >= ids.length;
  if (fim) {
    const v = Object.values(res);
    // os cartões respondidos nesta sessão, com a nota de cada um
    const itens: ItemFim[] = ids.flatMap((id) => { const k = todos.find((x) => x.id === id), nota = res[id]; return k && nota ? [{ m, c: k, nota }] : []; });
    if (itens.length) return (
      <div className={`questao-tela m-${m}`}>
        <div className="q-barra">
          <button className="q-volta" onClick={() => nav(daLista, { state: { volta: true } })} aria-label="Sair da sessão" title="Sair da sessão"><Icone nome="esquerda" /><span>Voltar</span></button>
          <div className="q-barq">
            <span className="g" aria-hidden><Icone nome={`m_${m}` as NomeIcone} /></span>
            <span className="n">{info.nome}</span>
            <span className="t num"><b>{treino ? 'Treino extra' : 'Flashcards'}</b> · <b>{ids.length}</b> de {ids.length}</span>
            <span className="p" aria-hidden><i style={{ width: '100%' }} /></span>
          </div>
          <div className="q-progresso" aria-hidden>{ids.map((x) => <i key={x} className={(res[x] ? (res[x] === 'a' ? 'ok' : res[x] === 'q' ? 'qs' : 'err') : '')} />)}</div>
          <BotaoTelaCheia />
        </div>
        <div className="q-corpo">
          <FimRodada titulo="Sessão concluída" itens={itens}>
            <Link to={`/m/${m}`} className="btn">Ir para {info.nome}</Link>
            <Link to={daLista} state={{ volta: true }} className="btn sec">Voltar aos flashcards</Link>
          </FimRodada>
        </div>
      </div>
    );
    return (
      <div className={`conteudo estreito m-${m}`}>
        <div className="resultado-fl folha">
          <h1>Sessão concluída</h1>
          <div className="rf-nums">
            <div className="ok"><b className="num">{v.filter((x) => x === 'a').length}</b><span>Acertei</span></div>
            <div className="qs"><b className="num">{v.filter((x) => x === 'q').length}</b><span>Quase</span></div>
            <div className="er"><b className="num">{v.filter((x) => x === 'e').length}</b><span>Errei</span></div>
          </div>
          <p className="miolo">Os cartões que você errou voltam ainda hoje; os demais, na data marcada.</p>
          <div className="fc-acoes"><Link to={daLista} className="btn sec">Voltar aos flashcards</Link><Link to={`/m/${m}`} className="btn">Ir para {info.nome}</Link></div>
        </div>
      </div>
    );
  }
  const c = todos.find((x) => x.id === ids[i]) as Flashcard;
  return (
    <div className={`questao-tela m-${m}`}>
      <div className="q-barra">
        <button className="q-volta" onClick={() => nav(daLista, { state: { volta: true } })} aria-label="Sair da sessão" title="Sair da sessão"><Icone nome="esquerda" /><span>Voltar</span></button>
        <div className="q-barq">
          <span className="g" aria-hidden><Icone nome={`m_${m}` as NomeIcone} /></span>
          <span className="n">{info.nome}</span>
          <span className="t num"><b>{treino ? 'Treino extra' : 'Flashcards'}</b> · <b>{i + 1}</b> de {ids.length}</span>
          <span className="p" aria-hidden><i style={{ width: `${((i + 1) / ids.length) * 100}%` }} /></span>
        </div>
        <div className="q-progresso" aria-hidden>{ids.map((x, k) => <i key={x} className={(k === i ? 'atual ' : '') + (res[x] ? (res[x] === 'a' ? 'ok' : res[x] === 'q' ? 'qs' : 'err') : '')} />)}</div>
        <BotaoTelaCheia />
      </div>
      <div className="q-corpo">
        {c && <FlashcardView m={m} c={c} todos={todos} dic={mc.conteudo.dic} proximos={ids.slice(i + 1, i + 4).map(() => ({ m }))} resto={Math.max(0, ids.length - i - 2)} treino={treino}
          aoNotar={(n, origem) => { notaFlash(m, c.id, n, origem, treino); setRes((r) => ({ ...r, [c.id]: n })); setI((k) => k + 1); }} />}
      </div>
    </div>
  );
}

/** Sessão de flashcards guardada na visita (sessionStorage; some ao fechar a aba). */
type SessaoFlash = { fila: string[]; i: number; res: Record<string, Nota> };
const CHAVE_SESSAO_FLASH = 'ap-flash-sessao';
function leSessaoFlash(k: string): SessaoFlash | null {
  try { const x = JSON.parse(sessionStorage.getItem(CHAVE_SESSAO_FLASH) || 'null'); return x && x.k === k && Array.isArray(x.fila) ? x : null; } catch { return null; }
}
function gravaSessaoFlash(k: string, s: SessaoFlash) {
  try { sessionStorage.setItem(CHAVE_SESSAO_FLASH, JSON.stringify({ k, ...s })); } catch { /* sem armazenamento */ }
}
