import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import type { Letra, MateriaId, Questao } from '../dados/tipos';
import { avisoGabarito, ehQuestaoAprendice, numeroQuestao, origemGabarito } from '../dados/tipos';
import { creditoProva } from '../logica/creditoProva';
import { rotuloNumero, useNumeroDaProva } from '../logica/numeroProva';
import { origemDoLink } from '../logica/origemLink';
import { blocosDoParagrafo, juntaQuebrasDoPdf, negritoNoMeio, perdeDestaque, perguntaETrecho, semMarcas } from '../logica/transcricao';
import { textoDoPrint, textoIncompleto } from '../logica/textoDoPrint';
import { materiaDoCodigo } from '../logica/fracao';
import { urlPrint } from '../dados/conteudo';
import { Icone } from './Icone';
import { defineTelaCheia, useTelaCheia } from './telaCheia';

const LETRAS: Letra[] = ['A', 'B', 'C', 'D', 'E'];

/** A questão aparece em texto (transcrição, ou sem print para mostrar)? Aí as alternativas também vão em texto e a linha da
 *  fonte fica embaixo delas. Regra única de todas as telas (30/12/2026: o Treino geral decidia sozinho, só pela falta do
 *  print, e a questão transcrita saía sem as alternativas): nenhuma tela refaz esta conta (testes/questaoEmTexto.test.ts). */
export function questaoEmTexto(q: Questao, print: string | null | undefined): boolean {
  return !!q.transcricao || !print;
}

/** Texto alternativo do print: o enunciado transcrito e as alternativas (princípio 1: o texto serve para acessibilidade e busca). */
export function textoAlternativo(q: Questao, comNumero = false) {
  const enun = textoDoPrint(q.enun, { numero: q.n, comNumero, materia: materiaDoCodigo(q.modulo) || materiaDoCodigo(q.sub) });
  return [enun, ...LETRAS.filter((l) => q.alts[l]).map((l) => `${l}) ${q.alts[l]}`)].join('\n');
}

/** Lupa: a imagem ampliada sobre um véu escuro (print da questão; figura da teoria, dono 23/11/2026, com `figura`). */
export function Lupa({ src, alt, aoFechar, figura = false, np }: { src: string; alt: string; aoFechar: () => void; figura?: boolean; np?: Questao['np'] }) {
  useEffect(() => {
    const f = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); aoFechar(); } };
    addEventListener('keydown', f, true);
    return () => removeEventListener('keydown', f, true);
  }, [aoFechar]);
  return (
    <div className={'veu lupa' + (figura ? ' lupa-fig' : '')} onClick={aoFechar} role="dialog" aria-modal="true" aria-label={figura ? 'Figura ampliada' : 'Questão ampliada'}>
      <button className="btn-ic lupa-fecha" onClick={aoFechar} aria-label="Fechar" autoFocus><Icone nome="fechar" /></button>
      {np ? <span className="lupa-np" onClick={(e) => e.stopPropagation()}><ImgPrint src={src} alt={alt} np={np} lupa /></span>
        : <img src={src} alt={alt} onClick={(e) => e.stopPropagation()} />}
    </div>
  );
}

/** Imagem do print. Fora dos simulados da prova inteira o número da questão some do print (dono, 07/12/2026) e, com ele, os
 *  traços da página da prova que sobraram na beira (varredura de 22/12/2026):
 *  - `np.cw`/`np.ch` cortam o cabeçalho do topo ("QUESTÃO 146"); `np.pw`/`np.ph`, o traço do pé, que separava da seguinte;
 *  - `np.m` cobre só o número com o papel da página; `np.e`/`np.d` cobrem o traço entre as colunas, nos lados;
 *  - `np.x` são outras tampas, para o que sobrou no meio de print montado de dois pedaços (risco do pé da página, coluna vizinha).
 *  `dim` (prova completa) guarda o lugar da imagem antes de ela chegar; a chave troca a imagem de uma questão para a outra, para
 *  a anterior não ficar na tela com o cabeçalho da nova.
 *  A imagem original não muda (no simulado ela aparece inteira). `data-fora`: quanto da altura saiu, em fração da largura. */
export function ImgPrint({ src, alt, np, dim, lupa = false }: { src: string; alt: string; np?: Questao['np']; dim?: Questao['dim']; lupa?: boolean }) {
  if (!np || !(np.m || np.cw || np.pw || np.e || np.d || np.x)) return <img key={src} src={src} alt={alt} width={dim?.[0]} height={dim?.[1]} />;
  const pct = (v = 0) => (v ? `${v * 100}%` : '0');
  const corta = !!(np.cw || np.pw);
  // na tela a altura some de verdade (margem negativa em fração da largura); na lupa, recorte
  const estilo: CSSProperties | undefined = !corta ? undefined
    : lupa ? { clipPath: `inset(${pct(np.ch)} 0 ${pct(np.ph)} 0)` } : { marginTop: pct(-(np.cw || 0)), marginBottom: pct(-(np.pw || 0)) };
  const tampas: CSSProperties[] = [];
  const area = ([x0, y0, x1, y1]: [number, number, number, number]): CSSProperties => ({ left: pct(x0), top: pct(y0), width: pct(x1 - x0), height: pct(y1 - y0) });
  if (np.m) tampas.push({ ...area(np.m), ...(np.f ? { background: np.f } : {}) });
  np.x?.forEach((a) => tampas.push(area(a)));
  const lado = (v: NonNullable<typeof np.e>, onde: CSSProperties) => { const [l, y0, y1] = Array.isArray(v) ? v : [v, 0, 1]; tampas.push({ ...onde, top: pct(y0), width: pct(l), height: pct(y1 - y0) }); };
  if (np.e) lado(np.e, { left: 0 });
  if (np.d) lado(np.d, { right: 0 });
  const caixa = (
    <span className="np-caixa" style={estilo}>
      <img key={src} src={src} alt={alt} width={dim?.[0]} height={dim?.[1]} data-fora={(np.cw || 0) + (np.pw || 0)} />
      {tampas.map((t, i) => <i key={i} className="np-tampa" style={t} aria-hidden />)}
    </span>
  );
  // respiro de 6 px onde o cabeçalho saiu: sem ele a 1ª linha encostava na beira e o canto redondo comia a ponta da letra
  return corta && !lupa ? <span className={'np-corte' + (np.cw ? ' np-topo' : '')}>{caixa}</span> : caixa;
}

/** "doctor´s", "D´Água": a prova usou o acento agudo solto no lugar do apóstrofo. O sinal fica o da prova; sai só a folga que a
 *  fonte dá dos dois lados dele (parecia "doctor ´ s"), e a linha não quebra antes dele (\u2060). */
