/**
 * O TÍTULO DA PÁGINA do caderno, em duas linhas e duas letras (dono, 31/12/2026: "Ocupar duas linhas misturar a fonte atual com a fonte original
 * do aprendice para fazer um titulo mais dinamico e ocupar um pouco mais espaco do caderno"): "Cursiva grande", a que ele escolheu em 01/01/2027
 * (`titulo-caderno-3`, B). A reta em cima e a cursiva com quase o dobro dela embaixo, como em "Tutorial de / Lettering" (docs/revisao/mat/referencias-caderno/LEIA.md). Tudo é medido em linhas da pauta: a base das duas letras assenta em cima de uma linha.
 * Nenhuma outra letra muda ("Os outros NAO!"), e o desenho não diminui nem troca de versão por causa do título.
 */
const PAUTA = 30;
/** onde a letra assenta na linha `n` da folha, a partir do alto do título: a pauta passa 25 + 30(n - 1) abaixo dele, e a letra fica um fio acima */
export const baseDaLinha = (n: number) => 24 + PAUTA * (n - 1);
/** a letra de `alto` linhas de altura, em px: maiúscula da Inter Tight = 0,727 do corpo; haste alta da Dancing Script = 0,72 */
const reta = (alto: number) => Math.round(alto * PAUTA / 0.727 * 2) / 2, cursiva = (alto: number) => Math.round(alto * PAUTA / 0.72 * 2) / 2;

/** um tamanho do título: pautas que ele ocupa (o texto começa na linha seguinte), a linha em que cada letra assenta e a altura dela em linhas */
interface Degrau { ocupa: number; reta?: [linha: number, alto: number]; cur: [linha: number, alto: number]; /** a palavra de ligação antes da cursiva */ liga?: number }
/** do maior para o menor; o último cabe no lugar que o título já tinha (as duas letras na linha 1) */
const DUAS: Degrau[] = [{ ocupa: 6, reta: [1, 1.5], cur: [4, 2.7], liga: 0.9 }, { ocupa: 5, reta: [1, 1.35], cur: [3, 1.95], liga: 0.8 }, { ocupa: 3, reta: [1, 1.2], cur: [1, 1.9], liga: 0.8 }];
/** título de uma palavra só: a cursiva sozinha */
const UMA: Degrau[] = [{ ocupa: 5, cur: [3, 2.7] }, { ocupa: 4, cur: [2, 2.3] }, { ocupa: 3, cur: [1, 1.8] }];

/** o menor respiro entre as duas linhas; na tela, da letra mais alta até a borda da folha (o título começa 32 abaixo dela) e do ponto mais baixo do
 *  título (a perna ou o risco) até o topo das maiúsculas do texto */
const RESPIRO = 6, ALTO = 32, BORDA_TELA = 11, TEXTO_TELA = 14.5;
const TELA = typeof document === 'undefined' ? null : document.createElement('canvas').getContext('2d');
interface Tinta { a: number; b: number; cima: number; baixo: number; desce: boolean; /** palavra de ligação, na letra reta */ liga: boolean }
/** a tinta de cada letra de uma linha: onde começa, onde acaba, o alto e o baixo, na medida da folha e a partir do canto do título */
function tinta(h: HTMLElement, l: HTMLElement, apoio: number, k: number, /** só a primeira linha do texto */ primeira = 0): Tinta[] {
  const o: Tinta[] = [], r = document.createRange(), x0 = h.getBoundingClientRect().left;
  if (!TELA) return o;
  const w = document.createTreeWalker(l, NodeFilter.SHOW_TEXT); let y0 = NaN;
  for (let n: Node | null; (n = w.nextNode());) {
    const e = getComputedStyle(n.parentElement!), fs = parseFloat(e.fontSize);
    TELA.font = `${e.fontWeight} 100px ${e.fontFamily}`;
    for (let i = 0; i < n.nodeValue!.length; i++) {
      const c = n.nodeValue![i]; if (!c.trim()) continue;
      r.setStart(n, i); r.setEnd(n, i + 1);
      const b = r.getBoundingClientRect(); if (primeira) { if (Number.isNaN(y0)) y0 = b.bottom; else if (b.top > y0 - 4 * k) return o; }
      const m = TELA.measureText(c), x = (b.left - x0) / k, d = m.actualBoundingBoxDescent * fs / 100;
      o.push({ a: x - m.actualBoundingBoxLeft * fs / 100, b: x + m.actualBoundingBoxRight * fs / 100, cima: apoio - m.actualBoundingBoxAscent * fs / 100, baixo: apoio + d, desce: d > 0.1 * fs, liga: !!n.parentElement!.closest('.fo-tl') });
    }
  }
  return o;
}
/** quanto falta de respiro entre a linha de cima e a de baixo (0 ou menos: não se tocam) */
const aperto = (em: Tinta[], de: Tinta[], /** quanto as letras podem estar de lado e ainda contar */ lado = 5) => { let v = 99; for (const x of em) for (const y of de) if (x.a - lado < y.b && y.a < x.b + lado) v = Math.min(v, y.cima - x.baixo); return RESPIRO - v; };

