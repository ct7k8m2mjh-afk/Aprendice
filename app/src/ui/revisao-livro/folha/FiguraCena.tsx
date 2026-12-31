/**
 * A figura em que a matemática acontece (pedido do dono, 29/12/2026: "conforme os movimento de cada informação vai
 * acontecendo a explicação vai aparecendo juntamente"). A cena é o mesmo arquivo que faz a figura pronta da página
 * (docs/revisao/mat/folhas/figuras/<nome>.mjs, com a cópia em vivas/ conferida por teste) e só é baixada quando a página abre.
 * UM número manda em tudo: `t`, em segundos. `mostra(t)` escreve na mesma passada o desenho, a frase e o que o leitor de tela
 * ouve; a frase não tem relógio próprio e por isso não adianta nem atrasa (tempo.mjs).
 * Toca sozinha uma vez por visita, depois que a abertura do site sai; termina na figura pronta. NÃO TEM PAUSA (dono, 29/12/2026:
 * "Eu não quero que tenha a opcao de pausar o video […] em vez de pausar, coloque no lugar, um  botao \"assistir de novo\""):
 * o único botão é esse. Quem quer rever um pedaço puxa o desenho com o mouse; ao soltar, a história segue dali. Pelo teclado, com o
 * foco no desenho, as setas andam de momento em momento. Com "reduzir movimento", abre pronta, e ‹ › mostram cada momento parado.
 */
import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent as Tecla, type PointerEvent as Mao } from 'react';
import { reduz, SetaDeNovo } from '../comum';
import { Icone } from '../../Icone';
import type { FigPronta } from '../../../logica/folha';
import { LARGURA_PRONTA, svgDaFigura } from './figura';
import { emenda } from './emenda';
import { htmlFolha } from './html';
import { ocupada, soltaVez, tomaVez } from './vez';
// @ts-expect-error motor em .mjs, o mesmo que gera a figura pronta
import * as tempoMjs from './vivas/tempo.mjs';

type Valores = Record<string, number>;
interface Estado { k: number; fala: string; pedacos: { t: string; op: number }[]; E: Valores }
interface Linha { M: { ini: number; fim: number; fala: string }[]; dur: number }
interface Cena { linha: Linha; /** onde o cenário termina, a partir da direita da folha (unidades do desenho): o "Assistir de novo" alinha ali e só aparece quando a cena acaba */ borda?: number; desenho: (H: number, E?: Valores, /** quanto a folha é mais larga que os 668 px da figura */ extra?: number, /** quanto a folha encolhe a figura: a letra compensa (figuras/letras.mjs) */ z?: number) => string; /** imagens da cena (figuras/ilustra.mjs) */ pecas?: string[]; /** a frase escrita dentro do desenho, no lugar da linha do pé (figuras/nota.mjs) */ nota?: (H: number, e: Estado, tela: { z: number; extra: number }) => string }
const TP = tempoMjs as {
  PASSO: number; estado: (L: Linha, t: number) => Estado;
  volta: (L: Linha, t: number) => number; avanca: (L: Linha, t: number) => number; pronto: (L: Linha, k: number) => number;
  assenta: (L: Linha, t: number) => number; arrasta: (L: Linha, t: number, d: number) => number;
};
const CENAS = import.meta.glob(['./vivas/*.mjs', '!./vivas/{tempo,solido,ferramentas,ilustra,nota,letras,obra,pedreiro}.mjs']) as Record<string, () => Promise<Cena>>;
const arquivo = (nome: string) => `./vivas/${nome}.mjs`;
/** as imagens já abertas ficam aqui: o navegador não as solta, e cada quadro as pinta na hora */
const ABERTAS = new Map<string, HTMLImageElement>();
/** a história só começa com todas as imagens prontas para pintar; faltou uma, fica a figura parada. Cena sem imagem não espera nada */
const comImagens = (c: Cena): Cena | Promise<Cena> => (!c.pecas?.length ? c : Promise.all(c.pecas.map((p) => {
  const u = `ilustracoes/cenas/${p}.webp`, i = ABERTAS.get(u) || new Image();
  if (!i.src) i.src = u;
  return i.decode().then(() => { ABERTAS.set(u, i); });
})).then(() => c));
/** a linha da frase e dos botões, no pé da figura: uma pauta */
export const PE_CENA = 30;
export const temCena = (f: unknown): boolean => arquivo((f as FigPronta).cena || '') in CENAS;
/** as que já tocaram nesta visita: voltar à página mostra a figura pronta */
const TOCADAS = new Set<string>();
/** espera depois da abertura do site (ms), limite da carga (ms), quanto da largura da figura vale a história inteira no arrasto */
const ESPERA = 500, CARGA = 2000, MAO = 0.72, FOLGA = 4;
/** `meio`: parada num instante (só com "reduzir movimento" e nas fotos) */
type Modo = 'toca' | 'meio' | 'fim';

