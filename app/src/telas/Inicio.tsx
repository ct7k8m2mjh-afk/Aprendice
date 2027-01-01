import { useEffect, useLayoutEffect, useMemo, useState, type CSSProperties } from 'react';
import { Link, Navigate, useSearchParams } from 'react-router-dom';
import { useConteudoMaterias, useIndiceRevisao, type MateriaCarregada, type MateriaRevisao } from '../dados/conteudo';
import { pegaEstado, useEstado } from '../estado/loja';
import { Icone } from '../ui/Icone';
import { agendaDe, DIA, emNDias, filaDe, iniDia, type Agenda } from '../logica/revisao';
import { minutosDe, segPorQuestao } from '../logica/hoje';
import { useIndiceProvas } from '../dados/provasCompletas';
import { filaRetirada, progressoEscada, questoesVencidas, atividadeRecente, semana } from '../logica/estatisticas';
import { enderecoDaRevisao, guardaSessao, sessaoDoDia } from '../logica/revisaoDoDia';
import { desempenhoPeriodo, diasDeConstancia, ondeParouLeve, preparacao } from '../logica/inicio';
import { feita, respostas } from '../logica/respostas';
import { destinoDaRevisao } from '../logica/planoEstudos';
import { respostaDaVisita } from '../logica/historico';
import { catalogoDaQuestao } from '../dados/provas';
import { metaDeHoje } from '../logica/perfil';
import { MATERIAS_ATIVAS } from '../dados/materias';
import { Carregando, plural, useTitulo } from '../ui/comum';
import { nomeProva } from '../dados/provas';
import { CartaoProva, useProvaAberta } from '../ui/inicio/CartaoProva';
import { BoasVindas, Continuar } from '../ui/inicio/Continuar';
import { FlashcardsInicio } from '../ui/inicio/FlashcardsInicio';
import { MetaSemana } from '../ui/inicio/MetaSemana';
import { movimentoReduzido } from '../ui/inicio/pecas';
import { PistaResultados } from '../ui/inicio/PistaResultados';
import { PlanoEstudos } from '../ui/inicio/PlanoEstudos';
import { Preparacao } from '../ui/inicio/Preparacao';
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
  const prox = escada.find((x) => !feita(s.q[x.id])) || q;
  const mod = mc.conteudo.modulos.find((x) => x.id === q.modulo);
  const sub = mod?.subs.find((x) => x.id === q.sub);
  return { m: mc.id, q, prox, escada, mod, sub, prog: progressoEscada(escada, s) };
}

const SEMANA = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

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

/** Revisões de hoje: o que falta da meta do dia (`metaDeHoje`, menos o que já respondeu hoje), nunca mais que a fila. */
export function sessaoDeHoje(fila: number, metaHoje: number, feitasHoje: number): number {
  return Math.min(fila, Math.max(0, metaHoje - feitasHoje));
}

