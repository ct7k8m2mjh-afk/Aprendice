import { useEffect, useState, type CSSProperties } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTodasMaterias, type MateriaCarregada } from '../dados/conteudo';
import { DATAS_PROVA, type StatusData } from '../dados/datasProvas';
import { createPortal } from 'react-dom';
import { atualiza, useEstado } from '../estado/loja';
import { EscolhaProvas } from './EscolhaProvas';
import { Icone } from '../ui/Icone';
import { agendaDe, DIA, diaDaData, diasEntre, iniDia, type Agenda } from '../logica/revisao';
import { minutosDe, planoHoje, segPorQuestao, TEMPO_PADRAO } from '../logica/hoje';
import { progressoEscada, questoesVencidas, atividadeRecente } from '../logica/estatisticas';
import { desempenhoPeriodo, diasDeConstancia } from '../logica/inicio';
import { MATERIAS_ATIVAS } from '../dados/materias';
import type { MateriaId } from '../dados/tipos';
import { Carregando, plural, useTitulo } from '../ui/comum';
import { nomeProva } from '../ui/revisao/AgendaRevisao';
import { regiaoDoEstado } from '../ui/FiltroRegiao';
import { filtraRegiao } from '../logica/regiao';
import { estadoMateriaVazio, type Estado, type EstadoMateria } from '../estado/tipos';
import { comeca } from './Hoje';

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
  useEffect(() => {
    const tecla = (ev: KeyboardEvent) => { if (ev.key === 'Escape') aoFechar(); };
    window.addEventListener('keydown', tecla);
    return () => window.removeEventListener('keydown', tecla);
  }, [aoFechar]);
  const muda = (v: string[]) => atualiza((x) => (x.perfil ? { ...x, perfil: { ...x.perfil, provasAlvo: v } } : x));
  // vai para o fim da página: dentro do Início, os blocos de cima cobririam a janela
  return createPortal(
    <div className="veu" onMouseDown={(ev) => { if (ev.target === ev.currentTarget) aoFechar(); }}>
      <div className="janela in2-janela" role="dialog" aria-modal="true" aria-labelledby="in2-jan-tit">
        <div className="cab">
          <h2 id="in2-jan-tit">Provas que você vai fazer</h2>
          <button className="btn-ic" onClick={aoFechar} aria-label="Fechar"><Icone nome="fechar" /></button>
        </div>
        <div className="corpo"><EscolhaProvas valor={valor} aoMudar={muda} /></div>
        <div className="in2-jan-pe"><button type="button" className="btn" onClick={aoFechar} disabled={!valor.length}>Pronto</button></div>
      </div>
    </div>,
    document.body,
  );
}

