import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { Link, Navigate, useSearchParams } from 'react-router-dom';
import { useIndiceRevisao, type MateriaCarregada, type MateriaRevisao } from '../dados/conteudo';
import { DATAS_PROVA, type StatusData } from '../dados/datasProvas';
import { createPortal } from 'react-dom';
import { atualiza, pegaEstado, useEstado } from '../estado/loja';
import { EscolhaProvas } from './EscolhaProvas';
import { Icone } from '../ui/Icone';
import { DataProvaNoLugar } from '../ui/DataProvaNoLugar';
import { EscritaSimulado } from '../ui/EscritaSimulado';
import { AnosDaProva } from '../ui/AnosDaProva';
import { agendaDe, DIA, diaDaData, diasEntre, emNDias, filaDe, iniDia, type Agenda } from '../logica/revisao';
import { minutosDe, segPorQuestao } from '../logica/hoje';
import { useIndiceProvas } from '../dados/provasCompletas';
import { filaRetirada, progressoEscada, questoesVencidas, atividadeRecente, semana } from '../logica/estatisticas';
import { desempenhoPeriodo, diasDeConstancia } from '../logica/inicio';
import { MATERIAS_ATIVAS } from '../dados/materias';
import { Carregando, plural, useTitulo } from '../ui/comum';
import { nomeProva } from '../ui/revisao/AgendaRevisao';
import { regiaoDoEstado } from '../ui/FiltroRegiao';
import { filtraRegiao, soDaRegiao } from '../logica/regiao';
import { estadoMateriaVazio, type Estado, type EstadoMateria } from '../estado/tipos';

const VAZIA: EstadoMateria = estadoMateriaVazio();

/** Próxima questão da escada onde o aluno parou (a última resposta que ainda existe no site). */
export function ondeParou(todas: MateriaCarregada[], e: Estado) {
  const ult = atividadeRecente(e, 50).find((x) => todas.find((y) => y.id === x.m)?.porId.has(x.id));
  if (!ult) return null;
  const mc = todas.find((x) => x.id === ult.m);
  const q = mc?.porId.get(ult.id);
  if (!mc || !q) return null;
  const todasRegioes = mc.porSub.get(q.sub) || [];
  const f = filtraRegiao(todasRegioes, regiaoDoEstado(e).conj).l;
  const escada = f.some((x) => x.id === q.id) ? f : todasRegioes;
  const s = e.materias[mc.id]!;
  const prox = escada.find((x) => !s.q[x.id]?.tent.length) || q;
  const mod = mc.conteudo.modulos.find((x) => x.id === q.modulo);
  const sub = mod?.subs.find((x) => x.id === q.sub);
  return { m: mc.id, q, prox, escada, mod, sub, prog: progressoEscada(escada, s) };
}

const DIA_MES = new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'short' });
const DATA_CURTA = (t: number) => DIA_MES.format(t).replace(' de ', ' ').replace(/\.$/, '') + '.';
const SEMANA = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

/** Data da prova para o ingresso: a do aluno (perfil) vale acima da tabela; só datas depois de hoje. */
function dataDaProva(id: string, e: Estado, agora: number): { dia: number; status: StatusData | 'sua'; rotulo: string; edicao: string } | null {
  const hoje = iniDia(agora);
  const doAluno = diaDaData(e.perfil?.datasProva?.[id]);
  const tab = DATAS_PROVA[id];
  if (doAluno != null && doAluno >= hoje) return { dia: doAluno, status: 'sua', rotulo: DIA_MES.format(doAluno), edicao: tab && diaDaData(tab.dia) === doAluno ? tab.edicao : nomeProva(id) };
  const d = tab ? diaDaData(tab.dia) : null;
  if (tab && d != null && d >= hoje) return { dia: d, status: tab.status, rotulo: tab.rotulo, edicao: tab.edicao };
  return null;
}

