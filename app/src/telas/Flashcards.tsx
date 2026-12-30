import { Link, useLocation, useNavigate, useNavigationType, useParams, useSearchParams } from 'react-router-dom';
import { useEffect, useMemo, useState } from 'react';
import { EH_PREVIA, useMateria } from '../dados/conteudo';
import { materia as infoMateria } from '../dados/materias';
import { atualizaMateria, pegaEstado, useMateriaEstado } from '../estado/loja';
import { cartoesAtivos } from '../logica/estatisticas';
import { agendaDe, emDias, flashVencido, marcaFlash } from '../logica/revisao';
import { N_SESSAO_FLASH, vencidosENovos } from '../logica/sessaoFlash';
import { Barra, Carregando, plural, useTitulo } from '../ui/comum';
import { Icone, type NomeIcone } from '../ui/Icone';
import { IcTema } from '../ui/IconeTema';
import { BotaoTelaCheia } from '../ui/QuestaoCartao';
import { FlashcardView, type Nota } from '../ui/Cartoes';
import { FimRodada, type ItemFim } from '../ui/FimRodada';
import { BaralhoMateria } from '../ui/BaralhoMateria';
import { propostaAtual } from '../logica/proposta';
import { CabMateria, FaixaTemas} from './Materia';
import type { Flashcard, MateriaId } from '../dados/tipos';

const N_SESSAO = N_SESSAO_FLASH;

export function notaFlash(m: MateriaId, id: string, n: Nota, origem: string) {
  atualizaMateria(m, (s) => ({ ...s, flash: { ...s.flash, [id]: marcaFlash(s.flash[id], n, Date.now(), origem, agendaDe(pegaEstado())) } }));
}