export function FiguraCena({ f, W, H, s = 1 }: { f: FigPronta; W: number; H: number; /** quanto a figura cresce na folha */ s?: number }) {
  const nome = f.cena!, svg = useRef<SVGSVGElement>(null), g = useRef<SVGGElement>(null), frase = useRef<HTMLParagraphElement>(null), voz = useRef<HTMLDivElement>(null), caixa = useRef<HTMLDivElement>(null);
  const [cena, setCena] = useState<Cena | null>(null), [falhou, setFalhou] = useState(false), [parado, setParado] = useState(reduz);
  const [voltas, setVoltas] = useState(0), [modo, setModo] = useState<Modo>(() => (reduz() || TOCADAS.has(nome) ? 'fim' : 'toca')), [k, setK] = useState(0);
  const r = useRef({ t: 0, k: -1, anda: false, espera: false, id: 0, ant: 0, desde: 0, z: 0 }).current, L = cena?.linha;

  /** o desenho e, quando a cena escreve a frase dentro dele, a frase (com o tamanho certo para a escala da folha) */
  const quadro = (c: Cena, e: Estado) => (c.nota ? c.desenho(H, e.E, W - LARGURA_PRONTA, r.z || 1) + c.nota(H, e, { z: r.z, extra: W - LARGURA_PRONTA }) : c.desenho(H, e.E));
  /** o único lugar que escreve na tela */
  const mostra = (x: number, avisa = false) => {
    if (!cena || !L || !g.current || !frase.current || !svg.current) return;
    r.t = Math.max(0, Math.min(L.dur, x));
    const e = TP.estado(L, r.t), p = frase.current;
    if (!r.z) r.z = svg.current.getBoundingClientRect().width / W || 1; // só quando a folha muda de tamanho
    if (cena.pecas?.length) emenda(g.current, quadro(cena, e)); else g.current.innerHTML = quadro(cena, e);
    if (e.k !== r.k || !p.children.length) {
      r.k = e.k; setK(e.k);
      p.innerHTML = e.pedacos.map((q) => `<span>${htmlFolha(q.t)}</span>`).join('');
      svg.current.setAttribute('aria-valuenow', String(e.k + 1));
      svg.current.setAttribute('aria-valuetext', `Passo ${e.k + 1} de ${L.M.length}: ${e.fala}`);
    }
    e.pedacos.forEach((q, i) => { (p.children[i] as HTMLElement).style.opacity = q.op >= 1 ? '' : q.op.toFixed(2); });
    if (avisa && voz.current) voz.current.textContent = e.fala;
  };
  const larga = () => { r.anda = r.espera = false; cancelAnimationFrame(r.id); };
  const encerra = () => { if (!L) return; larga(); TOCADAS.add(nome); mostra(L.dur); setModo('fim'); soltaVez(vez.current); };
  const passo = (agora: number) => {
    if (!r.anda || !L) return;
    r.id = requestAnimationFrame((a) => ac.current.passo(a));
    if (r.espera) {
      if (document.querySelector('.abertura')) { r.desde = 0; return; }
      r.desde ||= agora;
      if (agora - r.desde < ESPERA) return;
      if (ocupada()) { encerra(); return; } // o aluno já está no "Assistir" do exemplo
      r.espera = false; r.ant = 0; TOCADAS.add(nome); tomaVez(vez.current);
    }
    const dt = r.ant ? Math.min(TP.PASSO, (agora - r.ant) / 1000) : 0; r.ant = agora;
    mostra(r.t + dt);
    if (r.t >= L.dur) encerra();
  };
  const toca = (de: number, avisa = false) => { if (!L) return; larga(); TOCADAS.add(nome); tomaVez(vez.current); mostra(de, avisa); r.anda = true; r.ant = 0; setModo('toca'); r.id = requestAnimationFrame((a) => ac.current.passo(a)); };
  /** o botão "Assistir de novo" e a barra de espaço */
  const deNovo = () => { if (!L || parado) return; if (cena?.borda && document.activeElement !== svg.current) svg.current?.focus({ preventScroll: true }); toca(0, true); }; // o botão some: o foco vai para o desenho
  /** ‹ e ›: o momento toca de novo desde o começo; com "reduzir movimento", aparece pronto, parado */
  const momento = (d: 1 | -1) => {
    if (!L) return;
    if (parado) { const n = Math.max(0, Math.min(L.M.length - 1, r.k + d)); larga(); mostra(TP.pronto(L, n), true); setModo(n === L.M.length - 1 ? 'fim' : 'meio'); return; }
    const x = d > 0 ? TP.avanca(L, r.t) : TP.volta(L, r.t);
    if (x >= L.dur) { encerra(); if (voz.current) voz.current.textContent = L.M[L.M.length - 1].fala; } else toca(x, true);
  };
  const ac = useRef({ passo, encerra, mostra }); ac.current = { passo, encerra, mostra };
  const vez = useRef(() => ac.current.encerra());

  // a cena vem só agora; se não chegar em 2 s, fica a figura pronta, parada
  useEffect(() => {
    let vivo = true;
    const fim = (c: Cena | null) => { if (!vivo) return; vivo = false; clearTimeout(z); if (c) setCena(c); else setFalhou(true); }, z = window.setTimeout(() => fim(null), CARGA);
    CENAS[arquivo(nome)]().then(comImagens).then(fim, () => fim(null));
    return () => { vivo = false; clearTimeout(z); };
  }, [nome]);
  // começa: tocando (a cada visita, uma vez) ou pronta
  useEffect(() => {
    if (!L) return;
    const mq = matchMedia('(prefers-reduced-motion: reduce)'), menos = () => { setParado(mq.matches); if (mq.matches) ac.current.encerra(); };
    mq.addEventListener('change', menos);
    if (!mq.matches && !TOCADAS.has(nome)) { r.anda = r.espera = true; r.desde = 0; r.id = requestAnimationFrame((a) => ac.current.passo(a)); }
    const v = vez.current;
    return () => { mq.removeEventListener('change', menos); r.anda = false; cancelAnimationFrame(r.id); soltaVez(v); };
  }, [L, nome, r]);
  // desenha antes de a tela pintar: na chegada da cena e quando a folha muda de tamanho
  useLayoutEffect(() => {
    r.z = 0;
    if (L) { if (r.k < 0) r.t = reduz() || TOCADAS.has(nome) ? L.dur : 0; ac.current.mostra(r.t); }
    // enquanto a cena vem, a figura pronta só aparece se ela não for sair do começo
    else if (g.current) g.current.innerHTML = falhou || (modo === 'fim' && !f.nota) ? f.svgs.find((s) => s.alt === H)?.svg || svgDaFigura(f, LARGURA_PRONTA, H) : '';
  }, [L, falhou, W, H]); // eslint-disable-line react-hooks/exhaustive-deps
  // só em desenvolvimento: leva a cena a um instante (as fotos e a conferência no navegador)
  useEffect(() => {
    if (!import.meta.env.DEV || !L) return;
    const w = window as unknown as { __cena?: unknown }, eu = { nome, H, linha: L, r, estado: (t: number) => TP.estado(L, t), pronta: quadro(cena!, TP.estado(L, L.dur)), ir: (t: number) => { larga(); tomaVez(vez.current); mostra(t); setModo(t >= L.dur ? 'fim' : 'meio'); }, tocadas: TOCADAS };
    w.__cena = eu; return () => { if (w.__cena === eu) delete w.__cena; };
  });

  // Esc no meio da história deixa a figura pronta, esteja o foco onde estiver (como no "Assistir" do exemplo); com ela pronta,
  // Esc volta a ser do livro. Num campo de texto ou com a lista da véspera aberta por cima, o Esc é deles
  useEffect(() => {
    if (!L || parado || modo === 'fim') return;
    const f = (e: KeyboardEvent) => {
      const a = e.target as HTMLElement | null;
      if (e.key !== 'Escape' || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|TEXTAREA)$/.test(a?.tagName || '') || document.querySelector('.lv-vesp-pop')) return;
      e.preventDefault(); ac.current.encerra();
    };
    addEventListener('keydown', f, true); return () => removeEventListener('keydown', f, true);
  }, [L, parado, modo]);

  /* a mão no desenho: arrastar leva a história para a frente e para trás; ao soltar, ela segue dali */
  const mao = useRef<{ x: number; t: number; moveu: boolean } | null>(null);
  const pega = (e: Mao) => { if (e.button || !L) return; e.currentTarget.setPointerCapture(e.pointerId); mao.current = { x: e.clientX, t: r.t, moveu: false }; };
  const leva = (e: Mao) => {
    const m = mao.current; if (!m || !L) return;
    if (!m.moveu) { if (Math.abs(e.clientX - m.x) < FOLGA) return; m.moveu = true; m.x = e.clientX; m.t = r.t; larga(); TOCADAS.add(nome); tomaVez(vez.current); setModo('meio'); }
    const x = TP.arrasta(L, m.t, (e.clientX - m.x) / (svg.current!.getBoundingClientRect().width * MAO));
    mostra(TP.assenta(L, x)); // no começo de um momento, a frase e a luz dele já aparecem acesas
    if (x <= 0 || x >= L.dur) { m.x = e.clientX; m.t = x; } // chegou à ponta: a volta responde na hora
  };
  const solta = () => { const m = mao.current; mao.current = null; if (!m?.moveu || !L) return; if (r.t >= L.dur || parado) { if (r.t >= L.dur) encerra(); } else toca(r.t); };

  /* o teclado, só com o foco no desenho ou num botão da figura (o Esc, em qualquer lugar: acima) */
  const tecla = (e: Tecla) => {
    if (!L || e.ctrlKey || e.metaKey || e.altKey) return;
    const noDesenho = e.target === svg.current, d = e.key === 'ArrowRight' || (noDesenho && e.key === 'ArrowUp') ? 1 : e.key === 'ArrowLeft' || (noDesenho && e.key === 'ArrowDown') ? -1 : 0;
    if (d > 0 && modo === 'fim') { // a história acabou: a seta volta a virar a página do livro
      if (e.key !== 'ArrowRight' || !noDesenho) return;
      e.preventDefault(); svg.current!.blur(); document.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', cancelable: true })); return;
    }
    if (d) { e.preventDefault(); momento(d as 1 | -1); }
    else if (e.key === 'Escape' && parado && modo !== 'fim') { e.preventDefault(); encerra(); }
    else if (noDesenho && e.key === ' ') { e.preventDefault(); deNovo(); }
    else if (noDesenho && e.key === 'Home') { e.preventDefault(); if (parado) mostra(TP.pronto(L, 0), true); else toca(0, true); }
    else if (noDesenho && e.key === 'End') { e.preventDefault(); encerra(); }
  };
  const viva = !!L && !falhou, n = L?.M.length || f.falas?.length || 1;
  const primeiro = parado && k <= 0, ultimo = modo === 'fim';
  return (
    <div className="fo-cena" ref={caixa} role="group" aria-label={f.desc} onKeyDown={tecla}>
      <svg ref={svg} className={viva ? 'fo-gira' : undefined} width={W * s} height={H * s} viewBox={`0 0 ${W} ${H}`}
        {...(viva ? { role: 'slider', tabIndex: 0, 'aria-label': 'Passos da figura', 'aria-valuemin': 1, 'aria-valuemax': n, onPointerDown: pega, onPointerMove: leva, onPointerUp: solta, onPointerCancel: solta } : { 'aria-hidden': true })}>
        <g ref={g} transform={`translate(${(W - LARGURA_PRONTA) / 2} 0)`} />
      </svg>
      <div className="fo-cena-pe" style={{ visibility: viva ? undefined : 'hidden', paddingRight: cena?.borda ? cena.borda * s : undefined }}>
        <p ref={frase} aria-hidden="true" style={cena?.nota ? { visibility: 'hidden' } : undefined} />
        {parado ? <>
          <button type="button" className="fo-cena-seta" onClick={() => { if (!primeiro) momento(-1); }} aria-disabled={primeiro} aria-label="Passo anterior" title="Passo anterior"><Icone nome="esquerda" tam={18} /></button>
          <button type="button" className="fo-cena-seta" onClick={() => { if (!ultimo) momento(1); }} aria-disabled={ultimo} aria-label="Próximo passo" title="Próximo passo"><Icone nome="direita" tam={18} /></button>
        </> : <button type="button" className="fo-cena-de" style={cena?.borda && !ultimo ? { visibility: 'hidden' } : undefined} onClick={() => { deNovo(); setVoltas((v) => v + 1); }}>
          <SetaDeNovo voltas={voltas} />Assistir de novo
        </button>}
      </div>
      <ol className="sr">{(f.falas || []).map((x, i) => <li key={i}>{x}</li>)}</ol>
      <div className="sr" ref={voz} aria-live="polite" />
    </div>
  );
}
