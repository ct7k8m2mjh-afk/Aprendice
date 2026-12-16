import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { contaParadas, curva, dCurva, meioDaCurva, proximaParada, temProgresso, type Pt } from '../../logica/revisaoLivro';
import { Bandeira, baixa, IcoDuvida, k, PaginaDupla, reduz, Seta, useGanchos, useLivro, usePapel } from './comum';

/** o caminho do mapa só é desenhado (animado) na primeira vez que cada capítulo abre nesta visita */
const mapaVisto = new Set<string>();

const FX10 = [0.156, 0.319, 0.481, 0.644, 0.806, 0.15, 0.31, 0.47, 0.63, 0.79, 0.925];

interface Geo { W: number; Hc: number; rTop: number; fTop: number; P: Pt[] }

/**
 * MAPA DO CAPÍTULO (página dupla de abertura): o caminho das paradas, só com número e título, e UM ponto de partida
 * (o anel lima e o botão principal). Passar o mouse numa parada mostra a pergunta dela na faixa de baixo; clicar abre.
 * As medidas saem da largura e da altura da página (nada é escalado); se a altura não der, as duas páginas rolam juntas.
 */
export function Mapa({ onZerou }: { onZerou: () => void }) {
  const L = useLivro();
  const { licao, vista, rota, reler } = L;
  const B = licao.blocos, N = B.length, nE = Math.ceil(N / 2);
  const papel = usePapel();
  const [foc, setFoc] = useState<number | null>(null);
  const [troca, setTroca] = useState(0);
  const [geo, setGeo] = useState<Geo | null>(null);
  const [desenha, setDesenha] = useState(false);
  const pinE = useRef<HTMLDivElement | null>(null), pinD = useRef<HTMLDivElement | null>(null);
  const titRef = useRef<HTMLDivElement>(null), nosRef = useRef<(HTMLButtonElement | null)[]>([]);
  const btRef = useRef<HTMLButtonElement>(null);

  const quizFeito = vista.quiz.length > 0 && vista.quiz.every((x) => x != null);
  const prox = proximaParada(vista, licao);
  const iReler = reler ? B.findIndex((b) => b.id === reler) : -1;
  const pad = iReler >= 0 ? iReler : rota !== null ? rota : prox;
  const { ok, dep } = contaParadas(vista, licao);

  const abre = (i: number) => L.ir(i === N ? 'confira' : 's' + (i + 1));

  /* medidas: posição de cada parada, da régua e da faixa */
  const mede = useCallback(() => {
    const pin = pinE.current, tit = titRef.current;
    if (!pin || !tit || !pin.clientWidth) return;
    const W = pin.clientWidth, H = pin.clientHeight, bx = baixa(), S = bx ? 166 : 184, AMIN = 54, AMAX = 128;
    const altNm = (par: boolean) => Math.max(18, ...nosRef.current.slice(0, N).filter((_, i) => (i % 2 === 1) === par).map((el) => (el?.querySelector('.lv-nm') as HTMLElement | null)?.offsetHeight || 0));
    const CIMA = 44 + altNm(true), BAIXO = 48 + altNm(false);   // do centro da bola até a ponta do rótulo (rótulo de 1 a 3 linhas)
    const bTop = tit.offsetTop + tit.offsetHeight + (bx ? 12 : 16);
    const Hc = Math.max(H, bTop + CIMA + AMIN + BAIXO + 10 + 16 + S + 4), fTop = Hc - S - 4, rTop = fTop - 16;
    let yC = bTop + CIMA, yB = rTop - 10 - BAIXO;
    if (yB - yC > AMAX) { const e = (yB - yC - AMAX) / 2; yC += e; yB -= e; }
    const nD = N - nE;
    // posição de cada parada na largura da página: as do protótipo aprovado (10 paradas) e, para outro número, a mesma régua
    const fx = (i: number) => (N === 10 ? FX10[i] : i < nE ? .156 + (nE > 1 ? (i * .65) / (nE - 1) : .325) : i === N ? .925 : .15 + (nD > 1 ? ((i - nE) * .64) / (nD - 1) : .32));
    const P: Pt[] = Array.from({ length: N + 1 }, (_, i) => ({ x: i < nE ? fx(i) * W : W + fx(i) * W, y: i === N ? yC + (yB - yC) * .62 : i % 2 ? yC : yB }));
    const g: Geo = { W, Hc, rTop, fTop, P };
    setGeo((a) => (a && JSON.stringify(a) === JSON.stringify(g) ? a : g));
  }, [N, nE]);

  useLayoutEffect(() => { mede(); });
  /* se a altura não der, as duas páginas rolam juntas */
  useEffect(() => {
    const a = pinE.current, b = pinD.current;
    if (!a || !b) return;
    let trava = false;
    const liga = (x: HTMLElement, y: HTMLElement) => { const f = () => { if (trava) return; trava = true; y.scrollTop = x.scrollTop; trava = false; }; x.addEventListener('scroll', f); return () => x.removeEventListener('scroll', f); };
    const d1 = liga(a, b), d2 = liga(b, a);
    return () => { d1(); d2(); };
  }, []);
  /* ao abrir: o caminho é desenhado uma vez (sem "reduzir movimento", e sem caminho de dúvida ou parada a reler) */
  useEffect(() => {
    if (papel.estado !== 'fixo') return;
    if (!mapaVisto.has(licao.id) && !reduz() && rota === null && !reler) {
      setDesenha(true);
      const t = setTimeout(() => setDesenha(false), 2600);
      mapaVisto.add(licao.id);
      return () => clearTimeout(t);
    }
    mapaVisto.add(licao.id);
  }, [papel.estado]); // eslint-disable-line react-hooks/exhaustive-deps

  /* destaque de uma parada: `troca` refaz a entrada da faixa (a animação curta) só quando a parada apontada muda */
  const focRef = useRef<number | null>(null);
  const mudaFoco = useCallback((v: number | null, anima = true) => {
    if (focRef.current === v) return;
    focRef.current = v; setFoc(v);
    if (anima) setTroca((t) => t + 1);
  }, []);
  const sairFoco = useCallback(() => mudaFoco(null), [mudaFoco]);
  const poeFoco = (i: number) => mudaFoco(i);
  useGanchos({ avanca: () => false, enter: () => abre(pad), sairFoco, mede }, L.ganchos);
  // a dúvida foi escolhida: o destaque volta à parada dela e o botão principal recebe o foco
  const rotaAnt = useRef(rota);
  useEffect(() => {
    if (rota !== rotaAnt.current) { rotaAnt.current = rota; mudaFoco(null, false); if (rota !== null) btRef.current?.focus({ preventScroll: true }); }
  }, [rota, mudaFoco]);

  /* a parada em foco (apontada, ou a que o botão principal abre) */
  const i = foc == null ? pad : foc, ehFim = i === N, b = B[i], e = b ? vista.est[b.id] : undefined, naDir = i >= nE, apontada = foc !== null && foc !== pad;
  let estado: { t: string; dep?: boolean } | null = null, rotulo: string;
  const extras: { t: string; f: () => void }[] = [];
  if (ehFim) rotulo = quizFeito ? 'Ver o resultado' : 'Conferir se entendi';
  else if (reler === b.id) { estado = { t: 'Reler esta parte.' }; rotulo = 'Reler a parada ' + (i + 1); extras.push({ t: 'Agora não', f: () => { L.defineReler(null); mudaFoco(null, false); } }); }
  else if (rota === i) {
    estado = { t: 'Sua dúvida se resolve aqui.' }; rotulo = 'Ir direto à parada ' + (i + 1);
    if (i > 0) extras.push({ t: 'Começar da 1', f: () => L.ir('s1') });
    extras.push({ t: 'Limpar', f: () => { L.defineRota(null); mudaFoco(null, false); } });
  } else {
    if (rota !== null && i < rota) estado = { t: 'No caminho da sua dúvida.' };
    else if (e === 'ok') estado = { t: 'Você já entendeu esta parada.' };
    else if (e === 'dep') estado = { t: 'Marcada para voltar depois.', dep: true };
    rotulo = !apontada && i === prox ? (temProgresso(vista) ? 'Continuar da parada ' + (i + 1) : 'Começar pelo começo') : e === 'ok' ? 'Reler a parada ' + (i + 1) : 'Abrir a parada ' + (i + 1);
  }
  const temProg = ok > 0 || dep > 0;

  const tempo = useRef(0);
  const no = (j: number) => {
    const fim = j === N, bj = B[j], ej = bj ? vista.est[bj.id] : undefined;
    const classes = k('no', fim ? 'fim baixo' : j % 2 ? 'cima' : 'baixo', j === pad && !(fim && quizFeito) && 'anel', rota !== null && j > rota && 'fosco', foc === j && 'foco',
      fim ? quizFeito && 'ok' : ej === 'ok' && 'ok', !fim && ej === 'dep' && 'dep', !fim && rota !== null && j <= rota && 'luz');
    const rot = fim ? `Confira: a chegada, ${licao.confira.length} perguntas para ver se entendeu`
      : `${j + 1} ${bj.titulo}. Parada ${j + 1}. ${bj.pergunta}${ej === 'ok' ? ' Entendida.' : ej === 'dep' ? ' Marcada para voltar depois.' : ''}${rota === j ? ' Sua dúvida se resolve aqui.' : j === pad ? ' É a parada que o botão principal abre.' : ''}`;
    const p = geo?.P[j];
    return (
      <button key={j} type="button" className={classes} ref={(el) => { nosRef.current[j] = el; }} aria-label={rot}
        style={{ ['--i' as string]: j, left: p ? (p.x - (j < nE ? 0 : geo!.W)).toFixed(1) + 'px' : undefined, top: p ? p.y.toFixed(1) + 'px' : undefined, visibility: p ? undefined : 'hidden' }}
        onPointerEnter={(ev) => { if (ev.pointerType === 'touch') return; clearTimeout(tempo.current); tempo.current = window.setTimeout(() => poeFoco(j), 90); }}
        onPointerLeave={() => clearTimeout(tempo.current)} onFocus={() => poeFoco(j)} onClick={() => abre(j)}>
        <span className="lv-bola">{fim ? '' : String(j + 1)}</span>{' '}
        {!fim && <span className="lv-band"><Bandeira /></span>}
        <span className="lv-nm">{fim ? 'Confira' : bj.titulo}</span>
      </button>
    );
  };
  useEffect(() => () => clearTimeout(tempo.current), []);

  const trechos = geo && B.map((bj, j) => {
    const c = curva(geo.P, j), d = dCurva(c), mm = meioDaCurva(c);
    return (
      <g key={j} className={k('trecho', vista.est[bj.id] === 'ok' && 'ok', rota !== null && j < rota && 'luz', rota !== null && j >= rota && 'fosco')} style={{ ['--i' as string]: j }}>
        <path className="lv-tr-luz" d={d} /><path className="lv-tr-base" pathLength={1} d={d} /><path className="lv-tr-ok" pathLength={1} d={d} />
        {/* o trecho que atravessa a lombada não leva seta */}
        {j !== nE - 1 && <path className="lv-tr-seta" d="M-4,-5.5 L3,0 L-4,5.5" transform={`translate(${mm.x.toFixed(1)},${mm.y.toFixed(1)}) rotate(${mm.a.toFixed(1)})`} />}
      </g>
    );
  });
  const svg = (dirPag: boolean) => geo && (
    <svg className={k('mp-svg', desenha && 'desenha')} aria-hidden="true" viewBox={`${dirPag ? geo.W : 0} 0 ${geo.W} ${geo.Hc}`}>{trechos}</svg>
  );
  const focoEl = (
    <div className={k('mp-foco', troca > 0 && !reduz() && 'troca')} key={troca}>
      <div className="lv-mf-num" aria-hidden="true">{ehFim ? <svg viewBox="0 0 92 92"><circle cx="46" cy="46" r="41" /><circle cx="46" cy="46" r="24" /></svg> : String(i + 1)}</div>
      <div className="lv-mf-corpo">
        <h2 className="lv-mf-tit">{ehFim ? 'Confira se entendeu' : b.titulo}</h2>
        {estado && <p className={k('mf-est', estado.dep && 'dep')}>{estado.t}</p>}
        <p className="lv-mf-perg">{ehFim ? `${licao.confira.length} perguntas rápidas. A resposta e o porquê aparecem na hora.` : b.pergunta}</p>
        <div className="lv-mf-acoes">
          <button className="lv-bt-ir" type="button" ref={btRef} onClick={() => abre(i)}>{rotulo}<Seta /></button>
          {extras.map((x) => <button key={x.t} className="lv-lk" type="button" onClick={x.f}>{x.t}</button>)}
        </div>
      </div>
    </div>
  );
  const progEl = temProg && (
    <div className="lv-mp-prog">
      <p><b>{ok} de {N}</b> {ok === 1 ? 'parada entendida' : 'paradas entendidas'}{dep > 0 && <><br /><i>{dep} para voltar depois</i></>}</p>
      <button className="lv-lk" type="button" onClick={() => { L.zera(); mudaFoco(null, false); onZerou(); }}>Zerar o progresso</button>
    </div>
  );
  const regua = (dirPag: boolean) => {
    const cheia = dirPag === naDir;
    return (
      <div className={k('mp-regua', !cheia && 'vazia')} hidden={!cheia && !temProg} style={{ top: geo ? geo.rTop : 0 }}>
        {cheia && geo && <i className="lv-mp-marca" style={{ left: (geo.P[i].x - (naDir ? geo.W + 54 : 44)).toFixed(1) + 'px' }} />}
      </div>
    );
  };
  const estilo = geo ? { height: geo.Hc } : undefined;

  return (
    <PaginaDupla classe="mapa" refE={(el) => { pinE.current = el; }} refD={(el) => { pinD.current = el; }}
      esq={
        <div className="lv-mp" style={estilo}>
          {svg(false)}
          <div className="lv-mp-tit" ref={titRef}><h1>{licao.titulo}</h1><p className="lv-mp-res" title={licao.resumo}>{licao.resumo_curto || licao.resumo}</p></div>
          <div className={k('mp-nos', desenha && 'desenha')} role="group" aria-label={`Paradas 1 a ${nE} do capítulo, na ordem do caminho`}>{Array.from({ length: nE }, (_, j) => no(j))}</div>
          {regua(false)}
          <div className="lv-mp-faixa" style={{ top: geo ? geo.fTop : 0 }}>{!naDir ? focoEl : progEl}</div>
        </div>
      }
      dir={
        <div className="lv-mp" style={estilo}>
          {svg(true)}
          <div className="lv-mp-atalho">
            <button className="lv-bt-2" type="button" aria-haspopup="dialog" onClick={L.abreDuvida}><IcoDuvida />Errei uma questão</button>
            <p>O mapa acende o caminho até a parada da sua dúvida.</p>
          </div>
          <div className={k('mp-nos', desenha && 'desenha')} role="group" aria-label={`Paradas ${nE + 1} a ${N} e a chegada`}>{Array.from({ length: N - nE + 1 }, (_, j) => no(nE + j))}</div>
          {regua(true)}
          <div className="lv-mp-faixa" style={{ top: geo ? geo.fTop : 0 }}>{naDir ? focoEl : progEl}</div>
        </div>
      }
      folioE={<><b>1</b><span>{licao.capitulo}</span></>}
      folioD={<><span>{licao.titulo}</span><b>2</b></>}
    />
  );
}
