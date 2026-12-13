import { Link, Navigate, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Fragment, useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent as TeclaReact } from 'react';
import { materia as infoMateria } from '../dados/materias';
import { useGeral, useIndiceRevisao, useLicao } from '../dados/revisao';
import type { MateriaId } from '../dados/tipos';
import { atualizaMateria, useMateriaEstado } from '../estado/loja';
import { agrupaPorCapitulo, alternaLido, alternaMarcado, type Capitulo, type TopicoGeral } from '../logica/revisaoGeral';
import {
  abreParada, abreTopico, achaParadas, achaTopicos, apagaMarca, guardaPalpite, marcaParada, marcaTrecho, realca, refazConfira, respondeConfira, restauraLicao, rotaLivro, rotaSumario,
  spreadsDaLicao, temLivro, tokens, topicoInicial, vistaDaLicao, zeraLicao, type AchadoParada, type ProgressoLicao, type Spread, type VistaLicao,
} from '../logica/revisaoLivro';
import { defineTema, usaTema } from '../ui/Casca';
import { Carregando, useTitulo } from '../ui/comum';
import { Confira } from '../ui/revisao-livro/Confira';
import { IcoSep, k, Livro, PapelCtx, reduz, Seta, SetaE, type Ganchos, type LivroCtx, type OpcAbre, type Papel, type PopMarca } from '../ui/revisao-livro/comum';
import { Mapa } from '../ui/revisao-livro/Mapa';
import { Parada } from '../ui/revisao-livro/Parada';
import { Resumo } from '../ui/revisao-livro/Resumo';
import { Vespera } from '../ui/revisao-livro/Vespera';
import { RevisaoGeralTela } from './RevisaoGeral';
import '../estilo/livro.css';

/** A revisão geral de cada matéria: Matemática abre no livro; as outras continuam na tela de tópicos, sem mudança. */
export function RevisaoGeralRota() {
  const { m } = useParams() as { m: string };
  return temLivro(m) ? <RevisaoLivroTela /> : <RevisaoGeralTela />;
}

const Marcado = ({ t, toks }: { t: string; toks: string[] }) => <>{realca(t, toks).map((x, i) => (x.marca ? <mark key={i}>{x.t}</mark> : <Fragment key={i}>{x.t}</Fragment>))}</>;
const VIRADA_MS = 620;

interface Aviso { texto: string; botao?: string; acao?: () => void; n: number }

/**
 * REVISÃO EM LIVRO (Matemática; estrutura aprovada pelo dono em 13/12/2026, "O livro com mapa e aula em passos").
 * Rotas: /m/mat/geral (abre onde o aluno parou) · /m/mat/geral/<tópico> (mapa do capítulo; ?p=s2 abre a parada 2,
 * ?p=confira, ?p=vespera; &passo=3 ou &passo=tudo; ?duvida=1 abre "Errei uma questão") · /m/mat/geral/sumario (?q=).
 * Tópico com lição (docs/revisao/mat/licoes/<id>.json): mapa, paradas em passos, Confira e Folha de véspera.
 * Tópico sem lição: página dupla simples com o resumo da revisão geral. O progresso fica no estado do aluno
 * (materias.mat.livro; lido e marcado para rever continuam em materias.mat.geral).
 * A tela ocupa a janela inteira, como o protótipo aprovado; a migalha "Revisão" volta ao site.
 */
