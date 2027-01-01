import { Link, useNavigate } from 'react-router-dom';
import { useEffect, type ReactNode } from 'react';
import { EH_PREVIA, urlPrint, useTodasMaterias } from '../dados/conteudo';
import { materia as infoMateria, nomeMateria } from '../dados/materias';
import { atualiza, pegaEstado, useEstado } from '../estado/loja';
import { chaveMisto, resultadoMisto, RODADA_PADRAO, sorteiaMisto } from '../logica/treinoMisto';
import { Carregando, plural, useTitulo } from '../ui/comum';
import { Icone, type NomeIcone } from '../ui/Icone';
import { BotaoTelaCheia } from '../ui/QuestaoCartao';
import { QuestaoInline } from './Treino';
import type { MateriaCarregada } from '../dados/conteudo';
import type { SessaoMisto } from '../estado/tipos';
import type { Questao } from '../dados/tipos';
import { FiltroRegiaoChips, regiaoDoEstado } from '../ui/FiltroRegiao';
import { passa } from '../logica/regiao';

/** Nova rodada do treino geral de todas as matérias, com o tamanho escolhido em "Personalizar". */
export function novaRodadaMisto(todas: MateriaCarregada[]): SessaoMisto {
  const e = pegaEstado();
  const conj = regiaoDoEstado(e).conj;
  const n = e.pref.rodadaMisto || RODADA_PADRAO;
  const ok = (m: MateriaCarregada['id'], q: Questao) => !EH_PREVIA || !!urlPrint(m, q.id);
  // pedido do dono (09/11/2026): questões da região do aluno (+ ENEM); se faltarem, completa com as de outras regiões
  const s = sorteiaMisto(todas, e.materias, n, { aceita: (m, q) => ok(m, q) && passa(q, conj) });
  if (!conj || s.it.length >= n) return s;
  const ja = new Set(s.it.map(chaveMisto));
  const resto = sorteiaMisto(todas, e.materias, n, { aceita: (m, q) => ok(m, q) && !ja.has(chaveMisto({ m, id: q.id })) });
  return { ...s, it: [...s.it, ...resto.it.slice(0, n - s.it.length)] };
}

/** Treino geral de TODAS as matérias (comando 32): questões reais de prova sorteadas e misturadas, correção em 4 blocos.
 *  A sessão fica salva (treinoMisto) para retomar de onde parou; cada resposta conta na matéria da questão. */
export function TreinoMisto() {
  useTitulo('Treino geral');
  const nav = useNavigate();
  const todas = useTodasMaterias();
  const e = useEstado();
  const ses = e.treinoMisto;

  useEffect(() => {
    if (todas && !ses) atualiza((x) => ({ ...x, treinoMisto: novaRodadaMisto(todas) }));
  }, [todas, ses]);

  if (!todas || !ses) return <div className="conteudo"><Carregando /></div>;
  const recomecar = () => atualiza((x) => ({ ...x, treinoMisto: novaRodadaMisto(todas) }));
  const encerrar = () => { atualiza((x) => ({ ...x, treinoMisto: null })); nav('/'); };
  // ok null: questão indisponível pulada (não conta como erro)
  const avanca = (k: string, ok: boolean | null) => atualiza((x) => x.treinoMisto
    ? { ...x, treinoMisto: { ...x.treinoMisto, i: x.treinoMisto.i + 1, res: ok === null ? x.treinoMisto.res : { ...x.treinoMisto.res, [k]: ok ? 'a' : 'e' } } } : x);

  if (!ses.it.length) {
    return (
      <div className="conteudo estreito"><div className="vazio"><h3>Ainda não há questões para sortear</h3>
        <p>As questões chegam com as provas completas.</p><Link to="/" className="btn sec">Voltar ao início</Link></div></div>
    );
  }

  if (ses.i >= ses.it.length) {
    const r = resultadoMisto(ses);
    const ok = r.reduce((a, x) => a + x.ok, 0), n = r.reduce((a, x) => a + x.n, 0);
    const er = Object.values(ses.res).filter((v) => v === 'e').length;
    return (
      <div className="conteudo estreito">
        <div className="resultado-fl folha tm-fim">
          <h1>Treino concluído</h1>
          <p className="miolo num">{ok} de {n} {n === 1 ? 'questão certa' : 'questões certas'}, em {plural(r.length, 'matéria', 'matérias')}.</p>
          <ul className="tm-mats">
            {r.map((x) => (
              <li key={x.m} className={`m-${x.m}`}><i className="ponto" aria-hidden /><span>{nomeMateria(x.m)}</span><b className="num">{x.ok} de {x.n}</b></li>
            ))}
          </ul>
          <p className="miolo">Cada resposta conta no progresso da matéria. {er === 0 ? 'Nenhum erro nesta rodada.' : er === 1 ? '1 erro volta amanhã para revisão.' : `${er.toLocaleString('pt-BR')} erros voltam amanhã para revisão.`}</p>
          <div className="tm-regiao"><FiltroRegiaoChips compacto /></div>
          <div className="fc-acoes"><button className="btn sec" onClick={encerrar}>Voltar ao início</button><button className="btn" onClick={recomecar}>Nova rodada</button></div>
        </div>
      </div>
    );
  }

  return <RodadaQuestoes ses={ses} rotulo="Treino geral" dica="Treino geral de todas as matérias. Se você sair, o treino fica salvo."
    ctx="misto" voltar="/" aoAvancar={avanca} topo={ses.i === 0 ? <div className="q-regiao"><FiltroRegiaoChips compacto aoMudar={recomecar} /></div> : null}
    acao={<button className="btn fantasma peq" onClick={() => { if (ses.i === 0 || confirm('Começar outra rodada? As respostas desta rodada continuam salvas no seu progresso, mas a rodada atual recomeça do zero.')) recomecar(); }}>Nova rodada</button>} todas={todas} />;
}

