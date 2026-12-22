import { Link, Navigate, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Fragment, useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent as TeclaReact } from 'react';
import { TextoMat } from '../ui/Formula';
import { materia as infoMateria } from '../dados/materias';
import { useGeral, useIndiceRevisao, useLicao } from '../dados/revisao';
import type { MateriaId } from '../dados/tipos';
import { atualizaMateria, useMateriaEstado } from '../estado/loja';
import { agrupaPorCapitulo, alternaLido, alternaMarcado, type Capitulo, type TopicoGeral } from '../logica/revisaoGeral';
import {
  abreParada, abreTopico, achaParadas, achaTopicos, apagaMarca, chaveMarca, fichasVespera, guardaPalpite, levaVespera, marcaLida, marcaTrecho, realca, refazConfira, respondeConfira, rotaLivro, rotaSumario,
  spreadsDaLicao, temLivro, textoPuro, tokens, topicoInicial, vistaDaLicao, type AchadoParada, type Spread, type VistaLicao,
} from '../logica/revisaoLivro';
import { defineTema, usaTema } from '../ui/Casca';
import { Carregando, useTitulo } from '../ui/comum';
import { Confira } from '../ui/revisao-livro/Confira';
import { IcoSep, k, Livro, reduz, Seta, SetaE, useCobreCasca, type Ganchos, type LivroCtx, type OpcAbre, type PopMarca } from '../ui/revisao-livro/comum';
import type { Ferr } from '../ui/revisao-livro/fichario/pecas';
import { Html, htmlLicao, htmlMao } from '../ui/revisao-livro/fichario/texto';
import { Mapa } from '../ui/revisao-livro/Mapa';
import { Parada } from '../ui/revisao-livro/Parada';
import { Resumo } from '../ui/revisao-livro/Resumo';
import { Vespera } from '../ui/revisao-livro/Vespera';
import { RevisaoGeralTela } from './RevisaoGeral';
import { MateriaInteiraTela } from './MateriaInteira';
import { agrupaEmAreas, areasDe, rotaMateria } from '../logica/materiaInteira';
import '../estilo/livro.css';
import '../estilo/fichario.css';

/** A revisão geral de cada matéria: Matemática abre no livro; as outras continuam na tela de tópicos, sem mudança. */
export function RevisaoGeralRota() {
  const { m, parte } = useParams() as { m: string; parte?: string };
  if (!temLivro(m)) return <RevisaoGeralTela />;
  return parte === 'materia' && areasDe(m) ? <MateriaInteiraTela /> : <RevisaoLivroTela />;
}

const Marcado = ({ t, toks }: { t: string; toks: string[] }) => <>{realca(t, toks).map((x, i) => (x.marca ? <mark key={i}>{x.t}</mark> : <Fragment key={i}>{x.t}</Fragment>))}</>;
const LIMITE_BAIXA = 720;

interface Aviso { texto: string; botao?: string; acao?: () => void; n: number }