/** Janela (não ocupa a tela inteira) para o aluno marcar as provas que vai fazer; cada marca já vale no perfil. */
function JanelaProvas({ e, aoFechar }: { e: Estado; aoFechar: () => void }) {
  const valor = e.perfil?.provasAlvo || [];
  const muda = (v: string[]) => atualiza((x) => (x.perfil ? { ...x, perfil: { ...x.perfil, provasAlvo: v } } : x));
  // fechar (Esc, X ou clique fora) com nenhuma prova marcada devolve as provas de quando a janela abriu,
  // como o "Pronto", que fica bloqueado sem prova (revisão funcional de 15/12/2026)
  const inicial = useRef(valor);
  const fecha = useRef(aoFechar);
  fecha.current = () => {
    if (!(pegaEstado().perfil?.provasAlvo || []).length && inicial.current.length) muda(inicial.current);
    aoFechar();
  };
  useEffect(() => {
    const tecla = (ev: KeyboardEvent) => { if (ev.key === 'Escape') fecha.current(); };
    window.addEventListener('keydown', tecla);
    return () => window.removeEventListener('keydown', tecla);
  }, []);
  // vai para o fim da página: dentro do Início, os blocos de cima cobririam a janela
  return createPortal(
    <div className="veu" onMouseDown={(ev) => { if (ev.target === ev.currentTarget) fecha.current(); }}>
      <div className="janela in2-janela" role="dialog" aria-modal="true" aria-labelledby="in2-jan-tit">
        <div className="cab">
          <h2 id="in2-jan-tit">Provas que você vai fazer</h2>
          <button className="btn-ic" onClick={() => fecha.current()} aria-label="Fechar"><Icone nome="fechar" /></button>
        </div>
        <div className="corpo"><EscolhaProvas valor={valor} aoMudar={muda} /></div>
        <div className="in2-jan-pe"><button type="button" className="btn" onClick={aoFechar} disabled={!valor.length}>Pronto</button></div>
      </div>
    </div>,
    document.body,
  );
}