const juntaAgudo = (p: string): ReactNode => p.includes('´')
  ? p.split(/(?<=\p{L})´(?=\p{L}|$)/u).flatMap((x, i) => (i ? [<span key={i} className="tr-agudo">{'\u2060´'}</span>, x] : [x])) : p;

/** Texto com a marcação da transcrição: **negrito**, ~~itálico~~, __sublinhado__ e quebras de linha. */
export function TextoBanca({ t }: { t: string }) {
  // "__" só marca quando cola numa palavra ("__trai__"); linha de lacuna ("_____") fica como está
  const partes = t.split(/(\*\*|~~|(?<!_)__(?=[^_\s])|(?<=[^_\s])__(?!_)|\n)/);
  const out: ReactNode[] = [];
  let neg = false, ita = false, sub = false;
  partes.forEach((p, i) => {
    if (p === '**') { neg = !neg; return; }
    if (p === '~~') { ita = !ita; return; }
    if (p === '__') { sub = !sub; return; }
    if (p === '\n') { out.push(<br key={i} />); return; }
    if (!p) return;
    let n: ReactNode = juntaAgudo(p);
    if (sub) n = <u key={'u' + i}>{n}</u>;
    if (ita) n = <i key={'i' + i}>{n}</i>;
    if (neg) n = <b key={'b' + i}>{n}</b>;
    out.push(<span key={i}>{n}</span>);
  });
  return <>{out}</>;
}

/** Questão só de texto: transcrição da prova oficial, organizada como a banca organizou, com a fonte entre parênteses. */
function EnunciadoTexto({ q, semPergunta }: { q: Questao; /** a pergunta (último parágrafo), com o trecho de que ela fala, está no painel, junto das alternativas */ semPergunta?: boolean }) {
  const tr = q.transcricao!;
  // quebras do PDF no meio da frase viram espaço; verso e quebra de propósito ficam (logica/transcricao.ts)
  const mat = materiaDoCodigo(q.modulo) || materiaDoCodigo(q.sub);
  return (
    <div className="q-transcricao">
      {/* o bloco de versos dentro do parágrafo sai como bloco próprio, como na prova (N13) */}
      {(semPergunta ? tr.enun.slice(0, -1 - (perguntaETrecho(tr)?.trecho?.length || 0)) : tr.enun).flatMap((p, i) => blocosDoParagrafo(juntaQuebrasDoPdf(p.t, mat)).map((b, j) => (
        <p key={`${i}-${j}`} className={'tr-' + p.a}>
          {i === 0 && j === 0 && !ehQuestaoAprendice(q) && <b className="tr-fonte">({q.escola} {q.ano}) </b>}
          <TextoBanca t={b} />
        </p>
      )))}
    </div>
  );
}

/** A pergunta da questão em cima das alternativas, no painel do computador (texto comprido; ver `perguntaETrecho`). Quando ela fala do
 *  trecho citado logo acima dela na prova, o trecho vem junto, pequeno, e a pergunta continua com a maior letra. */
export function PerguntaNoPainel({ q }: { q: Questao }) {
  const r = perguntaETrecho(q.transcricao), mat = materiaDoCodigo(q.modulo) || materiaDoCodigo(q.sub);
  if (!r) return null;
  const t = r.pergunta;
  return (
    <>
      {r.trecho && <div className="q-trecho">{r.trecho.map((p, i) => <p key={i}><TextoBanca t={juntaQuebrasDoPdf(p.t, mat)} /></p>)}</div>}
      <p className={'q-pergunta' + (t.length > 180 ? ' longa' : '') + (negritoNoMeio([t]) ? ' com-negrito' : '')}><TextoBanca t={juntaQuebrasDoPdf(t, mat)} /></p>
    </>
  );
}

/** Largura do print (regra do protótipo, app-atual/design/materia.js: ajustaPrint). Acima de 700 px:
 *  - o print estreita até o print inteiro + letras + Confirmar caberem na altura da tela (dono, 27/11/2026: "não é possível ver
 *    nem a metade da questão"); se nem no menor tamanho couber, não encolhe: fica na escala de leitura (30/12/2026);
 *  - nunca passa de 1,3x o tamanho natural (1,05x quando a escala da letra foi medida): um print estreito não vira letra gigante;
 *  - senão fica na largura da coluna e a linha A–E + Confirmar fica presa ao pé da tela.
 *  A largura vai em --q-pw no cartão: o print fica centrado e a linha da resposta acompanha a largura dele. */
/** Distância entre as linhas do texto do print, em pixels naturais (0 se não der para medir; -1 se a medida não é confiável). Os prints vêm de fontes com
 *  escalas muito diferentes (scan com ~28 px por linha, cadernos com ~10 px); com ela o print é mostrado numa escala em que
 *  a letra fica perto do mesmo tamanho em qualquer fonte. Mediana da distância entre os inícios de linhas escuras. */
const PASSO = new Map<string, number>();
function passoDasLinhas(img: HTMLImageElement): number {
  const k = img.currentSrc || img.src;
  const ja = PASSO.get(k);
  if (ja !== undefined) return ja;
  let passo = 0, viu = false;
  try {
    const nW = img.naturalWidth, W = Math.min(nW, 900), H = Math.round((W * img.naturalHeight) / nW);
    if (H > 0 && H <= 4000) {
      const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
      const cx = cv.getContext('2d', { willReadFrequently: true });
      if (cx) {
        cx.drawImage(img, 0, 0, W, H);
        const px = cx.getImageData(0, 0, W, H).data, minimo = Math.max(3, W * 0.012);
        const inicios: number[] = [], alturas: number[] = [], faixas: [number, number][] = [];
        let naLinha = false, y0 = 0;
        for (let y = 0; y < H; y++) {
          let escuros = 0;
          for (let x = 0; x < W; x += 2) { const o = (y * W + x) * 4; if (px[o] * 0.299 + px[o + 1] * 0.587 + px[o + 2] * 0.114 < 150) escuros += 2; }
          if (escuros >= minimo && !naLinha) { naLinha = true; y0 = y; inicios.push(y); }
          else if (escuros < minimo && naLinha) { naLinha = false; alturas.push(y - y0); faixas.push([y0, y - y0]); }
        }
        viu = inicios.length > 0;
        if (inicios.length >= 4) {
          alturas.sort((a, b) => a - b);
          const hMed = alturas[alturas.length >> 1] || 1;
          const difs = inicios.slice(1).map((v, i) => v - inicios[i]).filter((v) => v > hMed * 1.05 && v < hMed * 2.6).sort((a, b) => a - b);
          if (difs.length >= 3) passo = (difs[difs.length >> 1] * nW) / W;
          // letra que parece miúda pode ser só conta: expoente, índice e barra de fração contam como linha e encurtam a
          // distância. Sem as faixas baixas, a medida tem de continuar perto; senão não vale
          // (-1: a letra pode ser miúda mesmo, e o piso do print é maior; o teto volta a 1,3x)
          if (passo && passo < 19) {
            const teto = alturas[Math.floor(alturas.length * 0.75)] * 0.55, altas = faixas.filter((f) => f[1] >= teto);
            const h2 = altas.map((f) => f[1]).sort((a, b) => a - b)[altas.length >> 1] || 1;
            const d2 = altas.slice(1).map((f, i) => f[0] - altas[i][0]).filter((v) => v > h2 * 1.05 && v < h2 * 2.6).sort((a, b) => a - b);
            if (passo < 8 || (d2.length >= 3 && (d2[d2.length >> 1] * nW) / W > passo * 1.15)) passo = -1;
          }
        }
      }
    }
  } catch { passo = 0; }   // imagem de outra origem: sem medida, escala 1
  if (viu || passo) { PASSO.set(k, passo); PASSO_DA_PROVA.set(pastaDe(k), passo); }   // imagem ainda em branco (não decodificada) não vale como medida: mede de novo na próxima vez
  return passo;
}
/** Os prints de uma prova vêm da mesma fonte: enquanto a imagem não chega, vale a última distância medida na prova. */
const PASSO_DA_PROVA = new Map<string, number>();
const pastaDe = (url: string) => url.slice(0, url.lastIndexOf('/'));