/** Abas de pasta com as provas do aluno, unidas ao ingresso da prova aberta. */
function ProvaEmDestaque({ todas, e }: { todas: MateriaCarregada[]; e: Estado }) {
  const nav = useNavigate();
  const agora = Date.now();
  const alvos = e.perfil?.provasAlvo?.length ? e.perfil.provasAlvo : ['enem'];
  const [aberta, setAberta] = useState<string>(alvos[0]);
  const [janela, setJanela] = useState(false);
  const id = alvos.includes(aberta) ? aberta : alvos[0];
  const nome = nomeProva(id);
  const data = dataDaProva(id, e, agora);
  const titulo = data?.edicao || nome;
  const ano = /\s(\d{4})$/.exec(titulo);
  const plano = planoHoje(todas, e.materias, { provasAlvo: [id], conj: regiaoDoEstado(e).conj, ag: agendaDe(e, agora), agora, minutos: e.pref.minutosHoje || TEMPO_PADRAO });
  const temQuestoes = plano.pesos.provas.includes(id) && plano.sessao.length > 0;
  const treinar = () => { comeca('hoje', plano.sessao); nav('/hoje/sessao'); };
  const dias = data ? diasEntre(agora, data.dia) : null;
  const semanas = dias != null && dias > 21;
  return (
    <div className="in2-pasta">
      <div className="in2-abas" role="tablist" aria-label="Suas provas">
        {alvos.map((p) => {
          const d = dataDaProva(p, e, agora);
          return (
            <button key={p} type="button" role="tab" aria-selected={p === id} className={'in2-aba' + (p === id ? ' on' : '')} onClick={() => setAberta(p)}>
              {nomeProva(p)}{d && d.status !== 'prevista' && <small>{DATA_CURTA(d.dia)}</small>}
            </button>
          );
        })}
        <button type="button" className="in2-aba mais" aria-label="Adicionar ou trocar provas" aria-haspopup="dialog" onClick={() => setJanela(true)}>+</button>
      </div>
      {janela && <JanelaProvas e={e} aoFechar={() => setJanela(false)} />}
      <section className="in2-ingresso" role="tabpanel" aria-label={`Sua prova em destaque: ${titulo}`}>
        <div className="in2-ing-a">
          <span className="in2-olho">Sua prova em destaque</span>
          <h1>{ano ? <>{titulo.slice(0, ano.index)} <span>{ano[1]}</span></> : titulo}</h1>
          <p>{temQuestoes ? `Treine só com as questões ${id === 'enem' ? 'do ENEM' : `da ${nome}`}, do básico ao avançado, com a resolução de cada uma.` : `As questões ${id === 'enem' ? 'do ENEM' : `da ${nome}`} ainda estão em preparação. Enquanto isso, treine pelos conteúdos que mais caem.`}</p>
          <div className="in2-acoes">
            {temQuestoes
              ? <button type="button" className="in2-btn p" onClick={treinar}>Treinar só {nome}</button>
              : <Link to={`/provas/${id}`} className="in2-btn p">Ver a prova</Link>}
            <Link to="/simulados" className="in2-btn s">Fazer um simulado</Link>
          </div>
        </div>
        <div className="in2-ing-b">
          {data && dias != null ? (<>
            <div>
              <span className="in2-k">{dias === 0 ? 'a prova é' : semanas ? 'faltam cerca de' : dias === 1 ? 'falta' : 'faltam'}</span>
              <div className="in2-cont"><b className="num">{dias === 0 ? 'hoje' : semanas ? Math.round(dias / 7) : dias}</b>{dias > 0 && <span className="in2-u">{semanas ? 'semanas' : dias === 1 ? 'dia' : 'dias'}</span>}</div>
            </div>
            <span className="in2-sel"><i className={data.status === 'prevista' ? '' : 'cheio'} />{data.status === 'prevista' ? 'previsto' : data.status === 'oficial' ? 'oficial' : 'sua data'}: {data.rotulo}</span>
            <span className="in2-fonte">{data.status === 'prevista' ? 'confirmamos quando o edital sair' : data.status === 'oficial' ? 'data do edital' : 'você informou no perfil'}</span>
          </>) : (<>
            <div><span className="in2-k">data da prova</span><div className="in2-cont"><b className="in2-sem">a definir</b></div></div>
            <Link to="/perfil#datas-prova" className="in2-sel in2-link">Informar a data</Link>
          </>)}
        </div>
      </section>
    </div>
  );
}

/** Questões que vencem em cada um dos próximos 7 dias (hoje inclui as atrasadas). */
function semanaDeRevisao(todas: MateriaCarregada[], e: Estado, agora: number, ag: Agenda): { dia: number; n: number }[] {
  const ini = iniDia(agora);
  let antes = 0;
  const l: { dia: number; n: number }[] = [];
  for (let k = 0; k < 7; k++) {
    const fim = ini + (k + 1) * DIA - 1;
    const tot = todas.reduce((a, mc) => a + questoesVencidas(mc, e.materias[mc.id] || VAZIA, fim, ag).length, 0);
    l.push({ dia: ini + k * DIA, n: tot - antes });
    antes = tot;
  }
  return l;
}

