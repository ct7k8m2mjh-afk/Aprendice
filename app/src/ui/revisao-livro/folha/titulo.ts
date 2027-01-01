/**
 * O TÍTULO DA PÁGINA do caderno, em duas linhas e duas letras (dono, 31/12/2026: "Ocupar duas linhas misturar a fonte atual com a fonte original
 * do aprendice para fazer um titulo mais dinamico e ocupar um pouco mais espaco do caderno"), cada mistura tirada de um caderno de verdade
 * (docs/revisao/mat/referencias-caderno/LEIA.md). Tudo é medido em linhas da pauta: a base das duas letras assenta em cima de uma linha.
 * Nenhuma outra letra muda ("Os outros NAO!"), e o desenho não diminui nem troca de versão por causa do título.
 */
const PAUTA = 30;
/** onde a letra assenta na linha `n` da folha, a partir do alto do título: a pauta passa 25 + 30(n - 1) abaixo dele, e a letra fica um fio acima */
export const baseDaLinha = (n: number) => 24 + PAUTA * (n - 1);
/** a letra de `alto` linhas de altura, em px: maiúscula da Inter Tight = 0,727 do corpo; haste alta da Dancing Script = 0,72 */
const reta = (alto: number) => Math.round(alto * PAUTA / 0.727 * 2) / 2, cursiva = (alto: number) => Math.round(alto * PAUTA / 0.72 * 2) / 2;

/** um tamanho do título: pautas que ele ocupa (o texto começa na linha seguinte), a linha em que cada letra assenta e a altura dela em linhas */
interface Degrau { ocupa: number; reta?: [linha: number, alto: number]; cur: [linha: number, alto: number]; /** a palavra de ligação antes da cursiva */ liga?: number }
export type Mistura = 'a' | 'b' | 'c';
/** do maior para o menor; o último cabe no lugar que o título já tinha (as duas letras na linha 1) */
const DUAS: Record<Mistura, Degrau[]> = {
  // "QUÍMICA / radiação" (Duda Studies): a palavra forte, a cursiva fina embaixo e a faixa de marcador ao lado dela
  a: [{ ocupa: 4, reta: [1, 1.65], cur: [3, 1.45] }, { ocupa: 3, reta: [1, 1.65], cur: [3, 1.45] }, { ocupa: 2, reta: [1, 1.65], cur: [1, 1.5] }],
  // "Tutorial de / Lettering" (Nathalia Prado) e "HAND / Lettering" (Staedtler): a cursiva com quase o dobro da reta
  b: [{ ocupa: 5, reta: [1, 1.5], cur: [4, 2.7], liga: 0.9 }, { ocupa: 4, reta: [1, 1.35], cur: [3, 1.95], liga: 0.8 }, { ocupa: 3, reta: [1, 1.35], cur: [3, 1.95], liga: 0.8 }, { ocupa: 2, reta: [1, 1.2], cur: [1, 1.9], liga: 0.8 }],
  // "Circulação / fetal" (Nathalia Prado): a cursiva em cima, com sombra, e a reta pequena embaixo
  c: [{ ocupa: 5, cur: [2, 2.3], reta: [4, 1.1], liga: 0.9 }, { ocupa: 4, cur: [2, 2.3], reta: [4, 1.1], liga: 0.9 }, { ocupa: 3, cur: [1, 1.6], reta: [3, 1.1], liga: 0.7 }, { ocupa: 2, cur: [1, 1.75], reta: [1, 1], liga: 0.8 }],
};
/** C, quando o começo é só ligação: ele fica pequeno em cima */
const INVERSO: Degrau[] = [{ ocupa: 5, reta: [1, 1.1], cur: [4, 2.3], liga: 0.9 }, { ocupa: 4, reta: [1, 1.1], cur: [3, 1.9], liga: 0.8 }, { ocupa: 3, reta: [1, 1.1], cur: [3, 1.9], liga: 0.8 }, { ocupa: 2, reta: [1, 1], cur: [1, 1.9], liga: 0.8 }];
/** C: a segunda linha diz o tema. Ela cede até o primeiro; depois quem cede é a cursiva; só no fim a reta vai ao segundo, em linhas */
const PISO = [0.78, 0.62];
/** título de uma palavra só: a cursiva sozinha */
const UMA: Record<Mistura, Degrau[]> = {
  a: [{ ocupa: 3, cur: [2, 2.3] }, { ocupa: 2, cur: [1, 1.75] }],
  b: [{ ocupa: 4, cur: [3, 2.7] }, { ocupa: 3, cur: [2, 2.3] }, { ocupa: 2, cur: [1, 1.8] }],
  c: [{ ocupa: 3, cur: [2, 2.3] }, { ocupa: 2, cur: [1, 1.75] }],
};
/** as três propostas de `titulo-caderno-3`: fica uma, a que o dono escolher (?tit=A, B ou C na página local) */
export const MISTURA = (/[?&]tit=([ABC])/.exec(typeof location === 'undefined' ? '' : location.href)?.[1] || 'B').toLowerCase() as Mistura;