/** Traz antes da hora o print da próxima questão e já mede a letra dele: ao abrir, ele aparece no tamanho certo. */
export function adiantaPrintMedido(url: string | null | undefined): void {
  if (!url || typeof Image === 'undefined') return;
  const im = new Image();
  im.onload = () => { passoDasLinhas(im); };
  im.src = url;
}

/** O tamanho em que cada imagem ficou, em cada janela, antes e depois da resposta. Fica na aba, como a resposta da visita: quem recarrega ou volta por
 *  "Questão anterior" encontra a imagem igual, sem refazer a conta (que dependia de a imagem já ter chegado; 31/12/2026). `w` 0: a largura toda. `vista`: o que
 *  aparecia sem rolar — 0, a questão; 1, também o pé ("Ampliar" e "Fonte"); 2, também "Ver em texto". */
interface LarguraDada { w: number; inteiro: boolean; vista: number }
const LARGURAS = 'aprendice.larguras';
const larguras = (): Record<string, LarguraDada> => { try { return JSON.parse(sessionStorage.getItem(LARGURAS) || '{}') || {}; } catch { return {}; } };
function lembraLargura(k: string, v: LarguraDada): void {
  try {
    const t = larguras(), d = t[k];
    if (d && d.w === v.w && d.inteiro === v.inteiro && d.vista === v.vista) return;
    delete t[k]; t[k] = v;
    for (const velha of Object.keys(t).slice(0, -120)) delete t[velha];
    sessionStorage.setItem(LARGURAS, JSON.stringify(t));
  } catch { /* sem armazenamento: refaz a conta a cada vez */ }
}

