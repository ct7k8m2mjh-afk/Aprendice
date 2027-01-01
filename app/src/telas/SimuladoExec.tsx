import { anteriorE } from '../logica/historico';
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { carregaResolucoes, urlPrint, useMateria, useTodasMaterias, type MateriaCarregada } from '../dados/conteudo';
import { nomeMateria, ORDEM_MENU } from '../dados/materias';
import { comoQuestao, urlPrintProva, useProvaCompleta, type ProvaCompleta } from '../dados/provasCompletas';
import { atualiza, atualizaMateria, pegaEstado, useEstado } from '../estado/loja';
import { planoDaProva, planoDoConteudo, PREFIXO_REFAZER, classeCorSimulado, sidConteudoSemQtd, tituloDaBarra, ehParteEnem, temPartes, ORDEM_PARTES, casasDaFolha, posDoItem, ultimoDaFolha, andamentoNaFolha, type ParteEnem, type PlanoSimulado } from '../logica/simulados';
import { EscolhaParte } from '../ui/EscolhaParte';
import { abreSimulado, andamentoDaProva, emAndamento } from '../logica/simuladosAndamento';
import { ehRodadaDireta, origemDoRefazer, proximaSemResposta, rodadaAcabou } from '../logica/refazer';
import { abreRodada, useRodada } from '../ui/simulados/SeisCirculadas';
import { deFiltro, filtraRegiao } from '../logica/regiao';
import { useRegiao } from '../ui/FiltroRegiao';
import { Carregando, formataTempo, plural, seguraEnter, useTitulo } from '../ui/comum';
import { Icone } from '../ui/Icone';
import { BotaoTelaCheia, EnunciadoQuestao, RespostaCartao, adiantaPrintMedido, mostraPainel, questaoEmTexto } from '../ui/QuestaoCartao';
import { ResolucaoView } from '../ui/Resolucao';
import { NumeroDaProva } from '../logica/numeroProva';
import { feita } from '../logica/respostas';
import { ESPERA_DEPOIS_DE_CONFIRMAR, focoDaLetra, letraDaTecla } from '../logica/teclas';
import { casasDoBanco, gravaTentativas, tentativasDoSimulado, type Irmas } from '../logica/tentativasSimulado';
import { useIrmas } from '../dados/irmas';
import { defineTelaCheia } from '../ui/telaCheia';
import type { Letra, MateriaId, Questao, Resolucao } from '../dados/tipos';
import type { ItemSimulado, SimuladoAndamento, SimuladoFeito } from '../estado/tipos';

/** Nome do grupo de um item. Prova completa: a matéria da questão (classificação do Aprendice); só a questão de matéria
 *  fora das 9 (sem m) fica com a área da prova. Simulado por conteúdo: o conteúdo.
 *  Pedido do dono (27/11/2026): a área impressa na prova ("Conhecimentos gerais", "Geografia" numa questão de Sociologia) não serve para o ranking nem para o rótulo. */
export function grupoDoItem(it: { m?: MateriaId; a?: string; p?: string }): string {
  if (it.p) return it.m ? nomeMateria(it.m) : it.a || 'Outras';
  return it.a || (it.m ? nomeMateria(it.m) : 'Outras'); // simulado por conteúdo: a = nome do conteúdo
}

/** Ordem dos grupos de um simulado de prova inteira: as matérias na ordem do menu (ORDEM_MENU, a de todas as listas de
 *  matérias; DESIGN.md); o que não é matéria (área da prova) fica no fim, na ordem em que apareceu. */
export function ordenaGrupos<T>(lista: [string, T][]): [string, T][] {
  const ordem = ORDEM_MENU.map((m) => nomeMateria(m));
  const pos = (g: string) => { const i = ordem.indexOf(g); return i < 0 ? 99 : i; };
  return lista.map((x, i) => ({ x, i })).sort((a, b) => pos(a.x[0]) - pos(b.x[0]) || a.i - b.i).map((y) => y.x);
}

/** Onde a questão está no site: o tema e o conteúdo (subtema), para a etiqueta ao lado da matéria no simulado
 *  (dono, 27/11/2026). */
export function nomeConteudoDoItem(it: { m?: MateriaId } | undefined, sub: string | undefined, todas: MateriaCarregada[] | null): { tema: string; conteudo: string } | null {
  if (!it?.m || !sub || !todas) return null;
  const mods = todas.find((x) => x.id === it.m)?.conteudo.modulos || [];
  for (const md of mods) { const c = md.subs.find((x) => x.id === sub); if (c) return { tema: md.nome, conteudo: c.nome }; }
  return null;
}

/** Topo da questão no simulado de prova inteira (dono, 27/11/2026, "forma A"): número num quadradinho; ao lado, em
 *  cima, "Matéria · tema" e, embaixo, o conteúdo (subtema) em destaque. Substitui as etiquetas de número e de fonte (a
 *  fonte já está no título do simulado e no pé do print). Enquanto o aluno responde, só a matéria (`nome` nulo): tema e conteúdo podem ser a
 *  própria resposta ("Romantismo", "Mitose") e aparecem com a correção e no resultado (30/12/2026; proposta `questao-conteudo-depois`). */
export function CabQuestaoSim({ n, grupo, nome }: { n: number; grupo: string; nome: { tema: string; conteudo: string } | null }) {
  return (
    <div className="q-cab-sim">
      <span className="q-cab-n num">{n}</span>
      <span className="q-cab-txt">
        <span className="q-cab-l1"><b>{grupo}</b>{nome && <><span className="q-cab-sep"> · </span>{nome.tema}</>}</span>
        {nome && <span className="q-cab-l2">{nome.conteudo}</span>}
      </span>
    </div>
  );
}

/** Questão de um item de simulado: da prova completa (p) ou do banco da matéria (m). */
export function questaoDoItem(it: ItemSimulado | undefined, prova: ProvaCompleta | null | undefined, todas: MateriaCarregada[] | null): { q: Questao; print: string | null } | undefined {
  if (!it) return undefined;
  if (it.p) {
    const qp = prova?.id === it.p ? prova.questoes.find((x) => x.id === it.id) : undefined;
    return qp && prova ? { q: comoQuestao(prova, qp), print: urlPrintProva(prova, qp) } : undefined;
  }
  const q = it.m && todas ? todas.find((x) => x.id === it.m)?.porId.get(it.id) : undefined;
  return q && it.m ? { q, print: urlPrint(it.m, q.id) } : undefined;
}