/** Revisão de hoje: o número grande, "Revisar agora" logo ao lado e os próximos 7 dias. */
function RevisaoDeHoje({ todas, e }: { todas: MateriaCarregada[]; e: Estado }) {
  const agora = Date.now();
  const ag = agendaDe(e, agora);
  const sem = semanaDeRevisao(todas, e, agora, ag);
  const n = sem[0].n;
  const max = Math.max(1, ...sem.map((x) => x.n));
  const min = minutosDe(n, segPorQuestao(e.materias));
  return (
    <section className="in2-rev" aria-label="Revisão de hoje">
      <div className="in2-rev-num">
        <b className="num">{n.toLocaleString('pt-BR')}</b>
        <span><strong>{n === 1 ? 'questão para revisar' : 'questões para revisar'}</strong>{n ? `cerca de ${min} min` : 'sua revisão está em dia'}</span>
      </div>
      <Link to="/revisao" className="in2-rev-btn">{n ? 'Revisar agora' : 'Ver a revisão'}</Link>
      <ul className="in2-rev-sem" aria-label="Revisões dos próximos 7 dias">
        {sem.map((x, k) => (
          <li key={x.dia} aria-label={`${k === 0 ? 'Hoje' : SEMANA[new Date(x.dia).getDay()]}: ${plural(x.n, 'questão', 'questões')}`}>
            <i aria-hidden><u style={{ '--v': x.n / max } as CSSProperties} /></i>
            <span aria-hidden>{k === 0 ? 'Hoje' : SEMANA[new Date(x.dia).getDay()]}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}


const PERIODOS = [{ v: '7', dias: 7, nome: '7 dias' }, { v: '30', dias: 30, nome: '30 dias' }, { v: 'tudo', dias: null, nome: 'Tudo' }] as const;
const NOME_CURTO: Partial<Record<MateriaId, string>> = { fs: 'Filosofia e Soc.' };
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
    <section className="in2-des" aria-labelledby="in2-des-tit">
      <div className="in2-des-cab">
        <h2 id="in2-des-tit">Seu desempenho</h2>
        <div className="in2-per" role="group" aria-label="Período">
          {PERIODOS.map((x) => <button key={x.v} type="button" aria-pressed={x.v === per} onClick={() => setPer(x.v)}>{x.nome}</button>)}
        </div>
      </div>
      <div className="in2-des-nums">
        <Link to="/desempenho" className="in2-num in2-dias" aria-label={dias === 0 ? 'Dias seguidos: comece hoje a sua sequência' : `${dias} ${dias === 1 ? 'dia seguido' : 'dias seguidos'} estudando`}>
          <span className="pilula" aria-hidden><svg viewBox="0 0 24 24"><path d="M12.6 2.2c.9 3.3-1.6 4.9-1.6 7.7 0 1.4 1 2.4 2.2 2.4 1.5 0 2.5-1.3 2.3-3.2 2 1.6 3.5 4 3.5 6.5 0 3.9-3.1 6.4-7 6.4s-7-2.5-7-6.3c0-4.7 4.6-6.6 7.6-13.5Z" /></svg><b className="num">{dias}</b></span>
          <span className="rot" aria-hidden>{dias === 1 ? 'dia seguido' : 'dias seguidos'}</span>
          <small aria-hidden>{dias === 0 ? 'comece hoje' : 'estudando sem parar'}</small>
        </Link>
        <div className="in2-num">
          <b className="num">{feitas.toLocaleString('pt-BR')}</b><span className="rot">{feitas === 1 ? 'questão feita' : 'questões feitas'}</span>
          <small className={semana > 0 ? 'bom' : ''}>{semana > 0 ? `+${semana.toLocaleString('pt-BR')} nesta semana` : feitas ? 'nenhuma nesta semana' : 'responda a primeira'}</small>
        </div>
        <div className="in2-num">
          <b className="num">{feitas ? `${pct(acertos, feitas)}%` : '—'}</b><span className="rot">de acerto</span>
          <small className={delta === null || delta === 0 ? '' : delta < 0 ? 'baixo' : 'bom'}>{delta !== null && delta !== 0 ? `${delta > 0 ? '+' : '−'}${Math.abs(delta)} ${Math.abs(delta) === 1 ? 'ponto' : 'pontos'} no mês` : feitas ? 'no período escolhido' : 'sem questões ainda'}</small>
        </div>
      </div>
      <ul className="in2-des-mats">
        {MATERIAS_ATIVAS.map((m) => {
          const d = porM.get(m.id);
          const v = d ? pct(d.acertos, d.resolvidas) : null;
          return (
            <li key={m.id} className={`m-${m.id}`} aria-label={`${m.nome}: ${d ? `${v}% de acerto em ${plural(d.resolvidas, 'questão', 'questões')}` : 'nenhuma questão no período'}`}>
              <span className="nm" aria-hidden>{NOME_CURTO[m.id] || m.nome}</span><b className="num" aria-hidden>{v === null ? '—' : `${v}%`}</b>
              <i aria-hidden><u style={{ width: `${v || 0}%` }} /></i>
              <small aria-hidden>{d ? plural(d.resolvidas, 'questão', 'questões') : 'nenhuma questão'}</small>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/** Início (redesenho com o dono, 01–02/12/2026): página lisa montada aos poucos. Topo com as provas do aluno e a
 *  Revisão de hoje; fundo com o monograma "A" em relevo seco e o nome Aprendice no centro. */
export function Inicio() {
  useTitulo('Início');
  const e = useEstado();
  const todas = useTodasMaterias();
  if (!todas) return <div className="conteudo"><Carregando /></div>;
  return (
    <div className="conteudo inicio-novo in2">
      <div className="in2-fundo" aria-hidden />
      <ProvaEmDestaque todas={todas} e={e} />
      <RevisaoDeHoje todas={todas} e={e} />
      <DesempenhoGeral e={e} />
      <div className="in2-nome" aria-hidden><i /></div>
    </div>
  );
}