const CHAVE_ABA = 'aprendice.inicio.aba';
/** Abas de pasta com as provas do aluno, unidas ao ingresso da prova aberta. */
function ProvaEmDestaque({ e }: { e: Estado }) {
  const indice = useIndiceProvas();
  const agora = Date.now();
  const alvos = e.perfil?.provasAlvo?.length ? e.perfil.provasAlvo : ['enem'];
  // a aba escolhida sobrevive ao Voltar do navegador (revisão funcional de 15/12/2026): fica guardada nesta aba do navegador
  const [aberta, setAbertaJa] = useState<string>(() => { try { return sessionStorage.getItem(CHAVE_ABA) || alvos[0]; } catch { return alvos[0]; } });
  const setAberta = (p: string) => { setAbertaJa(p); try { sessionStorage.setItem(CHAVE_ABA, p); } catch { /* sem armazenamento */ } };
  const [janela, setJanela] = useState(false);
  const id = alvos.includes(aberta) ? aberta : alvos[0];
  const nome = nomeProva(id);
  const data = dataDaProva(id, e, agora);
  const titulo = data?.edicao || nome;
  const ano = /\s(\d{4})$/.exec(titulo);
  // anos de provas anteriores desta prova, cada um abre o simulado daquele ano (dono, 03/12/2026: no lugar de "Treinar só")
  const edicoes = (indice || []).filter((x) => x.catalogoId === id).sort((a, b) => b.ano.localeCompare(a.ano) || a.fase.localeCompare(b.fase));
  const dias = data ? diasEntre(agora, data.dia) : null;
  const semanas = dias != null && dias > 21;
  // setas trocam de aba e levam o foco junto (padrão de abas do WAI-ARIA)
  const teclaAba = (ev: React.KeyboardEvent) => {
    const k = alvos.indexOf(id);
    const novo = ev.key === 'ArrowRight' ? (k + 1) % alvos.length : ev.key === 'ArrowLeft' ? (k - 1 + alvos.length) % alvos.length
      : ev.key === 'Home' ? 0 : ev.key === 'End' ? alvos.length - 1 : null;
    if (novo == null) return;
    ev.preventDefault();
    setAberta(alvos[novo]);
    requestAnimationFrame(() => document.getElementById(`in2-aba-${alvos[novo]}`)?.focus());
  };
  return (
    <div className="in2-pasta">
      {/* abas de verdade para o leitor de tela e o teclado (setas, Home, End); o "+" fica fora da lista de abas */}
      <div className="in2-abas">
        <div className="in2-abas-l" role="tablist" aria-label="Suas provas" onKeyDown={teclaAba}>
          {alvos.map((p) => {
            const d = dataDaProva(p, e, agora);
            return (
              <button key={p} id={`in2-aba-${p}`} type="button" role="tab" aria-selected={p === id} aria-controls="in2-ingresso" tabIndex={p === id ? 0 : -1}
                className={'in2-aba' + (p === id ? ' on' : '')} onClick={() => setAberta(p)}>
                {nomeProva(p)}{d && d.status !== 'prevista' && <small>{DATA_CURTA(d.dia)}</small>}
              </button>
            );
          })}
        </div>
        <button type="button" className="in2-aba mais" aria-label="Adicionar ou trocar provas" aria-haspopup="dialog" onClick={() => setJanela(true)}>+</button>
      </div>
      {janela && <JanelaProvas e={e} aoFechar={() => setJanela(false)} />}
      <section id="in2-ingresso" className="in2-ingresso" role="tabpanel" aria-labelledby={`in2-aba-${id}`}>
        <div className="in2-ing-a">
          <span className="in2-olho">Sua prova</span>
          <h1>{ano ? <>{titulo.slice(0, ano.index)} <span>{ano[1]}</span></> : titulo}</h1>
          {edicoes.length > 0 ? (<>
            {/* chamada escrita à mão, que se escreve ao abrir (dono, 03/12/2026: "texto animado e diferente") */}
            <p className="in2-chamada"><span className="in2-escrita"><span className="sr">Faça um simulado</span><EscritaSimulado /></span><svg className="in2-seta" viewBox="0 0 66 56" aria-hidden><path d="M4 8 C 30 2, 52 12, 50 44" /><path d="M40 36 L 50 46 L 58 34" /></svg></p>
            <AnosDaProva key={id} edicoes={edicoes} rotulo={`Anos das provas anteriores ${id === 'enem' ? 'do ENEM' : `da ${nome}`}`} />
          </>) : (
            <div className="in2-acoes"><Link to={`/provas/${id}`} className="in2-btn p">Ver a prova</Link><Link to="/simulados" className="in2-btn s">Simulado</Link></div>
          )}
        </div>
        <div className="in2-ing-b">
          {data && dias != null ? (<>
            <div>
              <span className="in2-k">{dias === 0 ? 'a prova é' : semanas ? 'faltam cerca de' : dias === 1 ? 'falta' : 'faltam'}</span>
              <div className="in2-cont"><b className="num">{dias === 0 ? 'hoje' : semanas ? Math.round(dias / 7) : dias}</b>{dias > 0 && <span className="in2-u">{semanas ? 'semanas' : dias === 1 ? 'dia' : 'dias'}</span>}</div>
            </div>
            {data.status === 'sua'
              ? <DataProvaNoLugar id={id} valor={e.perfil?.datasProva?.[id]} className="in2-sel in2-link" rotuloAcessivel={`Trocar a data da prova ${nome}`} rotulo={<><i className="cheio" />sua data: {data.rotulo}</>} />
              : <span className="in2-sel"><i className={data.status === 'prevista' ? '' : 'cheio'} />{data.status === 'prevista' ? 'previsto' : 'oficial'}: {data.rotulo}</span>}
          </>) : (<>
            <div><span className="in2-k">data da prova</span><div className="in2-cont"><b className="in2-sem">a definir</b></div></div>
            <DataProvaNoLugar id={id} className="in2-sel in2-link" rotuloAcessivel={`Informar a data da prova ${nome}`} rotulo="Informar a data" />
          </>)}
        </div>
      </section>
    </div>
  );
}

