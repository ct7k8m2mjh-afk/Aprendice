import { Link, useParams } from 'react-router-dom';
import { useEffect, useMemo, useRef, useState } from 'react';
import { carregaResolucoes, useTodasMaterias } from '../dados/conteudo';
import { nomeMateria } from '../dados/materias';
import { useEstado } from '../estado/loja';
import { Anel, Barra, Carregando, formataTempo, useTitulo } from '../ui/comum';
import { Icone } from '../ui/Icone';
import { EnunciadoQuestao, RespostaCartao, questaoEmTexto } from '../ui/QuestaoCartao';
import { useProvaCompleta } from '../dados/provasCompletas';
import { CabQuestaoSim, grupoDoItem, nomeConteudoDoItem, ordenaGrupos, questaoDoItem } from './SimuladoExec';
import { ResolucaoView } from '../ui/Resolucao';
import { NumeroDaProva } from '../logica/numeroProva';
import { classeCorSimulado, casasDaFolha, posDoItem, ultimoDaFolha } from '../logica/simulados';
import { entraramNaRevisao } from '../logica/tentativasSimulado';
import { useRegiao } from '../ui/FiltroRegiao';
import { useIrmas } from '../dados/irmas';
import type { Letra, MateriaId, Resolucao } from '../dados/tipos';

const SEM_RISCO: Set<Letra> = new Set();
const nada = () => {};

/** O que o simulado mandou para a revisão espaçada (o mesmo texto na prova inteira e no simulado por conteúdo). A prova de
 *  fora da região do aluno não entra na Revisão de hoje do Início: a frase diz onde os erros dela voltam. */
export function fraseDaRevisao(erros: number, naRevisao: number, soNaMateria = 0): string {
  if (!erros) return 'Nenhum erro e nenhuma questão em branco.';
  if (!naRevisao && soNaMateria) return soNaMateria === 1 ? '1 questão (erro ou em branco) volta em “Revise seus erros”, na página da matéria.' : `${soNaMateria.toLocaleString('pt-BR')} questões, entre erros e em branco, voltam em “Revise seus erros”, na página de cada matéria.`;
  if (!naRevisao) return 'Nenhuma questão entrou na sua revisão.';
  return naRevisao === 1 ? '1 questão entrou na sua revisão (erro ou em branco).' : `${naRevisao.toLocaleString('pt-BR')} questões entraram na sua revisão, entre erros e em branco.`;
}