export function SimuladoNovo() {
  const { chave } = useParams();
  const prova = useProvaCompleta(chave ? decodeURIComponent(chave) : null);
  // ENEM por dia (proposta 3, dono 02/12/2026): a parte fica no endereço (?parte=d1|d2|inteira); sem ela, a parte que
  // já está em andamento ou, se nenhuma, o 1º dia
  const [qs, setQs] = useSearchParams();
  const e = useEstado();
  const partes = useMemo(() => (prova && temPartes(prova) ? ORDEM_PARTES.map((pt) => ({ pt, plano: planoDaProva(prova, pt) })) : null), [prova]);
  const pUrl = qs.get('parte');
  const emCurso = partes ? emAndamento(e).find((s) => partes.some((x) => x.plano.sid === s.sid)) : undefined;
  const parte: ParteEnem = ehParteEnem(pUrl) ? pUrl : (partes?.find((x) => x.plano.sid === emCurso?.sid)?.pt || 'd1');
  const escolhe = (pt: ParteEnem) => { const n = new URLSearchParams(qs); n.set('parte', pt); setQs(n, { replace: true }); };
  const plano = useMemo<PlanoSimulado | null>(() => (prova ? (partes?.find((x) => x.pt === parte)?.plano || planoDaProva(prova)) : null), [prova, partes, parte]);
  useTitulo(plano?.tituloBase || plano?.titulo || 'Simulado');
  if (prova === undefined) return <div className="conteudo"><Carregando /></div>;
  if (!plano) return <div className="conteudo vazio"><h3>Simulado não encontrado</h3><p>Esta prova não está disponível. Escolha uma na lista de simulados.</p><Link className="btn sec" to="/simulados">Ver simulados</Link></div>;
  if (!plano.itens.length) return (
    <div className="conteudo estreito vazio">
      <h3>{plano.titulo}</h3>
      <p>Sem questões disponíveis para este simulado.</p>
      <Link className="btn sec" to="/simulados">Outros simulados</Link>
    </div>
  );

  return <ConfigSimulado plano={plano} nota={prova?.nota}
    antes={partes ? <EscolhaParte partes={partes.map((x) => ({ pt: x.pt, n: x.plano.itens.length }))} valor={parte} muda={escolhe} /> : undefined} />;
}

/** Tela de configuração (correção, cronômetro, começar): igual para prova inteira e simulado por conteúdo. */
function ConfigSimulado({ plano, nota, migalha, antes }: { plano: PlanoSimulado; nota?: string; migalha?: string; antes?: ReactNode }) {
  const e = useEstado();
  const nav = useNavigate();
  const [modo, setModo] = useState<'prova' | 'treino'>('prova');
  const [cronometrado, setCron] = useState(true);
  const tempoTotal = plano.limiteSeg ?? plano.itens.length * plano.segPorQuestao;
  const limite = cronometrado ? tempoTotal : null;
  // vários simulados em andamento (dono, 27/11/2026): este já começado continua; outro aberto fica salvo
  // simulado por conteúdo começado antes de a quantidade entrar no sid: continua se tiver a mesma quantidade
  const legado = sidConteudoSemQtd(plano.sid);
  const jaComecado = andamentoDaProva(e, plano.sid) || (legado ? emAndamento(e).find((s) => s.sid === legado && s.itens.length === plano.itens.length) : undefined);
  const sid = jaComecado?.sid || plano.sid;
  const outroAberto = e.simulado && e.simulado.sid !== sid ? e.simulado : null;
  // já começado: as opções mostram (travadas) o que foi escolhido no começo
  const modoVisto = jaComecado ? jaComecado.modo : modo;
  const cronVisto = jaComecado ? jaComecado.limiteSeg !== null : cronometrado;
  const porGrupo = plano.itens.reduce<Record<string, number>>((a, x) => { const g = grupoDoItem(x); a[g] = (a[g] || 0) + 1; return a; }, {});

  const inicia = () => {
    const s: SimuladoAndamento = { sid, titulo: plano.titulo, modo, itens: plano.itens, resp: {}, marcadas: [], i: 0, limiteSeg: limite, usadoSeg: 0, iniciadoEm: Date.now(), pausado: false };
    // o que estava aberto fica salvo como pendente; se esta prova já estava em andamento, ela continua de onde parou
    atualiza((x) => abreSimulado(x, s));
    nav('/simulado/agora');
  };

  return (
    <div className="conteudo estreito">
      <nav className="migalhas"><Link to={migalha ? '/simulados?aba=conteudo' : '/simulados'} onClick={(ev) => { if (anteriorE('/simulados')) { ev.preventDefault(); nav(-1); } }}>{migalha || 'Simulados'}</Link><Icone nome="direita" tam={14} /><span>{plano.tituloBase || plano.titulo}</span></nav>
      <div className="titulo-pag"><div><h1>{plano.tituloBase || plano.titulo}</h1><p className="sub">{plano.descricao}</p></div></div>
      <div className={'sim-config folha' + classeCorSimulado(plano.sid)}>
        <div className="sc-linha"><span className="fraco">Questões</span><b className="num">{plano.itens.length}</b><span className="sc-mats">{(plano.sid.startsWith('conteudo:') ? Object.entries(porGrupo) : ordenaGrupos(Object.entries(porGrupo))).map(([g, n]) => <span key={g}><i className="ponto" />{g} {n}</span>)}</span></div>
        {nota && <p className="fraco" style={{ fontSize: 14, margin: 0 }}>{nota}</p>}
        {antes}
        <fieldset className={'sc-grupo' + (jaComecado ? ' travado' : '')} aria-disabled={!!jaComecado || undefined}>
          <legend>Correção</legend>
          <label className={'opcao' + (modoVisto === 'prova' ? ' sel' : '')}><input type="radio" name="modo" tabIndex={jaComecado ? -1 : undefined} checked={modoVisto === 'prova'} onChange={() => setModo('prova')} /><span><b>Como na prova</b><small>Folha de respostas: você pode pular questões e voltar a elas. Resultado e resoluções no fim.</small></span></label>
          <label className={'opcao' + (modoVisto === 'treino' ? ' sel' : '')}><input type="radio" name="modo" tabIndex={jaComecado ? -1 : undefined} checked={modoVisto === 'treino'} onChange={() => setModo('treino')} /><span><b>Resolução após cada resposta</b><small>Você responde, vê a resolução comentada e segue para a próxima.</small></span></label>
        </fieldset>
        <label className={'sc-tempo' + (jaComecado ? ' travado' : '')} aria-disabled={!!jaComecado || undefined}><input type="checkbox" tabIndex={jaComecado ? -1 : undefined} checked={cronVisto} onChange={(ev) => setCron(ev.target.checked)} />
          <span><b>Cronometrado</b><small className="num">{formataTempo(tempoTotal)} no total{plano.tempoOficial ? `, ${plano.tempoOficial}` : ` (${(Math.round(plano.segPorQuestao / 6) / 10).toLocaleString('pt-BR')} min por questão)`}. Dá para pausar.</small></span></label>
        {jaComecado && <p className="fraco num" style={{ fontSize: 14, margin: 0 }}>Você já começou este simulado: {Object.keys(jaComecado.resp).length} de {jaComecado.itens.length} respondidas, {formataTempo(jaComecado.usadoSeg)} usados. Ele continua de onde parou, com a correção e o cronômetro que você escolheu no começo.</p>}
        <button className="btn grande" onClick={inicia}>{jaComecado ? 'Continuar simulado' : 'Começar simulado'} <Icone nome="direita" /></button>
        {outroAberto && <p className="fraco" style={{ fontSize: 14 }}>O simulado que está aberto ({outroAberto.titulo}) fica salvo em Simulados, em andamento, para você continuar depois.</p>}
      </div>
    </div>
  );
}