/** Revisão de cada um dos próximos 7 dias, pela MESMA conta da tela Revisão (filtro de região do aluno; pedido do dono,
 *  09/11/2026): hoje = as vencidas que "Revisar agora" abre; os outros dias = as que voltam naquele dia. */
export function semanaDeRevisao(todas: MateriaRevisao[], e: Estado, agora: number, ag: Agenda): { dia: number; n: number }[] {
  const conj = regiaoDoEstado(e).conj;
  const l = Array.from({ length: 7 }, (_, k) => ({ dia: emNDias(agora, k), n: 0 }));
  const fim = emNDias(agora, 7);
  const marca = (v: number) => { const k = l.findIndex((x, i) => v >= x.dia && v < (l[i + 1]?.dia ?? fim)); if (k > 0) l[k].n++; };
  for (const mc of todas) {
    const s = e.materias[mc.id] || VAZIA;
    l[0].n += soDaRegiao(questoesVencidas(mc, s, agora, ag), conj).length;
    for (const q of soDaRegiao(mc.banco.filter((x) => { const f = filaDe(s.q[x.id], ag); return f && f.vence > agora && f.vence < fim; }), conj)) marca(filaDe(s.q[q.id], ag)!.vence);
    for (const r of mc.retiradas || []) { const v = filaRetirada(mc, s, r, ag)?.vence || 0; if (v > agora && v < fim) marca(v); }
  }
  return l;
}

/** "cerca de 25 min"; de uma hora em diante, em horas ("cerca de 1 h 40"). */
export function tempoCurto(min: number): string {
  if (min < 60) return `cerca de ${min} min`;
  const h = Math.floor(min / 60), m = min % 60;
  return `cerca de ${h} h${m ? ` ${String(m).padStart(2, '0')}` : ''}`;
}

/** Questões por dia que o aluno prometeu: a meta semanal do cadastro (perfil.meta, trocável no painel do perfil, no topo) dividida pelos
 *  7 dias da semana, como o próprio cadastro diz ("70: 10 por dia"). Dono, 03/12/2026. */
export function metaDoDia(metaSemanal: number | undefined): number { return Math.max(1, Math.round((metaSemanal || 150) / 7)); }

/** Revisões de hoje: o que falta da meta do dia (meta do dia menos o que já respondeu hoje), nunca mais que a fila. */
export function sessaoDeHoje(fila: number, metaSemanal: number | undefined, feitasHoje: number): number {
  return Math.min(fila, Math.max(0, metaDoDia(metaSemanal) - feitasHoje));
}