export function RevisaoLivroTela() {
  const { m, parte } = useParams() as { m: MateriaId; parte?: string };
  const [qs] = useSearchParams();
  const loc = useLocation();
  const nav = useNavigate();
  const info = infoMateria(m);
  const dados = useGeral(info?.ativa ? m : null);
  const ind = useIndiceRevisao(info?.ativa ? m : null);
  const est = useMateriaEstado(m);
  const escuro = usaTema();

  const caps: Capitulo[] = useMemo(() => (dados ? agrupaPorCapitulo(dados.topicos) : []), [dados]);
  const topicos = useMemo(() => caps.flatMap((c) => c.topicos), [caps]);
  const porId = useMemo(() => new Map(topicos.map((t) => [t.id, t])), [topicos]);
  const existe = useCallback((id: string) => porId.has(id), [porId]);
  const comLicao = useMemo(() => new Set(ind?.licoes || []), [ind]);

  // modo alternativo em avaliação pelo dono: ?menu=1 mostra o livro DENTRO da casca do site (menu lateral e barra do site
  // visíveis); sem o parâmetro, a tela inteira de sempre. O parâmetro acompanha todos os endereços de dentro do livro.
  const comMenu = qs.get('menu') === '1';
  const rl = useCallback((t: string, o: Parameters<typeof rotaLivro>[2] = {}) => rotaLivro(m, t, { ...o, menu: comMenu }), [m, comMenu]);
  const rs = rotaSumario(m, comMenu);
  const [buscaAberta, setBuscaAberta] = useState(false);
  // janela baixa: cabeçalhos compactos (classe lv-baixa). Até 720 px na tela inteira (como o protótipo); com o menu do
  // site, a barra dele fica por cima do livro, então a regra começa em 810 px
  const limiteBaixa = comMenu ? 810 : 720;
  const [janelaBaixa, setJanelaBaixa] = useState(() => typeof innerHeight === 'number' && innerHeight <= limiteBaixa);
  useEffect(() => {
    const f = () => setJanelaBaixa(innerHeight <= limiteBaixa);
    f(); addEventListener('resize', f);
    return () => removeEventListener('resize', f);
  }, [limiteBaixa]);

  const noSumario = parte === 'sumario';
  const topico = parte && !noSumario ? porId.get(parte) || null : null;
  // o capítulo aberto: o da rota ou, no sumário, o último que o aluno abriu
  const idAberto = topico?.id || (dados && ind ? topicoInicial(est.livro, existe, ind.licoes || []) : null);
  const aberto = idAberto ? porId.get(idAberto) || null : null;
  const licao = useLicao(m, idAberto && comLicao.has(idAberto) ? idAberto : null);

  const [q, setQ] = useState(() => qs.get('q') || '');
  const [resAberto, setResAberto] = useState(false);
  const [resSel, setResSel] = useState(-1);
  const [duvida, setDuvida] = useState(false);
  const [aviso, setAviso] = useState<Aviso | null>(null);
  const [voz, setVoz] = useState('');
  const [pop, setPop] = useState<PopMarca | null>(null);
  const [rotas, setRotas] = useState<{ id: string; rota: number | null; reler: string | null }>({ id: '', rota: null, reler: null });
  const rota = rotas.id === idAberto ? rotas.rota : null, reler = rotas.id === idAberto ? rotas.reler : null;
  const buscaRef = useRef<HTMLInputElement>(null), resRef = useRef<HTMLDivElement>(null), livroRef = useRef<HTMLDivElement>(null), mainRef = useRef<HTMLElement>(null);
  const ganchos = useRef<Ganchos | null>(null);
  const focoAntes = useRef<HTMLElement | null>(null), modalRef = useRef<HTMLDivElement>(null);

  const spreads: Spread[] = useMemo(() => (licao && topico && licao.id === topico.id ? spreadsDaLicao(licao) : []), [licao, topico]);
  const pUrl = qs.get('p') || 'mapa';
  const iSpread = spreads.length ? Math.max(0, spreads.findIndex((x) => x.id === pUrl)) : 0;
  const sp = spreads[iSpread];
  const vista: VistaLicao = useMemo(() => (licao ? vistaDaLicao(est.livro, licao) : { est: {}, parei: null, pareiPasso: 0, quiz: [], marcas: {}, palpites: {} }), [est.livro, licao]);

  useTitulo(noSumario ? 'Sumário do livro · Revisão de Matemática' : !topico ? 'Revisão de Matemática' : sp && sp.id !== 'mapa' ? `${sp.titulo} · ${topico.titulo} · Revisão de Matemática` : `${topico.titulo} · Revisão de Matemática`);

  /* ---------- a página dupla mostrada e a virada ---------- */
  const passoUrl = qs.get('passo');
  const chave = topico ? `${topico.id}|${sp ? sp.id : 'resumo'}|${passoUrl || ''}|${(loc.state as { n?: number } | null)?.n || ''}` : '';
  const [virada, setVirada] = useState<{ atual: string; i: number; top: string; saindo: { chave: string; sp: Spread; opc: OpcAbre } | null; dir: 1 | -1 }>({ atual: '', i: 0, top: '', saindo: null, dir: 1 });
  const opcAtual: OpcAbre = useMemo(() => {
    const st = (loc.state || {}) as OpcAbre;
    return { ...(passoUrl === 'tudo' ? { tudo: true } : passoUrl && /^\d+$/.test(passoUrl) ? { passo: +passoUrl } : {}), ...(st.onde ? { onde: st.onde } : {}), ...(st.marca ? { marca: st.marca } : {}) };
  }, [chave]); // eslint-disable-line react-hooks/exhaustive-deps
  const antSp = useRef<{ sp: Spread | undefined; opc: OpcAbre }>({ sp: undefined, opc: {} });
  if (chave !== virada.atual) {
    // estado derivado da rota: a folha só vira entre páginas do mesmo capítulo
    const mesma = !!topico && virada.top === topico.id && virada.i !== iSpread && !!antSp.current.sp && !!sp && !reduz();
    setVirada({ atual: chave, i: iSpread, top: topico?.id || '', dir: iSpread > virada.i ? 1 : -1,
      saindo: mesma ? { chave: virada.atual, sp: antSp.current.sp!, opc: antSp.current.opc } : null });
  }
  useEffect(() => { antSp.current = { sp, opc: opcAtual }; });
  useEffect(() => {
    if (!virada.saindo) return;
    const t = setTimeout(() => setVirada((v) => ({ ...v, saindo: null })), VIRADA_MS + 20);
    return () => clearTimeout(t);
  }, [virada.saindo]);
  const virando = !!virada.saindo;

  /* ---------- progresso: último tópico aberto e a fita "parei aqui" ---------- */
  // A fita marca a parada onde o aluno tinha parado ANTES de abrir a página de agora: o valor é lido na primeira vez que
  // o capítulo é desenhado, antes de a própria página aberta gravar "parei aqui" (abrir uma parada pelo endereço, sem ter
  // parado nela, não estica a fita). Depois ela só muda quando o aluno sai da leitura ou apaga o progresso.
  const pareiAntes = useRef<{ id: string; parei: string | null; n: number }>({ id: '', parei: null, n: 0 });
  if (licao && idAberto && licao.id === idAberto && pareiAntes.current.id !== idAberto) pareiAntes.current = { id: idAberto, parei: vista.parei, n: pareiAntes.current.n + 1 };
  const [fitaMov, setFitaMov] = useState<{ n: number; em: string | null } | null>(null);
  const setFitaEm = useCallback((em: string | null) => setFitaMov({ n: pareiAntes.current.n, em }), []);
  const fitaEm = pareiAntes.current.id !== idAberto ? null : fitaMov && fitaMov.n === pareiAntes.current.n ? fitaMov.em : pareiAntes.current.parei;
  const blocoAnt = useRef<string | null>(null);
  useEffect(() => {
    // saiu da leitura (para o mapa, o Confira, a véspera ou o sumário): a fita fica na parada onde ele estava
    const agora = !noSumario && sp?.bloco ? sp.bloco.id : null;
    if (blocoAnt.current && !agora) setFitaEm(blocoAnt.current);
    blocoAnt.current = agora;
  }, [sp, noSumario, setFitaEm]);
  useEffect(() => {
    if (!topico) return;
    const bloco = sp?.bloco?.id;
    atualizaMateria(m, (x) => {
      const novo = bloco ? abreParada(x.livro, topico.id, bloco) : abreTopico(x.livro, topico.id);
      return novo === x.livro ? x : { ...x, livro: novo };
    });
  }, [m, topico, sp]);

  /* ---------- navegação ---------- */
  const ir = useCallback((spread: string, opc?: OpcAbre) => {
    if (!idAberto) return;
    const estado = opc && (opc.onde || opc.marca) ? { onde: opc.onde, marca: opc.marca, n: Date.now() } : undefined;
    nav(rl(idAberto, { p: spread, ...(opc?.tudo ? { passo: 'tudo' as const } : opc?.passo != null ? { passo: opc.passo } : {}) }), { state: estado });
  }, [rl, idAberto, nav]);
  const passoPag = useCallback((d: 1 | -1) => {
    if (!topico) return;
    if (spreads.length) { const n = Math.max(0, Math.min(spreads.length - 1, iSpread + d)); if (n !== iSpread) ir(spreads[n].id); return; }
    const i = topicos.indexOf(topico), viz = topicos[i + d];
    if (viz) nav(rl(viz.id));
  }, [topico, spreads, iSpread, ir, topicos, nav, rl]);
  const avanca = (d: 1 | -1) => { if (virando) return; if (ganchos.current?.avanca?.(d)) return; if (spreads.length) passoPag(d); };

  /* ---------- "Errei uma questão" ---------- */
  const abreDuvida = useCallback(() => { focoAntes.current = document.activeElement as HTMLElement | null; setDuvida(true); }, []);
  const fechaDuvida = () => { setDuvida(false); const f = focoAntes.current; if (f && f.isConnected) f.focus(); };
  const escolheDuvida = (i: number) => {
    if (!licao || !idAberto) return;
    setRotas({ id: idAberto, rota: i, reler: null }); setDuvida(false);
    if (noSumario || sp?.id !== 'mapa') ir('mapa');
    setVoz(`Caminho aceso até a parada ${i + 1}: ${licao.blocos[i].titulo}.`);
  };
  useEffect(() => { if (duvida) modalRef.current?.querySelector<HTMLButtonElement>('.lv-dv')?.focus(); }, [duvida]);
  // ?duvida=1 abre a pergunta "Qual é a sua dúvida?" por cima do mapa
  const pediuDuvida = qs.get('duvida') === '1';
  useEffect(() => { if (pediuDuvida && licao && topico && licao.id === topico.id) { setDuvida(true); nav(rl(topico.id), { replace: true }); } }, [pediuDuvida, licao, topico, nav, rl]);

  /* ---------- progresso do capítulo ---------- */
  const antesDeZerar = useRef<ProgressoLicao | undefined>(undefined);
  // o passo onde o aluno estava em cada parada (enquanto o livro está aberto): voltar do mapa reabre ali
  const passos = useRef<Record<string, number>>({});
  const ctx: LivroCtx | null = useMemo(() => {
    if (!licao || !idAberto) return null;
    const id = idAberto;
    return {
      m, menu: comMenu, licao, spreads: spreadsDaLicao(licao), vista, rota, reler,
      defineRota: (r) => setRotas((a) => ({ id, rota: r, reler: a.id === id ? a.reler : null })),
      defineReler: (b) => setRotas((a) => ({ id, rota: a.id === id ? a.rota : null, reler: b })),
      ir, abreDuvida,
      marca: (bloco, e) => atualizaMateria(m, (x) => ({ ...x, livro: marcaParada(x.livro, id, bloco, e) })),
      responde: (i, j) => atualizaMateria(m, (x) => ({ ...x, livro: respondeConfira(x.livro, id, licao.confira.length, i, j) })),
      refaz: () => atualizaMateria(m, (x) => ({ ...x, livro: refazConfira(x.livro, id, licao.confira.length) })),
      zera: () => atualizaMateria(m, (x) => { antesDeZerar.current = x.livro?.t[id]; return { ...x, livro: zeraLicao(x.livro, id) }; }),
      marcaTexto: (bloco, pi, par, s, e) => atualizaMateria(m, (x) => ({ ...x, livro: marcaTrecho(x.livro, id, bloco, pi, par, s, e) })),
      apagaMarca: (bloco, pi, n) => atualizaMateria(m, (x) => ({ ...x, livro: apagaMarca(x.livro, id, bloco, pi, n) })),
      guardaPasso: (bloco, p) => {
        passos.current[id + '|' + bloco] = p;
        atualizaMateria(m, (x) => { const novo = abreParada(x.livro, id, bloco, Date.now(), p); return novo === x.livro ? x : { ...x, livro: novo }; });
      },
      passoDe: (bloco) => passos.current[id + '|' + bloco] ?? (vista.parei === bloco ? vista.pareiPasso : 0),
      guardaPalpite: (bloco, texto) => atualizaMateria(m, (x) => { const novo = guardaPalpite(x.livro, id, bloco, texto); return novo === x.livro ? x : { ...x, livro: novo }; }),
      mostraPop: setPop,
      fala: setVoz, ganchos,
    };
  }, [m, comMenu, licao, idAberto, vista, rota, reler, ir, abreDuvida]);
  // a página que está saindo fica como estava quando a folha começou a virar (o progresso gravado na virada não a redesenha)
  const ctxParado = useRef<LivroCtx | null>(null);
  if (!virada.saindo) ctxParado.current = ctx;
  const zerou = () => {
    setRotas({ id: idAberto || '', rota: null, reler: null }); setFitaEm(null); passos.current = {};
    const id = idAberto, antes = antesDeZerar.current;
    // apagar progresso tem volta: "Desfazer" devolve as paradas, a fita e o Confira, com a data de agora
    setAviso({ texto: 'Progresso deste capítulo apagado.', botao: 'Desfazer', n: Date.now(), acao: () => {
      if (id && antes) atualizaMateria(m, (x) => ({ ...x, livro: restauraLicao(x.livro, id, antes) }));
    } });
  };
  useEffect(() => { if (!aviso) return; const t = setTimeout(() => setAviso(null), 6500); return () => clearTimeout(t); }, [aviso]);

  /* ---------- busca ---------- */
  const toks = useMemo(() => tokens(q.trim()), [q]);
  const achTop = useMemo(() => achaTopicos(caps, toks), [caps, toks]);
  const achPar: AchadoParada[] = useMemo(() => (licao ? achaParadas(licao, toks) : []), [licao, toks]);
  const topsOrd = useMemo(() => [...achTop].sort((a, b) => b.peso - a.peso || a.ci - b.ci), [achTop]);
  const abreAchado = (x: AchadoParada) => ir('s' + (x.i + 1), { onde: x.onde, marca: toks });
  const fechaRes = () => { setResAberto(false); setResSel(-1); };
  const itensRes = () => [...(resRef.current?.querySelectorAll<HTMLElement>('.lv-res-i,.lv-res-pe') || [])];
  const moveRes = (d: number) => { const its = itensRes(); if (!its.length) return; const n = (resSel + d + its.length) % its.length; setResSel(n); its[n].scrollIntoView({ block: 'nearest' }); };
  const teclaBusca = (e: TeclaReact<HTMLInputElement>) => {
    if (e.key === 'Escape') { if (resAberto) fechaRes(); else { setQ(''); buscaRef.current?.blur(); } e.stopPropagation(); return; }
    if (noSumario) return;
    if (e.key === 'ArrowDown') { e.preventDefault(); if (!resAberto && toks.length) setResAberto(true); moveRes(1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); moveRes(-1); }
    else if (e.key === 'Enter') { e.preventDefault(); const its = itensRes(); if (its.length) its[Math.max(0, resSel)].click(); }
  };

  // ao mudar de página, a lista de resultados e o balão do marca-texto fecham
  useEffect(() => { setResAberto(false); setResSel(-1); setPop(null); }, [loc.key]);

  /* ---------- teclado e janela ---------- */
  const teclas = useRef<(e: KeyboardEvent) => void>(() => {});
  teclas.current = (e: KeyboardEvent) => {
    if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
    const al = e.target as HTMLElement, emCampo = !!al.matches?.('input,textarea,select,[role=slider]');
    if (e.key === '/' && !emCampo) {
      // o campo já está na tela (tela inteira): o foco vai na hora, para nenhuma letra digitada em seguida se perder
      e.preventDefault(); setBuscaAberta(true);
      const foca = () => { buscaRef.current?.focus(); buscaRef.current?.select(); };
      if (buscaRef.current) foca(); else setTimeout(foca, 0);
      return;
    }
    if (e.key === 'Escape') {
      // Esc fecha primeiro o que estiver por cima (aviso, balão); no mapa do capítulo (ou no resumo de um tópico), na
      // tela inteira, sai do livro e volta para a aba Revisão
      const tinha = !!aviso || !!pop;
      setAviso(null); setPop(null); ganchos.current?.sairFoco?.();
      if (!tinha && !comMenu && !emCampo && !duvida && !virando && !noSumario && topico && (!spreads.length || sp?.id === 'mapa')) nav('/revisao');
      return;
    }
    if (noSumario || !topico || emCampo || duvida || virando) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      // página que rola por dentro (janela baixa): as setas para baixo e para cima rolam a página
      const d = e.key === 'ArrowDown' ? 1 : -1;
      const pode = (x: HTMLElement) => (d > 0 ? x.scrollTop + x.clientHeight < x.scrollHeight - 1 : x.scrollTop > 0);
      const rolam = [...(livroRef.current?.querySelectorAll<HTMLElement>('.lv-pag:not(.lv-velha) > .lv-pag-in[data-rola]') || [])];
      const alvo = rolam.find((x) => x.contains(al)) || rolam.find(pode);
      if (alvo) { e.preventDefault(); alvo.scrollBy({ top: d * 72, behavior: reduz() ? 'auto' : 'smooth' }); }
      return;
    }
    const emBotao = !!al.matches?.('button,a,[role=button],summary');
    if (e.key === 'ArrowRight') { e.preventDefault(); avanca(1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); avanca(-1); }
    else if (e.key === 'PageDown') { e.preventDefault(); passoPag(1); }
    else if (e.key === 'PageUp') { e.preventDefault(); passoPag(-1); }
    else if (e.key === 'Enter' && !emBotao && ganchos.current?.enter) { e.preventDefault(); ganchos.current.enter(); }
    else if (ganchos.current?.tecla?.(e)) e.preventDefault();
    else if ((e.key === 'm' || e.key === 'M') && spreads.length) ir('mapa'); // M: com trecho selecionado, a parada passa o marca-texto (acima); sem seleção, é sempre o mapa
  };
  useEffect(() => {
    const f = (e: KeyboardEvent) => teclas.current(e);
    let t = 0;
    const remede = () => ganchos.current?.mede?.();
    const r = () => { clearTimeout(t); t = window.setTimeout(remede, 60); };
    document.addEventListener('keydown', f); addEventListener('resize', r);
    document.fonts?.ready?.then(remede).catch(() => {});
    return () => { document.removeEventListener('keydown', f); removeEventListener('resize', r); clearTimeout(t); };
  }, []);
  // ao trocar de página, o foco que ficou num botão da página antiga vai para o livro (as setas continuam valendo)
  useEffect(() => {
    if (noSumario || !topico) return;
    const a = document.activeElement;
    if (!a || a === document.body || !a.isConnected || a.closest('.lv-velha')) livroRef.current?.focus({ preventScroll: true });
  }, [chave, virando]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (noSumario) mainRef.current?.scrollTo(0, 0); }, [noSumario]);
  // a classe de janela baixa mudou as medidas das páginas: a página aberta refaz as suas
  useEffect(() => { ganchos.current?.mede?.(); }, [janelaBaixa, comMenu]);
  // o livro cobre a casca do site: enquanto ele está aberto, o menu e a barra de trás não recebem foco nem são lidos
  const pronto = !!info && dados !== undefined && !!ind && !!dados && topicos.length > 0 && !!parte;
  useEffect(() => {
    if (!pronto || comMenu) return;
    const els = [...document.querySelectorAll<HTMLElement>('.casca > .lado, .casca > a.sr, .casca > .principal > .topo, .casca > .tabs')].filter((e) => !e.hasAttribute('inert'));
    els.forEach((e) => e.setAttribute('inert', ''));
    // o logo do menu está coberto pelo livro: escondido, a abertura do site (ao recarregar) some em fade em vez de
    // voar até ele por cima da migalha
    const logo = document.querySelector<HTMLElement>('.casca > .lado [data-logo-alvo]'), antes = logo?.style.display;
    if (logo) logo.style.display = 'none';
    return () => { els.forEach((e) => e.removeAttribute('inert')); if (logo) logo.style.display = antes || ''; };
  }, [pronto, comMenu]);

  /* ---------- rotas que só redirecionam ---------- */
  if (!info) return <div className="conteudo vazio"><h3>Matéria não encontrada</h3><Link to="/materias" className="btn sec">Ver matérias</Link></div>;
  if (dados === undefined || !ind) return <div className="conteudo"><Carregando /></div>;
  if (!dados || !topicos.length) return <RevisaoGeralTela />;
  if (!parte) {
    // /m/mat/geral: o tópico pedido por ?t= (endereço antigo da revisão geral), onde o aluno parou, ou o sumário
    const t = qs.get('t');
    const id = t && existe(t) ? t : topicoInicial(est.livro, existe, ind.licoes || []);
    return <Navigate to={id ? rl(id) : rs} replace />;
  }
  if (!noSumario && !topico) return <Navigate to={rs} replace />;
  if (topico && comLicao.has(topico.id) && licao === undefined) return <div className="conteudo"><Carregando /></div>;

  const temLicao = !!(topico && licao && licao.id === topico.id && ctx);
  const iTop = topico ? topicos.indexOf(topico) : -1;
  const L_N = licao ? licao.blocos.length : 0;
  const papelDe = (saindo: boolean): Papel => ({ estado: saindo ? 'sai' : virada.saindo ? 'entra' : 'fixo', dir: virada.dir });
  const desenha = (s: Spread, opc: OpcAbre, chv: string) => (
    s.bloco ? <Parada key={chv} s={s} opc={opc} />
      : s.id === 'mapa' ? <Mapa key={chv} onZerou={zerou} />
        : s.id === 'confira' ? <Confira key={chv} n={L_N + 1} />
          : <Vespera key={chv} n={L_N + 2} existe={existe} />
  );
  const fitaAqui = !!sp?.bloco && fitaEm === sp.bloco.id;
  const nTop = topicos.length;
  const temResultados = resAberto && toks.length > 0 && !noSumario;
  const sumAchados = toks.length ? achTop : null;
  const voltaAoCapitulo = aberto ? rl(aberto.id) : rs;

  return (
    <div className={['lv', k(comMenu && 'com-menu', janelaBaixa && 'baixa')].filter(Boolean).join(' ')} onClick={(e) => { const al = e.target as HTMLElement; if (!al.closest('.lv-busca')) fechaRes(); if (pop && pop.modo === 'apagar' && !al.closest('.lv-pop,.lv-mt')) setPop(null); }}>
      <a className="sr" href="#lv-conteudo" onClick={(e) => { e.preventDefault(); mainRef.current?.focus(); }}>Ir para o conteúdo</a>
      <header className="lv-topo">
        <nav className="lv-trilha" aria-label="Você está em">
          {comMenu
            ? <Link to="/revisao" title="Voltar à aba Revisão">Revisão</Link>
            : <Link to="/revisao" className="lv-volta" title="Voltar à aba Revisão (Esc, no mapa)"><SetaE />Revisão</Link>}
          <IcoSep />
          <Link to={rs} className="lv-nome" title="Sumário do livro de Matemática">{info.nome}</Link>
          {aberto && <><IcoSep /><Link to={rl(aberto.id)} className="lv-fim" title={comLicao.has(aberto.id) ? 'Mapa do capítulo' : 'Abrir o tópico'}>{aberto.titulo}</Link></>}
        </nav>
        {/* com o menu do site à vista, a busca do livro fica recolhida num botão (a barra do site já tem a busca dela) */}
        {comMenu && !buscaAberta && !q.trim() ? (
          <button type="button" className="lv-bt lv-bt-busca" aria-keyshortcuts="/" onClick={() => { setBuscaAberta(true); setTimeout(() => buscaRef.current?.focus(), 0); }}>
            <svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="8.5" cy="8.5" r="5.5" /><path d="M13 13l4.5 4.5" /></svg>Buscar no livro<kbd aria-hidden="true">/</kbd>
          </button>
        ) : (
        <div className="lv-busca" role="search">
          <svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="8.5" cy="8.5" r="5.5" /><path d="M13 13l4.5 4.5" /></svg>
          <input ref={buscaRef} type="search" autoComplete="off" spellCheck={false} placeholder="Buscar: radiano, logaritmo, sen 150°" aria-label="Buscar na revisão de Matemática"
            role="combobox" aria-expanded={temResultados} aria-controls="lv-res" aria-autocomplete="list" value={q}
            onChange={(e) => { setQ(e.target.value); setResSel(-1); setResAberto(!noSumario && !!e.target.value.trim()); }}
            onFocus={() => { if (q.trim() && !noSumario) setResAberto(true); }} onBlur={() => { if (!q.trim()) setBuscaAberta(false); }} onKeyDown={teclaBusca} />
          <kbd aria-hidden="true">/</kbd>
          {temResultados && (
            <div id="lv-res" className="lv-res" role="listbox" aria-label="Resultados da busca" ref={resRef}>
              {(() => {
                let n = 0;
                const sel = (i: number) => (i === resSel ? true : undefined);
                const out = [];
                if (achPar.length && licao) {
                  out.push(<div className="lv-res-g" key="g1"><span className="lv-rt">Neste capítulo</span><small>{licao.titulo}</small></div>);
                  achPar.slice(0, 4).forEach((x) => { const i = n++; out.push(
                    <button key={'p' + x.i} className="lv-res-i" type="button" role="option" aria-selected={sel(i)} onClick={() => { fechaRes(); buscaRef.current?.blur(); abreAchado(x); }}>
                      <span className="lv-n">{x.i + 1}</span><b><Marcado t={x.b.titulo} toks={toks} /></b><small><Marcado t={x.trecho} toks={toks} /></small>
                    </button>); });
                }
                if (topsOrd.length) {
                  out.push(<div className="lv-res-g" key="g2"><span className="lv-rt">No livro de Matemática</span><small>{topsOrd.length}{topsOrd.length === 1 ? ' tópico' : ' tópicos'}</small></div>);
                  topsOrd.slice(0, 6).forEach((x) => { const i = n++; out.push(
                    <button key={'t' + x.t.id} className="lv-res-i" type="button" role="option" aria-selected={sel(i)} onClick={() => { fechaRes(); buscaRef.current?.blur(); nav(rl(x.t.id)); }}>
                      <span className="lv-n lv-capn" aria-hidden="true">{x.ci + 1}</span><b><Marcado t={x.t.titulo} toks={toks} /></b>
                      <small>Capítulo {x.ci + 1} · <Marcado t={x.c.capitulo} toks={toks} />{x.vias.length > 0 && <> · {x.vias.map((v, j) => <Fragment key={v}>{j > 0 && ', '}<Marcado t={v} toks={toks} /></Fragment>)}</>}</small>
                    </button>); });
                }
                if (!achPar.length && !topsOrd.length) out.push(<p className="lv-res-vazio" key="v">Nada com <b>{q.trim()}</b>. Tente outra palavra, como porcentagem, logaritmo ou radiano.</p>);
                const i = n++;
                out.push(<button key="pe" className="lv-res-pe" type="button" role="option" aria-selected={sel(i)} onClick={() => { fechaRes(); nav(rs); }}>{topsOrd.length > 6 ? `Ver os ${topsOrd.length} tópicos no sumário do livro` : 'Abrir o sumário do livro'}</button>);
                return out;
              })()}
            </div>
          )}
        </div>
        )}
        <div className="lv-ferr">
          {noSumario
            ? <Link className="lv-bt" to={voltaAoCapitulo}>Voltar ao capítulo</Link>
            : <Link className="lv-bt" to={rs}>Sumário do livro</Link>}
          {!comMenu && <button type="button" className="lv-bt lv-bt-tema" aria-label="Trocar entre tema de dia e de noite" onClick={() => defineTema(escuro ? 'claro' : 'escuro')}>{escuro ? 'Dia' : 'Noite'}</button>}
        </div>
      </header>

      <main id="lv-conteudo" className={k('main', noSumario && 'rola')} tabIndex={-1} ref={mainRef}>
        {!noSumario && topico && (
          <section className="lv-vLivro" aria-label={`Livro aberto no capítulo ${topico.titulo}`}>
            <div className="lv-mesa">
              <div className={k('livro', virando && 'virando')} tabIndex={-1} ref={livroRef} onPointerLeave={() => ganchos.current?.sairFoco?.()}>
                <div className="lv-capa-dura" aria-hidden="true" />
                <div className="lv-miolo" aria-hidden="true" />
                {temLicao ? (
                  <>
                    {virada.saindo && (
                      <Livro.Provider key={virada.saindo.chave} value={ctxParado.current || ctx}>
                        <PapelCtx.Provider value={papelDe(true)}>{desenha(virada.saindo.sp, virada.saindo.opc, virada.saindo.chave)}</PapelCtx.Provider>
                      </Livro.Provider>
                    )}
                    {/* a chave em cada página dupla faz a que sai continuar montada (com o passo onde o aluno estava) enquanto a folha vira */}
                    <Livro.Provider key={chave} value={ctx}>
                      <PapelCtx.Provider value={papelDe(false)}>{desenha(sp, opcAtual, chave)}</PapelCtx.Provider>
                    </Livro.Provider>
                  </>
                ) : (
                  <Resumo key={topico.id} m={m} t={topico} ant={topicos[iTop - 1] || null} prox={topicos[iTop + 1] || null}
                    lido={!!est.geral?.[topico.id]?.lido} marc={!!est.geral?.[topico.id]?.marc}
                    onLido={() => atualizaMateria(m, (x) => ({ ...x, geral: alternaLido(x.geral, topico.id) }))}
                    onMarc={() => atualizaMateria(m, (x) => ({ ...x, geral: alternaMarcado(x.geral, topico.id) }))} menu={comMenu} />
                )}
                <button type="button" className="lv-borda lv-borda-e" tabIndex={-1} aria-hidden="true" disabled={temLicao ? iSpread === 0 : iTop <= 0} onClick={() => passoPag(-1)}><SetaE /></button>
                <button type="button" className="lv-borda lv-borda-d" tabIndex={-1} aria-hidden="true" disabled={temLicao ? iSpread >= spreads.length - 1 : iTop >= nTop - 1} onClick={() => passoPag(1)}><Seta /></button>
                {temLicao && <div className={k('fita', fitaAqui && 'aqui', iSpread !== 0 && !fitaAqui && 'some')} aria-hidden="true"><span className="lv-fita-t">parei aqui</span></div>}
              </div>
              <nav className="lv-abas" aria-label="Páginas do capítulo">
                {temLicao ? spreads.map((s, i) => {
                  const e = s.bloco ? vista.est[s.bloco.id] : undefined;
                  return (
                    <Fragment key={s.id}>
                      {(i === 1 || i === spreads.length - 2) && <span className="lv-aba-sep" aria-hidden="true" />}
                      <button className={k('aba', !s.bloco && 'txt', e)} type="button" aria-label={(s.bloco ? `Parada ${s.n}: ` : '') + s.titulo} aria-current={i === iSpread ? 'true' : undefined} onClick={() => ir(s.id)}>
                        <span>{s.aba}</span><span className="lv-dica" aria-hidden="true">{s.titulo}</span>
                      </button>
                    </Fragment>
                  );
                }) : <button className="lv-aba lv-txt" type="button" aria-current="true" aria-label="Resumo do tópico"><span>Resumo</span></button>}
              </nav>
            </div>
          </section>
        )}

        {noSumario && (
          <section className="lv-vSumario" aria-labelledby="lv-sum-tit">
            <div className="lv-sum-cab">
              <h1 id="lv-sum-tit">Sumário do livro</h1>
              <div className="lv-sum-lado">
                <p className="lv-sum-conta" aria-live="polite">
                  {!toks.length ? <><b>{caps.length} capítulos</b> e <b>{nTop} tópicos</b>, na ordem do livro.</> : null}
                  {toks.length > 0 && (achTop.length > 0 || achPar.length > 0) && (() => {
                    const cs = new Set(achTop.map((x) => x.ci)).size;
                    return <><b>{achTop.length} {achTop.length === 1 ? 'tópico' : 'tópicos'}</b> em {cs} {cs === 1 ? 'capítulo' : 'capítulos'}{achPar.length > 0 && <> e <b>{achPar.length} {achPar.length === 1 ? 'parada' : 'paradas'}</b> do capítulo aberto</>}.</>;
                  })()}
                </p>
                {aberto && <Link className="lv-bt-2" to={voltaAoCapitulo}>Voltar ao capítulo aberto</Link>}
              </div>
            </div>
            {toks.length > 0 && achPar.length > 0 && licao && (
              <section className="lv-sum-dentro">
                <h2>Dentro de {licao.titulo}</h2>
                <ol>{achPar.map((x) => <li key={x.i}><button className="lv-top" type="button" onClick={() => abreAchado(x)}><span className="lv-num">{x.i + 1}</span><span className="lv-tt"><Marcado t={x.b.titulo} toks={toks} /></span></button></li>)}</ol>
              </section>
            )}
            <div className="lv-sum-cols">
              {caps.map((c, ci) => {
                const itens = c.topicos.map((t: TopicoGeral) => {
                  const a = sumAchados ? sumAchados.find((x) => x.t === t) : { vias: [] as string[] };
                  if (!a) return null;
                  const abre = t.id === aberto?.id, completa = comLicao.has(t.id);
                  return (
                    <li key={t.id}>
                      <Link className={k('top', abre && 'abre', completa && 'completa')} to={rl(t.id)}>
                        <span className="lv-tt"><Marcado t={t.titulo} toks={toks} /></span>
                        {(abre || completa) && <span className="lv-selo">{[completa && 'lição completa, em passos', abre && 'aberto agora'].filter(Boolean).join(' · ')}</span>}
                        {a.vias.length > 0 && <span className="lv-via">busca: {a.vias.map((v, j) => <Fragment key={v}>{j > 0 && ', '}<Marcado t={v} toks={toks} /></Fragment>)}</span>}
                      </Link>
                    </li>
                  );
                }).filter(Boolean);
                if (!itens.length) return null;
                return (
                  <section key={c.capitulo} className={k('cap', c.topicos.some((t) => t.id === aberto?.id) && 'abre')}>
                    <h2 className="lv-cap-t"><span className="lv-cap-n">{ci + 1}</span><span><Marcado t={c.capitulo} toks={toks} /></span></h2>
                    <ol>{itens}</ol>
                  </section>
                );
              })}
              {toks.length > 0 && !achTop.length && !achPar.length && <p className="lv-sum-vazio">Nenhum tópico com <b>{q.trim()}</b>. Tente outra palavra, como porcentagem, logaritmo ou radiano.</p>}
            </div>
          </section>
        )}
      </main>

      {duvida && licao && (
        <div className="lv-modal" onClick={(e) => { if (e.target === e.currentTarget) fechaDuvida(); }}
          onKeyDown={(e) => {
            if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); fechaDuvida(); return; }
            const its = [...(modalRef.current?.querySelectorAll<HTMLButtonElement>('button') || [])], i = its.indexOf(document.activeElement as HTMLButtonElement);
            if (e.key === 'Tab') { e.preventDefault(); its[(i + (e.shiftKey ? -1 : 1) + its.length) % its.length]?.focus(); }
            else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
              e.preventDefault(); e.stopPropagation();
              const dv = its.filter((b) => b.classList.contains('lv-dv')), j = dv.indexOf(document.activeElement as HTMLButtonElement);
              dv[(j + (e.key === 'ArrowDown' ? 1 : -1) + dv.length) % dv.length]?.focus();
            } else e.stopPropagation();
          }}>
          <div className="lv-cx-duvida" role="dialog" aria-modal="true" aria-labelledby="lv-duv-tit" ref={modalRef}>
            <div className="lv-cx-cab">
              <div><h2 id="lv-duv-tit">Qual é a sua dúvida?</h2><p>Escolha a pergunta mais parecida. O mapa acende o caminho até a resposta.</p></div>
              <button type="button" className="lv-bt" onClick={fechaDuvida}>Fechar</button>
            </div>
            <ol>{licao.blocos.map((b, i) => <li key={b.id}><button className="lv-dv" type="button" onClick={() => escolheDuvida(i)}><span className="lv-n">{i + 1}</span><span>{b.pergunta}</span><Seta /></button></li>)}</ol>
          </div>
        </div>
      )}
      {pop && (
        <div className={k('pop', pop.modo)} style={{ left: pop.x, top: pop.y }} onMouseDown={(e) => e.preventDefault()}>
          <button type="button" onClick={() => { const a = pop.acao; setPop(null); a(); }}>{pop.rotulo}</button>
        </div>
      )}
      {aviso && (
        <div className="lv-aviso" role="status" aria-live="polite" key={aviso.n}>
          <span>{aviso.texto}</span>
          {aviso.botao && <button type="button" onClick={() => { const a = aviso.acao; setAviso(null); a?.(); }}>{aviso.botao}</button>}
        </div>
      )}
      <p className="sr" aria-live="polite">{voz}</p>
    </div>
  );
}