export function Flashcards({ sessao = false }: { sessao?: boolean }) {
  const { m } = useParams() as { m: MateriaId };
  const [qs, setQs] = useSearchParams();
  const nav = useNavigate();
  const mc = useMateria(m);
  const s = useMateriaEstado(m);
  // área e tema ficam no endereço: F5, Voltar e o fim da sessão voltam com o mesmo filtro (revisão de caminhos, 02/12)
  const mod = qs.get('mod') || '';
  const area = qs.get('area') || '';
  // no baralho, cada tema começa direto pelo montinho: a tela não guarda filtro
  const filtroUrl = propostaAtual().baralho ? 'baralho=1' : new URLSearchParams({ ...(area ? { area } : {}), ...(mod ? { mod } : {}) }).toString();
  const setMod = (v: string) => { const n = new URLSearchParams(qs); if (v) n.set('mod', v); else n.delete('mod'); setQs(n, { replace: true }); };
  const setArea = (v: string) => { const n = new URLSearchParams(qs); if (v) n.set('area', v); else n.delete('area'); n.delete('mod'); setQs(n, { replace: true }); };
  useTitulo('Flashcards');

  const todos = useMemo(() => (mc ? [...mc.conteudo.flash, ...mc.conteudo.flashImg].filter((c) => !(EH_PREVIA && c.img)) : []), [mc]);
  const ativos = useMemo(() => (mc ? cartoesAtivos(mc, pegaEstado().materias[m] || s).filter((c) => !(EH_PREVIA && c.img)) : []), [mc, m, s]);

  // a sessão é montada uma vez ao abrir: vencidos primeiro, depois novos. Ela fica guardada nesta visita (F5 volta ao
  // mesmo cartão, com as notas já dadas; revisão funcional de 15/12/2026); uma visita nova (Começar) monta outra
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

  if (!sessao && propostaAtual().baralho) return (
    <div className={`conteudo m-${m}`}>
      <CabMateria m={m} nome={info.nome} titulo={false} />
      <FaixaTemas mc={mc} s={s} compacta />
      <BaralhoMateria m={m} cartoes={ativos} flash={s.flash} temas={mc.conteudo.modulos} voltando={tipoNav === 'POP' || !!(loc.state as { volta?: boolean } | null)?.volta} volta={voltaTxt(s)} ocultos={todos.filter((c) => s.flg[c.id]?.g === -1).length}
        aoComecar={(t, soVenc) => nav(`/m/${m}/flashcards/sessao?${new URLSearchParams({ baralho: '1', ...(t ? { mod: t } : {}), ...(soVenc ? { so: 'venc' } : {}) })}`)} />
    </div>
  );
  if (!sessao) {
    // lista (sistema do protótipo): cabeçalho da matéria, capa lavada com os números e Começar, folha "Área" e folha "Tema"
    const areas = mc.conteudo.areas.filter((a) => ativos.some((c) => a.mods.includes(c.mod)));
    const modsArea = areas.find((a) => a.id === area)?.mods;
    const naArea = ativos.filter((c) => !modsArea || modsArea.includes(c.mod));
    const filtrados = naArea.filter((c) => !mod || c.mod === mod);
    const venc = filtrados.filter((c) => flashVencido(s.flash[c.id])).length;
    const novos = filtrados.filter((c) => !s.flash[c.id]?.hist?.length).length;
    const firmes = filtrados.filter((c) => (s.flash[c.id]?.etapa || 0) >= 2).length;
    const temas = mc.conteudo.modulos.filter((x) => naArea.some((c) => c.mod === x.id));
    const ocultos = todos.filter((c) => s.flg[c.id]?.g === -1).length;
    const nSessao = Math.min(N_SESSAO, venc || novos);
    const params = new URLSearchParams({ ...(area ? { area } : {}), ...(mod ? { mod } : {}), ...(venc ? { so: 'venc' } : {}) }).toString();
    const escolheArea = (a: string) => setArea(a);
    return (
      <div className={`conteudo m-${m}`}>
        <CabMateria m={m} nome={info.nome} titulo={false} />
        {/* faixa de temas sempre no topo da matéria (CLAUDE.md; revisão de 19/11/2026, item 14) */}
        <FaixaTemas mc={mc} s={s} compacta />
        <section className="tp-capa fl-capa" aria-labelledby="fl-tit">
          <div className="fl-capa-g">
            <div className="fl-capa-txt">
              <h1 id="fl-tit">Flashcards</h1>
              <p>Pergunta curta, no estilo das questões discursivas, com resposta de uma palavra. Você escreve e o site corrige na hora: acento faltando ou letra trocada contam como certos, com aviso.</p>
            </div>
            <div className="fl-resumo" aria-label="Seus cartões">
              <div className="ven"><b className="num">{venc}</b><span>para revisar hoje</span></div>
              <div><b className="num">{novos}</b><span>{novos === 1 ? 'novo' : 'novos'}</span></div>
              <div><b className="num">{firmes}</b><span>{firmes === 1 ? 'firme' : 'firmes'}</span></div>
            </div>
          </div>
          <div className="tp-acoes">
            <button className="btn tp-comecar" disabled={!nSessao} onClick={() => nav(`/m/${m}/flashcards/sessao${params ? `?${params}` : ''}`)}>
              <Icone nome="cartas" /> {venc ? 'Revisar agora' : novos ? 'Começar' : 'Tudo em dia'}
            </button>
            <p className="tp-comp num">{nSessao ? `${plural(nSessao, 'cartão', 'cartões')} nesta sessão` : voltaTxt(s)}</p>
          </div>
        </section>
        {areas.length > 1 && (
          <section className="tp-bloco fl-bloco" aria-labelledby="fl-area">
            <h2 className="tp-h" id="fl-area">Área <small className="num">{plural(ativos.length, 'cartão', 'cartões')} em {info.nome}</small></h2>
            <div className="fl-areas" role="group" aria-label="Filtrar por área">
              <button className="fl-area" aria-pressed={!area} onClick={() => escolheArea('')}><span className="fl-area-ic"><Icone nome="cartas" /></span>Todas</button>
              {areas.map((a) => <button key={a.id} className="fl-area" aria-pressed={area === a.id} onClick={() => escolheArea(a.id)}><IcTema m={m} tema={a.mods[0]} tam={28} />{a.nome}</button>)}
            </div>
          </section>
        )}
        <section className="tp-bloco fl-bloco" aria-labelledby="fl-tema">
          <h2 className="tp-h" id="fl-tema">Tema <small>{mod ? mc.conteudo.modulos.find((x) => x.id === mod)?.nome : 'Todos os temas'}</small></h2>
          <div className="fl-temas" role="group" aria-label="Filtrar por tema">
            <button className="fl-tema" aria-pressed={!mod} onClick={() => setMod('')}>
              <span className="fl-tema-ic"><Icone nome="camadas" /></span>
              <span className="t"><b>Todos os temas</b><small className="num">{plural(naArea.length, 'cartão', 'cartões')}</small></span>
            </button>
            {temas.map((x) => {
              const l = naArea.filter((c) => c.mod === x.id);
              const fm = l.filter((c) => (s.flash[c.id]?.etapa || 0) >= 2).length;
              return (
                <button key={x.id} className="fl-tema" aria-pressed={mod === x.id} onClick={() => setMod(x.id)}>
                  <IcTema m={m} tema={x.id} tam={36} />
                  <span className="t"><b>{x.nome}</b><small className="num">{plural(l.length, 'cartão', 'cartões')} · {plural(fm, 'firme', 'firmes')}</small><Barra valor={l.length ? fm / l.length : 0} rotulo={`Cartões firmes em ${x.nome}`} /></span>
                </button>
              );
            })}
          </div>
        </section>
        <p className="fraco fl-nota">Acertei: volta em 1, 3, 7, 16, 35 e 80 dias, mais cedo se a prova estiver perto. Quase: amanhã. Errei: hoje.{ocultos ? ` ${plural(ocultos, 'cartão marcado', 'cartões marcados')} com “Não” ${ocultos === 1 ? 'sai' : 'saem'} das próximas sessões.` : ''}</p>
      </div>
    );
  }

  const ids = montada;
  if (!ids.length) return (
    <div className={`conteudo estreito m-${m}`}><div className="vazio"><h3>Nenhum cartão para agora</h3><p>{voltaTxt(pegaEstado().materias[m] || s)}</p><Link to={`/m/${m}/flashcards`} className="btn sec">Voltar</Link></div></div>
  );
  const fim = i >= ids.length;
  if (fim) {
    const v = Object.values(res);
    // os cartões respondidos nesta sessão, com a nota de cada um
    const itens: ItemFim[] = ids.flatMap((id) => { const k = todos.find((x) => x.id === id), nota = res[id]; return k && nota ? [{ m, c: k, nota }] : []; });
    if (itens.length) return (
      <div className={`questao-tela m-${m}`}>
        <div className="q-barra">
          <button className="q-volta" onClick={() => nav(`/m/${m}/flashcards${filtroUrl ? `?${filtroUrl}` : ''}`, { state: { volta: true } })} aria-label="Sair da sessão" title="Sair da sessão"><Icone nome="esquerda" /><span>Voltar</span></button>
          <div className="q-barq">
            <span className="g" aria-hidden><Icone nome={`m_${m}` as NomeIcone} /></span>
            <span className="n">{info.nome}</span>
            <span className="t num"><b>Flashcards</b> · <b>{ids.length}</b> de {ids.length}</span>
            <span className="p" aria-hidden><i style={{ width: '100%' }} /></span>
          </div>
          <div className="q-progresso" aria-hidden>{ids.map((x) => <i key={x} className={(res[x] ? (res[x] === 'a' ? 'ok' : res[x] === 'q' ? 'qs' : 'err') : '')} />)}</div>
          <BotaoTelaCheia />
        </div>
        <div className="q-corpo">
          <FimRodada titulo="Sessão concluída" itens={itens}>
            <Link to={`/m/${m}`} className="btn">Ir para {info.nome}</Link>
            <Link to={`/m/${m}/flashcards${filtroUrl ? `?${filtroUrl}` : ''}`} state={{ volta: true }} className="btn sec">Voltar aos flashcards</Link>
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
          <div className="fc-acoes"><Link to={`/m/${m}/flashcards${filtroUrl ? `?${filtroUrl}` : ''}`} className="btn sec">Voltar aos flashcards</Link><Link to={`/m/${m}`} className="btn">Ir para {info.nome}</Link></div>
        </div>
      </div>
    );
  }
  const c = todos.find((x) => x.id === ids[i]) as Flashcard;
  return (
    <div className={`questao-tela m-${m}`}>
      <div className="q-barra">
        <button className="q-volta" onClick={() => nav(`/m/${m}/flashcards${filtroUrl ? `?${filtroUrl}` : ''}`, { state: { volta: true } })} aria-label="Sair da sessão" title="Sair da sessão"><Icone nome="esquerda" /><span>Voltar</span></button>
        <div className="q-barq">
          <span className="g" aria-hidden><Icone nome={`m_${m}` as NomeIcone} /></span>
          <span className="n">{info.nome}</span>
          <span className="t num"><b>Flashcards</b> · <b>{i + 1}</b> de {ids.length}</span>
          <span className="p" aria-hidden><i style={{ width: `${((i + 1) / ids.length) * 100}%` }} /></span>
        </div>
        <div className="q-progresso" aria-hidden>{ids.map((x, k) => <i key={x} className={(k === i ? 'atual ' : '') + (res[x] ? (res[x] === 'a' ? 'ok' : res[x] === 'q' ? 'qs' : 'err') : '')} />)}</div>
        <BotaoTelaCheia />
      </div>
      <div className="q-corpo">
        {c && <FlashcardView m={m} c={c} todos={todos} dic={mc.conteudo.dic} proximos={ids.slice(i + 1, i + 4).map(() => ({ m }))} resto={Math.max(0, ids.length - i - 2)}
          aoNotar={(n, origem) => { notaFlash(m, c.id, n, origem); setRes((r) => ({ ...r, [c.id]: n })); setI((k) => k + 1); }} />}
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