export function SimuladoResultado() {
  const { ts } = useParams();
  const e = useEstado();
  const todas = useTodasMaterias();
  const irmas = useIrmas();
  const f = e.simuladosFeitos.find((x) => String(x.ts) === ts);
  const [aberta, setAberta] = useState<string | null>(null);
  const [filtro, setFiltro] = useState<'todas' | 'erros'>('todas');
  const [res, setRes] = useState<Record<string, Resolucao>>({});
  useTitulo('Resultado do simulado');
  // celular: anel menor ao lado do título, para o resultado pedir menos rolagem (auditoria de 07/12/2026)
  const [estreita, setEstreita] = useState(() => typeof matchMedia !== 'undefined' && matchMedia('(max-width: 640px)').matches);
  useEffect(() => { const mq = matchMedia('(max-width: 640px)'); const fn = () => setEstreita(mq.matches); mq.addEventListener('change', fn); return () => mq.removeEventListener('change', fn); }, []);

  const prova = useProvaCompleta(f?.itens[0]?.p);
  // anuladas no lugar delas no gabarito (dono, 16/12/2026): "Anulada" no lugar do número, sem abrir
  const casas = useMemo(() => (f ? casasDaFolha(f.itens, f.itens[0]?.p ? prova : null, f.sid) : []), [f, prova]);
  // na prova inteira, só as que têm casa no banco entram na revisão (as de Artes ou Educação Física ficam no resultado)
  const { conj } = useRegiao();
  const rev = useMemo(() => (f && todas ? entraramNaRevisao(f.itens, todas, irmas, conj) : null), [f, todas, irmas, conj]);
  const itAberto = f?.itens.find((x) => x.id === aberta);
  const qqAberta = questaoDoItem(itAberto, prova, todas);
  const qAberta = qqAberta?.q;
  useEffect(() => { if (itAberto?.m && !itAberto.p && qAberta) carregaResolucoes(itAberto.m, qAberta.sub).then((r) => setRes((o) => ({ ...o, ...r }))); }, [itAberto, qAberta]);

  // barra "Anterior · Questão 3 de 10 · Próxima" na correção aberta (proposta 2b aprovada pelo dono, 02/12/2026): passa
  // pelas questões que estão na grade (todas ou só os erros), sem voltar à lista; não cria entrada no histórico, então o
  // Voltar do navegador sai do resultado como antes
  const navRef = useRef<HTMLDivElement>(null);
  const visiveis = f ? f.itens.filter((x) => filtro === 'todas' || !x.ok) : [];
  const ordem = itAberto && visiveis.includes(itAberto) ? visiveis : f?.itens || [];
  const pos = itAberto ? ordem.indexOf(itAberto) : -1;
  const antId = pos > 0 ? ordem[pos - 1].id : null;
  const proxId = pos >= 0 && pos < ordem.length - 1 ? ordem[pos + 1].id : null;
  const passa = (id: string | null) => {
    if (!id) return;
    setAberta(id);
    // a barra fica no alto da tela: quem leu a correção até o fim começa a próxima do topo
    requestAnimationFrame(() => { const b = navRef.current; if (b && b.getBoundingClientRect().top < 0) b.scrollIntoView({ block: 'start' }); });
  };
  const teclas = useRef({ antId, proxId, passa });
  teclas.current = { antId, proxId, passa };
  const comCorrecao = !!(itAberto && qAberta);
  useEffect(() => {
    if (!comCorrecao) return;
    // setas ← e →: a resolução animada usa as mesmas setas enquanto toca ou com o foco nela e as segura antes (captura);
    // aqui só chegam as que sobram. Campos, grupos de opção (setas trocam a opção) e a lupa aberta também ficam de fora.
    const fn = (ev: KeyboardEvent) => {
      if (ev.defaultPrevented || ev.ctrlKey || ev.metaKey || ev.altKey || ev.shiftKey) return;
      if (ev.key !== 'ArrowLeft' && ev.key !== 'ArrowRight') return;
      const alvo = ev.target as HTMLElement | null;
      if (alvo && (alvo.tagName === 'INPUT' || alvo.tagName === 'TEXTAREA' || alvo.tagName === 'SELECT' || alvo.isContentEditable || alvo.closest('[role="radiogroup"],[role="tablist"],[role="slider"]'))) return;
      if (document.querySelector('.veu')) return;
      const id = ev.key === 'ArrowLeft' ? teclas.current.antId : teclas.current.proxId;
      if (!id) return;
      ev.preventDefault();
      teclas.current.passa(id);
    };
    addEventListener('keydown', fn);
    return () => removeEventListener('keydown', fn);
  }, [comCorrecao]);

  if (!f) return <div className="conteudo vazio"><h3>Resultado não encontrado</h3><p>Este simulado não está no seu histórico. Os que você entregou ficam na aba Histórico.</p><Link className="btn sec" to="/simulados?aba=historico">Ver o histórico</Link></div>;
  if (!todas || irmas === undefined) return <div className="conteudo"><Carregando /></div>;
  const pct = f.total ? f.acertos / f.total : 0;
  const nErros = f.itens.filter((x) => !x.ok).length;
  // prova completa: acertos por matéria contados na hora pelos itens (a classificação da questão, não a área impressa
  // na prova; dono, 27/11/2026), o que corrige também os resultados já salvos
  const gruposBrutos = f.itens[0]?.p
    ? Object.entries(f.itens.reduce<Record<string, { acertos: number; total: number }>>((a, x) => { const g = grupoDoItem(x); const v = a[g] || { acertos: 0, total: 0 }; v.total++; if (x.ok) v.acertos++; a[g] = v; return a; }, {}))
    : f.porArea ? Object.entries(f.porArea) : (Object.entries(f.porMateria) as [MateriaId, { acertos: number; total: number }][]).map(([m, p]) => [nomeMateria(m), p] as const);
  // matérias na ordem do menu (auditoria de 07/12/2026); no simulado por conteúdo, os conteúdos na ordem do simulado
  const grupos = f.sid.startsWith('conteudo:') ? gruposBrutos : ordenaGrupos(gruposBrutos as [string, { acertos: number; total: number }][]);
  // simulado por conteúdo: resultado na cor da matéria, como a tela de montar (dono, 23/11/2026); prova inteira fica neutra
  const corMat = classeCorSimulado(f.sid);
  const lista = casas.map((c) => (c.anulada ? { anulada: true as const, n: c.pos } : { ...f.itens[c.i], anulada: false as const, n: c.pos }))
    .filter((x) => filtro === 'todas' || (!x.anulada && !x.ok));

  return (
    <div className="conteudo estreito">
      <nav className="migalhas"><Link to="/simulados?aba=historico">Simulados</Link><Icone nome="direita" tam={14} /><span>Resultado</span></nav>
      <div className={'res-sim folha' + corMat}>
        <Anel valor={pct} tam={estreita ? 76 : 112} espessura={estreita ? 8 : 10}><span style={{ fontSize: estreita ? 20 : 26 }}>{Math.round(pct * 100)}%</span></Anel>
        <div>
          <h1>{f.titulo}</h1>
          <p className="miolo num"><span>{f.acertos} de {f.total} certas</span>{'\u00a0· '}<span>{formataTempo(f.seg)}</span>{'\u00a0· '}<span>{new Date(f.ts).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long' })}</span></p>
          <p className="fraco" style={{ fontSize: 14, marginTop: 6 }}>{fraseDaRevisao(nErros, rev?.noInicio || 0, rev?.soNaMateria)}</p>
        </div>
      </div>
      <section className={'secao' + corMat}>
        <h2 className="sec-tit">{f.sid.startsWith('conteudo:') ? 'Por conteúdo' : 'Por matéria'}</h2>
        <div className="por-materia sr-pm">
          {grupos.map(([g, p]) => (
              <div key={g} className="pm">
                <span className="pm-nome"><i className="ponto" />{g}</span>
                <Barra valor={p.acertos / p.total} rotulo={g} />
                <b className="num">{p.acertos} de {p.total}</b>
              </div>
            ))}
        </div>
      </section>
      <section className="secao">
        <div className="cab-sec"><h2>Questões</h2>
          <div className="chips"><button className="chip" aria-pressed={filtro === 'todas'} onClick={() => setFiltro('todas')}>Todas</button><button className="chip" aria-pressed={filtro === 'erros'} onClick={() => setFiltro('erros')}>Só erros ({nErros})</button></div>
        </div>
        <div className="gabarito-grade">
          {lista.map((x) => x.anulada ? (
            <span key={`anul-${x.n}`} className="gq gq-anul"><span className="sr">Questão {x.n}, </span><span className="fr-anul-t">Anulada</span></span>
          ) : (
            <button key={x.id} className={'gq ' + (x.ok ? 'ok' : x.letra ? 'err' : 'branco') + (aberta === x.id ? ' sel' : '') + (x.m ? ` m-${x.m}` : '')} onClick={() => setAberta(aberta === x.id ? null : x.id)}
              aria-label={`Questão ${x.n}: ${x.ok ? 'certa' : x.letra ? `errada, marcou ${x.letra}` : 'em branco'}`} aria-expanded={aberta === x.id}>
              <span className="num">{x.n}</span><b>{x.letra || '–'}</b>
            </button>
          ))}
        </div>
        {itAberto && qAberta && (
          <div className={itAberto.m ? `m-${itAberto.m}` : ''} style={{ marginTop: 18 }}>
            <div className="sr-nav" ref={navRef} role="group" aria-label="Passar de uma questão para outra">
              <button type="button" className="btn sec peq" onClick={() => passa(antId)} disabled={!antId} aria-label="Questão anterior" title="Questão anterior (←)"><Icone nome="esquerda" tam={16} /><span>Anterior</span></button>
              <span className="sr-pos num" aria-live="polite"><b>Questão {posDoItem(casas, f.itens.indexOf(itAberto))}</b> de {ultimoDaFolha(casas) || f.itens.length}</span>
              <button type="button" className="btn sec peq" onClick={() => passa(proxId)} disabled={!proxId} aria-label="Próxima questão" title="Próxima questão (→)"><span>Próxima</span><Icone nome="direita" tam={16} /></button>
            </div>
            {/* número no print só na prova inteira (dono, 07/12/2026) */}
            <NumeroDaProva.Provider value={!!itAberto.p}><article className="folha q-cartao"><EnunciadoQuestao q={qAberta} print={qqAberta?.print ?? null} {...(itAberto.p
                ? { semFonte: true, antes: <CabQuestaoSim n={posDoItem(casas, f.itens.indexOf(itAberto))} grupo={itAberto.m ? nomeMateria(itAberto.m) : grupoDoItem(itAberto)} nome={nomeConteudoDoItem(itAberto, qAberta.sub, todas)} /> }
                : { numero: grupoDoItem(itAberto) })} />
              {/* questão em texto: as alternativas da tela da questão, já corrigidas; no print elas já estão na imagem */}
              {questaoEmTexto(qAberta, qqAberta?.print) && <RespostaCartao q={qAberta} escolha={itAberto.letra} revelado riscadas={SEM_RISCO} aoEscolher={nada} aoRiscar={nada} mostrarTexto />}
            </article></NumeroDaProva.Provider>
            <ResolucaoView q={qAberta} r={qAberta.res || res[qAberta.id]} marcada={itAberto.letra} />
          </div>
        )}
      </section>
      <div className="fc-acoes sr-acoes" style={{ marginTop: 28 }}>
        {/* "Refazer erradas" (proposta 2 aprovada pelo dono, 02/12/2026): simulado novo só com as erradas e as em branco;
            some quando não houve erro */}
        {nErros > 0 && <Link to={`/simulados/refazer/${f.ts}`} className="btn sec sr-refazer">Refazer erradas</Link>}
        <Link to="/inicio/revisar" className="btn sec">Ir para a revisão</Link><Link to={f.itens.some((x) => x.p) ? '/simulados' : '/simulados?aba=conteudo'} className="btn">Outro simulado</Link></div>
    </div>
  );
}
