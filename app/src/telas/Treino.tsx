import { Link, Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useEffect, useRef, useState } from 'react';
import { EH_PREVIA, urlPrint, useMateria, useQuestaoComTexto, useResolucoes, type MateriaCarregada } from '../dados/conteudo';
import { materia as infoMateria } from '../dados/materias';
import { atualiza, pegaEstado, useEstado } from '../estado/loja';
import { feitaHoje, flashVencido } from '../logica/revisao';
import { RODADA, composicaoRodada, semItensQueSairam, semPares } from '../logica/rodadaTreino';
import { Carregando, cap, useTitulo } from '../ui/comum';
import { Icone, type NomeIcone } from '../ui/Icone';
import { AbasPainel, BotaoTelaCheia, EnunciadoQuestao, FonteQuestao, LinhaFonte, RespostaCartao, mostraPainel, questaoEmTexto, useCronometro, type AbaPainel } from '../ui/QuestaoCartao';
import { CartaoTeoriaView } from './Tema';
import { ResolucaoView } from '../ui/Resolucao';
import { CompletarView, FlashcardView, type Nota } from '../ui/Cartoes';
import { registraTentativa } from './Questao';
import { esqueceRespostas, marcaRespondida, respostaDaVisita } from '../logica/historico';
import { notaFlash } from '../estado/notaFlash';
import type { Completar, Flashcard, Letra, MateriaId, Questao } from '../dados/tipos';
import { estadoMateriaVazio, type SessaoTreino } from '../estado/tipos';
import { FiltroRegiaoChips, regiaoDoEstado, useRegiao } from '../ui/FiltroRegiao';
import { CabMateria, CapaTreinoGeral} from './Materia';
import { questoesTreinoGeral } from '../logica/regiao';
import { ESPERA_DEPOIS_DE_CONFIRMAR, focoNaAlternativa, letraDaTecla } from '../logica/teclas';