function useLarguraPrint(pr: HTMLDivElement | null, src: string | null) {
  // antes de pintar: num efeito comum, a imagem nova aparecia com a largura da questão anterior e se ajustava aos olhos do aluno
  useLayoutEffect(() => {
    const cartao = pr?.closest<HTMLElement>('.q-cartao');
    const img = pr?.querySelector('img');
    if (!pr || !cartao || !img) return;
    let respMax = 0, atual = 0, voltas = 0, medida = '', inteiro = false, mediuSem = false, wAntes = 0;
    let vista = 0, chave = '', certa = false, cede = 0;   // `certa`: a largura desta janela e deste momento já está decidida
    let refazer = -1;   // -1: a imagem ainda não chegou
    const tira = () => { atual = 0; cartao.style.removeProperty('--q-pw'); };
    const poe = (w: number) => { if (w) { atual = w; cartao.style.setProperty('--q-pw', w + 'px'); } else tira(); };
    // cartão que só rola por causa do respiro do topo (print já na largura mínima): fica sem o respiro
    const respiro = () => {
      if (!pr.querySelector('.np-topo')) return;
      pr.classList.remove('sem-respiro');   // mede sempre com ele
      const rola = cartao.scrollHeight - cartao.clientHeight;
      pr.classList.toggle('sem-respiro', rola > 0 && rola <= 6);
    };
    pr.classList.remove('sem-respiro');   // a questão nova não herda o da anterior
    const ajusta = () => {
      if (cede) return;   // cedendo lugar à linha da resposta: as medidas do meio do movimento não valem
      const resp = cartao.querySelector<HTMLElement>('.q-resp');
      if (innerWidth <= 700 || resp?.classList.contains('com-texto') || cartao.closest('.q-grade.em-texto')) { tira(); return; }
      const cs = getComputedStyle(cartao);
      // resposta ao lado do print (simulado no computador, forma 2): o print usa a altura toda e a largura da sua coluna
      const lado = cartao.classList.contains('q-lado-a-lado') && innerWidth >= 1101;
      const interno = cartao.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      if (lado) cartao.style.setProperty('--q-in', interno + 'px'); else cartao.style.removeProperty('--q-in');
      const colLado = lado ? (parseFloat(getComputedStyle(cartao).getPropertyValue('--q-col')) || 300) + 28 : 0;
      const col = lado ? interno - colLado : interno;
      // questão em duas colunas sem rolagem da página (.q-fixa, dono 02/12/2026): o limite é o pé do cartão, não o da
      // tela, e o que vem depois do print no enunciado ("Ver em texto") também tem de caber
      const fixa = !lado && !!cartao.closest('.q-fixa');
      // a janela, sem contar a barra de rolagem do cartão: ela aparece e some com o tamanho do print, e a conta recomeçaria a cada vez (o print tremia)
      const tela = `${Math.round(fixa ? cartao.offsetWidth : col)}x${innerHeight}`;
      if (tela !== medida) { medida = tela; voltas = 0; if (resp) mediuSem = false; }
      const semLetras = fixa && !resp, cedeu = fixa && !!resp;
      // em uma coluna (1280 com o menu aberto) a linha das letras cresce depois da resposta, e a conta feita do zero dava outro tamanho: também se lembra
      const umaCol = !fixa && !lado, feita = cedeu || (umaCol && !!cartao.closest('.respondida'));
      const nova = lado ? '' : `${src}|${tela}|${feita ? 'd' : 'a'}`, respondeuAgora = feita && chave === `${src}|${tela}|a`;
      if (nova !== chave) {
        chave = nova;
        const l = nova && !respondeuAgora && (fixa || feita) ? larguras()[nova] : undefined;
        certa = !!l;
        if (l) { poe(l.w); wAntes = l.w || col; inteiro = l.inteiro; vista = l.vista; mediuSem = true; }
      }
      if (certa) { respiro(); return; }
      // tamanho natural: o dos dados (prova completa, atributos da imagem), que vale antes de ela chegar; senão, o da imagem
      const natW = Number(img.getAttribute('width')) || img.naturalWidth, natH = Number(img.getAttribute('height')) || img.naturalHeight;
      if (!natW || !natH) { tira(); return; }
      // com a imagem a caminho a escala da letra é um palpite: serve para desenhar, não para guardar nem para decidir. Quando ela chega, a conta recomeça
      // do zero, com as mesmas voltas sempre: senão a mesma questão abria ora inteira, ora maior e rolando (01/01/2027)
      const medida1 = img.complete && !!img.naturalWidth;
      if (medida1 && refazer < 0) { refazer = 2; inteiro = false; mediuSem = false; voltas = 0; tira(); }
      // a altura da resposta depende da largura do print e vice-versa: usar a maior já vista nesta questão evita oscilar
      respMax = Math.max(respMax, resp ? resp.offsetHeight : 0);
      const pe = pr.querySelector<HTMLElement>('.q-print-pe');
      const rolado = !lado && cartao.closest('.q-fixa') ? cartao.scrollTop : 0;   // o cartão rolado por dentro não muda a conta
      const topo = pr.getBoundingClientRect().top + scrollY + rolado;
      const baixo = (resp && !lado ? respMax + (cartao.closest('.q-fixa') ? 4 : 14) : 0) + (pe ? pe.offsetHeight : 0) + (lado ? 24 : 8) + (pr.querySelector('.np-topo') ? 6 : 0);
      // largura "natural" na escala de letra comum (linha de ~25 px); com escala medida, o teto é 1,05x em vez de 1,3x
      const passo = img.complete && img.naturalWidth ? passoDasLinhas(img) : PASSO.get(img.src) ?? PASSO_DA_PROVA.get(pastaDe(img.src)) ?? 0, esc = passo > 0 ? Math.max(0.55, Math.min(1.9, 25 / passo)) : 1;
      const nw = natW * esc, ar = 1 / Math.max(0.05, natH / natW - (Number(img.dataset.fora) || 0));   // sem o que foi cortado do topo e do pé (np)
      let depois = 0;
      if (fixa) for (let e = pr.nextElementSibling as HTMLElement | null; e; e = e.nextElementSibling as HTMLElement | null) depois += e.offsetHeight + (parseFloat(getComputedStyle(e).marginTop) || 0);
      const chao = fixa ? cartao.getBoundingClientRect().bottom + scrollY - depois - 6 : innerHeight;
      const cabe = (chao - topo - baixo) * ar, cabePe = cabe + (fixa ? depois + 6 : 0) * ar, alvo = Math.min(col, (esc !== 1 ? 1.05 : 1.3) * nw);
      // dono, 27/11/2026: a questão inteira tem de aparecer sem rolar. O print diminui até caber na altura da tela, até 55% da escala de
      // leitura (com 40%, até 30/12/2026, a letra ficava com 7 a 8 px; 30% com a resposta ao lado, no simulado).
      // Com as letras no painel (aprovado pelo dono em 31/12/2026, `print-responder-ao-lado`) sobra a altura delas: o que já cabia fica maior, e o que não cabia só
      // aparece inteiro se der para ler (60%). Ao responder, a linha de "Próxima questão" entra embaixo: o print inteiro cede só essa
      // altura e continua inteiro, e o que rola não muda de tamanho
      const pisoSem = Math.max(320, Math.min(alvo, 0.6 * nw)), piso = semLetras ? pisoSem : Math.max(320, Math.min(alvo, (lado ? 0.3 : 0.55) * nw));
      // Se nem no menor tamanho a questão aparece inteira em cima da linha A–E (o pé do print e o "Ver em texto" podem ficar para rolar),
      // encolher não adianta (30/12/2026): ela fica com a letra perto do tamanho do texto do site e rola, com A–E e "Confirmar" presos no
      // pé. Antes ia ao mínimo, com letra de ~8 px, e rolava do mesmo jeito. Uma vez inteira, aceita uns pixels a menos: o pé do print
      // quebra em duas linhas quando ele estreita, e a largura iria e voltaria
      const fundo = (fixa ? cartao.getBoundingClientRect().bottom + scrollY : innerHeight) - (resp && !lado ? respMax : 0) - (pr.querySelector('.np-topo') ? 6 : 0);
      const cabeQuestao = (fundo - topo + 3) * ar;
      const oQueSeVe = (w: number, folga = 0) => (w <= cabe + folga + 14 * ar ? 2 : w <= cabePe + folga + 8 * ar ? 1 : 0);   // sem os respiros da conta
      const pisoAntigo = Math.max(320, Math.min(alvo, 0.55 * nw));   // a que cabia com as letras embaixo (138 px) continua inteira
      if (cedeu && !mediuSem) {
        // a questão já abriu respondida (F5, "Questão anterior") ou a janela mudou depois da resposta: refaz a conta de antes dela, para a
        // imagem ficar do tamanho em que o aluno a deixou
        const antes = cabeQuestao + respMax * ar;
        inteiro = antes >= pisoSem || antes - 136 * ar >= pisoAntigo;
        voltas = 0;
        wAntes = Math.min(col, Math.round(inteiro ? Math.min(alvo, Math.max(Math.min(pisoSem, Math.floor(antes) - 2), cabe + (respMax + 4) * ar)) : Math.max(pisoSem, 0.8 * nw)));
        vista = oQueSeVe(wAntes, (respMax + 4) * ar);
        mediuSem = medida1; atual = 0;
        if (!inteiro) poe(wAntes < col - 1 ? wAntes : 0);
      }
      const serve = cedeu ? inteiro : cabeQuestao >= piso * (inteiro ? 0.94 : 1) || (semLetras && cabeQuestao - 136 * ar >= pisoAntigo);
      if (inteiro && !serve) voltas++;
      inteiro = serve && voltas < 2;
      if (semLetras) mediuSem = true;
      if (cedeu) {
        // Legível primeiro (coordenação, 01/01/2027): o print que aparecia inteiro cede a altura da linha da resposta, mas nunca passa de 55% da escala
        // de leitura para baixo. Entre o que estava à vista, sai primeiro "Ver em texto", depois o pé ("Ampliar" e "Fonte"), que ficam a uma rolagem
        // curta; se nem a questão sozinha cabe a 55%, ele não muda de tamanho e rola. O pé quebra em duas linhas quando o print estreita: mede de novo
        const de = atual;
        if (inteiro) {
          const partida = Math.min(wAntes, atual || col), altoPe = pe ? pe.offsetHeight : 0, minimo = Math.min(wAntes, 0.55 * nw);
          let coube = false;
          for (let v = vista; v >= 0 && !coube; v--) {
            let w = partida, alto = altoPe, folga = v === 2 ? cabe : v === 1 ? cabePe : cabeQuestao - 2;
            poe(w < col - 1 ? w : 0);
            for (let i = 0; i < 4; i++) {
              const alvoW = Math.round(Math.min(w, Math.max(minimo, folga)));
              poe(alvoW < col - 1 ? alvoW : 0);
              const h = pe ? pe.offsetHeight : 0;
              if (alvoW === w && h === alto) break;
              if (v) folga -= (h - alto) * ar;
              w = alvoW; alto = h;
            }
            coube = folga >= minimo - 1 - (v === 2 ? 14 : v ? 8 : 0) * ar;   // no limite, vale sem os respiros da conta (como em oQueSeVe)
          }
          if (!coube) { inteiro = false; poe(wAntes < col - 1 ? wAntes : 0); }
        }
        const para = atual;
        if (respondeuAgora && de !== para && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
          // só no momento da resposta o tamanho muda com movimento
          poe(de); void pr.offsetWidth;
          cartao.classList.add('cede'); poe(para);
          cede = window.setTimeout(() => { cede = 0; cartao.classList.remove('cede'); respiro(); ajusta(); }, 320);
        } else respiro();
        if (medida1) { certa = true; lembraLargura(chave, { w: para, inteiro, vista }); }
        return;
      }
      if (semLetras) wAntes = atual || col;
      const pw = Math.round(inteiro ? Math.min(alvo, Math.max(semLetras ? Math.min(piso, Math.floor(cabeQuestao) - 2) : piso, cabe)) : Math.max(piso, Math.min(col, 0.8 * nw)));
      const passouDoPe = inteiro && semLetras && atual > cabeQuestao;   // uns pixels a mais já cortariam a última alternativa
      if (pw >= col - 1) tira();
      else if (!atual || Math.abs(pw - atual) > 24 || passouDoPe) { poe(pw); if (semLetras) wAntes = pw; }   // sem tremer por poucos pixels
      if (fixa) respiro();
      if (semLetras) {
        wAntes = atual || col;
        const fim = cartao.getBoundingClientRect().bottom - cartao.scrollTop, aVista = (e?: Element | null) => !e || e.getBoundingClientRect().bottom <= fim;
        vista = !aVista(pe) ? 0 : aVista(pr.parentElement?.lastElementChild) ? 2 : 1;
        if (medida1) lembraLargura(chave, { w: atual, inteiro, vista });
      }
      if (umaCol && feita && medida1) lembraLargura(chave, { w: atual, inteiro, vista });
      if (refazer > 0) { refazer--; ajusta(); }
    };
    ajusta();
    img.addEventListener('load', ajusta);
    addEventListener('resize', ajusta);
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => ajusta()) : null;
    ro?.observe(cartao);
    // as letras entram e saem de baixo do print (antes e depois da resposta) sem mudar o tamanho do cartão
    const mo = typeof MutationObserver !== 'undefined' ? new MutationObserver(() => { respMax = 0; ajusta(); }) : null;
    mo?.observe(cartao, { childList: true });
    return () => { clearTimeout(cede); cartao.classList.remove('cede'); img.removeEventListener('load', ajusta); removeEventListener('resize', ajusta); ro?.disconnect(); mo?.disconnect(); tira(); };
  }, [pr, src]);
}

