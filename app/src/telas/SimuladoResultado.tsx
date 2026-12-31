import { Link, useNavigate, useParams } from 'react-router-dom';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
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
import { classeCorSimulado, casasDaFolha, posDoItem, ultimoDaFolha, type CasaFolha } from '../logica/simulados';
import { entraramNaRevisao } from '../logica/tentativasSimulado';
import { useRegiao } from '../ui/FiltroRegiao';
import { useIrmas } from '../dados/irmas';
import { circuladasVizinhas, faltaAcertar } from '../logica/refazer';
import { abreRodada, Circulo, useCaneta, useRodada, Visto, type Rodada } from '../ui/simulados/SeisCirculadas';
import type { SimuladoFeito } from '../estado/tipos';
import type { Letra, MateriaId, Resolucao } from '../dados/tipos';

const SEM_RISCO: Set<Letra> = new Set();
const nada = () => {};

function useMedia(m: string): boolean {
  const [v, setV] = useState(() => typeof matchMedia !== 'undefined' && matchMedia(m).matches);
  useEffect(() => { const mq = matchMedia(m); const fn = () => setV(mq.matches); mq.addEventListener('change', fn); return () => mq.removeEventListener('change', fn); }, [m]);
  return v;
}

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
  const estreita = useMedia('(max-width: 640px)');
  // janela baixa (1366 x 768 com as barras do navegador): a nota diminui para as seis circuladas caberem inteiras (30/12/2026)
  const baixa = useMedia('(max-height: 760px) and (min-width: 901px)');

  const prova = useProvaCompleta(f?.itens[0]?.p);
  // anuladas no lugar delas no gabarito (dono, 16/12/2026): "Anulada" no lugar do número, sem abrir
  const casas = useMemo(() => (f ? casasDaFolha(f.itens, f.itens[0]?.p ? prova : null, f.sid) : []), [f, prova]);
  // na prova inteira, só as que têm casa no banco entram na revisão (as de Artes ou Educação Física ficam no resultado)
  const { conj } = useRegiao();
  const rev = useMemo(() => (f && todas ? entraramNaRevisao(f.itens, todas, irmas, conj) : null), [f, todas, irmas, conj]);
  // "Comece pelas seis circuladas" (proposta `ideia-seis-circuladas`): o que o botão de refazer abre agora e o que já foi refeito
  const rodada = useRodada(e, f, prova, todas);
  const itDaProva = f?.itens.find((x) => x.id === aberta);
  // a questão refeita abre com a resposta nova, a mesma letra que a casa mostra
  const itAberto = useMemo(() => { const r = itDaProva && rodada?.refeitas.get(itDaProva.id); return r ? { ...itDaProva!, letra: r.letra } : itDaProva; }, [itDaProva, rodada]);
  const qqAberta = questaoDoItem(itAberto, prova, todas);
  const qAberta = qqAberta?.q;
  useEffect(() => { if (itAberto?.m && !itAberto.p && qAberta) carregaResolucoes(itAberto.m, qAberta.sub).then((r) => setRes((o) => ({ ...o, ...r }))); }, [itAberto, qAberta]);

  // barra "Anterior · Questão 3 de 10 · Próxima" na correção aberta (proposta 2b aprovada pelo dono, 02/12/2026): passa
  // pelas questões que estão na grade (todas ou só os erros), sem voltar à lista; não cria entrada no histórico, então o
  // Voltar do navegador sai do resultado como antes
  const navRef = useRef<HTMLDivElement>(null);
  const visiveis = f ? f.itens.filter((x) => filtro === 'todas' || !rodada || faltaAcertar(x, rodada.refeitas)) : [];
  const ordem = itDaProva && visiveis.includes(itDaProva) ? visiveis : f?.itens || [];
  const pos = itDaProva ? ordem.indexOf(itDaProva) : -1;
  const antId = pos > 0 ? ordem[pos - 1].id : null;
  const proxId = pos >= 0 && pos < ordem.length - 1 ? ordem[pos + 1].id : null;
  const passa = (id: string | null) => {
    if (!id) return;
    setAberta(id);
    // a barra fica no alto da tela: quem leu a correção até o fim começa a próxima do topo
    requestAnimationFrame(() => { const b = navRef.current; if (b && b.getBoundingClientRect().top < 0) b.scrollIntoView({ block: 'start' }); });
  };
  // a questão abre embaixo da grade, quase sempre fora da tela: a página desce até a barra dela aparecer, com a grade ainda à vista
  const abre = (id: string | null) => {
    setAberta(id);
    if (id) requestAnimationFrame(() => requestAnimationFrame(() => {
      const y = navRef.current?.getBoundingClientRect().top;
      if (y !== undefined && y > innerHeight * 0.6) scrollBy({ top: y - innerHeight * 0.4, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    }));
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
  if (!todas || irmas === undefined || !rodada) return <div className="conteudo"><Carregando /></div>;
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
  return (
    <div className="conteudo estreito">
      <nav className="migalhas"><Link to="/simulados?aba=historico">Simulados</Link><Icone nome="direita" tam={14} /><span>Resultado</span></nav>
      <div className={'res-sim folha' + corMat}>
        {/* a nota é a maior coisa da tela (dono, "O que importa é maior"); nome, tempo e data são apoio */}
        <Anel valor={pct} tam={baixa ? 84 : estreita ? 92 : 140} espessura={estreita || baixa ? 8 : 12}><span className={'rs-nota' + (f.total > 99 ? ' tres' : '')}><b>{f.acertos}</b><small>de {f.total}</small></span></Anel>
        <div className="sr-txt">
          <h1>{f.titulo}</h1>
          <p className="num"><span>{Math.round(pct * 100)}% de acerto</span>{'\u00a0· '}<span>{formataTempo(f.seg)}</span>{'\u00a0· '}<span>{new Date(f.ts).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long' })}</span></p>
        </div>
      </div>
      <QuestoesDoResultado key={`${f.ts}:${rodada.feitas}`} f={f} casas={casas} rodada={rodada} filtro={filtro} aoFiltrar={setFiltro} aberta={aberta} aoAbrir={abre}>
        {itAberto && qAberta && (
          <div className={itAberto.m ? `m-${itAberto.m}` : ''} style={{ marginTop: 18 }}>
            <div className="sr-nav" ref={navRef} role="group" aria-label="Passar de uma questão para outra">
              <button type="button" className="btn sec peq" onClick={() => passa(antId)} disabled={!antId} aria-label="Questão anterior" title="Questão anterior (←)"><Icone nome="esquerda" tam={16} /><span>Anterior</span></button>
              <span className="sr-pos num" aria-live="polite"><b>Questão {posDoItem(casas, f.itens.indexOf(itDaProva!))}</b> de {ultimoDaFolha(casas) || f.itens.length}</span>
              <button type="button" className="btn sec peq" onClick={() => passa(proxId)} disabled={!proxId} aria-label="Próxima questão" title="Próxima questão (→)"><span>Próxima</span><Icone nome="direita" tam={16} /></button>
            </div>
            {/* número no print só na prova inteira (dono, 07/12/2026) */}
            <NumeroDaProva.Provider value={!!itAberto.p}><article className="folha q-cartao"><EnunciadoQuestao q={qAberta} print={qqAberta?.print ?? null} {...(itAberto.p
                ? { semFonte: true, antes: <CabQuestaoSim n={posDoItem(casas, f.itens.indexOf(itDaProva!))} grupo={itAberto.m ? nomeMateria(itAberto.m) : grupoDoItem(itAberto)} nome={nomeConteudoDoItem(itAberto, qAberta.sub, todas)} /> }
                : { numero: grupoDoItem(itAberto) })} />
              {/* questão em texto: as alternativas da tela da questão, já corrigidas; no print elas já estão na imagem */}
              {questaoEmTexto(qAberta, qqAberta?.print) && <RespostaCartao q={qAberta} escolha={itAberto.letra} revelado riscadas={SEM_RISCO} aoEscolher={nada} aoRiscar={nada} mostrarTexto />}
            </article></NumeroDaProva.Provider>
            <ResolucaoView q={qAberta} r={qAberta.res || res[qAberta.id]} marcada={itAberto.letra} />
          </div>
        )}
      </QuestoesDoResultado>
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
      <div className="sr-pe">
        <p>{fraseDaRevisao(nErros, rev?.noInicio || 0, rev?.soNaMateria)}</p>
        <div className="fc-acoes">
          <Link to="/inicio/revisar" className="btn sec">Ir para a revisão</Link>
          {/* um botão forte só: o de refazer; sem nada para refazer, o forte é este */}
          <Link to={f.itens.some((x) => x.p) ? '/simulados' : '/simulados?aba=conteudo'} className={'btn' + (rodada.ids.length ? ' sec' : '')}>Outro simulado</Link>
        </div>
      </div>
    </div>
  );
}

/**
 * As questões do resultado (ideia `ideia-seis-circuladas`): na mesma linha, por onde começar, o filtro e o botão de
 * refazer; embaixo, a grade, com as seis mais fáceis que o aluno não acertou circuladas à caneta e as outras apagadas.
 * Depois de cada rodada, as refeitas ficam com a resposta nova e a caneta circula as próximas seis.
 */
const EXTENSO = ['', 'uma', 'duas', 'três', 'quatro', 'cinco', 'seis'];
function QuestoesDoResultado({ f, casas, rodada, filtro, aoFiltrar, aberta, aoAbrir, children }: { f: SimuladoFeito; casas: CasaFolha[]; rodada: Rodada; filtro: 'todas' | 'erros';
  aoFiltrar: (x: 'todas' | 'erros') => void; aberta: string | null; aoAbrir: (id: string | null) => void; children: ReactNode }) {
  const nav = useNavigate();
  const { fase, viradas } = useCaneta(f.ts, rodada);
  const voltando = fase === 'espera' && rodada.feitas > 0;      // as casas da última rodada ainda estão virando
  const circula = voltando ? rodada.ultimaCirculada : rodada.circula;
  const alvo = voltando ? rodada.ultima : rodada.circula ? rodada.ids : [];
  const primeira = rodada.feitas - (voltando ? 1 : 0) === 0;
  const faltam = EXTENSO[rodada.ids.length] || String(rodada.ids.length), uma = rodada.ids.length === 1;
  const titulo = !circula ? 'Questões' : rodada.metade && !voltando ? (uma ? 'Falta a circulada' : `Faltam as ${faltam} circuladas`) : primeira ? 'Comece pelas seis circuladas' : 'Agora, as próximas seis';
  const nErros = f.itens.filter((x) => faltaAcertar(x, rodada.refeitas)).length;
  // `state`: a rodada sabe que veio daqui e volta pelo histórico, sem empilhar um resultado novo a cada seis
  const refaz = () => { if (rodada.semProva) { nav(`/simulados/refazer/${f.ts}`); return; } abreRodada(f, rodada.ids); nav('/simulado/agora', { state: { resultado: f.ts } }); };
  const lista = casas.map((c) => (c.anulada ? { anulada: true as const, n: c.pos } : { ...f.itens[c.i], anulada: false as const, n: c.pos }))
    .filter((x) => filtro === 'todas' || (!x.anulada && faltaAcertar(x, rodada.refeitas)));
  // duas circuladas vizinhas: os círculos ficam um pouco menores, para um não passar por cima do outro
  const perto = circula && circuladasVizinhas(lista.flatMap((x, i) => (!x.anulada && alvo.includes(x.id) ? [i] : [])));
  const rotulo = !rodada.comecada ? (rodada.circula ? 'Refazer estas seis' : uma ? 'Refazer a errada' : 'Refazer erradas')
    : rodada.circula ? (uma ? 'Continuar esta' : `Continuar estas ${faltam}`) : !uma ? 'Continuar as erradas' : rodada.metade ? 'Continuar a que falta' : 'Refazer a errada';
  return (
    <section className="secao sr-questoes">
      <div className={'sr-cab' + (circula ? ' da-vez' : '')}>
        <div className="sr-tit"><h2>{titulo}</h2>{circula && primeira && !rodada.metade && <p>As mais fáceis que você não acertou.</p>}</div>
        <div className="chips"><button className="chip" aria-pressed={filtro === 'todas'} onClick={() => aoFiltrar('todas')}>Todas</button><button className="chip" aria-pressed={filtro === 'erros'} onClick={() => aoFiltrar('erros')}>Só erros ({nErros})</button></div>
        {rodada.ids.length > 0 && <button className="btn sr-refazer" onClick={refaz}>{rotulo}</button>}
      </div>
      <div className={'gabarito-grade' + (circula && (fase !== 'espera' || voltando) ? ' com-circulo' : '') + (fase === 'desenha' ? ' desenha' : '') + (perto ? ' perto' : '')}>
        {lista.map((x) => {
          if (x.anulada) return <span key={`anul-${x.n}`} className="gq gq-anul"><span className="sr">Questão {x.n}, </span><span className="fr-anul-t">Anulada</span></span>;
          const na = rodada.ultima.indexOf(x.id);
          const r = na >= 0 && viradas <= na ? undefined : rodada.refeitas.get(x.id);
          const letra = r?.letra || x.letra, ok = x.ok || !!r?.ok;
          const k = voltando && r ? -1 : alvo.indexOf(x.id);
          const circ = k >= 0 && circula && (fase !== 'espera' || voltando);
          return (
            <button key={x.id} className={'gq ' + (ok ? 'ok' : letra ? 'err' : 'branco') + (aberta === x.id ? ' sel' : '') + (circ || r?.ok ? ' viva' : '') + (x.m ? ` m-${x.m}` : '')} onClick={() => aoAbrir(aberta === x.id ? null : x.id)}
              aria-label={`Questão ${x.n}: ${r ? `refeita, ${r.ok ? 'certa' : `errada, marcou ${r.letra}`}` : ok ? 'certa' : letra ? `errada, marcou ${letra}` : 'em branco'}${circ ? ', circulada' : ''}`} aria-expanded={aberta === x.id}>
              <span className="num">{x.n}</span><b>{letra || '–'}</b>
              {circ && <Circulo k={k} />}{r?.ok && <Visto />}
            </button>
          );
        })}
      </div>
      {children}
    </section>
  );
}
