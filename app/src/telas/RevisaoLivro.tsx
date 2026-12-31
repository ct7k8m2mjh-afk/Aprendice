import { Link, Navigate, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Fragment, useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent as TeclaReact } from 'react';
import { materia as infoMateria } from '../dados/materias';
import { carregaFolhas, carregaLicao, useFolhas, useGeral, useIndiceRevisao, useLicao } from '../dados/revisao';
import { toleraErro, usePalavras } from '../dados/palavrasDeVerdade';
import type { MateriaId } from '../dados/tipos';
import { atualizaMateria, useEstado, useMateriaEstado } from '../estado/loja';
import { agrupaPorCapitulo, alternaLido, type Capitulo, type TopicoGeral } from '../logica/revisaoGeral';
import { textoFolha, type RegraFolha } from '../logica/folha';
import {
  abreParada, abreTopico, achaParadas, achaTopicos, apagaMarca, chaveMarca, fichasVespera, levaVespera, marcaLida, marcaTrecho, paginaParada, paradaDaPagina, realca, refazConfira, respondeConfira, rotaLivro, rotaSumario,
  lugarConfira, lugaresConfira, spreadsDaLicao, temLivro, tokens, tokensCertos, topicoInicial, vistaDaLicao, vocabularioDaLicao, vocabularioDosCapitulos, type AchadoParada, type Spread, type VistaLicao,
} from '../logica/revisaoLivro';
import { defineTema, usaTema } from '../ui/Casca';
import { Carregando, useTitulo } from '../ui/comum';
import { Confira } from '../ui/revisao-livro/Confira';
import { IcoSep, k, Livro, reduz, Seta, SetaE, useCobreCasca, type Ferr, type Ganchos, type LivroCtx, type PopMarca } from '../ui/revisao-livro/comum';
import { Mapa } from '../ui/revisao-livro/Mapa';
import { Parada } from '../ui/revisao-livro/Parada';
import { FolhaAbrindo, rotuloProximo, Topico, TopicoFalhou } from '../ui/revisao-livro/Topico';
import { RegraCurta, Vespera } from '../ui/revisao-livro/Vespera';
import { RevisaoGeralTela } from './RevisaoGeral';
import { MateriaInteiraTela } from './MateriaInteira';
import { agrupaEmAreas, areasDe, caminhoCurto, rotaMateria } from '../logica/materiaInteira';
import '../estilo/livro.css';
import '../estilo/folha.css';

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
 * REVISÃO EM LIVRO (Matemática; folhas organizadas aprovadas pelo dono em 22/12/2026, `rev-fichario-organizado`; o porquê em
 * docs/revisao-site/atelie/revisao-livro/fichario/ORGANIZACAO.md).
 * Rotas: /m/mat/geral (abre onde o aluno parou) · /m/mat/geral/<tópico> (?p=2: a segunda página dupla) ·
 * /m/mat/geral/M10.4 (mapa do capítulo; ?p=s2 abre a parada 2, ?p=confira, ?p=vespera; ?duvida=1 abre "Errei uma questão") ·
 * /m/mat/geral/sumario (?q=).
 * Tópico com lição (docs/revisao/mat/licoes/<id>.json): mapa, paradas, Confira e Folha de véspera. Os outros: as folhas de
 * docs/revisao/mat/folhas/<id>.json, com as mesmas partes. O progresso fica no estado do aluno (materias.mat.livro; o lido
 * dos tópicos continua em materias.mat.geral). A tela ocupa a janela inteira; a migalha "Revisão" volta ao site.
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
  const provas = useEstado().perfil?.provasAlvo;
  const curto = useMemo(() => caminhoCurto(dados, est.livro, provas || []), [dados, est.livro, provas]);
  const escuro = usaTema();

  const caps: Capitulo[] = useMemo(() => (dados ? agrupaPorCapitulo(dados.topicos) : []), [dados]);
  const topicos = useMemo(() => caps.flatMap((c) => c.topicos), [caps]);
  const porId = useMemo(() => new Map(topicos.map((t) => [t.id, t])), [topicos]);
  const ids = useMemo(() => topicos.map((t) => t.id), [topicos]);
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
  const idAberto = topico?.id || topicoInicial(est.livro, ids);
  const aberto = idAberto ? porId.get(idAberto) || null : null;
  const licao = useLicao(m, idAberto && comLicao.has(idAberto) ? idAberto : null);
  const folhas = useFolhas(m, topico && !comLicao.has(topico.id) ? topico.id : null);

  const [q, setQ] = useState(() => qs.get('q') || '');
  const [resAberto, setResAberto] = useState(false);
  const [resSel, setResSel] = useState(-1);
  const [duvida, setDuvida] = useState(false);
  const [aviso, setAviso] = useState<Aviso | null>(null);
  const [voz, setVoz] = useState('');
  const [pop, setPop] = useState<PopMarca | null>(null);
  const buscaRef = useRef<HTMLInputElement>(null), resRef = useRef<HTMLDivElement>(null), mainRef = useRef<HTMLDivElement>(null);
  const [vespAberta, setVespAberta] = useState(false);
  const btVespRef = useRef<HTMLButtonElement>(null);
  const ganchos = useRef<Ganchos | null>(null);
  const focoAntes = useRef<HTMLElement | null>(null), modalRef = useRef<HTMLDivElement>(null);

  const spreads: Spread[] = useMemo(() => (licao && topico && licao.id === topico.id ? spreadsDaLicao(licao) : []), [licao, topico]);
  const pUrl = qs.get('p') || 'mapa';
  const iSpread = spreads.length ? Math.max(0, spreads.findIndex((x) => x.id === pUrl)) : 0;
  const sp = spreads[iSpread];
  const vista: VistaLicao = useMemo(() => (licao ? vistaDaLicao(est.livro, licao) : { est: {}, lida: {}, parei: null, quiz: [], marcas: {}, origem: {}, soltas: {} }), [est.livro, licao]);

  useTitulo(noSumario ? 'Sumário do livro · Revisão de Matemática' : !topico ? 'Revisão de Matemática' : sp && sp.id !== 'mapa' ? `${sp.titulo} · ${topico.titulo} · Revisão de Matemática` : `${topico.titulo} · Revisão de Matemática`);

  /* ---------- a folha mostrada ---------- */
  const iFolha = folhas ? Math.max(0, Math.min(folhas.folhas.length - 1, (parseInt(pUrl, 10) || 1) - 1)) : 0;
  const chave = topico ? `${topico.id}|${sp ? sp.id : iFolha}` : '';
  /** palavras da busca que trouxeram o aluno até aqui: aparecem destacadas na folha */
  const marca = ((loc.state || {}) as { marca?: string[] }).marca;

  /* ---------- progresso: o último tópico aberto e a parada onde o aluno parou ---------- */
  useEffect(() => {
    if (!topico) return;
    const bloco = sp ? sp.bloco?.id : folhas ? 'p' + (iFolha + 1) : undefined; // tópico sem lição: a página dupla aberta
    atualizaMateria(m, (x) => {
      const novo = bloco ? abreParada(x.livro, topico.id, bloco) : abreTopico(x.livro, topico.id);
      return novo === x.livro ? x : { ...x, livro: novo };
    });
  }, [m, topico, sp, folhas, iFolha]);

  // os tópicos vizinhos já ficam prontos: virar a página não espera a internet
  useEffect(() => {
    if (!topico) return;
    const i = topicos.indexOf(topico);
    for (const v of [topicos[i + 1], topicos[i - 1]]) if (v) void (comLicao.has(v.id) ? carregaLicao(m, v.id) : carregaFolhas(m, v.id));
  }, [topico, topicos, comLicao, m]);

  /* ---------- navegação ---------- */
  const ir = useCallback((spread: string, toksAchados?: string[]) => {
    if (idAberto) nav(rl(idAberto, { p: spread }), { state: toksAchados ? { marca: toksAchados } : undefined });
  }, [rl, idAberto, nav]);
  /** Page Down e Page Up: a página dupla seguinte ou a anterior; nos tópicos, o tópico vizinho */
  const passoPag = useCallback((d: 1 | -1) => {
    if (!topico) return;
    if (spreads.length) { const n = Math.max(0, Math.min(spreads.length - 1, iSpread + d)); if (n !== iSpread) ir(spreads[n].id); return; }
    // com "Tenho pouco tempo", a página vizinha é de um capítulo aceso, como no botão do pé
    const i = topicos.indexOf(topico), serve = (x: TopicoGeral) => !curto || x.capitulo === topico.capitulo || curto.has(x.capitulo);
    const viz = d > 0 ? topicos.slice(i + 1).find(serve) : topicos.slice(0, i).reverse().find(serve);
    if (viz) nav(rl(viz.id));
  }, [topico, spreads, iSpread, ir, topicos, nav, rl, curto]);
  const avanca = (d: 1 | -1) => { if (ganchos.current?.avanca?.(d)) return; if (spreads.length) passoPag(d); };

  /* ---------- "Errei uma questão" ---------- */
  const abreDuvida = useCallback(() => { focoAntes.current = document.activeElement as HTMLElement | null; setDuvida(true); }, []);
  const fechaDuvida = () => { setDuvida(false); const f = focoAntes.current; if (f && f.isConnected) f.focus(); };
  const escolheDuvida = (i: number) => { setDuvida(false); ir('s' + (i + 1)); };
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
      levar: (ch) => {
        const entra = !vesp.has(ch), alvo = btVespRef.current?.querySelector('b');
        atualizaMateria(m, (x) => { const novo = levaVespera(x.livro, ch, entra); return novo === x.livro ? x : { ...x, livro: novo }; });
        if (entra && alvo && !reduz()) { alvo.classList.remove('lv-pula'); void (alvo as HTMLElement).offsetWidth; alvo.classList.add('lv-pula'); }
        setVoz(entra ? 'A regra desta página foi para a véspera.' : 'A regra desta página saiu da véspera.');
      },
    };
  }, [fichas, m]);
  // o que a lista da véspera mostra: a regra de cada parada ou tópico levado (as folhas chegam quando a lista abre)
  const [regras, setRegras] = useState<Record<string, { bloco: string; titulo: string; r: RegraFolha }[]>>({});
  useEffect(() => {
    if (!vespAberta) return;
    let vivo = true;
    const faltam = [...new Set(fichas.map((c) => c.split(':')[0]))].filter((id) => !(id in regras));
    const busca = (id: string) => (comLicao.has(id)
      ? carregaLicao(m, id).then((l) => (l?.blocos || []).map((b, i) => ({ bloco: b.id, titulo: `Parada ${i + 1} · ${textoFolha(b.titulo)}`, r: b.regra })))
      : carregaFolhas(m, id).then((f) => (f?.folhas || []).map((x) => ({ bloco: '', titulo: '', r: x.regra })))).then((xs) => [id, xs] as const);
    if (faltam.length) Promise.all(faltam.map(busca)).then((xs) => { if (vivo) setRegras((r) => ({ ...r, ...Object.fromEntries(xs) })); });
    return () => { vivo = false; };
  }, [vespAberta, fichas, regras, comLicao, m]);
  /** tom da área do capítulo nas abas (as 6 áreas do tabuleiro) */
  const areaDe = useMemo(() => {
    const defs = areasDe(m), mapa = new Map<string, number>();
    if (defs) agrupaEmAreas(caps, defs).areas.forEach((a, i) => a.casas.forEach((c) => c.capitulos.forEach((x) => mapa.set(x.capitulo, i + 1))));
    return (cap: string) => mapa.get(cap) || 3;
  }, [m, caps]);

  /* ---------- progresso do capítulo ---------- */
  const ctx: LivroCtx | null = useMemo(() => {
    if (!licao || !idAberto || !info) return null;
    const id = idAberto, prox = topicos[ids.indexOf(id) + 1];
    return {
      m, area: areaDe(licao.capitulo), licao, spreads: spreadsDaLicao(licao), vista, ir: (s) => ir(s), rotaParada: (i) => rl(id, { p: 's' + (i + 1) }), abreDuvida,
      marcaLida: (bloco) => atualizaMateria(m, (x) => { const novo = marcaLida(x.livro, id, bloco); return novo === x.livro ? x : { ...x, livro: novo }; }),
      responde: (i, j) => atualizaMateria(m, (x) => ({ ...x, livro: respondeConfira(x.livro, id, lugaresConfira(licao), lugarConfira(licao.confira[i], i), j) })),
      // a voz do leitor de tela ainda dizia a letra certa da última pergunta (31/12/2026)
      refaz: () => { atualizaMateria(m, (x) => ({ ...x, livro: refazConfira(x.livro, id, lugaresConfira(licao)) })); setVoz('Perguntas prontas para refazer.'); },
      marcaTexto: (bloco, pi, par, s, e) => atualizaMateria(m, (x) => ({ ...x, livro: marcaTrecho(x.livro, id, bloco, pi, par, s, e) })),
      // a marca mostrada pode ter vindo de outro parágrafo (o texto da lição mudou): apaga a que está salva
      apagaMarca: (bloco, pi, n) => { const o = vista.origem[chaveMarca(bloco, pi)]?.[n]; if (o) atualizaMateria(m, (x) => ({ ...x, livro: apagaMarca(x.livro, id, bloco, o.pi, o.n) })); },
      mostraPop: setPop, fala: setVoz, ganchos, ferr,
      rotaTopico: (t) => (porId.has(t) ? rl(t) : null), adiante: { rot: rotuloProximo(prox?.titulo, porId.get(id)!.titulo), ir: () => nav(prox ? rl(prox.id) : rs) },
    };
  }, [m, info, licao, idAberto, vista, ir, abreDuvida, ferr, areaDe, porId, rl, rs, nav, topicos, ids]);
  useEffect(() => { if (!aviso) return; const t = setTimeout(() => setAviso(null), aviso.botao ? 6500 : 2600); return () => clearTimeout(t); }, [aviso]);

  /* ---------- busca ---------- */
  // a palavra que não existe no livro nem na lição aberta vira a mais parecida ("bascara" acha Bhaskara; 30/12/2026)
  const vocs = useMemo(() => [vocabularioDosCapitulos(caps), ...(licao ? [vocabularioDaLicao(licao)] : [])], [caps, licao]);
  const palavras = usePalavras(!!q);
  const toks = useMemo(() => tokensCertos(tokens(q.trim()), vocs, toleraErro([palavras])), [q, vocs, palavras]);
  const achTop = useMemo(() => achaTopicos(caps, toks), [caps, toks]);
  const achPar: AchadoParada[] = useMemo(() => (licao ? achaParadas(licao, toks) : []), [licao, toks]);
  const topsOrd = useMemo(() => [...achTop].sort((a, b) => b.peso - a.peso || a.ci - b.ci), [achTop]);
  const abreAchado = (x: AchadoParada) => ir('s' + (x.i + 1), toks);
  const fechaRes = () => { setResAberto(false); setResSel(-1); };
  /** escolheu um resultado: a busca fecha e fica pronta para a próxima palavra */
  const escolheRes = () => { fechaRes(); setQ(''); buscaRef.current?.blur(); };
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
    // num campo, as teclas são do texto; no cursor de uma figura (role=slider), só as setas, o espaço, Home e End são dela
    const al = e.target as HTMLElement, emCampo = !!al.matches?.('input,textarea,select'), noCursor = !!al.matches?.('[role=slider]');
    if (e.key === '/' && !emCampo) {
      // o campo já está na tela: o foco vai na hora, para nenhuma letra digitada em seguida se perder
      e.preventDefault(); buscaRef.current?.focus(); buscaRef.current?.select();
      return;
    }
    if (e.key === 'Escape') {
      // Esc fecha primeiro o que estiver por cima (aviso, balão, lista da véspera); no mapa do capítulo (ou no resumo de um
      // tópico), sai do livro e volta para a aba Revisão. Num campo ou no cursor de uma figura, só tira o foco dele
      const tinha = !!aviso || !!pop || vespAberta;
      setAviso(null); setPop(null); setVespAberta(false);
      if (emCampo || noCursor) { al.blur(); return; }
      if (!tinha && !duvida && !noSumario && topico && (!spreads.length || sp?.id === 'mapa')) nav('/revisao');
      return;
    }
    if (noSumario || !topico || emCampo || duvida || (noCursor && /^(Arrow|Home|End| )/.test(e.key))) return;
    const emBotao = !!al.matches?.('button,a,[role=button],summary');
    if (e.key === 'ArrowRight') { e.preventDefault(); avanca(1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); avanca(-1); }
    else if (e.key === 'PageDown') { e.preventDefault(); passoPag(1); }
    else if (e.key === 'PageUp') { e.preventDefault(); passoPag(-1); }
    else if (e.key === 'Enter' && !emBotao && ganchos.current?.enter) { e.preventDefault(); ganchos.current.enter(); }
    else if (ganchos.current?.tecla?.(e)) e.preventDefault();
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
    const id = t && porId.has(t) ? t : topicoInicial(est.livro, ids);
    return <Navigate to={id ? rl(id, t ? {} : paginaParada(est.livro, id, licao?.id === id ? licao.blocos.map((b) => b.id) : undefined)) : rs} replace />;
  }
  if (!noSumario && !topico) return <Navigate to={rs} replace />;
  const abrindo = !!topico && (comLicao.has(topico.id) ? licao === undefined : folhas === undefined);

  const temLicao = !!(topico && licao && licao.id === topico.id && ctx);
  const desenha = (s: Spread) => (s.bloco ? <Parada key={s.id} s={s} marca={marca} /> : s.id === 'mapa' ? <Mapa key="mapa" /> : s.id === 'confira' ? <Confira key="confira" /> : <Vespera key="vespera" />);
  const nTop = topicos.length;
  /** o próximo tópico do livro; com "Tenho pouco tempo", o próximo de um capítulo aceso */
  const depoisDe = (t: TopicoGeral): TopicoGeral | null => topicos.slice(topicos.indexOf(t) + 1).find((x) => !curto || x.capitulo === t.capitulo || curto.has(x.capitulo)) || null;
  /** o próximo tópico que ainda falta em outro capítulo (dos acesos, com "Tenho pouco tempo") */
  const queFalta = (t: TopicoGeral): TopicoGeral | null => {
    const falta = (x: TopicoGeral) => x.capitulo !== t.capitulo && !est.geral?.[x.id]?.lido && (!curto || curto.has(x.capitulo)), i = topicos.indexOf(t);
    return topicos.slice(i + 1).find(falta) || topicos.slice(0, i).find(falta) || null;
  };
  /** acabou o capítulo: o tabuleiro mostra a casa completa e o peão anda até o próximo capítulo que ainda falta (a carta e o botão falam do mesmo) */
  const fimDoCapitulo = (t: TopicoGeral) => {
    const prox = queFalta(t);
    if (prox) atualizaMateria(m, (x) => ({ ...x, livro: abreTopico(x.livro, prox.id) }));
    nav(rotaMateria(m), { state: { acabou: t.capitulo } });
  };
  /** o botão do último capítulo do caminho: só diz "Terminar o livro" quando não falta mais nada */
  const rotuloFim = (t: TopicoGeral) => (queFalta(t) ? 'Capítulo que falta' : topicos.every((x) => x.capitulo === t.capitulo || est.geral?.[x.id]?.lido) ? 'Terminar o livro' : 'Voltar ao tabuleiro');
  /** uma linha da lista da véspera: o nome da parada (ou do tópico) e a regra dela */
  const fichaInfo = (ch: string): { rot: string; para: string; regras: RegraFolha[] } | null => {
    const [tid, bid = ''] = ch.split(':'), t = porId.get(tid), rs1 = (regras[tid] || []).filter((x) => x.bloco === bid);
    if (!t) return null;
    const i = bid ? (regras[tid] || []).findIndex((x) => x.bloco === bid) : -1;
    return { rot: rs1[0]?.titulo || t.titulo, para: rl(tid, i >= 0 ? { p: 's' + (i + 1) } : {}), regras: rs1.map((x) => x.r) };
  };
  const temResultados = resAberto && toks.length > 0 && !noSumario;
  const sumAchados = toks.length ? achTop : null;
  /** o tópico na página (ou parada) em que o aluno parou */
  const rlParado = (id: string) => rl(id, paginaParada(est.livro, id, licao?.id === id ? licao.blocos.map((b) => b.id) : undefined));
  const voltaAoCapitulo = aberto ? rlParado(aberto.id) : rs;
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
          {aberto && <><IcoSep /><Link to={temMateria ? rotaMateria(m) : rl(aberto.id)} className="lv-fim" title={temMateria ? `${aberto.capitulo}: ver no tabuleiro` : aberto.capitulo}>{aberto.capitulo}</Link></>}
        </nav>
        <div className="lv-busca" role="search">
          <svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="8.5" cy="8.5" r="5.5" /><path d="M13 13l4.5 4.5" /></svg>
          <input ref={buscaRef} type="search" autoComplete="off" spellCheck={false} placeholder="Buscar: radiano, logaritmo" aria-label="Buscar na revisão de Matemática"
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
                    <button key={'p' + x.i} className="lv-res-i" type="button" role="option" aria-selected={sel(i)} onClick={() => { escolheRes(); abreAchado(x); }}>
                      <span className="lv-n">{x.i + 1}</span><b><Marcado t={x.b.titulo} toks={toks} /></b><small><Marcado t={x.trecho} toks={toks} /></small>
                    </button>); });
                }
                if (topsOrd.length) {
                  out.push(<div className="lv-res-g" key="g2"><span className="lv-rt">No livro de Matemática</span><small>{topsOrd.length}{topsOrd.length === 1 ? ' tópico' : ' tópicos'}</small></div>);
                  topsOrd.slice(0, 6).forEach((x) => { const i = n++; out.push(
                    <button key={'t' + x.t.id} className="lv-res-i" type="button" role="option" aria-selected={sel(i)} onClick={() => { escolheRes(); nav(rl(x.t.id, paradaDaPagina(x.pag))); }}>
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
              aria-label={`Véspera: ${fichas.length} ${fichas.length === 1 ? 'regra que você levou' : 'regras que você levou'}`} onClick={() => setVespAberta((a) => !a)}>
              Véspera <b className={k(!fichas.length && 'zero')}>{fichas.length}</b>
            </button>
          )}
          <button type="button" className="lv-bt lv-bt-tema" aria-label="Trocar entre tema de dia e de noite" onClick={() => defineTema(escuro ? 'claro' : 'escuro')}>{escuro ? 'Dia' : 'Noite'}</button>
          {vespAberta && (
            <div className="lv-vesp-pop" id="lv-vesp-pop">
              <h3>Regras que você levou</h3>
              <p>Para a última leitura antes da prova.</p>
              {fichas.length ? (
                <ul>{fichas.map((ch) => { const f = fichaInfo(ch); return f && (
                  <li key={ch}><small><Link to={f.para}>{f.rot}</Link></small><div className="fo-mesa fo-mini">{f.regras.map((r, j) => <RegraCurta r={r} key={j} />)}</div>
                    <button type="button" onClick={() => atualizaMateria(m, (x) => ({ ...x, livro: levaVespera(x.livro, ch, false) }))}>Tirar</button></li>
                ); })}</ul>
              ) : <div className="lv-vazio">Nada aqui ainda. Use “Levar para a véspera” no pé de uma página.</div>}
            </div>
          )}
        </div>
      </header>

      {/* div, não <main>: a tela já fica dentro do <main id="principal"> da casca (uma região principal só para o leitor de tela) */}
      <div id="lv-conteudo" className={k('main', noSumario && 'rola')} tabIndex={-1} ref={mainRef}>
        {!noSumario && topico && (
          <section className="lv-vFich" aria-label={`Fichário aberto no capítulo ${topico.capitulo}`}>
            {temLicao
              ? <Livro.Provider value={ctx}>{desenha(sp)}</Livro.Provider>
              : abrindo ? <FolhaAbrindo t={topico} cap={caps.find((c) => c.topicos.includes(topico))?.topicos || [topico]} area={areaDe(topico.capitulo)} lidos={(id) => !!est.geral?.[id]?.lido} />
              : !folhas ? <TopicoFalhou titulo={topico.titulo} area={areaDe(topico.capitulo)} /> : (() => { const cap = caps.find((c) => c.topicos.includes(topico))?.topicos || [topico]; return (
                <Topico key={topico.id} t={topico} folhas={folhas} i={iFolha} cap={cap} area={areaDe(topico.capitulo)} proximo={depoisDe(topico)} fimDoCapitulo={temMateria ? () => fimDoCapitulo(topico) : undefined} rotuloFim={temMateria ? rotuloFim(topico) : undefined} ferr={ferr} ganchos={ganchos} marca={marca} lidos={(id) => !!est.geral?.[id]?.lido}
                  ir={(id) => nav(id ? rl(id) : rs)} irFolha={(i) => nav(rl(topico.id, i ? { p: String(i + 1) } : {}))}
                  aoLer={() => { if (!est.geral?.[topico.id]?.lido) atualizaMateria(m, (x) => ({ ...x, geral: alternaLido(x.geral, topico.id) })); }} />
              ); })()}
          </section>
        )}

        {noSumario && (
          <section className="lv-vSumario" aria-labelledby="lv-sum-tit">
            <div className="lv-sum-cab">
              <h1 id="lv-sum-tit">Sumário do livro</h1>
              <div className="lv-sum-lado">
                <p className="lv-sum-conta" aria-live="polite">
                  {!toks.length ? <><b>{caps.length} capítulos</b> e <b>{nTop} tópicos</b>, na ordem de estudo.</> : null}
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
                  const a = sumAchados ? sumAchados.find((x) => x.t === t) : { vias: [] as string[], pag: 0 };
                  if (!a) return null;
                  const abre = t.id === aberto?.id;
                  return (
                    <li key={t.id}>
                      <Link className={k('top', abre && 'abre')} to={abre && !a.pag ? voltaAoCapitulo : rl(t.id, paradaDaPagina(a.pag))}>
                        <span className="lv-tt"><Marcado t={t.titulo} toks={toks} /></span>
                        {abre && <span className="lv-selo">aberto agora</span>}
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
              <div><h2 id="lv-duv-tit">O que rever?</h2><p>Escolha a pergunta mais parecida com a sua dúvida. O livro abre na parada que responde.</p></div>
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