/** o menor respiro entre as duas linhas, e entre o título e a borda de cima da folha (ele começa 32 abaixo dela) */
const RESPIRO = 6, BORDA = 6, ALTO = 32;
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
function poe(h: HTMLElement, d: Degrau, mis: Mistura, k: number): boolean {
  const q = (s: string) => h.querySelector<HTMLElement>(s), cur = q('.fo-tc')!, ret = q('.fo-tr'), lado = d.ocupa === 2, P = h.style, acima = mis === 'c' && !h.classList.contains('fo-inv'); // a cursiva vem antes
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
    const alto = (l: HTMLElement | null, y: number) => (l ? Math.min(...tinta(h, l, y, k).map((x) => x.cima)) : 99) + ALTO < BORDA, c = alto(cur, bc), t = alto(ret, br);
    if (!c && !t) break;
    if (c) sc = Math.floor(sc * 0.97 * 2) / 2; if (t) sr = Math.floor(sr * 0.97 * 2) / 2; veste();
  }
  if (lado && ret) { // as duas na linha 1, uma depois da outra
    const [p, s] = acima ? [cur, ret] : [ret, cur]; s.style.left = p.offsetWidth + 14 + 'px';
  } else if (ret) for (let i = 0; i < 40; i++) { // a perna de uma não encosta na outra: a pequena entra até passar a perna; se não der, a cursiva cede
    const tc = tinta(h, cur, bc, k), tr = tinta(h, ret, br, k), falta = bc < br ? aperto(tc, tr) : aperto(tr, tc);
    if (falta <= 0.01) break;
    if (acima) {
      const entra = tc.filter((x) => x.desce && x.a < tr[0].b + 400).map((x) => x.b + 8).filter((x) => x + ret.offsetWidth <= larg && x < larg * 0.45);
      const serve = entra.find((x) => { ret.style.left = x + 'px'; return aperto(tc, tinta(h, ret, br, k)) <= 0.01; });
      if (serve !== undefined) break;
      ret.style.left = '0';
      if (sr > reta(PISO[0]) || (sc <= cursiva(1.5) && sr > reta(PISO[1]))) sr = Math.max(reta(PISO[sr > reta(PISO[0]) ? 0 : 1]), Math.floor(sr * 0.96 * 2) / 2); else if (sc > cursiva(1.5)) sc = Math.floor(sc * 0.97 * 2) / 2; else break;
    } else sc = Math.floor(sc * 0.97 * 2) / 2;
    veste();
  }
  // sem linha vazia embaixo, a perna não pode encostar na primeira linha do texto
  const txt = h.nextElementSibling as HTMLElement | null, baixa = bc > br ? { e: cur, b: bc } : { e: ret!, b: br };
  if (!lado && txt && d.ocupa * PAUTA - baixa.b < PAUTA + 2) {
    const apoio = baseDaLinha(d.ocupa + 1) - 2, linha = tinta(h, txt.querySelector('p') || txt, apoio, k, 1);
    const serve = () => { // a letra de baixo entra até três letras (o recuo de um caderno), para a perna cair entre as hastes do texto
      const t = tinta(h, baixa.e, baixa.b, k), x0 = parseFloat(baixa.e.style.left) || 0, em = baixa.e === cur ? (ret ? tinta(h, ret, br, k) : []) : tinta(h, cur, bc, k);
      for (let dx = 0; dx <= 30; dx += 3) {
        const v = t.map((x) => ({ ...x, a: x.a + dx, b: x.b + dx }));
        if (dx && Math.max(...v.map((x) => x.b)) > larg) return false;
        if (aperto(v, linha, 2) <= RESPIRO - 1.5 && aperto(em, v) <= 0.01) { baixa.e.style.left = x0 + dx + 'px'; return true; }
      }
      return false;
    };
    while (!serve()) {
      if (baixa.e !== cur || sc <= cursiva(1.4)) return false;
      sc = Math.max(cursiva(1.4), Math.floor(sc * 0.96 * 2) / 2); veste();
    }
  }
  enfeita(h, mis, tinta(h, cur, bc, k), ret ? tinta(h, ret, br, k) : [], { bc, sc, lado, larg });
  return true;
}