/** Simulado por conteúdo (pedido do dono, 11/11/2026): /simulados/conteudo?m=bio&c=B01.1,B01.2&n=20 */
export function SimuladoConteudo() {
  const [qs] = useSearchParams();
  const m = qs.get('m') as MateriaId | null;
  const subs = (qs.get('c') || '').split(',').filter(Boolean);
  const n = Math.max(1, Math.min(90, Number(qs.get('n')) || 20));
  const mc = useMateria(m);
  const e = useEstado();
  const rg = useRegiao();
  // sorteio feito uma vez ao abrir (recarregar a página sorteia de novo)
  const [plano, setPlano] = useState<PlanoSimulado | null>(null);
  // outro endereço (matéria, conteúdos ou quantidade) na mesma tela sorteia o plano de novo
  const pedido = `${m}|${subs.join(',')}|${n}`;
  const feitoPara = useRef('');
  useEffect(() => {
    if (!mc || !m || feitoPara.current === pedido) return;
    feitoPara.current = pedido;
    const nomes = Object.fromEntries(mc.conteudo.modulos.flatMap((x) => x.subs).map((x) => [x.id, x.nome.charAt(0).toUpperCase() + x.nome.slice(1)]));
    const pool = filtraRegiao(mc.banco.filter((q) => subs.includes(q.sub)), rg.conj).l;
    const respondidas = new Set(Object.entries(e.materias[m]?.q || {}).filter(([, v]) => feita(v)).map(([id]) => id));
    setPlano(planoDoConteudo(m, pool, subs, n, nomes, { respondidas }));
  }, [mc, pedido]); // eslint-disable-line react-hooks/exhaustive-deps
  useTitulo(plano?.titulo || 'Simulado por conteúdo');
  if (!m || !subs.length) return <div className="conteudo vazio"><h3>Escolha os conteúdos</h3><p>Monte o simulado escolhendo a matéria e os conteúdos.</p><Link className="btn sec" to="/simulados?aba=conteudo">Simulado por conteúdo</Link></div>;
  if (!plano) return <div className="conteudo"><Carregando /></div>;
  // conteúdo que não existe (endereço digitado ou antigo): nada de código cru no título (revisão de 20/11/2026, casca N16)
  const conhecidos = mc ? new Set(mc.conteudo.modulos.flatMap((x) => x.subs.map((y) => y.id))) : new Set<string>();
  if (!subs.some((x) => conhecidos.has(x))) return (
    <div className="conteudo estreito vazio">
      <h3>Conteúdo não encontrado</h3>
      <p>Este endereço não corresponde a nenhum conteúdo. Escolha a matéria e os conteúdos novamente.</p>
      <Link className="btn sec" to="/simulados?aba=conteudo">Simulado por conteúdo</Link>
    </div>
  );
  // pediu mais do que há: diz quantas vieram e como ter mais (revisão de 20/11/2026, casca 18)
  const faltou = plano.itens.length < n
    ? `Você pediu ${n} questões; ${plano.itens.length === 1 ? 'estes conteúdos têm 1' : `estes conteúdos têm ${plano.itens.length}`} ${rg.conj ? `${deFiltro(rg.filtro, rg.minhas)}. Para ter mais, escolha mais conteúdos ou “Todas as regiões” no filtro.` : 'por enquanto. Para ter mais, escolha mais conteúdos.'}`
    : undefined;
  if (!plano.itens.length) return (
    <div className="conteudo estreito vazio">
      <h3>{plano.titulo}</h3>
      <p>Ainda não há questões de prova nestes conteúdos.</p>
      <Link className="btn sec" to="/simulados?aba=conteudo">Escolher outros conteúdos</Link>
    </div>
  );
  return <ConfigSimulado plano={plano} migalha="Simulado por conteúdo" nota={faltou} />;
}

/** "Refazer erradas" (proposta 2 aprovada pelo dono, 02/12/2026): /simulados/refazer/:ts abre direto na primeira questão a
 *  rodada que o resultado oferece agora (as seis circuladas ou, com seis ou menos, todas; logica/refazer.ts). */
