import { Fragment, forwardRef, memo, useCallback, useEffect, useImperativeHandle, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type MouseEvent, type PointerEvent } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import type { MapaBrasil } from '../../dados/mapaBrasil';
import type { SimuladoAndamento, SimuladoFeito } from '../../estado/tipos';
import { atualiza } from '../../estado/loja';
import { retomaSimulado } from '../../logica/simuladosAndamento';
import type { ParteEnem } from '../../logica/simulados';
import {
  BRASIL, MATERIA_DA_REGIAO, REGIAO_DA_UF, agrupa, ancora, areaLivre, atalhosDoAluno, avisoDaBusca, avisoSemProva, camDoNivel, chaveGrupo, contem, destinoDoCartao, dicaDoMapa,
  escolhaDe, estadosComProva, naRegiao, naTela, nivelDaProva, nivelDeVolta, nivelDoToque, porEstado, projeta, quantosVestibulares, sugestoes, trilhaDoNivel, voltaPara,
  type Camera, type EscolhaSalva, type Grupo, type Instituicao, type Nivel, type Palco,
} from '../../logica/mapaProvas';
import { Icone } from '../Icone';
import { CartaoMapa } from './CartaoMapa';

/** altura do relevo do mapa, em pixels da tela */
const RELEVO = 6;
/** duração do voo do mapa, em ms */
const TEMPO = 900;
/** onde o rótulo fica em relação ao ponto: em cima, embaixo, à direita, à esquerda */
const POS: Record<Grupo['pos'], string> = { c: 'translate(-50%, -100%) translateY(-7px)', b: 'translate(-50%, 7px)', d: 'translate(12px, -50%)', e: 'translate(-100%, -50%) translateX(-12px)' };
/** onde ficam guardadas, na aba do navegador, as trocas de ano, prova e parte de cada cartão: sobrevivem a ir e voltar */
const CHAVE_ESCOLHAS = 'ap-sim-mapa';
/** o painel "Estados com prova" fica a esta distância do cartão da busca e do pé do palco, em pixels */
const VAO_PAINEL = 12;
const suave = (t: number) => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const classeDaUf = (uf: string) => 'm-' + MATERIA_DA_REGIAO[REGIAO_DA_UF[uf] || 'SE'];

/** Os contornos dos estados (os caminhos são grandes): só redesenha quando muda o estado aberto ou o que está sob o mouse. */
const Estados = memo(function Estados({ mapa, comProva, aberto, sobre, base }: { mapa: MapaBrasil; comProva: Record<string, unknown>; aberto: string | null; sobre: string | null; base: boolean }) {
  // quem tem prova é desenhado por cima
  const ufs = useMemo(() => Object.keys(mapa.uf).sort((a, b) => (comProva[a] ? 1 : 0) - (comProva[b] ? 1 : 0)), [mapa, comProva]);
  return <>{ufs.map((u) => (
    <path key={u} className={`${base ? 'sbr-ufb' : 'sbr-uf'} ${classeDaUf(u)}${comProva[u] ? ' tem' : ''}${u === aberto ? ' sel' : ''}${u === sobre && comProva[u] ? ' sobe' : ''}`} data-uf={u} d={mapa.uf[u].d} />
  ))}</>;
});

/**
 * O palco do mapa (pedido do Aaron, 24/12/2026): o mapa do Brasil com um selo em cada estado que tem prova, os pontos
 * das cidades dentro do estado, a trilha Brasil › estado › cidade, a dica do pé e o cartão com a busca e a prova
 * escolhida. Toque no estado: o mapa voa até ele. Toque no ponto: a prova abre no cartão, com o ano e o botão de começar
 * (que leva à tela de preparo do simulado) ou de continuar (que retoma o simulado parado).
 * No endereço ficam a prova, o ano e a busca (?prova=&ano=&q=), para o Voltar do navegador devolver o mesmo cartão.
 * Embaixo do cartão, no Brasil inteiro e sem busca, o painel "Estados com prova" (rodada 39): os estados por região;
 * some quando há estado, prova, lugar ou busca abertos.
 */