/** A linha única da fonte, logo abaixo da questão (dono, 02/12/2026: "tire esta fonte no meio das informações, deixe apenas
 *  a fonte da instituição da prova e, se tiver, do cursinho também, abaixo da questão"). A prova (crédito com o site oficial
 *  da banca, logica/creditoProva.ts), a fase, o número só no simulado e, quando o gabarito veio de resolução publicada, o
 *  cursinho. Antes ela aparecia também no topo do cartão, no cabeçalho e no rodapé da correção; agora só aqui (a aba Fonte
 *  continua com o registro completo). Questão Aprendice: nenhuma fonte (dono, 02/12/2026). */
export function LinhaFonte({ q, noPe }: { q: Questao; noPe?: boolean }) {
  const comNumero = useNumeroDaProva();
  if (ehQuestaoAprendice(q)) return null;
  const cred = creditoProva(q);
  const limpa = (x: string | undefined) => (x || '').replace(/\s+/g, ' ').trim();
  const extra = [limpa(q.fase), limpa(rotuloNumero(q, comNumero))].filter(Boolean).join(' · ');
  const conteudo = (
    <>
      <span className="q-lf-r">Fonte:</span>{' '}
      {cred.site
        ? <a className="q-lf-prova" href={cred.site} target="_blank" rel="noreferrer noopener" title={cred.titulo}><span className="q-pf-t">{cred.texto}{extra ? ` · ${extra}` : ''}</span> <Icone nome="externo" tam={13} /></a>
        : <span className="q-lf-prova" title={cred.titulo}><span className="q-pf-t">{cred.texto}{extra ? ` · ${extra}` : ''}</span></span>}
      {q.gabFonte === 'resolucao' && <span className="q-lf-cur"> · Gabarito de resolução publicada por cursinho</span>}
    </>
  );
  return noPe ? <span className="q-print-fonte">{conteudo}</span> : <p className="q-fonte-linha">{conteudo}</p>;
}

/** Print fiel da questão original. Sistema do protótipo: etiquetas no topo do cartão (nível, conteúdo) com o marcador à
 *  direita; o print em papel branco com o pé "Ampliar" e a linha da fonte (link do site oficial da banca).
 *  `fonteEmBaixo`: quem chama põe a linha da fonte embaixo das alternativas (questão com alternativas em texto); sem ele,
 *  a linha vai no pé do print ou logo abaixo do texto. `semFonte` (simulado): sem a linha embaixo do texto. */