/** Uma rodada de questões de várias matérias, uma por vez, com a barra da questão e a correção em 4 blocos.
 *  Usada pelo Treino geral de todas as matérias e pelas sessões da tela Hoje e do Escudo TRI (comando 24, fase 3). */
export function RodadaQuestoes({ ses, rotulo, dica, ctx, voltar, aoAvancar, topo, acao, todas }: {
  ses: SessaoMisto; rotulo: string; dica: string; ctx: string; voltar: string;
  aoAvancar: (k: string, ok: boolean | null) => void; topo?: ReactNode; acao?: ReactNode; todas: MateriaCarregada[];
}) {
  const nav = useNavigate();
  const it = ses.it[ses.i];
  const mc = todas.find((x) => x.id === it.m);
  const q = mc?.porId.get(it.id);
  const k = chaveMisto(it);
  const info = infoMateria(it.m);
  return (
    <div className={`questao-tela m-${it.m}`}>
      <h1 className="sr">{rotulo}: {ses.i + 1} de {ses.it.length}</h1>
      <div className="q-barra">
        <button className="q-volta" onClick={() => nav(voltar)} aria-label="Voltar (fica salvo)" title="Voltar (fica salvo)"><Icone nome="esquerda" /><span>Voltar</span></button>
        <div className="q-barq">
          <span className="g" aria-hidden><Icone nome={`m_${it.m}` as NomeIcone} /></span>
          <span className="n">{info?.nome}</span>
          <span className="t num" title={dica}><b>{rotulo}</b> · <b>{ses.i + 1}</b> de {ses.it.length}</span>
          <span className="p" aria-hidden><i style={{ width: `${((ses.i + 1) / ses.it.length) * 100}%` }} /></span>
        </div>
        <div className="q-progresso" aria-hidden>{ses.it.map((x, j) => { const v = ses.res[chaveMisto(x)]; return <i key={chaveMisto(x)} className={(j === ses.i ? 'atual ' : '') + (v ? (v === 'a' ? 'ok' : 'err') : '')} />; })}</div>
        {acao}
        <BotaoTelaCheia />
      </div>
      {topo}
      <div className="q-corpo">
        {mc && q
          ? <QuestaoInline key={k} mc={mc} q={q} ctx={ctx} sessao={ses.t0} aoTerminar={(ok) => aoAvancar(k, ok)} />
          : <div className="vazio"><p>Questão indisponível.</p><button className="btn sec" onClick={() => aoAvancar(k, null)}>Pular</button></div>}
      </div>
    </div>
  );
}