export interface MapaProvasApi {
  /** volta ao Brasil inteiro, sobe a tela até o mapa e põe o cursor na busca ("Escolher uma prova", em "Meus resultados") */
  irParaBusca: () => void;
}
interface MapaProvasProps { mapa: MapaBrasil; lista: Instituicao[]; feitos: SimuladoFeito[]; andamentos: SimuladoAndamento[] }
export const MapaProvas = forwardRef<MapaProvasApi, MapaProvasProps>(function MapaProvas({ mapa, lista, feitos, andamentos }, ref) {
  const nav = useNavigate();
  const [qs, setQs] = useSearchParams();
  const [nivel, setNivel] = useState<Nivel>(BRASIL);
  const [busca, setBusca] = useState(() => qs.get('q') || '');
  const [aviso, setAviso] = useState('');
  const [sobre, setSobre] = useState<string | null>(null);
  const [dim, setDim] = useState<Palco | null>(null);
  const [sel, setSel] = useState<Record<string, EscolhaSalva>>(() => { try { return (JSON.parse(sessionStorage.getItem(CHAVE_ESCOLHAS) || 'null') as Record<string, EscolhaSalva> | null) || {}; } catch { return {}; } });
  useEffect(() => { try { sessionStorage.setItem(CHAVE_ESCOLHAS, JSON.stringify(sel)); } catch { /* sem armazenamento */ } }, [sel]);

  const palco = useRef<HTMLElement>(null), svg = useRef<SVGSVGElement>(null), gBase = useRef<SVGGElement>(null), gTopo = useRef<SVGGElement>(null), gGrade = useRef<SVGGElement>(null), gFina = useRef<SVGGElement>(null);
  const camada = useRef<HTMLDivElement>(null), cartao = useRef<HTMLElement>(null), corpo = useRef<HTMLDivElement>(null), campo = useRef<HTMLInputElement>(null), rotulo = useRef<HTMLParagraphElement>(null), titulo = useRef<HTMLHeadingElement>(null);
  const painel = useRef<HTMLElement>(null);
  const cam = useRef<Camera>({ s: 1, cx: mapa.w / 2, cy: mapa.h / 2 });
  const voo = useRef(0), relAviso = useRef(0), dimDaCam = useRef<Palco | null>(null), mouse = useRef<{ x: number; y: number } | null>(null);
  /** o que ganha o foco depois de redesenhar: a chave data-k de um botão, ou uma função que acha o elemento */
  const foco = useRef<string | (() => HTMLElement | null | undefined) | null>(null);
  /** o foco foi pedido para o primeiro ponto do estado: se o voo esconder o ponto na hora, o pedido é refeito quando o voo acaba */
  const pedePino = useRef(false);
  /** o ponto que estava com o foco quando o palco mudou de tamanho (a chave data-k dele) */
  const pinoNoResize = useRef<string | null>(null);
  /** há um estado levantado (mouse, teclado ou dedo): só ele usa a escala do mapa (--sbr-s) no meio do voo */
  const temSobe = useRef(false);
  /** a prova e o ano que esta tela escreveu no endereço por último: o que chegar diferente veio de fora (link, Voltar) */
  const escrito = useRef<{ prova: string | null; ano: string | null }>({ prova: null, ano: null });

  const doUf = useMemo(() => porEstado(lista), [lista]);
  const porId = useMemo(() => new Map(lista.map((o) => [o.id, o])), [lista]);
  const atalhos = useMemo(() => atalhosDoAluno(lista), [lista]);
  const alvo = useMemo(() => (dim ? camDoNivel(nivel, mapa, dim) : null), [nivel.uf, nivel.zona, dim, mapa]); // eslint-disable-line react-hooks/exhaustive-deps
  const grupos = useMemo(() => (nivel.uf && alvo ? agrupa(doUf[nivel.uf] || [], alvo.s) : []), [nivel.uf, alvo, doUf]);
  const prova = nivel.prova ? porId.get(nivel.prova) || null : null;
  const nacional = !!prova && !prova.uf;
  const escolha = useMemo(() => (prova ? escolhaDe(prova, sel[prova.id], feitos, andamentos) : null), [prova, sel, feitos, andamentos]);
  const sug = useMemo(() => sugestoes(busca, lista, mapa), [busca, lista, mapa]);
  const semProva = useMemo(() => (sug && !sug.linhas.length ? avisoDaBusca(busca, lista, mapa) : ''), [sug, busca, lista, mapa]);
  const porRegiao = useMemo(() => estadosComProva(lista), [lista]);
  // o painel "Estados com prova" só aparece no Brasil inteiro, sem busca aberta
  const comPainel = !nivel.uf && !nivel.prova && !nivel.lugar && !busca.trim();
  const trilha = trilhaDoNivel(nivel, mapa, lista);
  const voando = () => palco.current?.dataset.voando === '1';
  const dica = aviso || dicaDoMapa(nivel, nacional);

  /* ---------- a grade de paralelos e meridianos ---------- */
  const grades = useMemo(() => {
    // de 5 em 5 graus, atrás da terra: dá profundidade quando o mapa anda
    let g = '';
    for (let lon = -130; lon <= 20; lon += 5) { const [x] = projeta(mapa, [0, lon]); g += `M${x.toFixed(1)} -2600V${(mapa.h + 2600).toFixed(0)}`; }
    for (let lat = 60; lat >= -90; lat -= 5) { const [, y] = projeta(mapa, [lat, 0]); g += `M-3200 ${y.toFixed(1)}H${(mapa.w + 3200).toFixed(0)}`; }
    // por cima da terra, uma grade fina de 1 em 1 grau: de perto, o mapa continua com cara de mapa
    let f = '';
    for (let lon = -75; lon <= -34; lon += 1) { const [x] = projeta(mapa, [0, lon]); f += `M${x.toFixed(1)} -40V${(mapa.h + 40).toFixed(0)}`; }
    for (let lat = 6; lat >= -34; lat -= 1) { const [, y] = projeta(mapa, [lat, 0]); f += `M-40 ${y.toFixed(1)}H${(mapa.w + 40).toFixed(0)}`; }
    return { g, f };
  }, [mapa]);

  /* ---------- a câmera ---------- */
  const noEstado = useRef(false);
  noEstado.current = !!nivel.uf;
  /** põe o mapa e os pinos no lugar da câmera de agora (a cada quadro do voo e depois de cada desenho) */
  const aplica = useCallback((emVoo = false) => {
    const d = dimDaCam.current, c = cam.current;
    if (!d || !gTopo.current || !gBase.current || !gGrade.current || !gFina.current || !camada.current) return;
    const l = areaLivre(d), [ax, ay] = ancora(d), tx = ax - c.cx * c.s, ty = ay - c.cy * c.s;
    const t = `translate(${tx.toFixed(2)} ${ty.toFixed(2)}) scale(${c.s.toFixed(4)})`;
    gTopo.current.setAttribute('transform', t); gGrade.current.setAttribute('transform', t); gFina.current.setAttribute('transform', t);
    gFina.current.style.opacity = Math.max(0, Math.min(1, (c.s - 1.2) / 1.6)).toFixed(2);
    gBase.current.setAttribute('transform', `translate(${tx.toFixed(2)} ${(ty + RELEVO).toFixed(2)}) scale(${c.s.toFixed(4)})`);
    // a escala (--sbr-s) só serve ao estado levantado: no meio do voo, sem nenhum, não é gravada a cada quadro; o último quadro grava sempre
    if (!emVoo || temSobe.current) svg.current?.style.setProperty('--sbr-s', c.s.toFixed(4));
    let ponto: HTMLElement | null = null;
    for (const el of camada.current.children as HTMLCollectionOf<HTMLElement>) {
      const x = Number(el.dataset.x) * c.s + tx, y = Number(el.dataset.y) * c.s + ty;
      el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) ${el.dataset.t || 'translate(-50%, -50%)'}`;
      if (!noEstado.current) { el.style.visibility = ''; continue; }
      if (el.classList.contains('sbr-ponto')) { ponto = el; continue; }
      // dentro de um estado, some o ponto que sai da área livre (para baixo do título ou do cartão) ou cujo rótulo passaria da borda do palco
      const w = Number(el.dataset.w), pos = el.dataset.p, bx = pos === 'd' ? x + 12 : pos === 'e' ? x - 12 - w : x - w / 2, by = pos === 'c' ? y - 48 : pos === 'b' ? y + 12 : y - 18;
      const fora = x < l.x - 4 || x > l.x + l.w + 4 || y < l.y - 4 || y > l.y + l.h + 30 || bx < 6 || bx + w > d.W - 6 || by < 6 || by + 36 > d.H - 6;
      el.style.visibility = fora ? 'hidden' : '';
      if (ponto) ponto.style.visibility = fora ? 'hidden' : '';
    }
  }, []);
  /** o primeiro ponto do estado que está à vista (o mapa esconde os que saem da área livre) */
  const primeiroPino = useCallback(() => [...(camada.current?.querySelectorAll<HTMLElement>('.sbr-pino') || [])].find((el) => el.style.visibility !== 'hidden'), []);
  /** o voo acabou: se o foco pedido para o primeiro ponto se perdeu (o ponto estava escondido no começo do voo), ele é refeito */
  const fimDoVoo = useCallback(() => {
    if (!pedePino.current) return;
    pedePino.current = false;
    const a = document.activeElement;
    if (!a || a === document.body) primeiroPino()?.focus({ preventScroll: true });
  }, [primeiroPino]);
  /** a câmera voa até o alvo; sem movimento (preferência do aluno) ou parada, só troca de lugar */
  const voa = useCallback((para: Camera) => {
    cancelAnimationFrame(voo.current);
    const el = palco.current, pinos = camada.current;
    if (!el || !pinos) return;
    const de = { ...cam.current }, parado = Math.abs(Math.log(para.s / de.s)) < .01 && Math.hypot(para.cx - de.cx, para.cy - de.cy) * de.s < 2;
    const semMovimento = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (semMovimento || parado) { cam.current = { ...para }; delete el.dataset.voando; delete pinos.dataset.aposVoo; aplica(); fimDoVoo(); return; }
    const t0 = performance.now(), ls0 = Math.log(de.s), ls1 = Math.log(para.s);
    el.dataset.voando = '1'; pinos.dataset.aposVoo = '1';
    const passo = (agora: number) => {
      const k = Math.min(1, (agora - t0) / TEMPO), e = suave(k);
      // o ponto de chegada anda mais depressa que o zoom: o destino entra na tela antes de crescer
      const m = 1 - Math.pow(1 - e, 1.6);
      cam.current = { s: Math.exp(ls0 + (ls1 - ls0) * e), cx: de.cx + (para.cx - de.cx) * m, cy: de.cy + (para.cy - de.cy) * m };
      aplica(k < 1);
      if (k < 1) voo.current = requestAnimationFrame(passo); else { delete el.dataset.voando; fimDoVoo(); }
    };
    voo.current = requestAnimationFrame(passo);
  }, [aplica, fimDoVoo]);

  // o palco muda de tamanho: a câmera volta ao lugar do nível, sem voo
  useLayoutEffect(() => {
    const el = palco.current;
    if (!el) return;
    const mede = () => {
      const r = el.getBoundingClientRect(), c = cartao.current?.offsetWidth || 352, a = document.activeElement as HTMLElement | null;
      // quem estava com o foco num ponto continua com ele depois que o palco muda de tamanho
      if (a && camada.current?.contains(a) && a.classList.contains('sbr-pino')) pinoNoResize.current = a.dataset.k || null;
      setDim((d) => (d && Math.abs(d.W - r.width) < 1 && Math.abs(d.H - r.height) < 1 && d.cartao === c ? d : { W: r.width, H: r.height, cartao: c }));
    };
    mede();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(mede);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  useLayoutEffect(() => {
    if (!alvo || !dim) return;
    if (dimDaCam.current !== dim) { // primeira medida ou tamanho novo
      dimDaCam.current = dim;
      cancelAnimationFrame(voo.current);
      if (palco.current) delete palco.current.dataset.voando;
      if (camada.current) delete camada.current.dataset.aposVoo;
      cam.current = { ...alvo };
      aplica();
      const k = pinoNoResize.current;
      pinoNoResize.current = null;
      if (k && !camada.current?.contains(document.activeElement)) (camada.current?.querySelector<HTMLElement>(`[data-k="${CSS.escape(k)}"]`) || primeiroPino())?.focus({ preventScroll: true });
      fimDoVoo();
      return;
    }
    pinoNoResize.current = null;
    voa(alvo);
  }, [alvo, dim, aplica, voa, fimDoVoo, primeiroPino]);
  // depois de cada desenho: os pinos novos entram no lugar antes de aparecer
  useLayoutEffect(() => { aplica(); });
  useEffect(() => () => { cancelAnimationFrame(voo.current); window.clearTimeout(relAviso.current); }, []);

  /* ---------- foco ---------- */
  useEffect(() => {
    const f = foco.current;
    if (!f) return;
    foco.current = null;
    const el = typeof f === 'string' ? palco.current?.querySelector<HTMLElement>(`[data-k="${CSS.escape(f)}"]`) : f();
    el?.focus({ preventScroll: true });
  });
  const pinoDe = (id: string) => () => [...(camada.current?.querySelectorAll<HTMLElement>('.sbr-pino') || [])].find((el) => (el.dataset.ids || '').split('|').includes(id));

  /* ---------- o endereço ---------- */
  const gravaUrl = useCallback((p: string | null, ano: string | null, q: string) => {
    escrito.current = { prova: p, ano };
    const n = new URLSearchParams(qs);
    if (p) n.set('prova', p); else n.delete('prova');
    if (p && ano) n.set('ano', ano); else n.delete('ano');
    if (q.trim()) n.set('q', q.trim()); else n.delete('q');
    if (n.toString() !== qs.toString()) setQs(n, { replace: true });
  }, [qs, setQs]);
  /** muda o nível do mapa (e a busca), com o endereço junto */
  const vai = (n: Nivel, q = '', ano?: string) => {
    window.clearTimeout(relAviso.current); setAviso('');
    // tela nova: o pedido de foco no primeiro ponto só vale se foi feito agora
    pedePino.current = foco.current === primeiroPino;
    setNivel(n); setBusca(q);
    gravaUrl(n.prova, n.prova ? ano || sel[n.prova]?.ano || null : null, q);
  };
  // prova e ano que chegam pelo endereço (link do Início, Voltar do navegador, menu): o mapa abre já na prova e no ano
  const provaUrl = qs.get('prova'), anoUrl = qs.get('ano');
  useEffect(() => {
    if (!dim) return;
    if (provaUrl === escrito.current.prova && anoUrl === escrito.current.ano) return;
    const o = provaUrl ? porId.get(provaUrl) : null;
    escrito.current = { prova: o ? o.id : null, ano: o && anoUrl && o.anos.includes(anoUrl) ? anoUrl : null };
    if (!o) { setNivel(BRASIL); setBusca(qs.get('q') || ''); return; }
    if (anoUrl && o.anos.includes(anoUrl)) setSel((s) => (s[o.id]?.ano === anoUrl ? s : { ...s, [o.id]: { ...s[o.id], ano: anoUrl, ed: undefined } }));
    setNivel(nivelDaProva(o, o.uf ? doUf[o.uf] || [] : [], mapa, dim));
    setBusca('');
  }, [provaUrl, anoUrl, dim]); // eslint-disable-line react-hooks/exhaustive-deps

  /* ---------- andar entre os níveis ---------- */
  const vaiUf = (uf: string) => {
    if (!doUf[uf]) { // estado ainda sem prova: um recado no pé do mapa, por 4 segundos
      foco.current = null;
      setBusca(''); gravaUrl(nivel.prova, nivel.prova ? sel[nivel.prova]?.ano || null : null, '');
      setAviso(avisoSemProva(uf, mapa.uf[uf].n));
      window.clearTimeout(relAviso.current); relAviso.current = window.setTimeout(() => setAviso(''), 4000);
      return;
    }
    vai({ uf, zona: null, lugar: null, prova: null });
  };
  const tocaGrupo = (g: Grupo) => {
    if (!dim || !nivel.uf) return;
    const n = nivelDoToque(nivel, g, doUf[nivel.uf] || [], dim);
    foco.current = n.prova ? 'c-ir' : n.lugar ? () => corpo.current?.querySelector<HTMLElement>('.sbr-sig') : pinoDe(g.membros[0].id);
    vai(n);
  };
  /** `anoPedido`: o ano digitado na busca ("enem 2024"); a prova abre já nele */
  const vaiProva = (id: string, soCidade = false, anoPedido?: string) => {
    const o = porId.get(id);
    if (!o || !dim) return;
    const ano = anoPedido && o.anos.includes(anoPedido) ? anoPedido : undefined;
    if (ano) setSel((x) => ({ ...x, [o.id]: { ...x[o.id], ano, ed: undefined } }));
    const n = nivelDaProva(o, o.uf ? doUf[o.uf] || [] : [], mapa, dim, soCidade);
    foco.current = n.prova ? 'c-ir' : () => corpo.current?.querySelector<HTMLElement>('.sbr-sig');
    vai(n, '', ano);
  };
  /** um nível para trás; devolve false quando já está no Brasil inteiro, sem busca */
  const volta = (): boolean => {
    if (busca) { foco.current = () => campo.current; vai(nivel); return true; }
    const n = nivelDeVolta(nivel);
    if (!n) return false;
    if (nivel.prova) { const era = nivel.prova; foco.current = n.lugar ? `sig:${era}` : n.uf ? pinoDe(era) : `at:${era}`; }
    else if (nivel.lugar) foco.current = `g:${chaveGrupo(nivel.lugar)}`;
    else if (nivel.zona) foco.current = pinoDe(nivel.zona.membros[0].id);
    else foco.current = `uf:${nivel.uf}`;
    vai(n);
    return true;
  };
  // as duas setas de voltar (a do cartão e a da trilha) valem também no meio do voo: o voo em curso é interrompido
  const voltaDoCartao = () => {
    // no degrau da região o cartão já mostra o estado inteiro: a seta pula esse degrau
    if (naRegiao(nivel, busca)) { foco.current = `uf:${nivel.uf}`; vai(BRASIL); return; }
    volta();
  };
  const vaiNaTrilha = (k: 'br' | 'uf' | 'zona' | 'lugar' | 'prova') => {
    foco.current = () => palco.current?.querySelector<HTMLElement>('.sbr-trilha [aria-current] span') || titulo.current;
    if (k === 'br') vai(BRASIL);
    else if (k === 'uf') vai({ ...nivel, zona: null, lugar: null, prova: null });
    else if (k === 'zona') vai({ ...nivel, lugar: null, prova: null });
    else if (k === 'lugar') vai({ ...nivel, prova: null });
  };
  // Esc: volta um nível do mapa (com o foco no mapa ou em lugar nenhum)
  const voltaRef = useRef(volta);
  voltaRef.current = volta;
  useEffect(() => {
    const tecla = (ev: KeyboardEvent) => {
      if (ev.key !== 'Escape') return;
      const a = document.activeElement;
      if (!a || a === document.body || palco.current?.contains(a)) voltaRef.current();
    };
    document.addEventListener('keydown', tecla);
    return () => document.removeEventListener('keydown', tecla);
  }, []);

  /* ---------- "Escolher uma prova", em "Meus resultados": de volta ao Brasil inteiro, com o cursor na busca ---------- */
  const irParaBusca = () => {
    if (nivel.uf || nivel.prova || nivel.lugar || busca) { foco.current = () => campo.current; vai(BRASIL); }
    const semMovimento = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
    palco.current?.scrollIntoView({ behavior: semMovimento ? 'auto' : 'smooth', block: 'start' });
    campo.current?.focus({ preventScroll: true });
  };
  const irParaBuscaRef = useRef(irParaBusca);
  irParaBuscaRef.current = irParaBusca;
  useImperativeHandle(ref, () => ({ irParaBusca: () => irParaBuscaRef.current() }), []);

  /* ---------- o painel "Estados com prova": embaixo do cartão da busca, se couber no palco ---------- */
  const poePainel = useCallback(() => {
    const ex = painel.current, c = cartao.current, pl = palco.current;
    if (!ex || !c || !pl) return;
    const topo = c.offsetTop + c.offsetHeight + VAO_PAINEL;
    ex.style.top = topo + 'px';
    // cartão alto (muitas provas-alvo): o painel não cabe no palco e fica de fora, em vez de aparecer cortado
    ex.style.visibility = topo + ex.offsetHeight > pl.clientHeight - VAO_PAINEL ? 'hidden' : '';
  }, []);
  useLayoutEffect(poePainel);
  useEffect(() => {
    const c = cartao.current;
    if (!c || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(poePainel);
    ro.observe(c);
    return () => ro.disconnect();
  }, [poePainel]);

  /* ---------- o cartão da prova ---------- */
  const troca = (parte: EscolhaSalva, k: string) => {
    if (!prova || !escolha) return;
    const nova = { ...sel[prova.id], ano: escolha.ano, ...parte };
    setSel((s) => ({ ...s, [prova.id]: nova }));
    gravaUrl(prova.id, nova.ano || null, '');
    foco.current = k;
  };
  const ir = () => {
    if (!escolha) return;
    const d = destinoDoCartao(escolha);
    if (d.tipo === 'retoma') atualiza((x) => retomaSimulado(x, d.chave));
    nav(d.para);
  };
  // cartão alto (prova com muitas edições): a lista rola por dentro; uma sombra em cima do pé avisa, e a edição escolhida fica à vista
  useLayoutEffect(() => {
    const c = corpo.current;
    if (!c) return;
    c.classList.toggle('rola', c.scrollHeight > c.clientHeight + 1);
    const pe = c.querySelector('.sbr-pe'), ed = c.querySelector('[data-ed][aria-checked="true"]');
    if (pe && ed) { const sobra = ed.getBoundingClientRect().bottom - pe.getBoundingClientRect().top; if (sobra > -8) c.scrollTop += sobra + 8; }
  });

  /* ---------- o mouse sobre o mapa: o estado levanta e mostra o nome ---------- */
  const poeRotulo = useCallback(() => {
    const el = rotulo.current, d = dimDaCam.current;
    if (!el || !d || !sobre) return;
    let [x, y] = naTela(mapa.uf[sobre].c, cam.current, d);
    if (noEstado.current && mouse.current) { x = mouse.current.x; y = mouse.current.y + 6; }
    const l = el.offsetWidth, a = el.offsetHeight, liv = areaLivre(d, !noEstado.current);
    el.style.left = Math.round(Math.max(liv.x - 14, Math.min(liv.x + liv.w + 14 - l, x - l / 2))) + 'px';
    el.style.top = Math.round(Math.max(noEstado.current ? liv.y : 8, Math.min(liv.y + liv.h - a, y - 30 - a))) + 'px';
  }, [sobre, mapa]);
  useLayoutEffect(poeRotulo);
  temSobe.current = !!sobre;
  const passaSobre = (uf: string | null, ev?: PointerEvent) => {
    const vale = uf && doUf[uf] && uf !== nivel.uf && !nacional ? uf : null;
    if (ev && palco.current) { const r = palco.current.getBoundingClientRect(); mouse.current = { x: ev.clientX - r.left, y: ev.clientY - r.top }; } else mouse.current = null;
    if (vale !== sobre) setSobre(vale); else poeRotulo();
  };
  const moveNoMapa = (ev: PointerEvent<SVGSVGElement>) => {
    if (ev.pointerType === 'touch') return;
    const p = (ev.target as Element).closest<SVGPathElement>('.sbr-uf');
    passaSobre(p ? p.dataset.uf || null : null, ev);
  };
  // o dedo acende o estado com o mesmo destaque do mouse, enquanto está em cima; apaga ao soltar, ao virar rolagem ou ao clicar
  const dedoNoMapa = (ev: PointerEvent<SVGSVGElement>) => {
    if (ev.pointerType !== 'touch') return;
    const p = (ev.target as Element).closest<SVGPathElement>('.sbr-uf');
    passaSobre(p ? p.dataset.uf || null : null, ev);
  };
  const cliqueNoMapa = (ev: MouseEvent<SVGSVGElement>) => {
    const p = (ev.target as Element).closest<SVGPathElement>('.sbr-uf');
    setSobre(null);
    if (!p || voando()) return;
    const uf = p.dataset.uf;
    if (!uf || uf === nivel.uf) return;
    vaiUf(uf);
  };

  return (
    <section className={'sbr-palco' + (nacional ? ' enem' : '')} ref={palco} data-nivel={nivel.uf ? 'uf' : 'br'} aria-labelledby="sbr-tit-mapa"
      /* Enter segurado na busca não aperta o botão que acabou de ganhar o foco ("Continuar", "Começar") */
      onKeyDownCapture={(ev) => { if (ev.key === 'Enter' && ev.repeat) ev.preventDefault(); }}>
      <svg className="sbr-mapa" ref={svg} viewBox={`0 0 ${dim ? dim.W : 1000} ${dim ? dim.H : 680}`} aria-hidden="true" focusable="false"
        onPointerMove={moveNoMapa} onPointerLeave={() => passaSobre(null)} onPointerDown={dedoNoMapa} onPointerCancel={() => passaSobre(null)} onClick={cliqueNoMapa}>
        <g ref={gGrade} className="sbr-g-grade"><path d={grades.g} /></g>
        <g ref={gBase}><Estados mapa={mapa} comProva={doUf} aberto={nivel.uf} sobre={sobre} base /></g>
        <g ref={gTopo}><Estados mapa={mapa} comProva={doUf} aberto={nivel.uf} sobre={sobre} base={false} /></g>
        <g ref={gFina} className="sbr-g-fina"><path d={grades.f} /></g>
      </svg>

      <div className={'sbr-topo' + (trilha.length < 2 ? ' so-titulo' : '')}>
        <h2 className="sbr-tt" id="sbr-tit-mapa" ref={titulo} tabIndex={-1}>Encontre <span className="sbr-t2">sua prova</span></h2>
        {trilha.length > 1 && (
          <nav className="sbr-trilha" aria-label="Onde você está no mapa">
            <button type="button" className="sbr-volta" data-k="volta" aria-label={`Voltar para ${trilha[trilha.length - 2].t}`} onClick={() => { volta(); }}><Icone nome="esquerda" tam={20} /></button>
            <ol>
              {trilha.map((x, i) => (i === trilha.length - 1
                ? <li key={x.k} aria-current="location"><span tabIndex={-1}>{x.t}</span></li>
                : <li key={x.k}><button type="button" data-k={`tr:${x.k}`} onClick={() => vaiNaTrilha(x.k)}>{x.t}</button></li>))}
            </ol>
          </nav>
        )}
      </div>

      <div className={'sbr-pinos' + (nivel.uf ? ' ' + classeDaUf(nivel.uf) : '')} ref={camada} role="group" aria-label="Mapa do Brasil">
        {!nivel.uf
          // no Brasil inteiro: um selo com a quantidade em cada estado que tem prova
          ? Object.keys(doUf).sort((a, b) => mapa.uf[a].c[1] - mapa.uf[b].c[1]).map((u) => (
            <button key={'uf:' + u} type="button" className={`sbr-selo num ${classeDaUf(u)}${u === sobre ? ' sobe' : ''}`} data-k={`uf:${u}`} data-x={mapa.uf[u].c[0]} data-y={mapa.uf[u].c[1]}
              aria-label={`${mapa.uf[u].n}, ${quantosVestibulares(doUf[u].length)}`} tabIndex={nacional ? -1 : undefined}
              // com a prova nacional aberta os selos somem: saem também do Tab e do leitor de tela
              ref={(el) => { if (el) { if (nacional) el.setAttribute('inert', ''); else el.removeAttribute('inert'); } }}
              onPointerEnter={(ev) => { if (ev.pointerType !== 'touch') passaSobre(u); }} onPointerLeave={() => passaSobre(null)}
              onPointerDown={(ev) => { if (ev.pointerType === 'touch') passaSobre(u); }} onPointerCancel={() => passaSobre(null)}
              onFocus={(ev) => { if (ev.currentTarget.matches(':focus-visible')) passaSobre(u); }} onBlur={() => passaSobre(null)}
              // o foco vai para o primeiro ponto do estado também no clique do mouse (sem anel: não veio do teclado)
              onClick={() => { if (voando()) return; setSobre(null); foco.current = primeiroPino; vaiUf(u); }}>{doUf[u].length}</button>
          ))
          : grupos.map((g, i) => {
            const n = g.membros.length, sua = g.membros.some((o) => o.alvo >= 0);
            const marc = (!!nivel.prova && contem(g, nivel.prova)) || (!!nivel.lugar && chaveGrupo(nivel.lugar) === chaveGrupo(g));
            const fala = n === 1 ? `${g.membros[0].sigla}, ${g.membros[0].onde}` : `${g.rotulo} ${quantosVestibulares(n)}${g.lugares.length > 1 ? ', com as cidades vizinhas' : ''}`;
            const cls = `${sua ? ' sua' : ''}${marc ? ' sel' : ''}`;
            const onde = { 'data-x': g.x.toFixed(2), 'data-y': g.y.toFixed(2), style: { '--sbr-i': i } as CSSProperties };
            return (
              <Fragment key={'g:' + chaveGrupo(g)}>
                <span className={'sbr-ponto' + cls} {...onde} aria-hidden="true" />
                <button type="button" className={'sbr-pino' + cls} data-k={`g:${chaveGrupo(g)}`} data-ids={chaveGrupo(g)} data-t={POS[g.pos]} data-p={g.pos} data-w={Math.round(g.w)} {...onde}
                  aria-label={`${fala}${sua ? ', sua prova' : ''}`} aria-current={marc ? 'true' : undefined} onClick={() => { if (!voando()) tocaGrupo(g); }}>
                  <span className="sbr-pcx"><b>{g.rotulo}</b>{n > 1 && <>{' '}<em className="num">{n}</em></>}</span>
                </button>
              </Fragment>
            );
          })}
      </div>

      {sobre && <p className={'sbr-rotulo-uf ' + classeDaUf(sobre)} ref={rotulo} aria-hidden="true"><b>{mapa.uf[sobre].n}</b><span className="num">{quantosVestibulares(doUf[sobre]?.length || 0)}</span></p>}
      <p className="sbr-dica" role="status">{dica}</p>

      <aside className="sbr-cartao" ref={cartao} aria-label="Busca e prova escolhida">
        <label className="sbr-busca">
          <Icone nome="busca" tam={20} />
          <input ref={campo} type="search" value={busca} placeholder="Busque a prova ou a cidade" aria-label="Busque a prova, a cidade ou o estado" autoComplete="off" spellCheck={false} enterKeyHint="search"
            onChange={(ev) => { window.clearTimeout(relAviso.current); setAviso(''); setBusca(ev.target.value); gravaUrl(nivel.prova, nivel.prova ? sel[nivel.prova]?.ano || null : null, ev.target.value); }}
            onKeyDown={(ev) => {
              if (ev.key !== 'Enter' && ev.key !== 'ArrowDown') return;
              const b = corpo.current?.querySelector<HTMLElement>('.sbr-sug button');
              if (!b) return;
              ev.preventDefault();
              if (ev.key === 'Enter') { if (!ev.repeat) b.click(); } else b.focus();
            }} />
          {busca && <button type="button" className="sbr-busca-x" aria-label="Apagar a busca" onClick={() => { foco.current = () => campo.current; vai(nivel); }}><Icone nome="fechar" tam={18} /></button>}
        </label>
        <div className="sbr-corpo" ref={corpo}>
          <CartaoMapa sug={sug} semProva={semProva} escolha={escolha} lugar={nivel.lugar} atalhos={atalhos}
            estado={nivel.uf ? { nome: mapa.uf[nivel.uf].n, lista: doUf[nivel.uf] || [] } : null}
            voltaPara={voltaPara(nivel, busca, mapa, lista)} aoVoltar={voltaDoCartao}
            aoAbrirProva={(id, ano) => vaiProva(id, false, ano)} aoAbrirCidade={(id) => vaiProva(id, true)}
            aoAbrirUf={(uf) => { foco.current = primeiroPino; vaiUf(uf); }}
            aoTrocarAno={(ano) => troca({ ano, ed: undefined }, `ano:${ano}`)}
            aoTrocarProva={(ed) => troca({ ed }, `ed:${ed}`)}
            aoTrocarParte={(pt: ParteEnem) => troca({ parte: pt }, `ed:${pt}`)}
            aoIr={ir} aoSairDaLista={() => campo.current?.focus()} />
        </div>
      </aside>

      {comPainel && (
        <aside className="sbr-extra" ref={painel} aria-label="Estados com prova">
          <span className="sbr-rot" id="sbr-leg-t">Estados com prova</span>
          <ul className="sbr-leg" aria-labelledby="sbr-leg-t">
            {porRegiao.regioes.map((r) => (
              <li key={r.id} className={'m-' + MATERIA_DA_REGIAO[r.id]}>
                <span className="sbr-leg-r">{r.nome}</span>
                <span className="sbr-leg-u">
                  {r.ufs.map((x) => (
                    // o estado da lista levanta no mapa quando o mouse passa ou o foco do teclado chega; o toque entra nele
                    <button key={x.uf} type="button" className="sbr-chip" data-k={`leg:${x.uf}`} aria-label={`${x.uf}, ${x.nome}, ${quantosVestibulares(x.n)}` /* começa pela sigla que está escrita no botão */}
                      onPointerEnter={(ev) => { if (ev.pointerType !== 'touch') passaSobre(x.uf); }} onPointerLeave={() => passaSobre(null)}
                      onFocus={(ev) => { if (ev.currentTarget.matches(':focus-visible')) passaSobre(x.uf); }} onBlur={() => passaSobre(null)}
                      onClick={() => { setSobre(null); foco.current = primeiroPino; vaiUf(x.uf); }}>{x.uf}</button>
                  ))}
                </span>
              </li>
            ))}
          </ul>
          <p className="sbr-leg-pe num">{porRegiao.resumo}</p>
        </aside>
      )}
    </section>
  );
});