export function EnunciadoQuestao({ m, q, numero, print, antes, depois, acao, semFonte, fonteEmBaixo, semPergunta }: { m?: MateriaId; q: Questao; numero?: string; print?: string | null; antes?: ReactNode; depois?: ReactNode; acao?: ReactNode; semFonte?: boolean; fonteEmBaixo?: boolean; semPergunta?: boolean }) {
  const [lupa, setLupa] = useState(false);
  const [txt, setTxt] = useState(false);
  const src = print !== undefined ? print : m ? urlPrint(m, q.id) : null;
  // a transcrição que fala do termo sublinhado sem a marcação perderia o destaque da banca: abre no print (item 4)
  const soNoPrint = !!src && perdeDestaque(q.transcricao);
  // trocou de questão: texto ou imagem se decide já no primeiro desenho. Num efeito, a nova aparecia por um instante como a anterior, e o painel media errado
  const qual = `${q.id}|${soNoPrint}`;
  const [visto, setVisto] = useState({ qual, original: soNoPrint });
  if (visto.qual !== qual) setVisto({ qual, original: soNoPrint });
  const original = visto.qual === qual ? visto.original : soNoPrint, setOriginal = (v: boolean) => setVisto({ qual, original: v });
  const [prEl, setPrEl] = useState<HTMLDivElement | null>(null);
  useLarguraPrint(prEl, src);
  const aprendice = ehQuestaoAprendice(q);
  // o número da questão dentro do print (e no texto dele) só aparece no simulado da prova inteira (dono, 07/12/2026)
  const comNumero = useNumeroDaProva();
  const alt = useMemo(() => textoAlternativo(q, comNumero), [q, comNumero]);
  // o texto do PDF que perdeu fração ou símbolo não é oferecido: o print está completo (varredura de 22/12/2026)
  const temTexto = useMemo(() => !textoIncompleto(q.enun, materiaDoCodigo(q.modulo) || materiaDoCodigo(q.sub)), [q]);
  const npTela = comNumero ? undefined : q.np;
  // a linha da fonte embaixo do texto (sem print à vista); com o print, ela fica no pé dele
  const linhaTexto = !semFonte && !fonteEmBaixo && !aprendice ? <LinhaFonte q={q} /> : null;
  return (
    <div className="q-enun">
      <div className="q-meta">
        {numero && <span className="etq cor">{numero}</span>}
        {antes}
        {aprendice && <span className="etq cor">Questão Aprendice</span>}
        {depois}
        {acao && <span className="q-meta-acao">{acao}</span>}
      </div>
      {/* gabarito do Aprendice (princípio 2): o aviso aparece já antes de responder, não só na correção */}
      {avisoGabarito(q) && <p className="q-gab-ap"><span className="etq aviso"><Icone nome="info" tam={14} /> {avisoGabarito(q)}</span></p>}
      {q.transcricao && !original ? (
        <>
          <EnunciadoTexto q={q} semPergunta={semPergunta} />
          {linhaTexto}
          {src && <button className="q-ver-txt" onClick={() => setOriginal(true)}><Icone nome="arquivo" tam={15} /> Ver a questão original (print da prova)</button>}
        </>
      ) : src ? (
        <div className="q-print" ref={setPrEl}>
          <button className="q-print-img" onClick={() => setLupa(true)} aria-label="Ampliar a questão">
            <ImgPrint src={src} alt={alt} np={npTela} dim={q.dim} />
          </button>
          <div className="q-print-pe">
            <button className="q-amplia" onClick={() => setLupa(true)}><Icone nome="lupa" tam={14} /> Ampliar</button>
            {/* a linha única da fonte (crédito de direito autoral com o site oficial da banca; dono, 27/11 e 02/12/2026) */}
            {!fonteEmBaixo && <LinhaFonte q={q} noPe />}
          </div>
        </div>
      ) : (
        <div className="q-texto" aria-label="Texto da questão">
          <p className="aviso-previa"><Icone nome="info" tam={15} /> O print desta questão não está disponível aqui. O texto abaixo é o da prova.</p>
          <p style={{ whiteSpace: 'pre-line' }}>{q.enun}</p>
          {linhaTexto}
        </div>
      )}
      {src && q.transcricao && original && (
        <button className="q-ver-txt" onClick={() => setOriginal(false)}><Icone nome="arquivo" tam={15} /> {soNoPrint ? 'Ver em texto (os sublinhados aparecem apenas na imagem da prova)' : 'Voltar para o texto'}</button>
      )}
      {src && !q.transcricao && temTexto && (
        <button className="q-ver-txt" onClick={() => setTxt(!txt)} aria-expanded={txt}><Icone nome="arquivo" tam={15} /> {txt ? 'Esconder texto' : 'Ver em texto'}</button>
      )}
      {src && txt && !q.transcricao && temTexto && <div className="q-texto" style={{ whiteSpace: 'pre-line' }}>{alt}</div>}
      {lupa && src && <Lupa src={src} alt={alt} aoFechar={() => setLupa(false)} np={npTela} />}
    </div>
  );
}

/** O tamanho das alternativas no painel, antes de abrir a dica: quem vai à Teoria e volta com ela aberta as encontra iguais. */
let JUNTAS: { qual: string; como: string[] } = { qual: '', como: [] };

/** Resposta dentro do cartão (sistema do protótipo): "Sua resposta" + as cinco letras numa linha e, embaixo, a linha de ações
 *  (dica, confirmar / próxima). Presa ao pé da tela enquanto o print rola. */