/** põe o título neste degrau; falso quando a perna da cursiva encostaria no texto de baixo, mesmo um pouco menor */
function poe(h: HTMLElement, d: Degrau, k: number): boolean {
  const q = (s: string) => h.querySelector<HTMLElement>(s), cur = q('.fo-tc')!, ret = q('.fo-tr'), lado = !!d.reta && d.reta[0] === d.cur[0], P = h.style;
  const larg = h.clientWidth;
  h.classList.toggle('fo-lado', lado);
  P.height = d.ocupa * PAUTA + 'px';
  let sc = cursiva(d.cur[1]), sr = d.reta && ret ? reta(d.reta[1]) : 0;
  const bc = baseDaLinha(d.cur[0]), br = d.reta ? baseDaLinha(d.reta[0]) : 0;
  const veste = () => {
    P.setProperty('--sc', sc + 'px'); P.setProperty('--bc', bc + 'px'); P.setProperty('--sr', sr + 'px'); P.setProperty('--br', br + 'px');
    P.setProperty('--sl', (d.liga ? Math.min(reta(d.liga), sc * 0.5) : sc) + 'px');
  };
  cur.style.left = '0'; if (ret) ret.style.left = '0';
  veste();
  // linha comprida diminui até caber na largura da folha
  if (lado && ret) { const vao = 14, tem = cur.offsetWidth + vao + ret.offsetWidth, z = Math.min(1, (larg - 6) / tem); sc = Math.floor(sc * z * 2) / 2; sr = Math.floor(sr * z * 2) / 2; veste(); } else {
    const zc = (larg - 6) / cur.offsetWidth, zr = ret ? larg / ret.offsetWidth : 1;
    if (zc < 1) sc = Math.floor(sc * zc * 2) / 2; if (zr < 1) sr = Math.floor(sr * zr * 2) / 2; veste();
  }
  // acento de maiúscula dentro da folha (antes de olhar se as linhas se tocam: a letra que diminui muda de lugar)
  for (let i = 0; i < 20; i++) { // encolhe a que passa
    const alto = (l: HTMLElement | null, y: number) => (l ? Math.min(...tinta(h, l, y, k).map((x) => x.cima)) : 99) + ALTO < BORDA_TELA / k, c = alto(cur, bc), t = alto(ret, br);
    if (!c && !t) break;
    if (c) sc = Math.floor(sc * 0.97 * 2) / 2; if (t) sr = Math.floor(sr * 0.97 * 2) / 2; veste();
  }
  if (lado && ret) { // as duas na linha 1, uma depois da outra
    cur.style.left = ret.offsetWidth + 14 + 'px';
  } else if (ret) for (let i = 0; i < 40; i++) { // a cursiva cede até não encostar na perna da reta
    if (aperto(tinta(h, ret, br, k), tinta(h, cur, bc, k)) <= 0.01) break;
    sc = Math.floor(sc * 0.97 * 2) / 2;
    veste();
  }
  // o respiro até o texto: a cursiva cede um pouco; se não bastar, este tamanho não serve
  const txt = h.nextElementSibling as HTMLElement | null, t1 = txt && tinta(h, txt.querySelector('p') || txt, baseDaLinha(d.ocupa + 1) - 2, k, 1), topo = t1?.length ? Math.min(...t1.map((x) => x.cima)) : baseDaLinha(d.ocupa + 1) - 18;
  const fundo = () => Math.max(...tinta(h, cur, bc, k).map((x) => x.baixo), ...(ret ? tinta(h, ret, br, k).map((x) => x.baixo) : []), bc + 12);
  while (topo - fundo() < TEXTO_TELA / k) {
    if (sc <= cursiva(1.4)) return false;
    sc = Math.max(cursiva(1.4), Math.floor(sc * 0.97 * 2) / 2); veste();
    if (lado && ret) cur.style.left = ret.offsetWidth + 14 + 'px';
  }
  risca(h, tinta(h, cur, bc, k), bc, sc);
  return true;
}