/** um enfeite só: a faixa de marcador ao lado da cursiva (A) ou o risco curto embaixo do fim dela, fora do caminho das pernas (B). A sombra de C é do CSS */
function enfeita(h: HTMLElement, mis: Mistura, todas: Tinta[], ret: Tinta[], { bc, sc, lado, larg }: { bc: number; sc: number; lado: boolean; larg: number }): void {
  const cur = todas.filter((x) => !x.liga), P = h.style, fimC = Math.max(...cur.map((x) => x.b)), iniC = Math.min(...cur.map((x) => x.a));
  const em = (x: number, y: number, w: number, a: number) => { P.setProperty('--fx', x + 'px'); P.setProperty('--fy', y + 'px'); P.setProperty('--fw', w + 'px'); P.setProperty('--fa', a + 'px'); };
  if (mis === 'a') {
    const x = fimC + 12, ate = lado || !ret.length ? 0 : Math.max(...ret.map((t) => t.b)), w = Math.min(larg - x, Math.max(120, ate - x), fimC - iniC); // até o fim da palavra forte, sem passar da largura da cursiva: o verde não vence a palavra
    const meio = bc - 0.17 * sc; // o meio do corpo da cursiva
    if (w >= 60) em(x, meio - 7.5, w, 15); else em(0, 0, 0, 0);
  } else if (mis === 'b') {
    // do meio ao fim da última palavra; se uma perna atravessa, só o pedaço depois dela; pedaço curto demais: o risco inteiro, por trás da perna
    const ult = cur.filter((_, i) => !cur.slice(i + 1).some((y, j) => y.a - cur[i + j].b > 0.14 * sc)), ini = Math.min(...ult.map((x) => x.a)), meio = Math.max(ini, iniC + 0.55 * (fimC - iniC)), perna = Math.max(meio, ...ult.filter((x) => x.desce && x.b < fimC - 1).map((x) => x.b + 5));
    const de = fimC - perna >= 48 ? perna : Math.min(meio, fimC - 48);
    em(de, bc + 5, fimC - de + 6, 7);
  }
}

/**
 * O maior degrau em que o resto da folha continua inteiro. `cabe()` mede a folha com o título daquele tamanho; a primeira medida é com ele no
 * lugar que já tinha.
 */
export function acertaTitulo(h: HTMLElement, k: number, cabe: () => boolean): void {
  const mis = (/\bfo-m([abc])\b/.exec(h.className)?.[1] || 'b') as Mistura, ds = h.classList.contains('fo-inv') ? INVERSO : (h.querySelector('.fo-tr') ? DUAS : UMA)[mis], menor = ds[ds.length - 1];
  poe(h, menor, mis, k); cabe();
  for (const d of ds.slice(0, -1)) if (poe(h, d, mis, k) && cabe()) return;
  poe(h, menor, mis, k); cabe();
}