export function RespostaCartao({ children, ...p }: { q: Questao; escolha: Letra | null; aoEscolher: (l: Letra) => void; revelado: boolean;
  riscadas: Set<Letra>; aoRiscar: (l: Letra) => void; mostrarTexto: boolean; jaFoi?: Letra | null; children?: ReactNode;
  /** no alto do painel, sem rolar com as alternativas: a segunda chance */ topo?: ReactNode;
  /** no painel do computador (questão em texto, antes de responder): as alternativas rolam e as ações ficam presas embaixo */ noPainel?: boolean;
  /** em cima das alternativas, no painel: o aviso de questão já respondida e a pergunta */ antes?: ReactNode; /** entre as alternativas e as ações, sempre à vista: a dica */ depois?: ReactNode }) {
  const lista = useRef<HTMLDivElement>(null), dica = useRef<HTMLDivElement>(null);
  // a dica aberta no painel aparece inteira: se não couber embaixo do "Confirmar", o painel rola até ela (31/12/2026)
  const comDica = !!p.noPainel && !!p.depois;
  useLayoutEffect(() => { if (comDica) dica.current?.scrollIntoView({ block: 'nearest' }); }, [comDica, p.q.id]);
  // saindo de uma questão corrigida, as letras da nova nascem de novo: sem isso, o verde e o vermelho da anterior se apagavam aos poucos em
  // cima delas (31/12/2026). Só nesse caso: na prova sem correção, o foco do teclado continua onde estava
  const [vez, setVez] = useState({ id: p.q.id, corrigida: p.revelado, n: 0 });
  if (vez.id !== p.q.id || vez.corrigida !== p.revelado) setVez({ id: p.q.id, corrigida: p.revelado, n: vez.n + (vez.id !== p.q.id && vez.corrigida ? 1 : 0) });
  // no painel, alternativas compridas ganham letra e respiro um pouco menores quando só assim cabem todas à vista; se nem assim couberem,
  // ficam do tamanho normal e a lista rola. Com a dica aberta ou na última tentativa nada muda de tamanho
  useLayoutEffect(() => {
    const el = lista.current;
    if (!p.noPainel || !el) return;
    const passa = () => el.scrollHeight > el.clientHeight + 1;
    // há alternativa embaixo da dobra: o pé da lista ganha uma sombra (.tem-mais)
    const sinal = () => {
      const alts = el.querySelectorAll('.alt'), ultima = alts[alts.length - 1];   // só o respiro do pé de fora não é "há mais"
      el.classList.toggle('tem-mais', el.scrollHeight - el.scrollTop - el.clientHeight > 6 && (!ultima || ultima.getBoundingClientRect().bottom > el.getBoundingClientRect().bottom + 1));
      el.classList.toggle('tem-antes', el.scrollTop > 6);
    };
    const mede = () => {
      const nesta = `${p.q.id}|${innerWidth}x${innerHeight}`;
      // com a dica ou o aviso abertos nada muda de tamanho; só a janela que mudou, com o trecho citado em cima, mede de novo
      const igual = JUNTAS.qual === nesta;
      if (el.parentElement?.querySelector('.q-dica-aberta, .sc') && (igual || !el.querySelector('.q-trecho'))) { if (igual) el.classList.add(...JUNTAS.como); sinal(); return; }
      el.classList.remove('juntas', 'bem-juntas');
      if (passa()) {
        el.classList.add('juntas');
        // com o trecho citado em cima da pergunta há mais um passo, e elas ficam nele mesmo quando não cabem todas: cada letra a mais à vista conta
        if (passa()) { if (el.querySelector('.q-trecho')) el.classList.add('bem-juntas'); else el.classList.remove('juntas'); }
      }
      JUNTAS = { qual: nesta, como: ['juntas', 'bem-juntas'].filter((c) => el.classList.contains(c)) };
      sinal();
    };
    el.addEventListener('scroll', sinal, { passive: true });
    el.scrollTop = 0;   // a questão nova começa do alto
    mede();
    document.fonts?.ready.then(mede);
    if (typeof ResizeObserver === 'undefined') return () => el.removeEventListener('scroll', sinal);
    const ro = new ResizeObserver(mede), mo = new MutationObserver(mede); // a pergunta entra e sai da lista
    ro.observe(el);
    mo.observe(el, { childList: true });
    return () => { ro.disconnect(); mo.disconnect(); el.removeEventListener('scroll', sinal); };
  }, [p.noPainel, p.q.id]);
  // dica aberta em janela baixa, com o trecho citado em cima: se sobra menos da metade das letras à vista, a lista desce até a pergunta; o trecho
  // fica logo acima, com a sombra de que há mais
  useLayoutEffect(() => {
    const el = lista.current;
    if (!comDica || !el) return;
    let vivo = true;
    const desce = () => {
      const t = el.querySelector('.q-trecho'), q = el.querySelector('.q-pergunta');
      if (!vivo || !t || !q || el.scrollTop > 6) return;
      const c = el.getBoundingClientRect(), a = [...el.querySelectorAll('.alt')], vistas = a.filter((x) => x.getBoundingClientRect().bottom <= c.bottom + 1).length;
      if (vistas < a.length / 2) el.scrollTop += q.getBoundingClientRect().top - c.top - 10;
    };
    desce(); document.fonts?.ready.then(desce);
    const depois = () => requestAnimationFrame(desce);   // a janela encolheu com a dica aberta
    addEventListener('resize', depois);
    return () => { vivo = false; removeEventListener('resize', depois); };
  }, [comDica, p.q.id]);
  // última tentativa em janela baixa: o aviso ocupa o alto do painel, e às vezes só sobrava à vista a letra que o aluno acabou de errar. Se
  // nenhuma das abertas aparece inteira, a lista desce até a primeira delas (01/01/2027)
  const aviso = !!p.noPainel && !!p.topo;
  useLayoutEffect(() => {
    const el = lista.current;
    if (!aviso || !el) return;
    let vivo = true;
    const mostra = () => {
      if (!vivo) return;
      const c = el.getBoundingClientRect(), livres = [...el.querySelectorAll('.alt:not([disabled])')], onde = () => livres.map((x) => x.getBoundingClientRect());
      // com o trecho citado em cima, primeiro desce só até a pergunta, como com a dica
      const q = el.querySelector('.q-trecho') && el.querySelector('.q-pergunta');
      if (q && el.scrollTop < 6 && onde().filter((r) => r.bottom <= c.bottom + 1).length < livres.length / 2) el.scrollTop += q.getBoundingClientRect().top - c.top - 10;
      const a = onde();
      if (a.length && !a.some((r) => r.top >= c.top - 1 && r.bottom <= c.bottom + 1)) el.scrollTop += a[0].top - c.top - 8;
    };
    mostra(); document.fonts?.ready.then(mostra);
    return () => { vivo = false; };
  }, [aviso, p.q.id]);
  return (
    <div className={'q-resp' + (p.mostrarTexto ? ' com-texto' : '') + (p.noPainel ? ' no-painel' : '')}>
      {p.topo}
      <div className="q-bolhas" ref={lista}>
        {p.antes}
        <Alternativas key={vez.n} q={p.q} escolhida={p.escolha} aoEscolher={p.aoEscolher} revelado={p.revelado} riscadas={p.riscadas} aoRiscar={p.aoRiscar} mostrarTexto={p.mostrarTexto} jaFoi={p.jaFoi} />
      </div>
      {p.depois && <div className="q-dica-aberta" role="status" ref={dica}>{p.depois}</div>}
      {children && <div className="q-acoes">{children}</div>}
    </div>
  );
}

export type AbaPainel = 'res' | 'teo' | 'fon';

/** Abas do painel da questão: Resolução · Teoria · Fonte. */
export function AbasPainel({ aba, aoMudar, sem, responder }: { aba: AbaPainel; aoMudar: (a: AbaPainel) => void; sem?: AbaPainel[]; /** as alternativas estão no painel: a 1ª aba é "Responder" até a resposta */ responder?: boolean }) {
  const l = ([['res', responder ? 'Responder' : 'Resolução'], ['teo', 'Teoria'], ['fon', 'Fonte']] as [AbaPainel, string][]).filter(([k]) => !sem?.includes(k));
  return (
    <div className="q-abas" role="tablist" aria-label={responder ? 'Responder, teoria e fonte' : 'Resolução, teoria e fonte'}>
      {l.map(([k, t]) => (
        <button key={k} role="tab" aria-selected={aba === k} tabIndex={aba === k ? 0 : -1} onClick={() => aoMudar(k)}
          onKeyDown={(e) => { if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return; e.preventDefault(); e.stopPropagation(); const i = l.findIndex(([x]) => x === k); const n = l[(i + (e.key === 'ArrowRight' ? 1 : l.length - 1)) % l.length][0]; aoMudar(n); (e.currentTarget.parentElement?.querySelectorAll('button')[l.findIndex(([x]) => x === n)] as HTMLElement | undefined)?.focus(); }}>{t}</button>
      ))}
    </div>
  );
}