/** o risco verde, curto, embaixo do fim da cursiva: do meio ao fim da última palavra; se uma perna atravessa, só o pedaço depois dela; pedaço curto demais: o risco inteiro, por trás da perna */
function risca(h: HTMLElement, todas: Tinta[], bc: number, sc: number): void {
  const cur = todas.filter((x) => !x.liga), fimC = Math.max(...cur.map((x) => x.b)), iniC = Math.min(...cur.map((x) => x.a));
  const ult = cur.filter((_, i) => !cur.slice(i + 1).some((y, j) => y.a - cur[i + j].b > 0.14 * sc)), ini = Math.min(...ult.map((x) => x.a)), meio = Math.max(ini, iniC + 0.55 * (fimC - iniC)), perna = Math.max(meio, ...ult.filter((x) => x.desce && x.b < fimC - 1).map((x) => x.b + 5));
  const de = fimC - perna >= 48 ? perna : Math.min(meio, fimC - 48);
  h.style.setProperty('--fx', de + 'px'); h.style.setProperty('--fy', bc + 5 + 'px'); h.style.setProperty('--fw', fimC - de + 6 + 'px');
}

/**
 * O maior título em que o desenho continua do mesmo tamanho. `mede()` arruma a folha com o título daquele tamanho e diz o tamanho do desenho (0: não
 * coube). As duas linhas livres antes do texto são a última coisa a ceder (dono, 01/01/2027): antes, o desenho diminui até MENOS do que tinha.
 */
const MENOS = 0.8;
export function acertaTitulo(h: HTMLElement, k: number, mede: () => number, /** como a tabela da regra ficou: o título não aperta as linhas dela */ jeito: () => string = () => ''): void {
  const ds = h.querySelector('.fo-tr') ? DUAS : UMA, menor = ds[ds.length - 1], justo = { ...menor, ocupa: menor.ocupa - 1 };
  // cada tamanho é calculado uma vez; voltar a ele é só vestir de novo
  const pecas = [h, ...h.querySelectorAll<HTMLElement>('.fo-tr,.fo-tc')], feitos = new Map<Degrau, { css: string[]; lado: boolean; ok: boolean }>();
  const veste = (d: Degrau) => {
    const f = feitos.get(d); if (f) { pecas.forEach((e, i) => { e.style.cssText = f.css[i]; }); h.classList.toggle('fo-lado', f.lado); return f.ok; }
    const ok = poe(h, d, k); feitos.set(d, { css: pecas.map((e) => e.style.cssText), lado: h.classList.contains('fo-lado'), ok }); return ok;
  };
  veste(justo); const antes = mede();
  veste(menor); const agora = mede(), como = jeito();
  if (!agora || agora < antes * MENOS) { veste(justo); mede(); return; }
  if (como.includes('fo-justa')) return; // folha cheia: um título maior apertaria a tabela
  for (const d of ds.slice(0, -1)) if (veste(d) && mede() >= agora * 0.995 && jeito() === como) return;
  veste(menor); mede();
}