/** Revisão de hoje: o número grande é o que "Revisar agora" abre; ao lado, os próximos 7 dias com o número de cada um. */
function RevisaoDeHoje({ todas, e }: { todas: MateriaRevisao[]; e: Estado }) {
  const agora = Date.now();
  const ag = agendaDe(e, agora);
  const sem = semanaDeRevisao(todas, e, agora, ag);
  const fila = sem[0].n;
  const seg = segPorQuestao(e.materias);
  const metaHoje = metaDeHoje(e.perfil, agora);
  const n = sessaoDeHoje(fila, metaHoje, semana(e, agora).hoje);
  const cumpriu = n === 0 && fila > 0; // a meta do dia já foi feita, ou hoje não é dia de estudo, e ainda há fila
  const max = Math.max(1, ...sem.map((x) => x.n));
  // com sessão menor que a fila, a 1ª coluna é a fila inteira (o "hoje" é o número grande)
  const nomeDia = (x: { dia: number }, k: number) => (k === 0 ? (n < fila ? 'Fila' : 'Hoje') : SEMANA[new Date(x.dia).getDay()]);
  return (
    <section className="in2-rev" aria-label="Revisão de hoje">
      <div className="in2-rev-num">
        <b className="num">{n.toLocaleString('pt-BR')}</b>
        <span>
          <strong>{n === 1 ? 'questão para revisar' : 'questões para revisar'}</strong>
          {cumpriu ? (metaHoje ? 'meta do dia feita' : 'dia livre') : n ? tempoCurto(minutosDe(n, seg)) : 'tudo em dia'}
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
    const t = respostas(eq).filter((x) => x.ts >= ini && x.ts <= fim);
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
        <Link to="/revisao" className="in2-d2-dias">
          <b className="num"><i>{dias} {dias === 1 ? 'dia' : 'dias'}</i></b><span>{dias === 0 ? 'comece hoje' : dias === 1 ? 'seguido' : 'seguidos'}</span><span className="sr">{dias === 0 ? ' a sua sequência de dias seguidos' : ' estudando'}</span>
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
 *  conteúdo teórico e flashcards). /inicio/revisar?seguir=&n=<quantas> monta a sessão do dia com as vencidas de todas as
 *  matérias (logica/revisaoDoDia.ts; sem `n`, a fila inteira), com o índice leve, guarda e abre a primeira questão, que
 *  anda sozinha pela sessão (telas/Questao.tsx). Sem nada vencido, volta ao Início. O endereço puro, /inicio/revisar (o
 *  botão do resultado do simulado), abre a mesma sessão que o Início mostra. */
export function RevisarHoje() {
  const todas = useIndiceRevisao();
  const [qs] = useSearchParams();
  const [destino, setDestino] = useState<string | null>(null);
  useEffect(() => {
    if (!todas) return;
    const e = pegaEstado(), agora = Date.now();
    const fila = (n: number) => sessaoDoDia(todas, e, agora, agendaDe(e, agora), regiaoDoEstado(e).conj, n);
    const n = qs.has('n') || qs.has('seguir') ? Math.max(0, Math.floor(Number(qs.get('n')) || 0)) : sessaoDeHoje(Infinity, metaDeHoje(e.perfil, agora), semana(e, agora).hoje);
    const sessao = fila(n);
    guardaSessao(sessao);
    setDestino(sessao.length ? enderecoDaRevisao(sessao[0]) : '/');
  }, [todas, qs]);
  return destino ? <Navigate replace to={destino} /> : <div className="conteudo"><Carregando /></div>;
}

/** Leva a tela até um bloco do Início (suave, a não ser com "reduzir movimento") e põe o foco no que o aluno vai usar. */
function levaAte(bloco: string, foco: string) {
  const el = document.querySelector<HTMLElement>(bloco);
  if (!el) return;
  el.scrollIntoView({ behavior: movimentoReduzido() ? 'auto' : 'smooth', block: 'center' });
  el.querySelector<HTMLElement>(foco)?.focus({ preventScroll: true });
}

/**
 * Início (Aaron, 24/12/2026: a tela da proposta "Cartões", com todos os botões ligados ao site). De cima para baixo:
 * o cartão da prova (anos, data, inscrição), as boas-vindas ou "Continue de onde parou", o plano de estudos do dia,
 * Flashcards e Meta da semana, Meus resultados e Sua preparação. No fim continuam a Revisão de hoje e Seu desempenho,
 * como eram (nada some do site). Os estilos novos estão em estilo/inicio3.css e só valem com a classe `ini3` na
 * raiz da página, posta enquanto o Início está aberto.
 */
export function Inicio() {
  useTitulo('Início');
  const e = useEstado();
  // índice leve (07/12/2026): o Início não precisa do banco inteiro das 9 matérias
  const todas = useIndiceRevisao();
  // temas e flashcards das 9 matérias (materia.json): chegam depois, sem segurar a tela
  const conteudos = useConteudoMaterias();
  const indice = useIndiceProvas();
  const alvos = e.perfil?.provasAlvo || [];
  const [aberta, setAberta] = useProvaAberta(alvos);
  const conj = regiaoDoEstado(e).conj;
  const chaveRegiao = conj ? [...conj].join(',') : '';
  const onde = useMemo(() => (todas ? ondeParouLeve(todas, e, (l) => filtraRegiao(l, conj).l, (id) => !!respostaDaVisita(id)) : null), [todas, e.materias, chaveRegiao]); // eslint-disable-line react-hooks/exhaustive-deps
  const prep = useMemo(() => (todas ? preparacao(todas, e, aberta ? (q) => catalogoDaQuestao(q) === aberta : null, (l) => soDaRegiao(l, conj)) : null), [todas, e.materias, aberta, chaveRegiao]); // eslint-disable-line react-hooks/exhaustive-deps
  const revisao = useMemo(() => {
    if (!todas) return { n: 0, destino: '/revisao', livre: false };
    const agora = Date.now();
    const fila = semanaDeRevisao(todas, e, agora, agendaDe(e, agora))[0].n;
    const metaHoje = metaDeHoje(e.perfil, agora), n = sessaoDeHoje(fila, metaHoje, semana(e, agora).hoje);
    return { n, destino: destinoDaRevisao(n, fila), livre: !metaHoje && fila > 0 };
  }, [todas, e]);
  // os estilos do Início novo só valem enquanto ele está aberto
  const novo = !!todas && !onde;
  useLayoutEffect(() => {
    const r = document.documentElement;
    r.classList.add('ini3');
    return () => { r.classList.remove('ini3'); delete r.dataset.inicioAluno; };
  }, []);
  useLayoutEffect(() => { document.documentElement.dataset.inicioAluno = novo ? 'novo' : 'ativo'; }, [novo]);
  const [pronto, setPronto] = useState(false);
  useEffect(() => { const q = requestAnimationFrame(() => setPronto(true)); return () => cancelAnimationFrame(q); }, []);
  // os blocos do Início ficam a 22 px um do outro (medida da proposta), sem ir para as linhas do caderno (ui/gradeTexto.ts)
  const semGrade = (el: HTMLDivElement | null) => { if (el) for (const f of Array.from(el.children)) f.setAttribute('data-gt-livre', ''); };
  if (!todas || !prep) return <div className="conteudo"><Carregando /></div>;
  const temPlano = !!e.planoEstudos?.itens.length && e.planoEstudos.dia === iniDia(Date.now());
  return (
    <div className={'conteudo inicio-novo in2 pz nv' + (pronto ? ' pz-pronto' : '')} data-plano="vitrine" data-op="b" ref={semGrade}>
      <CartaoProva e={e} id={aberta} alvos={alvos} aoAbrir={setAberta} indice={indice} />
      {onde
        ? <Continuar onde={onde} conteudo={conteudos?.[onde.m]} />
        : <BoasVindas comBotao={!temPlano} aoEscolher={() => levaAte('[data-bloco="plano"]', '.s9-m[data-mat], .bp-p[aria-current="true"] .pz-tecla')} />}
      <div className="op" id="op" data-op="b">
        <PlanoEstudos e={e} todas={todas} conteudos={conteudos} revisao={revisao} />
        <div className="op-sec r15-duo r15-l1">
          <FlashcardsInicio e={e} conteudos={conteudos} />
          <MetaSemana e={e} />
        </div>
        <div className="op-sec r15-duo r15-l2">
          <PistaResultados e={e} prova={aberta ? nomeProva(aberta) : null} />
          <Preparacao prep={prep} prova={aberta} aoEscolherProva={() => levaAte('.in2-pasta', '#sp18-campo')} />
        </div>
      </div>
      {/* os dois blocos de antes continuam no fim da tela (Aaron, 24/12/2026: nada some do site) */}
      <RevisaoDeHoje todas={todas} e={e} />
      <DesempenhoGeral e={e} />
    </div>
  );
}