export function SimuladoRefazer() {
  const { ts } = useParams();
  const e = useEstado();
  const nav = useNavigate();
  const todas = useTodasMaterias();
  const f = e.simuladosFeitos.find((x) => String(x.ts) === ts);
  const prova = useProvaCompleta(f?.itens[0]?.p);
  const rodada = useRodada(e, f, prova, todas);
  useTitulo('Refazer erradas');
  const abriu = useRef(false);
  const abre = !!f && !!rodada?.ids.length && !(f.itens[0]?.p && prova === null);
  useEffect(() => {
    if (!abre || abriu.current) return;
    abriu.current = true;
    abreRodada(f!, rodada!.ids);
    nav('/simulado/agora', { replace: true });
  }, [abre]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!f) return <div className="conteudo vazio"><h3>Resultado não encontrado</h3><p>Este simulado não está no seu histórico. Os que você entregou ficam na aba Histórico.</p><Link className="btn sec" to="/simulados?aba=historico">Ver o histórico</Link></div>;
  if (f.itens[0]?.p && prova === null) return <div className="conteudo vazio"><h3>Prova indisponível</h3><p>Não foi possível abrir as questões desta prova agora.</p><Link className="btn sec" to={`/simulado/resultado/${f.ts}`}>Voltar ao resultado</Link></div>;
  if (rodada && !rodada.ids.length) return (
    <div className="conteudo estreito vazio">
      <h3>Nenhuma questão para refazer</h3>
      <p>Não há mais questões deste simulado para refazer.</p>
      <Link className="btn sec" to={`/simulado/resultado/${f.ts}`}>Voltar ao resultado</Link>
    </div>
  );
  return <div className="conteudo"><Carregando /></div>;
}

/** Corrige o simulado entregue e leva as respostas às matérias (revisão espaçada, meta, desempenho). Na prova inteira, só
 *  as questões que têm casa no banco (logica/tentativasSimulado.ts); sem a lista das irmãs (`irmas`), o resultado sai sem
 *  a marca e o site completa depois (estado/trazSimulados.ts). */
export function finaliza(sim: SimuladoAndamento, todas: MateriaCarregada[], prova: ProvaCompleta | null | undefined, irmas?: Irmas | null): SimuladoFeito {
  const ts = Date.now();
  const itens: SimuladoFeito['itens'] = [];
  const porMateria: SimuladoFeito['porMateria'] = {};
  const porArea: NonNullable<SimuladoFeito['porArea']> = {};
  for (const it of sim.itens) {
    const qq = questaoDoItem(it, prova, todas);
    // sem gabarito (anulada; simulado começado antes da correção de 15/12/2026): fica fora da nota, não vira erro
    if (!qq || !qq.q.gab) continue;
    const r = sim.resp[it.id];
    const ok = !!r && r.letra === qq.q.gab;
    itens.push({ m: it.m, id: it.id, letra: r?.letra || null, ok, p: it.p, a: it.a, ...(it.p && r?.ts ? { ts: r.ts } : {}) });
    const g = grupoDoItem(it);
    const pa = porArea[g] || { acertos: 0, total: 0 };
    pa.total++; if (ok) pa.acertos++;
    porArea[g] = pa;
    if (it.m && !it.p) {
      const pm = porMateria[it.m] || { acertos: 0, total: 0 };
      pm.total++; if (ok) pm.acertos++;
      porMateria[it.m] = pm;
    }
  }
  const acertos = itens.filter((x) => x.ok).length;
  // questões do banco por matéria: as tentativas entram na revisão espaçada (formato do protótipo)
  for (const [m, pm] of Object.entries(porMateria) as [MateriaId, { acertos: number; total: number }][]) {
    atualizaMateria(m, (s) => {
      const q = { ...s.q };
      // a questão em branco também entra, como erro (o resultado promete: "os erros e as questões em branco já entraram
      // na revisão espaçada"; revisão de 19/11/2026, casca 20)
      for (const it of itens.filter((x) => x.m === m && !x.p)) {
        const r = sim.resp[it.id];
        const eq = q[it.id] || { tent: [] };
        q[it.id] = { ...eq, tent: [...eq.tent, r
          ? { letra: r.letra, ok: it.ok, ts: r.ts || ts, seg: r.seg, conf: r.conf, ctx: 'simulado' }
          : { letra: null, ok: false, ts, seg: 0, ctx: 'simulado' }] };
      }
      return { ...s, q, sims: [...s.sims, { nome: sim.titulo, acertos: pm.acertos, total: pm.total, seg: sim.usadoSeg, ts }] };
    });
  }
  const feito: SimuladoFeito = { sid: sim.sid, titulo: sim.titulo, modo: sim.modo, ts, seg: sim.usadoSeg, acertos, total: itens.length, porMateria, porArea, itens };
  // prova inteira: a mesma conta, na questão do banco que é a mesma da prova
  const daProva = tentativasDoSimulado(feito, casasDoBanco(todas), irmas, (id) => sim.resp[id]?.seg || 0);
  if (daProva.length) atualiza((e) => ({ ...e, materias: gravaTentativas(e.materias, daProva) }));
  return irmas && itens.some((x) => x.p) ? { ...feito, naRevisao: 1 } : feito;
}

/** Quando a folha de respostas mostra certo/errado. */
// "Resolução após cada resposta": verde/vermelho na hora; "Como na prova": cinza até entregar, e as cores aparecem no
// resultado (dono, 27/11/2026)
const FOLHA_CORRIGE = (modo: 'prova' | 'treino') => modo === 'treino';
/** a resposta já foi confirmada? Nos simulados começados antes de a confirmação ser guardada (30/12/2026, 23h UTC), toda resposta conta como confirmada */
export const viuCorrecao = (s: Pick<SimuladoAndamento, 'iniciadoEm'>, r?: SimuladoAndamento['resp'][string]) => !!r && (r.vista ?? s.iniciadoEm < Date.UTC(2026, 11, 30, 23));