function embaralha<T>(l: T[]): T[] { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

/** Monta o treino geral: 6 questões reais do "essencial", 5 flashcards (no máximo 2 com imagem) e 4 frases, intercalados.
 *  Matéria sem flashcards ou frases aprovados completa a rodada com mais questões reais (logica/rodadaTreino.ts); as
 *  questões não respondidas hoje vêm primeiro e, se faltarem, entram as já respondidas hoje. */
export function montaTreino(mc: MateriaCarregada): SessaoTreino {
  const est = pegaEstado().materias[mc.id];
  const gosto = (id: string) => est?.flg[id]?.g !== -1;
  // pedido do dono (09/11/2026): as questões reais vêm da região do aluno (+ ENEM), com reserva (logica/regiao.ts)
  const abc = questoesTreinoGeral(mc.conteudo.essencial.abc, mc.banco, regiaoDoEstado(pegaEstado()).conj)
    .filter((id) => mc.porId.has(id) && (!EH_PREVIA || !!urlPrint(mc.id, id)));
  // o erro volta (revisão 02/12): flashcards e frases já vistos e vencidos (Errei/Quase na data marcada) entram primeiro
  const vence = (id: string) => !!est?.flash[id]?.hist?.length && flashVencido(est.flash[id]);
  const antes = <T extends { id: string }>(l: T[]) => [...embaralha(l.filter((c) => vence(c.id))), ...embaralha(l.filter((c) => !vence(c.id)))];
  const comImg = antes(mc.conteudo.flashImg.filter((c) => gosto(c.id) && !EH_PREVIA)).slice(0, 2);
  // nenhum item entrega a resposta de outro da mesma rodada (31/12/2026: "Maiêutica" saía no cartão e, logo depois, na frase)
  const doCartao = (c: Flashcard) => ({ texto: c.frente, resp: c.verso }), daFrase = (c: Completar) => ({ texto: c.frase, resp: c.resp });
  const fs = semPares([...comImg, ...antes(mc.conteudo.flash.filter((c) => gosto(c.id)))], RODADA.f, doCartao);
  const cz = semPares(antes(mc.conteudo.essencial.completar.filter((c) => gosto(c.id) && c.frase.split('___').length === 2)), RODADA.c, daFrase, fs.map(doCartao));
  const nq = composicaoRodada(abc.length, fs.length, cz.length).q;
  const qs = [...embaralha(abc.filter((id) => !feitaHoje(est?.q[id]))), ...embaralha(abc.filter((id) => feitaHoje(est?.q[id])))].slice(0, nq);
  const it: SessaoTreino['it'] = [];
  const pilhas: SessaoTreino['it'][] = [qs.map((id) => ({ k: 'q' as const, id })), embaralha(fs).map((c) => ({ k: 'f' as const, id: c.id })), cz.map((c) => ({ k: 'c' as const, id: c.id }))];
  while (pilhas.some((p) => p.length)) for (const p of pilhas) { const x = p.shift(); if (x) it.push(x); }
  return { it, i: 0, res: {}, t0: Date.now() };
}

/** Uma questão real dentro de um treino (o da matéria e o de todas as matérias, comando 32): responder, confirmar e a
 *  correção em 4 blocos. A resposta conta na matéria da questão; ctx diz de onde veio ('treino' ou 'misto').
 *  Quem chama põe `key` com a sessão e a questão: cada uma nasce em branco (sem a key, a certa da nova piscava em verde). */
export function QuestaoInline({ mc, q: q0, aoTerminar, ctx = 'treino', sessao }: { mc: MateriaCarregada; q: Questao; aoTerminar: (ok: boolean) => void; ctx?: string; sessao?: number }) {
  const m = mc.id;
  // questão de prova só de texto: a transcrição chega à parte (como na tela da questão); enquanto isso, o print
  const q = useQuestaoComTexto(m, q0) || q0;
  const [aba, setAba] = useState<AbaPainel>('res');
  const res = useResolucoes(m, q.sub);
  // resposta já dada e ainda não seguida (F5 antes do Continuar): a questão reabre corrigida, sem outra tentativa
  // (revisão funcional de 15/12/2026; mesma regra da tela da questão, logica/historico.ts)
  // a chave leva o início da sessão (t0): numa sessão nova, a mesma questão abre em branco
  const chave = `${ctx}:${sessao ?? ''}:${q.id}`;
  const dada = () => respostaDaVisita(chave)?.letra as Letra | undefined;
  const [escolha, setEscolha] = useState<Letra | null>(() => dada() || null);
  const [revelado, setRevelado] = useState(() => !!dada());
  const [riscadas, setRiscadas] = useState<Set<Letra>>(new Set());
  const crono = useCronometro(!revelado, q.id);
  const reveladoEm = useRef(0);
  const termina = () => { esqueceRespostas([chave]); aoTerminar(escolha === q.gab); };
  const confirma = () => {
    if (!escolha || revelado) return;
    registraTentativa(m, q.id, { letra: escolha, ok: escolha === q.gab, ts: Date.now(), seg: crono.total(), ctx });
    marcaRespondida(chave, escolha);
    reveladoEm.current = Date.now();
    setRevelado(true);
    setAba('res');
    requestAnimationFrame(() => mostraPainel(true));
  };
  useEffect(() => {
    const f = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === 'INPUT' || (e.target as HTMLElement)?.tagName === 'TEXTAREA') return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const l = letraDaTecla(e.key);
      // Enter num botão ou link aciona esse botão (não confirma); só vale letra que a questão tem (sem E nas de 4)
      if (e.key === 'Enter' && (e.target as HTMLElement)?.closest?.('button:not([role="radio"]), a, summary, [role="button"]')) return;
      if (!revelado && l) { if (q.alts[l] !== undefined || !Object.keys(q.alts).length) { if (e.shiftKey) setRiscadas((r) => { const n = new Set(r); n.has(l) ? n.delete(l) : n.add(l); return n; }); else { setEscolha(l); focoNaAlternativa(l, e.target); } } }
      // um Enter logo depois de confirmar não pula a correção (mesma espera de 900 ms da tela da questão)
      else if (e.key === 'Enter') { e.preventDefault(); if (e.repeat) return; if (!revelado) confirma(); else if (Date.now() - reveladoEm.current > ESPERA_DEPOIS_DE_CONFIRMAR) termina(); }
    };
    addEventListener('keydown', f);
    return () => removeEventListener('keydown', f);
  });
  const mod = mc.conteudo.modulos.find((x) => x.id === q.modulo);
  const sub = mod?.subs.find((x) => x.id === q.sub);
  const cartoes = (() => { const l = mod?.cartoes.filter((c) => c.sub === q.sub) || []; return l.length ? l : mod?.cartoes || []; })();
  const emTexto = questaoEmTexto(q, urlPrint(m, q.id));
  return (
    <div onClickCapture={(ev) => { if (ev.detail > 1 && revelado && Date.now() - reveladoEm.current < ESPERA_DEPOIS_DE_CONFIRMAR) { ev.stopPropagation(); ev.preventDefault(); } }}
      className={'q-grade' + (revelado ? ' respondida' : '')}>
      <article className="folha q-cartao">
        <EnunciadoQuestao m={m} q={q} numero="Questão real" fonteEmBaixo={emTexto} depois={revelado && sub && <span className="etq q-sub" title={cap(sub.nome)}>{cap(sub.nome)}</span>} />
        <RespostaCartao q={q} escolha={escolha} aoEscolher={setEscolha} revelado={revelado} riscadas={riscadas}
          aoRiscar={(l) => setRiscadas((r) => { const n = new Set(r); n.has(l) ? n.delete(l) : n.add(l); return n; })} mostrarTexto={emTexto}>
          {!revelado ? (
            <button key="confirma" className="btn btn-conf" disabled={!escolha} onClick={confirma}>Confirmar resposta</button>
          ) : (
            <button key="continua" className="btn btn-conf" onClick={termina}>Continuar <Icone nome="direita" /></button>
          )}
        </RespostaCartao>
        {emTexto && <LinhaFonte q={q} />}
      </article>
      <aside className="folha q-lado" id="q-lado" aria-label="Resolução, teoria e fonte">
        <AbasPainel aba={aba} aoMudar={setAba} />
        <div className="q-lado-corpo" id="q-lado-corpo">
          {/* a correção fica guardada, e não recomeça, quando o aluno abre a Teoria ou a Fonte (30/12/2026) */}
          {revelado && <><ResolucaoView q={q} r={res ? res[q.id] : undefined} marcada={escolha} oculta={aba !== 'res'} /><div className="q-lado-fim" hidden={aba !== 'res'}><span /><button className="btn" onClick={termina}>Continuar <Icone nome="direita" /></button></div></>}
          {aba === 'res' && !revelado && (
            <div className="q-trava"><Icone nome="lampada" /><div><b>A resolução aparece depois da sua resposta</b><p>Marque uma alternativa e confirme. A correção começa pela alternativa que você marcou.</p></div></div>
          )}
          {aba === 'teo' && (
            <div className="q-teoria">
              <p className="q-teo-rot"><i className="ponto-sub" aria-hidden /><span>Teoria desta questão{revelado && <> · <b>{cap(sub?.nome || mod?.nome || '')}</b></>}</span></p>
              {cartoes.length ? cartoes.map((c, i) => <CartaoTeoriaView key={i} c={c} q={revelado ? undefined : q} />) : <p className="miolo">A teoria deste conteúdo está em preparação.</p>}
            </div>
          )}
          {aba === 'fon' && <FonteQuestao q={q} />}
        </div>
      </aside>
    </div>
  );
}