/** Aba "Fonte": de onde vem a questão, com o link do site oficial da banca (dono, 27/11/2026: nunca o lugar exato de onde
 *  a cópia foi tirada; esse link fica só nos dados, em `url`). */
export function FonteQuestao({ q }: { q: Questao }) {
  // Questão Aprendice: sem fonte nem link de origem na tela (dono, 02/12/2026)
  if (ehQuestaoAprendice(q)) return <div className="q-fonte-aba"><p className="miolo">Questão Aprendice: criada pelo Aprendice no estilo das provas. Não é questão de vestibular.</p></div>;
  const cred = creditoProva(q);
  const comNumero = useNumeroDaProva();
  const linhas: [string, ReactNode][] = [
    ['Prova', q.escola], ['Ano', q.ano],
    ...(q.fase ? [['Fase', q.fase] as [string, ReactNode]] : []),
    ...(comNumero && q.n ? [['Questão', numeroQuestao(q)] as [string, ReactNode]] : []),
    ...(q.banca && q.banca !== q.escola ? [['Banca', q.banca] as [string, ReactNode]] : []),
    // de onde é o arquivo: caderno oficial ou cópia (revisão de 19/11/2026, item 19), sem o nome de quem publicou a cópia (dono, 27/11/2026)
    ['Origem', origemDoLink(q.url, q.origem).rotulo],
    // questão indisponível (dono, 19/11/2026); gabarito do Aprendice (princípio 2): o mesmo texto da correção
    ['Gabarito', q.indisponivel ? 'Questão indisponível. A banca do Aprendice encontrou um erro no gabarito oficial, e a banca da prova não publicou errata. A questão fica apenas para consulta, sem resposta nem correção, e não entra em treinos, simulados e revisões.' : origemGabarito(q)],
  ];
  return (
    <div className="q-fonte-aba">
      <dl className="q-props">{linhas.map(([t, d]) => <div key={t}><dt>{t}</dt><dd>{d}</dd></div>)}</dl>
      {cred.site && <a className="q-orig" href={cred.site} target="_blank" rel="noreferrer noopener" title={cred.titulo}><Icone nome="externo" tam={16} /> {cred.titulo}</a>}
    </div>
  );
}

/** Leva o painel Resolução · Teoria · Fonte à vista (na coluna única ele fica embaixo do cartão). */
export function mostraPainel(topo = false) {
  const el = document.getElementById('q-lado');
  const corpo = document.getElementById('q-lado-corpo');
  if (corpo && topo) corpo.scrollTop = 0;
  if (!el) return;
  const r = el.getBoundingClientRect();
  if (r.top > innerHeight * 0.55 || r.bottom < 120) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

/** Botão "Tela cheia" da barra de estudo: esconde o menu e deixa só a questão. */
export function BotaoTelaCheia() {
  const on = useTelaCheia();
  return (
    <button className={'q-tela' + (on ? ' on' : '')} onClick={() => defineTelaCheia(!on)} aria-pressed={on} title={on ? 'Sair da tela cheia (Esc)' : 'Tela cheia: só a questão'}>
      <Icone nome={on ? 'sair' : 'tela'} /><span>{on ? 'Sair da tela cheia' : 'Tela cheia'}</span>
    </button>
  );
}

/** Alternativas: letra + (quando não há print) o texto. Riscar com o botão direito ou Shift+letra. */
export function Alternativas({ q, escolhida, aoEscolher, revelado, riscadas, aoRiscar, mostrarTexto, jaFoi }: {
  q: Questao; escolhida: Letra | null; aoEscolher: (l: Letra) => void; revelado: boolean;
  riscadas: Set<Letra>; aoRiscar: (l: Letra) => void; mostrarTexto: boolean;
  /** a letra que o aluno já marcou e errou (segunda chance): riscada, não responde mais */ jaFoi?: Letra | null;
}) {
  const letras = LETRAS.filter((l) => q.alts[l] !== undefined || !Object.keys(q.alts).length);
  return (
    <div className={'alts' + (mostrarTexto ? ' com-texto' : '') + (mostrarTexto && negritoNoMeio(Object.values(q.alts)) ? ' com-negrito' : '')} role="radiogroup" aria-label="Alternativas">
      {letras.map((l) => {
        const cls = ['alt'];
        if (escolhida === l) cls.push('sel');
        if (l === jaFoi) cls.push('ja-foi'); else if (riscadas.has(l)) cls.push('riscada');
        if (revelado && l === q.gab) cls.push('certa');
        if (revelado && escolhida === l && l !== q.gab) cls.push('errada');
        return (
          <button key={l} className={cls.join(' ')} role="radio" aria-checked={escolhida === l} disabled={revelado || l === jaFoi}
            onClick={() => aoEscolher(l)} onContextMenu={(e) => { e.preventDefault(); aoRiscar(l); }}
            aria-label={`Alternativa ${l}${mostrarTexto && q.alts[l] ? ': ' + semMarcas(q.alts[l]!) : ''}${l === jaFoi ? ' (não é a certa)' : riscadas.has(l) ? ' (riscada)' : ''}`}>
            <span className="alt-l">{l}</span>
            {mostrarTexto && q.alts[l] && <span className="alt-t"><TextoBanca t={q.alts[l]!} /></span>}
            {l === jaFoi && <i className="sc-risco" aria-hidden="true" />}
          </button>
        );
      })}
    </div>
  );
}

/** Cronômetro com pausa (pausa sozinho quando a aba fica escondida). */
export function useCronometro(ativo: boolean, chave: string) {
  const [seg, setSeg] = useState(0);
  const [pausado, setPausado] = useState(false);
  const ref = useRef({ ini: Date.now(), acum: 0 });
  useEffect(() => { ref.current = { ini: Date.now(), acum: 0 }; setSeg(0); setPausado(false); }, [chave]);
  useEffect(() => {
    if (!ativo || pausado) return;
    ref.current.ini = Date.now();
    const t = setInterval(() => setSeg(Math.floor((ref.current.acum + Date.now() - ref.current.ini) / 1000)), 500);
    const vis = () => { if (document.hidden) setPausado(true); };
    document.addEventListener('visibilitychange', vis);
    return () => { ref.current.acum += Date.now() - ref.current.ini; clearInterval(t); document.removeEventListener('visibilitychange', vis); };
  }, [ativo, pausado, chave]);
  const total = () => Math.floor((ref.current.acum + (ativo && !pausado ? Date.now() - ref.current.ini : 0)) / 1000);
  return { seg, pausado, alterna: () => setPausado((p) => !p), total };
}