/** Depois de confirmar, o começo da correção fica à vista. Ao lado do print (quem rolou uma questão comprida para ler as alternativas
 *  caía no meio dela), a página sobe até as letras. Embaixo de uma questão em texto (só na rodada de "refazer"), a página desce até o
 *  começo dela aparecer, com a marcada e a certa ainda à vista. */
function mostraCorrecao(desce: boolean) {
  const cx = (x: Element) => x.getBoundingClientRect(), visivel = (x: Element | null): x is Element => !!x?.getClientRects().length;
  const lado = document.querySelector('.q-correcao-lado'), baixo = document.querySelector('.q-correcao-baixo'), barra = document.querySelector('.q-barra');
  const letras = [...document.querySelectorAll('.alt.certa, .alt.errada')], alto = Math.min(...(letras.length ? letras : [lado || baixo!]).map((x) => cx(x).top));
  const alturaBarra = barra ? cx(barra).height : 52; let falta = 0;
  // ao subir, o topo do site volta, e a barra desce junto com ele
  if (visivel(lado)) { if (alto < (barra ? cx(barra).bottom : 52)) falta = alto - alturaBarra - (document.querySelector<HTMLElement>('.topo')?.offsetHeight || 0) - 12; }
  else if (desce && visivel(baixo)) falta = Math.max(0, Math.min(cx(baixo).top - innerHeight * 0.52, alto - alturaBarra - 12));
  if (falta) scrollBy({ top: falta, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
}

export function SimuladoExec() {
  const e = useEstado();
  const sim = e.simulado;
  const todas = useTodasMaterias();
  const nav = useNavigate();
  const [escolha, setEscolha] = useState<Letra | null>(null);
  const [riscadas, setRiscadas] = useState<Set<Letra>>(new Set());
  const [revelado, setRevelado] = useState(false), reveladoEm = useRef(0);
  const [res, setRes] = useState<Record<string, Resolucao> | null>(null);
  const [confirmaFim, setConfirmaFim] = useState(false);
  const tQ = useRef(Date.now());
  useTitulo(sim?.titulo || 'Simulado');

  const it = sim?.itens[sim.i];
  const prova = useProvaCompleta(sim?.itens[0]?.p);
  const irmas = useIrmas();
  const qq = questaoDoItem(it, prova, todas);
  const q = qq?.q;
  // anuladas no lugar delas na folha (dono, 16/12/2026); o número de cada questão é o oficial da prova
  const casas = useMemo(() => (sim ? casasDaFolha(sim.itens, sim.itens[0]?.p ? prova : null, sim.sid) : []), [sim?.itens, sim?.sid, prova]);
  // rodada de "refazer" (as seis circuladas): só as questões, uma a uma, com a correção; sem relógio, folha nem "Entregar".
  // O número no quadradinho é o mesmo do círculo, no resultado de onde ela saiu
  const direta = ehRodadaDireta(sim);
  const pausado = !!sim?.pausado && !direta; // sem relógio, não há o que pausar
  const origem = useMemo(() => (direta ? e.simuladosFeitos.find((x) => x.ts === origemDoRefazer(sim!.sid)) : undefined), [direta, sim?.sid, e.simuladosFeitos]); // eslint-disable-line react-hooks/exhaustive-deps
  const numero = useMemo(() => {
    const doResultado = origem ? casasDaFolha(origem.itens, origem.itens[0]?.p ? prova : null, origem.sid) : null;
    return (i: number) => { const j = origem ? origem.itens.findIndex((x) => x.id === sim?.itens[i]?.id) : -1; return doResultado && j >= 0 ? posDoItem(doResultado, j) : posDoItem(casas, i); };
  }, [origem, prova, casas, sim?.itens]);

  // questão nova: o estado dela nasce aqui, durante o desenho. Num efeito, ela era pintada primeiro como corrigida, com a letra certa em
  // verde (31/12/2026, mesma regra de telas/Questao.tsx)
  const chaveQ = sim && it ? `${sim.sid}:${sim.i}:${it.id}` : '';
  const [vista, setVista] = useState('');
  if (sim && it && vista !== chaveQ) {
    const r = sim.resp[it.id];
    setVista(chaveQ); setEscolha(r?.letra || null); setRiscadas(new Set());
    setRevelado(sim.modo === 'treino' && viuCorrecao(sim, r));
  }
  useEffect(() => {
    tQ.current = Date.now();
    // as letras são as mesmas peças na questão seguinte: o anel ficava na que o aluno clicou antes, e o Espaço a marcava de novo (01/01/2027)
    document.activeElement?.closest<HTMLElement>('.q-resp [role="radio"]')?.blur();
  }, [chaveQ]);
  useEffect(() => { if (q && it?.m && !it.p && sim?.modo === 'treino') carregaResolucoes(it.m, q.sub).then(setRes); }, [q, sim?.modo, it]);

  // o print da próxima questão chega antes, enquanto o aluno resolve esta (a questão em texto não usa o print)
  const prox = sim ? questaoDoItem(sim.itens[sim.i + 1], prova, todas) : undefined;
  const printProx = prox && !questaoEmTexto(prox.q, prox.print) ? prox.print : null;
  useEffect(() => adiantaPrintMedido(printProx), [printProx]);

  // relógio do simulado (conta enquanto não está pausado e a aba está visível)
  useEffect(() => {
    if (!sim || sim.pausado) return;
    const t = setInterval(() => {
      if (document.hidden) { if (!ehRodadaDireta(sim)) atualiza((x) => (x.simulado ? { ...x, simulado: { ...x.simulado, pausado: true } } : x)); return; }
      atualiza((x) => (x.simulado ? { ...x, simulado: { ...x.simulado, usadoSeg: x.simulado.usadoSeg + 1 } } : x));
    }, 1000);
    return () => clearInterval(t);
  // só reinicia ao pausar/retomar ou trocar de simulado: recriar a cada resposta perdia o segundo em curso (revisão 02/12)
  }, [sim?.pausado, sim?.sid, !!sim]);

  /** a rodada volta para o resultado de onde saiu: pelo histórico, quando ele é a página anterior */
  const veioDe = (useLocation().state as { resultado?: number } | null)?.resultado;
  const saiu = useRef(false); // um clique duplo não volta duas páginas
  const voltaAoResultado = () => { if (saiu.current) return; saiu.current = true; if (!origem) nav('/simulados', { replace: true }); else if (veioDe === origem.ts) nav(-1); else nav(`/simulado/resultado/${origem.ts}`, { replace: true }); };
  const termina = () => {
    if (!sim || !todas) return;
    const f = finaliza(sim, todas, prova, irmas);
    const vazia = direta && !f.total; // nenhuma questão da rodada existe mais: não vira resultado
    atualiza((x) => ({ ...x, simulado: null, ...(vazia ? {} : { simuladosFeitos: [...x.simuladosFeitos, f] }) }));
    if (origem) voltaAoResultado(); else nav(`/simulado/resultado/${f.ts}`, { replace: true });
  };
  // com a última confirmada, a rodada acabou: sair pelo Voltar do navegador ou pelo menu também a entrega (30/12/2026: só o
  // botão de baixo entregava, e quem saía por outro lado achava o resultado como se não tivesse refeito nada)
  const confirmouAqui = useRef(false), entregaAoSair = useRef<() => void>(() => {});
  entregaAoSair.current = () => {
    const agora = pegaEstado().simulado;
    if (!confirmouAqui.current || !todas || !rodadaAcabou(agora, sim?.sid, existe)) return;
    const f = finaliza(agora, todas, prova, irmas);
    atualiza((x) => ({ ...x, simulado: null, ...(f.total ? { simuladosFeitos: [...x.simuladosFeitos, f] } : {}) }));
  };
  useEffect(() => () => entregaAoSair.current(), []);
  /** rodada de "refazer": a letra só vale depois de confirmada; até lá, dá para trocar, sair e voltar */
  const escolhe = (l: Letra) => { if (direta) setEscolha(l); else grava(l); };
  /** só com a confirmação a questão está respondida de verdade: é ela que abre a correção e pinta a folha de respostas (30/12/2026) */
  const confirma = () => {
    if (!sim || !it || !q || !escolha || revelado) return;
    if (direta) grava(escolha);
    atualiza((x) => { const r = x.simulado?.resp[it.id]; return x.simulado && r ? { ...x, simulado: { ...x.simulado, resp: { ...x.simulado.resp, [it.id]: { ...r, vista: true } } } } : x; });
    reveladoEm.current = Date.now(); confirmouAqui.current = true; setRevelado(true);
    requestAnimationFrame(() => requestAnimationFrame(() => mostraCorrecao(direta)));
  };
  /** rodada de "refazer": a próxima ainda sem resposta; com todas respondidas, volta ao resultado */
  const existe = (x: ItemSimulado) => !!questaoDoItem(x, prova, todas);
  const segueRodada = () => { if (!sim) return; const j = proximaSemResposta(sim, existe); if (j < 0) termina(); else vai(j); };
  // a questão nova abre do começo, venha de "Próxima", da seta, da folha ou do refazer: antes ela abria rolada no ponto em que a anterior ficou (01/01/2027)
  const nDaVez = sim?.i;
  useLayoutEffect(() => { scrollTo(0, 0); }, [nDaVez]);
  const ultimaDaRodada = direta && !!sim && proximaSemResposta(sim, existe) < 0;
  // a questão saiu do ar com a rodada já começada: passa para a próxima
  const sumiu = direta && !!it && !!todas && !q && (!it.p || !!prova);
  useEffect(() => { if (sumiu) segueRodada(); }, [sumiu, sim?.i]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { if (sim?.limiteSeg && sim.usadoSeg >= sim.limiteSeg) termina(); });

  const grava = (l: Letra | null) => {
    if (!sim || !it) return;
    setEscolha(l);
    atualiza((x) => {
      if (!x.simulado) return x;
      const resp = { ...x.simulado.resp };
      const seg = Math.round((Date.now() - tQ.current) / 1000) + (resp[it.id]?.seg || 0);
      if (l) resp[it.id] = { letra: l, seg, ts: Date.now() } as SimuladoAndamento['resp'][string]; else delete resp[it.id];
      return { ...x, simulado: { ...x.simulado, resp } };
    });
    tQ.current = Date.now();
  };
  const vai = (i: number) => atualiza((x) => (x.simulado ? { ...x, simulado: { ...x.simulado, i: Math.max(0, Math.min(x.simulado.itens.length - 1, i)) } } : x));
  const pausa = (p: boolean) => atualiza((x) => (x.simulado ? { ...x, simulado: { ...x.simulado, pausado: p } } : x));
  const marca = () => atualiza((x) => { if (!x.simulado || !it) return x; const mk = x.simulado.marcadas.includes(it.id) ? x.simulado.marcadas.filter((y) => y !== it.id) : [...x.simulado.marcadas, it.id]; return { ...x, simulado: { ...x.simulado, marcadas: mk } }; });

  useEffect(() => {
    const f = (ev: KeyboardEvent) => {
      if (!sim) return;
      // Esc fecha o diálogo de entrega; P retoma o simulado pausado (revisão 02/12)
      if (confirmaFim) { if (ev.key === 'Escape') { ev.preventDefault(); setConfirmaFim(false); } return; }
      if ((ev.target as HTMLElement)?.tagName === 'INPUT') return;
      if (pausado) { if (ev.key.toUpperCase() === 'P') pausa(false); return; }
      if (ev.ctrlKey || ev.metaKey || ev.altKey) return;
      const k = ev.key.toUpperCase(), l = letraDaTecla(ev.key);
      if (l && !revelado && (!q || q.alts[l] !== undefined || !Object.keys(q.alts).length)) { if (ev.shiftKey) setRiscadas((r) => { const n = new Set(r); n.has(l) ? n.delete(l) : n.add(l); return n; }); else { escolhe(l); focoDaLetra(l, ev.target); } }
      else if (ev.key === 'ArrowRight') vai(sim.i + 1);
      else if (ev.key === 'ArrowLeft') vai(sim.i - 1);
      else if (ev.key === 'Enter' && direta) {
        // num botão ou link que não é o da resposta, o Enter é dele; dois toques seguidos não pulam a correção
        if ((ev.target as HTMLElement)?.closest('button:not([role="radio"]):not(.btn-conf), a, summary')) return;
        ev.preventDefault();
        if (ev.repeat) return;
        if (!revelado) { if (escolha) confirma(); } else if (Date.now() - reveladoEm.current > ESPERA_DEPOIS_DE_CONFIRMAR) segueRodada();
      }
      else if (ev.key === 'Enter') { ev.preventDefault(); if (ev.repeat) return; if (sim.modo === 'treino' && escolha && !revelado) confirma(); else if (revelado && Date.now() - reveladoEm.current < ESPERA_DEPOIS_DE_CONFIRMAR) return; else if (sim.i < sim.itens.length - 1) vai(sim.i + 1); else setConfirmaFim(true); }
      else if (k === 'P' && !direta) pausa(true);
      else if (ev.key === 'Escape') defineTelaCheia(false);
    };
    addEventListener('keydown', f);
    return () => removeEventListener('keydown', f);
  });

  if (!sim && saiu.current) return <div className="conteudo"><Carregando /></div>; // a rodada acabou e a página está voltando
  if (!sim) return emAndamento(e).length
    ? <div className="conteudo vazio"><h3>Nenhum simulado aberto</h3><p>Os que você começou e não entregou estão salvos em Simulados, em andamento.</p><Link className="btn sec" to="/simulados">Ver simulados em andamento</Link></div>
    : <div className="conteudo vazio"><h3>Nenhum simulado em andamento</h3><Link className="btn sec" to="/simulados">Escolher um simulado</Link></div>;
  if (!todas || (sim.itens[0]?.p && prova === undefined)) return <div className="conteudo"><Carregando /></div>;

  const respondidas = Object.keys(sim.resp).length;
  const restante = sim.limiteSeg ? sim.limiteSeg - sim.usadoSeg : null;

  return (
    <div className="questao-tela simulado">
      <div className="q-barra">
        {direta
          ? <button className="q-volta" onClick={ultimaDaRodada ? termina : voltaAoResultado} title="Voltar ao resultado (o que você respondeu fica salvo)"><Icone nome="esquerda" /><span>Voltar ao resultado</span></button>
          : <button className="q-volta" onClick={() => nav('/simulados')} aria-label="Sair do simulado (ele fica salvo)" title="Sair do simulado (ele fica salvo)"><Icone nome="esquerda" /><span>Sair do simulado</span></button>}
        <div className="q-barq">
          <span className="g" aria-hidden><Icone nome="arquivo" /></span>
          <span className="n" title={sim.titulo}>{direta ? tituloDaBarra(sim).replace(PREFIXO_REFAZER, '') : tituloDaBarra(sim)}</span>
          {direta
            ? <span className="t num"><b>{sim.i + 1}</b> de {sim.itens.length}</span>
            : <span className="t num"><span className="lg">Questão </span><b>{posDoItem(casas, sim.i)}</b> de {ultimoDaFolha(casas) || sim.itens.length} · {respondidas} <span className="lg">respondidas</span><span className="cu">resp.</span></span>}
          <span className="p" aria-hidden><i style={{ width: `${(direta ? (sim.i + 1) / sim.itens.length : andamentoNaFolha(casas, sim.i)) * 100}%` }} /></span>
        </div>
        {!direta && <>
        {/* pausado: questões escondidas, e a folha e o Entregar também param (revisão de 19/11/2026, casca 22) */}
        <button className="btn sec peq folha-btn" onClick={() => mostraPainel()} disabled={sim.pausado} aria-label="Folha de respostas"><Icone nome="lista" tam={16} /><span>Folha de respostas</span></button>
        {/* o relógio alterna: pausa e retoma (antes só pausava; revisão 02/12) */}
        <button className={'crono num' + (restante !== null && restante < 300 ? ' alerta' : '')} onClick={() => pausa(!sim.pausado)} aria-label={sim.pausado ? 'Retomar simulado' : 'Pausar simulado'} title={sim.pausado ? 'Retomar (P)' : 'Pausar (P)'}>
          <Icone nome={sim.pausado ? 'play' : 'pausa'} tam={15} />{restante !== null ? formataTempo(restante) : formataTempo(sim.usadoSeg)}
        </button>
        <button className="btn peq" onClick={() => setConfirmaFim(true)} disabled={sim.pausado}>Entregar</button>
        </>}
        <BotaoTelaCheia />
      </div>

      {pausado ? (
        <div className="pausa-tela folha">
          <Icone nome="pausa" tam={28} />
          <h2>Simulado pausado</h2>
          <p className="miolo num">{restante !== null ? `Restam ${formataTempo(restante)}.` : `${formataTempo(sim.usadoSeg)} usados.`} As questões ficam escondidas até você voltar.</p>
          <button className="btn" onClick={() => pausa(false)}>Continuar <Icone nome="play" tam={16} /></button>
        </div>
      ) : q && it ? (
        // o número da questão no print vale só no simulado da prova inteira (dono, 07/12/2026); no simulado por conteúdo
        // e no "refazer erradas" dele o print aparecia com o número da prova original ("QUESTÃO 92" na questão 2 de 6)
        <NumeroDaProva.Provider value={!!it.p}>
        <div className={'q-corpo' + (it.m ? ` m-${it.m}` : '')}>
          <div onClickCapture={(ev) => { if (ev.detail > 1 && revelado && Date.now() - reveladoEm.current < ESPERA_DEPOIS_DE_CONFIRMAR) { ev.stopPropagation(); ev.preventDefault(); } }}
            className={'q-grade' + (revelado ? ' respondida' : '')}>
            {/* computador: resposta numa coluna ao lado do print, para a questão inteira caber na tela (dono, 27/11/2026, forma 2);
                com alternativas em texto ela continua embaixo */}
            <article className={'folha q-cartao' + (!questaoEmTexto(q, qq?.print) ? ' q-lado-a-lado' : '') + (revelado && sim.modo === 'treino' ? ' com-correcao' : '')}>
              <EnunciadoQuestao q={q} print={qq?.print ?? null} semFonte
                antes={<CabQuestaoSim n={numero(sim.i)} grupo={it.m ? nomeMateria(it.m) : grupoDoItem(it)} nome={revelado ? nomeConteudoDoItem(it, q.sub, todas) : null} />}
                acao={!direta && <button className={'q-marca' + (sim.marcadas.includes(it.id) ? ' marcado' : '')} onClick={marca} aria-pressed={sim.marcadas.includes(it.id)} aria-label="Revisar depois" title={sim.marcadas.includes(it.id) ? 'Marcada para revisar' : 'Revisar depois'}><Icone nome="bandeira" /></button>} />
              <RespostaCartao q={q} escolha={escolha} aoEscolher={escolhe} revelado={revelado} riscadas={riscadas}
                aoRiscar={(l) => setRiscadas((r) => { const n = new Set(r); n.has(l) ? n.delete(l) : n.add(l); return n; })} mostrarTexto={questaoEmTexto(q, qq?.print)}>
                {escolha && !revelado && sim.modo === 'prova' && <button className="btn fantasma" onClick={() => grava(null)}>Apagar resposta</button>}
                {sim.modo === 'treino' && !revelado ? (
                  <button key="confirma" className="btn btn-conf" disabled={!escolha} onClick={confirma}>Confirmar e ver resolução</button>
                ) : (
                  <>
                    <button className="q-ant" onClick={() => vai(sim.i - 1)} disabled={sim.i === 0} aria-label="Questão anterior" title="Anterior"><Icone nome="esquerda" /></button>
                    {direta ? <button key="segue" className="btn btn-conf" onClick={() => { if (Date.now() - reveladoEm.current > 500) segueRodada(); }} onKeyDown={seguraEnter}>{ultimaDaRodada ? 'Voltar ao resultado' : <>Próxima <Icone nome="direita" /></>}</button>
                      : sim.i < sim.itens.length - 1 ? <button className="btn btn-conf" onClick={() => vai(sim.i + 1)}>Próxima <Icone nome="direita" /></button> : <button className="btn btn-conf" onClick={() => setConfirmaFim(true)}>Entregar simulado</button>}
                  </>
                )}
              </RespostaCartao>
              {/* correção logo abaixo das alternativas, na coluna ao lado do print (dono, 27/11/2026); fora do computador ela
                  continua embaixo do cartão */}
              {revelado && sim.modo === 'treino' && <div className="q-correcao-lado"><ResolucaoView q={q} r={q.res || (res ? res[q.id] : undefined)} marcada={escolha} /></div>}
            </article>
            {!direta && <aside className="folha q-lado" id="q-lado" aria-label="Folha de respostas">
              <h2 className="q-lado-tit">Folha de respostas</h2>
              <div className="q-lado-corpo" id="q-lado-corpo">
                  <div className="folha-resp">
                    {casas.map((c) => {
                      // anulada: só o lugar dela, com "Anulada" no lugar do número; não abre (dono, 16/12/2026)
                      if (c.anulada) return <span key={`anul-${c.pos}`} className="fr-q fr-anul"><span className="sr">Questão {c.pos}, </span><span className="fr-anul-t">Anulada</span><b aria-hidden="true" /></span>;
                      const i = c.i, x = sim.itens[i];
                      const r = sim.resp[x.id];
                      // respondida: verde se acertou, vermelho se errou; nunca a cor da matéria (dono, 27/11/2026)
                      const gab = r && FOLHA_CORRIGE(sim.modo) && viuCorrecao(sim, r) ? questaoDoItem(x, prova, todas)?.q.gab : undefined;
                      const est = !r ? '' : !gab ? ' resp' : r.letra === gab ? ' resp ok' : ' resp err';
                      return (
                        <button key={x.id} className={'fr-q' + (i === sim.i ? ' atual' : '') + est + (sim.marcadas.includes(x.id) ? ' marc' : '')} onClick={() => vai(i)}
                          aria-label={`Questão ${c.pos}${r ? `, marcada ${r.letra}` : ', em branco'}${est.includes('ok') ? ', certa' : est.includes('err') ? ', errada' : ''}${sim.marcadas.includes(x.id) ? ', para revisar' : ''}`}>
                          <span className="num">{c.pos}</span><b>{r?.letra || ''}</b>
                        </button>
                      );
                    })}
                    <p className="fraco fr-leg">{FOLHA_CORRIGE(sim.modo) ? <><i className="fr-dot ok" /> certa <i className="fr-dot err" /> errada</> : <><i className="fr-dot resp" /> respondida</>} <i className="fr-dot marc" /> para revisar</p>
                  </div>
              </div>
            </aside>}
          </div>
          {revelado && sim.modo === 'treino' && <div className="q-correcao-baixo"><ResolucaoView q={q} r={q.res || (res ? res[q.id] : undefined)} marcada={escolha} /></div>}
        </div>
        </NumeroDaProva.Provider>
      ) : it?.p && prova === null ? (
        <div className="conteudo vazio"><h3>Prova indisponível</h3><p>Não foi possível abrir as questões desta prova agora. O que você respondeu está salvo.</p></div>
      ) : <Carregando />}

      {confirmaFim && (
        <div className="veu" onMouseDown={(ev) => { if (ev.target === ev.currentTarget) setConfirmaFim(false); }}>
          <div className="janela" role="alertdialog" aria-modal="true" aria-labelledby="fim-tit">
            <div className="cab"><h2 id="fim-tit">Entregar o simulado?</h2></div>
            <div className="corpo">
              <p className="miolo">{respondidas === sim.itens.length ? 'Todas as questões estão respondidas.' : `${plural(sim.itens.length - respondidas, 'questão está', 'questões estão')} em branco e ${sim.itens.length - respondidas === 1 ? 'conta' : 'contam'} como erro.`}{sim.marcadas.length ? ` Você marcou ${plural(sim.marcadas.length, 'questão', 'questões')} para revisar.` : ''}</p>
              <div className="fc-acoes" style={{ marginTop: 18 }}>
                <button className="btn sec" onClick={() => setConfirmaFim(false)} autoFocus>Voltar à prova</button>
                <button className="btn" onClick={termina}>Entregar e ver resultado</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