/** Revisão de hoje: o número grande é o que "Revisar agora" abre; ao lado, os próximos 7 dias com o número de cada um. */
function RevisaoDeHoje({ todas, e }: { todas: MateriaRevisao[]; e: Estado }) {
  const agora = Date.now();
  const ag = agendaDe(e, agora);
  const sem = semanaDeRevisao(todas, e, agora, ag);
  const fila = sem[0].n;
  const seg = segPorQuestao(e.materias);
  const n = sessaoDeHoje(fila, e.perfil?.meta, semana(e, agora).hoje);
  const cumpriu = n === 0 && fila > 0; // a meta do dia já foi feita e ainda há fila
  const max = Math.max(1, ...sem.map((x) => x.n));
  // com sessão menor que a fila, a 1ª coluna é a fila inteira (o "hoje" é o número grande)
  const nomeDia = (x: { dia: number }, k: number) => (k === 0 ? (n < fila ? 'Fila' : 'Hoje') : SEMANA[new Date(x.dia).getDay()]);
  return (
    <section className="in2-rev" aria-label="Revisão de hoje">
      <div className="in2-rev-num">
        <b className="num">{n.toLocaleString('pt-BR')}</b>
        <span>
          <strong>{n === 1 ? 'questão para revisar' : 'questões para revisar'}</strong>
          {cumpriu ? 'meta do dia feita' : n ? tempoCurto(minutosDe(n, seg)) : 'tudo em dia'}
          {n < fila && <small><span className="sr">, </span>de {fila.toLocaleString('pt-BR')} na fila</small>}
        </span>
      </div>
      <Link to={n ? (n < fila ? `/inicio/revisar?seguir=&n=${n}` : '/inicio/revisar?seguir=') : cumpriu ? '/inicio/revisar?seguir=' : '/revisao'} className="in2-rev-btn" aria-label={n ? 'Revisar agora' : cumpriu ? 'Revisar mais' : 'Ver a revisão'}><Icone nome="direita" tam={26} /></Link>
      <ul className="in2-rev-sem" aria-label="Revisões dos próximos 7 dias">
        {sem.map((x, k) => (
          <li key={x.dia} className={x.n ? 'tem' : undefined}>
            <b className="num" aria-hidden>{x.n ? x.n.toLocaleString('pt-BR') : ''}</b>
            <i aria-hidden><u style={{ '--v': x.n / max } as CSSProperties} /></i>
            <span aria-hidden>{nomeDia(x, k)}</span>
            <span className="sr">{nomeDia(x, k)}: {plural(x.n, 'questão', 'questões')}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}


const PERIODOS = [{ v: '7', dias: 7, nome: '7 dias' }, { v: '30', dias: 30, nome: '30 dias' }, { v: 'tudo', dias: null, nome: 'Tudo' }] as const;
const pct = (a: number, n: number) => (n ? Math.round((a / n) * 100) : 0);

/** Acerto nas questões respondidas entre `ini` e `fim` (a última resposta da janela conta), em pontos percentuais. */
function acertoJanela(e: Estado, ini: number, fim: number): { n: number; a: number } {
  let n = 0, a = 0;
  for (const s of Object.values(e.materias)) if (s) for (const eq of Object.values(s.q)) {
    const t = eq.tent.filter((x) => x.ts >= ini && x.ts <= fim);
    if (!t.length) continue;
    n++; if (t[t.length - 1].ok) a++;
  }
  return { n, a };
}

/** Seu desempenho: questões feitas e acerto no período, ao lado do acerto de cada matéria (compacto, aprovado pelo dono em 02/12/2026). */
function DesempenhoGeral({ e }: { e: Estado }) {
  const [per, setPer] = useState<(typeof PERIODOS)[number]['v']>('30');
  const agora = Date.now();
  const p = PERIODOS.find((x) => x.v === per)!;
  const dados = desempenhoPeriodo(e, p.dias, agora);
  const porM = new Map(dados.map((x) => [x.m, x]));
  const feitas = dados.reduce((s, x) => s + x.resolvidas, 0);
  const acertos = dados.reduce((s, x) => s + x.acertos, 0);
  const semana = desempenhoPeriodo(e, 7, agora).reduce((s, x) => s + x.resolvidas, 0);
  const hoje = iniDia(agora);
  const mes = acertoJanela(e, hoje - 29 * DIA, agora), antes = acertoJanela(e, hoje - 59 * DIA, hoje - 30 * DIA - 1);
  const dias = diasDeConstancia(e, agora);
  const delta = mes.n >= 10 && antes.n >= 10 ? pct(mes.a, mes.n) - pct(antes.a, antes.n) : null;
  return (
    <section className="in2-des in2-d2" aria-labelledby="in2-des-tit">
      <div className="in2-des-cab">
        <h2 id="in2-des-tit">Seu desempenho</h2>
        <div className="in2-per" role="group" aria-label="Período">
          {PERIODOS.map((x) => <button key={x.v} type="button" aria-pressed={x.v === per} onClick={() => setPer(x.v)}>{x.nome}</button>)}
        </div>
      </div>
      <div className="in2-d2-nums">
        <div><b className="num">{feitas.toLocaleString('pt-BR')}</b><span>{feitas === 1 ? 'questão feita' : 'questões feitas'}</span>{semana > 0 && <em>+{semana.toLocaleString('pt-BR')} nesta semana</em>}</div>
        <div><b className="num">{feitas ? `${pct(acertos, feitas)}%` : '—'}</b><span>de acerto</span>{delta !== null && delta !== 0 && <em className={delta < 0 ? 'baixo' : ''}>{delta > 0 ? '+' : '−'}{Math.abs(delta)} {Math.abs(delta) === 1 ? 'ponto' : 'pontos'} no mês</em>}</div>
        {/* dias seguidos em destaque: número dourado com o feixe de luz que passa devagar (dono, 02/12/2026) */}
        <Link to="/revisao" className="in2-d2-dias" aria-label={dias === 0 ? 'Dias seguidos: comece hoje a sua sequência' : `${dias} ${dias === 1 ? 'dia seguido' : 'dias seguidos'} estudando`}>
          <b className="num" aria-hidden><i>{dias} {dias === 1 ? 'dia' : 'dias'}</i></b><span aria-hidden>{dias === 0 ? 'comece hoje' : dias === 1 ? 'seguido' : 'seguidos'}</span>
        </Link>
      </div>
      <ul className="in2-d2-mats">
        {MATERIAS_ATIVAS.map((m) => {
          const d = porM.get(m.id);
          const v = d ? pct(d.acertos, d.resolvidas) : null;
          return (
            <li key={m.id} className={`m-${m.id}`} aria-label={`${m.nome}: ${d ? `${v}% de acerto em ${plural(d.resolvidas, 'questão', 'questões')}` : 'nenhuma questão no período'}`}>
              <span className="nm" aria-hidden>{m.nome}</span>
              <i aria-hidden><u style={{ width: `${v || 0}%` }} /></i>
              <b className="num" aria-hidden>{v === null ? '—' : `${v}%`}</b>
              <small aria-hidden>{d ? plural(d.resolvidas, 'questão', 'questões') : 'nenhuma'}</small>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/** Início (redesenho com o dono, 01–02/12/2026): página lisa montada aos poucos. Topo com as provas do aluno e a
 *  Revisão de hoje; no fundo, o nome Aprendice em relevo no centro (sobre o fundo comum, estilo/fundo.css). */
/** Passagem da Revisão de hoje (dono, 07/12/2026: as questões para revisar abrem direto do Início; a aba Revisão é só
 *  conteúdo teórico e flashcards). /inicio/revisar?seguir=<matérias já feitas>&n=<quantas faltam> abre a primeira questão
 *  vencida da próxima matéria, com o índice leve; quando não sobra nenhuma, volta ao Início. A questão (ctx=revisao)
 *  volta aqui ao fim da fila de cada matéria. */
export function RevisarHoje() {
  const todas = useIndiceRevisao();
  const e = useEstado();
  const [qs] = useSearchParams();
  if (!todas) return <div className="conteudo"><Carregando /></div>;
  const agora = Date.now();
  const ag = agendaDe(e, agora);
  const conj = regiaoDoEstado(e).conj;
  const seguir = qs.get('seguir') || '';
  const feitas = new Set(seguir.split(',').filter(Boolean));
  for (const mc of todas) {
    if (feitas.has(mc.id)) continue;
    const venc = soDaRegiao(questoesVencidas(mc, e.materias[mc.id] || estadoMateriaVazio(), agora, ag), conj);
    if (venc.length) return <Navigate replace to={`/m/${mc.id}/q/${venc[0].id}?ctx=revisao&seguir=${encodeURIComponent(seguir)}${qs.get('n') ? `&n=${encodeURIComponent(qs.get('n')!)}` : ''}`} />;
  }
  return <Navigate replace to="/" />;
}

export function Inicio() {
  useTitulo('Início');
  const e = useEstado();
  // índice leve (07/12/2026): a revisão do Início não precisa do banco inteiro das 9 matérias
  const todas = useIndiceRevisao();
  if (!todas) return <div className="conteudo"><Carregando /></div>;
  return (
    <div className="conteudo inicio-novo in2">
      <div className="in2-fundo" aria-hidden><i /></div>
      <ProvaEmDestaque e={e} />
      <RevisaoDeHoje todas={todas} e={e} />
      <DesempenhoGeral e={e} />
    </div>
  );
}