export function Treino() {
  const { m } = useParams() as { m: MateriaId };
  const nav = useNavigate();
  const mc = useMateria(m);
  const e = useEstado();
  useTitulo('Treino geral');
  const ses = e.treino[m];
  const rg = useRegiao();
  // capa própria (revisão de 19/11/2026, matérias 27; aprovado pelo dono em 20/11): quem abre /m/<m>/treino vê a
  // abertura do treino; a capa da página da matéria já é a abertura, por isso o link dela leva ?comecar=1
  const [busca, setBusca] = useSearchParams();
  const comecou = busca.get('comecar') === '1';

  // matéria sem questões (ou sem nada para o treino): a tela da matéria não oferece treino, então a rota leva ao aviso "em preparação" dela
  const semTreino = !!mc && (mc.banco.length === 0 || !(mc.conteudo.essencial.abc.length + mc.conteudo.essencial.completar.length + mc.conteudo.flash.length + mc.conteudo.flashImg.length));
  useEffect(() => {
    if (mc && !ses && !semTreino) atualiza((x) => ({ ...x, treino: { ...x.treino, [m]: montaTreino(mc) } }));
  }, [mc, ses, m, semTreino]);

  // entrar pelo cartão "Começar treino" da matéria com a rodada anterior já terminada: monta uma rodada nova (antes reabria
  // a tela "Treino concluído" antiga; revisão de caminhos, 02/12/2026). Só na chegada à tela, não ao terminar a rodada.
  const chegada = useRef(true);
  useEffect(() => {
    if (!chegada.current || !mc || !ses) return;
    chegada.current = false;
    if (comecou && ses.i >= ses.it.length) atualiza((x) => ({ ...x, treino: { ...x.treino, [m]: montaTreino(mc) } }));
  }, [mc, ses, comecou, m]);
  // rodada salva antes de um cartão sair do baralho: o item some da rodada (logica/rodadaTreino.ts), a tela não abre vazia
  useEffect(() => {
    if (!mc || !ses) return;
    const ids = new Set([...mc.conteudo.flash, ...mc.conteudo.flashImg, ...mc.conteudo.essencial.completar].map((c) => c.id));
    const limpa = semItensQueSairam(ses, (id) => ids.has(id));
    if (limpa !== ses) atualiza((x) => ({ ...x, treino: { ...x.treino, [m]: limpa } }));
  }, [mc, ses, m]);
  if (semTreino) return <Navigate to={`/m/${m}`} replace />;
  if (!mc || !ses) return <div className="conteudo"><Carregando /></div>;
  const info = infoMateria(m)!;
  const salva = (f: (s: SessaoTreino) => SessaoTreino) => atualiza((x) => ({ ...x, treino: { ...x.treino, [m]: f(x.treino[m]!) } }));
  const avanca = (id: string, n: Nota) => salva((s) => ({ ...s, i: s.i + 1, res: { ...s.res, [id]: n } }));
  const recomecar = () => atualiza((x) => ({ ...x, treino: { ...x.treino, [m]: montaTreino(mc) } }));
  if (!comecou) {
    const comecar = () => { if (ses.i >= ses.it.length) recomecar(); setBusca({ comecar: '1' }, { replace: true }); };
    return (
      <div className={`conteudo m-${m} tg-tela`}>
        <CabMateria m={m} nome={info.nome} titulo={false} />
        <div className="tp-topo"><Link to={`/m/${m}`} className="tp-volta"><Icone nome="esquerda" />Todos os temas</Link></div>
        <CapaTreinoGeral mc={mc} s={e.materias[m] || estadoMateriaVazio()} conj={rg.conj} aoComecar={comecar} />
      </div>
    );
  }
  const encerrar = () => { atualiza((x) => { const t = { ...x.treino }; delete t[m]; return { ...x, treino: t }; }); nav(`/m/${m}`); };

  if (ses.i >= ses.it.length) {
    const v = ses.it.map((x) => ses.res[x.id]);
    const porK = (k: 'q' | 'f' | 'c') => { const l = ses.it.filter((x) => x.k === k); return { n: l.length, ok: l.filter((x) => ses.res[x.id] === 'a').length }; };
    const q = porK('q'), f = porK('f'), c = porK('c');
    return (
      <div className={`conteudo estreito m-${m}`}>
        <div className="resultado-fl folha">
          <h1>Treino concluído</h1>
          <p className="miolo">{v.filter((x) => x === 'a').length} de {v.length} itens certos.</p>
          <div className="rf-nums">
            {([[q, 'questões de prova'], [f, 'flashcards'], [c, 'frases']] as [{ n: number; ok: number }, string][]).filter(([x]) => x.n > 0).map(([x, t]) => (
              <div key={t}><b className="num">{x.ok} de {x.n}</b><span>{t}</span></div>
            ))}
          </div>
          <p className="miolo">O que você errou volta para a revisão: as questões, amanhã; os flashcards e as frases, ainda hoje.</p>
          <div className="tm-regiao"><FiltroRegiaoChips compacto /></div>
          <div className="fc-acoes"><button className="btn sec" onClick={encerrar}>Voltar a {info.nome}</button><button className="btn" onClick={recomecar}>Novo treino</button></div>
        </div>
      </div>
    );
  }

  const it = ses.it[ses.i];
  const todos = [...mc.conteudo.flash, ...mc.conteudo.flashImg];
  return (
    <div className={`questao-tela m-${m}`}>
      {/* título da tela para o leitor de tela, como na questão; não aparece */}
      <h1 className="sr">Treino geral de {info.nome}: {ses.i + 1} de {ses.it.length}</h1>
      <div className="q-barra">
        <button className="q-volta" onClick={() => nav(`/m/${m}`)} aria-label="Voltar (o treino fica salvo)" title="Voltar (o treino fica salvo)"><Icone nome="esquerda" /><span>Voltar</span></button>
        <div className="q-barq">
          <span className="g" aria-hidden><Icone nome={`m_${m}` as NomeIcone} /></span>
          <span className="n">{info.nome}</span>
          <span className="t num" title="O treino fica salvo se você sair"><b>Treino geral</b> · <b>{ses.i + 1}</b> de {ses.it.length}</span>
          <span className="p" aria-hidden><i style={{ width: `${((ses.i + 1) / ses.it.length) * 100}%` }} /></span>
        </div>
        <div className="q-progresso" aria-hidden>{ses.it.map((x, k) => <i key={x.id + k} className={(k === ses.i ? 'atual ' : '') + (ses.res[x.id] ? (ses.res[x.id] === 'a' ? 'ok' : ses.res[x.id] === 'q' ? 'qs' : 'err') : '')} />)}</div>
        <button className="btn fantasma peq" onClick={() => { if (ses.i === 0 || confirm('Começar outra rodada? As respostas desta rodada continuam salvas no seu progresso, mas a rodada atual recomeça do zero.')) recomecar(); }}>Recomeçar</button>
        <BotaoTelaCheia />
      </div>
      {ses.i === 0 && <div className="q-regiao"><FiltroRegiaoChips compacto aoMudar={recomecar} /></div>}
      <div className="q-corpo">
        {it.k === 'q' && mc.porId.get(it.id) && <QuestaoInline key={`${ses.t0}:${it.id}`} mc={mc} q={mc.porId.get(it.id)!} sessao={ses.t0} aoTerminar={(ok) => avanca(it.id, ok ? 'a' : 'e')} />}
        {/* sem a pilha dos próximos: no treino geral o item seguinte pode ser questão ou frase, não cartão */}
        {it.k === 'f' && (() => { const c = todos.find((x) => x.id === it.id); return c ? <FlashcardView m={m} c={c} todos={todos} dic={mc.conteudo.dic} rotuloProximo="Continuar" aoNotar={(n, o) => { notaFlash(m, c.id, n, o); avanca(c.id, n); }} /> : null; })()}
        {it.k === 'c' && (() => { const c = mc.conteudo.essencial.completar.find((x) => x.id === it.id); return c ? <CompletarView m={m} c={c} aoNotar={(n, o) => { notaFlash(m, c.id, n, o); avanca(c.id, n); }} /> : null; })()}
        {((it.k === 'q' && !mc.porId.get(it.id))) && <div className="vazio"><p>Este item não está disponível.</p><button className="btn sec" onClick={() => avanca(it.id, 'q')}>Pular</button></div>}
      </div>
      <p className="fraco" style={{ textAlign: 'center', fontSize: 13, marginTop: 8 }}><Link to={`/m/${m}`}>Voltar a {info.nome}</Link></p>
    </div>
  );
}