/**
 * REVISÃO EM LIVRO (Matemática; estrutura aprovada pelo dono em 13/12/2026, "O livro com mapa e aula em passos"; desenho
 * do Fichário aprovado em 21/12/2026, com as regras R8 e R9: docs/revisao-site/atelie/revisao-livro/fichario/PLANO.md).
 * Rotas: /m/mat/geral (abre onde o aluno parou) · /m/mat/geral/<tópico> (mapa do capítulo; ?p=s2 abre a parada 2,
 * ?p=confira, ?p=vespera; &passo=3 ou &passo=tudo, e &f=B ou &f=C para a folha; ?duvida=1 abre "Errei uma questão") ·
 * /m/mat/geral/sumario (?q=).
 * Tópico com lição (docs/revisao/mat/licoes/<id>.json): mapa, paradas em passos, Confira e Folha de véspera.
 * Tópico sem lição: as duas folhas com o resumo da revisão geral. O progresso fica no estado do aluno
 * (materias.mat.livro; lido e marcado para rever continuam em materias.mat.geral).
 * A tela ocupa a janela inteira; a migalha "Revisão" volta ao site.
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

  const rl = useCallback((t: string, o: Parameters<typeof rotaLivro>[2] = {}) => rotaLivro(m, t, o), [m]);
  const rs = rotaSumario(m);
  // janela baixa (até 720 px de altura, como o protótipo): cabeçalhos compactos (classe lv-baixa)
  const [janelaBaixa, setJanelaBaixa] = useState(() => typeof innerHeight === 'number' && innerHeight <= LIMITE_BAIXA);
  useEffect(() => {
    const f = () => setJanelaBaixa(innerHeight <= LIMITE_BAIXA);
    f(); addEventListener('resize', f);
    return () => removeEventListener('resize', f);
  }, []);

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
  const buscaRef = useRef<HTMLInputElement>(null), resRef = useRef<HTMLDivElement>(null), mainRef = useRef<HTMLDivElement>(null);
  const [vespAberta, setVespAberta] = useState(false);
  const btVespRef = useRef<HTMLButtonElement>(null);
  const ganchos = useRef<Ganchos | null>(null);
  const focoAntes = useRef<HTMLElement | null>(null), modalRef = useRef<HTMLDivElement>(null);

  const spreads: Spread[] = useMemo(() => (licao && topico && licao.id === topico.id ? spreadsDaLicao(licao) : []), [licao, topico]);
  const pUrl = qs.get('p') || 'mapa';
  const iSpread = spreads.length ? Math.max(0, spreads.findIndex((x) => x.id === pUrl)) : 0;
  const sp = spreads[iSpread];
  const vista: VistaLicao = useMemo(() => (licao ? vistaDaLicao(est.livro, licao) : { est: {}, lida: {}, parei: null, pareiPasso: 0, quiz: [], marcas: {}, origem: {}, palpites: {} }), [est.livro, licao]);

  useTitulo(noSumario ? 'Sumário do livro · Revisão de Matemática' : !topico ? 'Revisão de Matemática' : sp && sp.id !== 'mapa' ? `${sp.titulo} · ${topico.titulo} · Revisão de Matemática` : `${topico.titulo} · Revisão de Matemática`);

  /* ---------- a folha mostrada ---------- */
  const passoUrl = qs.get('passo'), folhaUrl = qs.get('f');
  const chave = topico ? `${topico.id}|${sp ? sp.id : 'resumo'}|${passoUrl || ''}|${folhaUrl || ''}|${(loc.state as { n?: number } | null)?.n || ''}` : '';
  const opcAtual: OpcAbre = useMemo(() => {
    const st = (loc.state || {}) as OpcAbre;
    return { ...(passoUrl === 'tudo' ? { tudo: true } : passoUrl && /^\d+$/.test(passoUrl) ? { passo: +passoUrl } : {}), ...(folhaUrl ? { folha: folhaUrl } : {}), ...(st.onde ? { onde: st.onde } : {}), ...(st.marca ? { marca: st.marca } : {}) };
  }, [chave]); // eslint-disable-line react-hooks/exhaustive-deps

  /* ---------- progresso: o último tópico aberto e a parada onde o aluno parou ---------- */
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
  const avanca = (d: 1 | -1) => { if (ganchos.current?.avanca?.(d)) return; if (spreads.length) passoPag(d); };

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

  /* ---------- as fichas da Folha de véspera e os tópicos de antes ---------- */
  const fichas = useMemo(() => fichasVespera(est.livro), [est.livro]);
  const ferr: Ferr = useMemo(() => {
    const vesp = new Set(fichas);
    return {
      vesp,
      topico: (id) => { const t = porId.get(id); return t ? { titulo: t.titulo, pontos: t.pontos } : null; },
      levar: (ch, bt) => {
        const entra = !vesp.has(ch), ficha = bt.closest<HTMLElement>('.lv-ficha'), alvo = btVespRef.current?.querySelector('b');
        atualizaMateria(m, (x) => { const novo = levaVespera(x.livro, ch, entra); return novo === x.livro ? x : { ...x, livro: novo }; });
        // a ficha "vai" para o contador do topo (com "reduzir movimento", só o aviso)
        if (entra && ficha && alvo && !reduz()) {
          ficha.classList.remove('lv-vai'); void ficha.offsetWidth; ficha.classList.add('lv-vai');
          const a = ficha.getBoundingClientRect(), z = alvo.getBoundingClientRect(), g = document.createElement('div');
          g.className = 'lv-voa'; g.style.cssText = `left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px;transform-origin:0 0`;
          (mainRef.current?.parentElement || document.body).appendChild(g);
          requestAnimationFrame(() => { g.style.transform = `translate(${z.left - a.left}px,${z.top - a.top}px) scale(${z.width / a.width},${z.height / a.height})`; g.style.opacity = '.2'; });
          setTimeout(() => { g.remove(); alvo.classList.remove('lv-pula'); void (alvo as HTMLElement).offsetWidth; alvo.classList.add('lv-pula'); }, 620);
        }
        setAviso({ texto: entra ? 'A ficha foi para a Folha de véspera.' : 'A ficha saiu da Folha de véspera.', n: Date.now() });
      },
    };
  }, [fichas, porId, m]);
  /** tom da área do capítulo nas abas (as 6 áreas do tabuleiro) */
  const areaDe = useMemo(() => {
    const defs = areasDe(m), mapa = new Map<string, number>();
    if (defs) agrupaEmAreas(caps, defs).areas.forEach((a, i) => a.casas.forEach((c) => c.capitulos.forEach((x) => mapa.set(x.capitulo, i + 1))));
    return (cap: string) => mapa.get(cap) || 3;
  }, [m, caps]);

  /* ---------- progresso do capítulo ---------- */
  // o passo onde o aluno estava em cada parada (enquanto o livro está aberto): voltar do mapa reabre ali
  const passos = useRef<Record<string, number>>({});
  const ctx: LivroCtx | null = useMemo(() => {
    if (!licao || !idAberto || !info) return null;
    const id = idAberto;
    return {
      m, materia: info.nome, area: areaDe(licao.capitulo), licao, spreads: spreadsDaLicao(licao), vista, rota, reler,
      defineRota: (r) => setRotas((a) => ({ id, rota: r, reler: a.id === id ? a.reler : null })),
      defineReler: (b) => setRotas((a) => ({ id, rota: a.id === id ? a.rota : null, reler: b })),
      ir, abreDuvida,
      marcaLida: (bloco) => atualizaMateria(m, (x) => { const novo = marcaLida(x.livro, id, bloco); return novo === x.livro ? x : { ...x, livro: novo }; }),
      responde: (i, j) => atualizaMateria(m, (x) => ({ ...x, livro: respondeConfira(x.livro, id, licao.confira.length, i, j) })),
      refaz: () => atualizaMateria(m, (x) => ({ ...x, livro: refazConfira(x.livro, id, licao.confira.length) })),
      marcaTexto: (bloco, pi, par, s, e) => atualizaMateria(m, (x) => ({ ...x, livro: marcaTrecho(x.livro, id, bloco, pi, par, s, e) })),
      // a marca mostrada pode ter vindo de outro parágrafo (o texto da lição mudou): apaga a que está salva
      apagaMarca: (bloco, pi, n) => { const o = vista.origem[chaveMarca(bloco, pi)]?.[n]; if (o) atualizaMateria(m, (x) => ({ ...x, livro: apagaMarca(x.livro, id, bloco, o.pi, o.n) })); },
      guardaPasso: (bloco, p) => {
        passos.current[id + '|' + bloco] = p;
        atualizaMateria(m, (x) => { const novo = abreParada(x.livro, id, bloco, Date.now(), p); return novo === x.livro ? x : { ...x, livro: novo }; });
      },
      passoDe: (bloco) => passos.current[id + '|' + bloco] ?? (vista.parei === bloco ? vista.pareiPasso : 0),
      guardaPalpite: (bloco, texto) => atualizaMateria(m, (x) => { const novo = guardaPalpite(x.livro, id, bloco, texto); return novo === x.livro ? x : { ...x, livro: novo }; }),
      mostraPop: setPop,
      fala: setVoz, ganchos, ferr,
      rotaTopico: (t) => (porId.has(t) ? rl(t) : null),
    };
  }, [m, info, licao, idAberto, vista, rota, reler, ir, abreDuvida, ferr, areaDe, porId, rl]);
  useEffect(() => { if (!aviso) return; const t = setTimeout(() => setAviso(null), aviso.botao ? 6500 : 2600); return () => clearTimeout(t); }, [aviso]);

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

  // ao mudar de página, a lista de resultados, o balão do marca-texto e a lista da véspera fecham
  useEffect(() => { setResAberto(false); setResSel(-1); setPop(null); setVespAberta(false); }, [loc.key]);

  /* ---------- teclado e janela ---------- */
  const teclas = useRef<(e: KeyboardEvent) => void>(() => {});
  teclas.current = (e: KeyboardEvent) => {
    if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
    const al = e.target as HTMLElement, emCampo = !!al.matches?.('input,textarea,select,[role=slider]');
    if (e.key === '/' && !emCampo) {
      // o campo já está na tela: o foco vai na hora, para nenhuma letra digitada em seguida se perder
      e.preventDefault(); buscaRef.current?.focus(); buscaRef.current?.select();
      return;
    }
    if (e.key === 'Escape') {
      // Esc fecha primeiro o que estiver por cima (aviso, balão, lista da véspera); no mapa do capítulo (ou no resumo de um
      // tópico), sai do livro e volta para a aba Revisão. Num campo, só tira o foco dele
      const tinha = !!aviso || !!pop || vespAberta;
      setAviso(null); setPop(null); setVespAberta(false);
      if (emCampo) { al.blur(); return; }
      if (!tinha && !duvida && !noSumario && topico && (!spreads.length || sp?.id === 'mapa')) nav('/revisao');
      return;
    }
    if (noSumario || !topico || emCampo || duvida) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      // folha que rola por dentro (janela muito baixa): as setas para baixo e para cima rolam a folha, uma pauta por vez
      const d = e.key === 'ArrowDown' ? 1 : -1;
      const pode = (x: HTMLElement) => (d > 0 ? x.scrollTop + x.clientHeight < x.scrollHeight - 1 : x.scrollTop > 0);
      const rolam = [...(mainRef.current?.querySelectorAll<HTMLElement>('.lv-folha.lv-rolando > .lv-rola') || [])];
      const alvo = rolam.find((x) => x.contains(al)) || rolam.find(pode);
      if (alvo) { e.preventDefault(); alvo.scrollBy({ top: d * 64, behavior: reduz() ? 'auto' : 'smooth' }); }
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
    document.addEventListener('keydown', f);
    return () => document.removeEventListener('keydown', f);
  }, []);
  // ao trocar de folha, o foco que ficou num botão da folha antiga vai para o livro (as setas continuam valendo)
  useEffect(() => {
    if (noSumario || !topico) return;
    const a = document.activeElement;
    if (!a || a === document.body || !a.isConnected) mainRef.current?.focus({ preventScroll: true });
  }, [chave]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (noSumario) mainRef.current?.scrollTo(0, 0); }, [noSumario]);
  // o livro cobre a casca do site: enquanto ele está aberto, o menu e a barra de trás não recebem foco nem são lidos
  const pronto = !!info && dados !== undefined && !!ind && !!dados && topicos.length > 0 && !!parte;
  useCobreCasca(pronto);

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
  const desenha = (s: Spread, opc: OpcAbre, chv: string) => (
    s.bloco ? <Parada key={chv} s={s} opc={opc} />
      : s.id === 'mapa' ? <Mapa key={chv} />
        : s.id === 'confira' ? <Confira key={chv} />
          : <Vespera key={chv} />
  );
  const nTop = topicos.length;
  /** a ficha da véspera pelo que ela mostra: a fórmula e o "Guarde" da parada, ou o "Cuidado" do tópico */
  const fichaInfo = (ch: string) => {
    const c = ch.indexOf(':'), tid = c < 0 ? ch : ch.slice(0, c), bid = c < 0 ? '' : ch.slice(c + 1), t = porId.get(tid);
    if (!t) return null;
    if (!bid) return { rot: `${t.titulo} · cuidado`, corpo: <span className="lv-v-g"><TextoMat t={t.pegadinha} /></span>, para: rl(tid) };
    const i = licao && licao.id === tid ? licao.blocos.findIndex((b) => b.id === bid) : -1, b = i >= 0 ? licao!.blocos[i] : null;
    if (!b) return { rot: t.titulo, corpo: null, para: rl(tid) };
    return { rot: `Parada ${i + 1} · ${textoPuro(b.titulo)}`, para: rl(tid, { p: 's' + (i + 1) }),
      corpo: <>{b.formula && <Html c="lv-v-f" h={htmlMao(b.formula)} />}<Html c="lv-v-g" h={htmlLicao(b.guarde)} /></> };
  };
  const temResultados = resAberto && toks.length > 0 && !noSumario;
  const sumAchados = toks.length ? achTop : null;
  const voltaAoCapitulo = aberto ? rl(aberto.id) : rs;
  const temMateria = !!areasDe(m);

  return (
    // key: a raiz nasce nova na tela inteira, em vez de reaproveitar o <div className="conteudo"> do "Carregando", que
    // fica na coluna do site (o salto da coluna para a janela inteira dava CLS de 0,18 no Lighthouse)
    <div key="lv" className={['lv', k(janelaBaixa && 'baixa')].filter(Boolean).join(' ')} onClick={(e) => { const al = e.target as HTMLElement; if (!al.closest('.lv-busca')) fechaRes(); if (pop && pop.modo === 'apagar' && !al.closest('.lv-pop,.lv-mt')) setPop(null); if (vespAberta && !al.closest('.lv-vesp-pop,.lv-bt-vesp')) setVespAberta(false); }}>
      <a className="sr" href="#lv-conteudo" onClick={(e) => { e.preventDefault(); mainRef.current?.focus(); }}>Ir para o conteúdo</a>
      <header className="lv-topo">
        <nav className="lv-trilha" aria-label="Você está em">
          <Link to="/revisao" className="lv-volta" title="Voltar à aba Revisão (Esc, no mapa)"><SetaE />Revisão</Link>
          <IcoSep />
          <Link to={rs} className="lv-nome" title="Sumário do livro de Matemática">{info.nome}</Link>
          {aberto && <><IcoSep /><Link to={rl(aberto.id)} className="lv-fim" title={comLicao.has(aberto.id) ? 'Mapa do capítulo' : 'Abrir o tópico'}>{aberto.titulo}</Link></>}
        </nav>
        <div className="lv-busca" role="search">
          <svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="8.5" cy="8.5" r="5.5" /><path d="M13 13l4.5 4.5" /></svg>
          <input ref={buscaRef} type="search" autoComplete="off" spellCheck={false} placeholder="Buscar: radiano, logaritmo, sen 150°" aria-label="Buscar na revisão de Matemática"
            role="combobox" aria-expanded={temResultados} aria-controls="lv-res" aria-autocomplete="list" value={q}
            onChange={(e) => { setQ(e.target.value); setResSel(-1); setResAberto(!noSumario && !!e.target.value.trim()); }}
            onFocus={() => { if (q.trim() && !noSumario) setResAberto(true); }} onKeyDown={teclaBusca} />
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
        <div className="lv-ferr">
          {/* acesso discreto à matéria inteira (tabuleiro): só na entrada de cada capítulo (mapa ou resumo) e no sumário */}
          {temMateria && (noSumario || !spreads.length || sp?.id === 'mapa') && <Link className="lv-bt" to={rotaMateria(m)}>A matéria inteira</Link>}
          {noSumario
            ? <Link className="lv-bt" to={voltaAoCapitulo}>Voltar ao capítulo</Link>
            : <Link className="lv-bt" to={rs}>Sumário do livro</Link>}
          {!noSumario && (
            <button type="button" className="lv-bt lv-bt-vesp" ref={btVespRef} aria-expanded={vespAberta} aria-controls="lv-vesp-pop"
              aria-label={`Fichas da Folha de véspera: ${fichas.length} ${fichas.length === 1 ? 'ficha' : 'fichas'}`} onClick={() => setVespAberta((a) => !a)}>
              Véspera <b className={k(!fichas.length && 'zero')}>{fichas.length}</b>
            </button>
          )}
          <button type="button" className="lv-bt lv-bt-tema" aria-label="Trocar entre tema de dia e de noite" onClick={() => defineTema(escuro ? 'claro' : 'escuro')}>{escuro ? 'Dia' : 'Noite'}</button>
          {vespAberta && (
            <div className="lv-vesp-pop" id="lv-vesp-pop">
              <h3>Folha de véspera</h3>
              <p>As fichas que você escolheu para a última leitura antes da prova.</p>
              {fichas.length ? (
                <ul>{fichas.map((ch) => { const f = fichaInfo(ch); return f && (
                  <li key={ch}><small><Link to={f.para}>{f.rot}</Link></small>{f.corpo}
                    <button type="button" onClick={() => atualizaMateria(m, (x) => ({ ...x, livro: levaVespera(x.livro, ch, false) }))}>Tirar</button></li>
                ); })}</ul>
              ) : <div className="lv-vazio">Nenhuma ficha ainda. Use "Levar para a véspera" numa ficha.</div>}
            </div>
          )}
        </div>
      </header>

      {/* div, não <main>: a tela já fica dentro do <main id="principal"> da casca (uma região principal só para o leitor de tela) */}
      <div id="lv-conteudo" className={k('main', noSumario && 'rola')} tabIndex={-1} ref={mainRef}>
        {!noSumario && topico && (
          <section className="lv-vFich" aria-label={`Fichário aberto no capítulo ${topico.titulo}`}>
            {temLicao
              ? <Livro.Provider value={ctx}>{desenha(sp, opcAtual, chave)}</Livro.Provider>
              : (() => { const ic = caps.findIndex((c) => c.topicos.includes(topico)), cap = caps[ic]?.topicos || [topico], viz = caps[ic + 1] || caps[ic - 1]; return (
                <Resumo key={topico.id} m={m} materia={info.nome} area={areaDe(topico.capitulo)} t={topico} cap={cap} outros={viz ? { rotulo: `${caps[ic + 1] ? 'Próximo capítulo' : 'Capítulo anterior'}: ${viz.capitulo}`, topicos: viz.topicos } : null} ferr={ferr} aoAbrir={(id) => nav(rl(id))}
                  lido={!!est.geral?.[topico.id]?.lido} marc={!!est.geral?.[topico.id]?.marc}
                  onLido={() => atualizaMateria(m, (x) => ({ ...x, geral: alternaLido(x.geral, topico.id) }))}
                  onMarc={() => atualizaMateria(m, (x) => ({ ...x, geral: alternaMarcado(x.geral, topico.id) }))} />
              ); })()}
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
      </div>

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
