/**
 * FOLHA ORGANIZADA do livro de revisão (aprovada pelo dono em 22/12/2026, `rev-fichario-organizado`). Todo assunto é uma
 * página dupla com as mesmas partes, na mesma ordem: à esquerda o aluno entende (título, ideia, regra, figura); à direita
 * ele usa (por quê ou tabela, exemplo em passos, um caso a mais, cuidado). O porquê de cada escolha está em
 * docs/revisao-site/atelie/revisao-livro/fichario/ORGANIZACAO.md; o formato dos arquivos, em docs/revisao/FORMATO-LICAO.md.
 *
 * Marcas do texto: `**negrito**` · `$…$` conta (LaTeX das revisões; a fração sai sempre empilhada) · quebra de linha ·
 * `[cos:…]` e `[sen:…]` nas cores do cosseno e do seno · `[r:…]` a resposta, marcada num tom suave · `[n:…]` não quebra no
 * fim da linha · `[f:…]` a parte que se guarda (a letra maior da página, folha.css, `.fo-prio`) · `[m:a|b;c|d]` matriz · `[d:a|b;c|d]` determinante · `[b:n;k]` número binomial. As marcas podem ir umas
 * dentro das outras. Aqui não há desenho: o HTML sai de ui/revisao-livro/folha/html.ts.
 */
import { analisaLatex, type NoMat } from './latex';

export interface TabFolha {
  tit?: string;
  cab?: string[];
  /** a 1.ª célula de cada linha é o nome dela (fora com `sem1`) */ lin: string[][];
  /** as linhas não têm nome */ sem1?: boolean;
  /** células em texto, e não em conta à mão */ txt?: boolean;
  /** contas compridas: letra e margens um pouco menores */ larga?: boolean;
}
export interface RegraFolha {
  conta?: string; /** a conta ocupa três pautas (fração com raiz) */ alta?: boolean; txt?: string; tabela?: TabFolha; /** o que é cada letra */ nota?: string;
  /** a condição da regra em poucas palavras: vai ao lado da conta só na Folha de véspera, onde a nota não aparece */ lembrete?: string;
}
/** figura desenhada pelo site a partir de poucos dados (folha/figura.ts) */
export interface FigViva { tipo: string; ang?: number; [k: string]: unknown }
/** figura pronta, em um ou mais tamanhos: entra a maior que couber na folha */
export interface FigPronta { tipo: 'svg'; /** a cena que a página toca: nome do arquivo em figuras/ e vivas/ (folha/FiguraCena.tsx) */ cena?: string; /** as frases da cena, na ordem, com os números no lugar */ falas?: string[]; /** a cena escreve a frase dentro do desenho */ nota?: boolean; desc: string; svgs: { alt: number; svg: string }[] }
export type FigFolha = FigViva | FigPronta;
export interface ExemploFolha { p: string; passos: { faz: string; conta: string }[] }
export interface Folha {
  titulo: string;
  ideia: string[];
  regra: RegraFolha;
  fig: FigFolha;
  porque?: { tit: string; txt: string[]; conta?: string };
  tabela?: TabFolha;
  exemplo: ExemploFolha;
  mais?: { tit: string; txt: string }[];
  cuidado: string;
}
/** um tópico da revisão geral: uma página dupla, ou duas quando o assunto é grande demais para uma */
export interface FolhasTopico { id: string; folhas: Folha[] }

/* ============================================================ texto com marcas */

export type MarcaTexto = 'cos' | 'sen' | 'r' | 'n' | 'f';
export type NoFolha =
  | { t: 'txt'; v: string }
  | { t: 'mat'; nos: NoMat[] }
  | { t: 'b'; f: NoFolha[] }
  | { t: 'marca'; m: MarcaTexto; f: NoFolha[] }
  | { t: 'quadro'; m: 'm' | 'd' | 'b'; lin: NoFolha[][][] }
  | { t: 'br' };

const MARCA = /^\[(cos|sen|r|n|m|d|b|f):/;
/** o fim da marca que começa em `i` (o colchete que fecha), pulando as contas e os colchetes de dentro */
function fimDaMarca(s: string, i: number): number {
  let prof = 0;
  for (let j = i; j < s.length; j++) {
    const c = s[j];
    if (c === '$') { const k = s.indexOf('$', j + 1); if (k < 0) return -1; j = k; continue; }
    if (c === '[') prof++;
    else if (c === ']' && --prof === 0) return j;
  }
  return -1;
}
/** separa por um caractere fora das contas e das marcas de dentro */
function separa(s: string, sep: string): string[] {
  const out = ['']; let prof = 0, mat = false;
  for (const c of s) {
    if (c === '$') mat = !mat; else if (!mat && c === '[') prof++; else if (!mat && c === ']') prof--;
    if (c === sep && !mat && !prof) out.push(''); else out[out.length - 1] += c;
  }
  return out;
}
/** Analisa o texto da folha. Marca aberta sem fechar fica como texto (o teste dos dados acusa). */
export function analisaFolha(s: string): NoFolha[] {
  const raiz: NoFolha[] = [], pilha: NoFolha[][] = [raiz];
  const topo = () => pilha[pilha.length - 1];
  let i = 0, txt = '';
  const solta = () => { if (txt) { topo().push({ t: 'txt', v: txt }); txt = ''; } };
  while (i < s.length) {
    if (s.startsWith('**', i)) {
      solta(); i += 2;
      if (pilha.length > 1) pilha.pop(); else { const b: NoFolha[] = []; topo().push({ t: 'b', f: b }); pilha.push(b); }
      continue;
    }
    if (s[i] === '$') {
      const k = s.indexOf('$', i + 1);
      if (k > i + 1) { solta(); topo().push({ t: 'mat', nos: analisaLatex(s.slice(i + 1, k)).flat() }); i = k + 1; continue; }
    }
    if (s[i] === '\n') { solta(); topo().push({ t: 'br' }); i++; continue; }
    if (s[i] === '[') {
      const m = MARCA.exec(s.slice(i, i + 6)), k = m ? fimDaMarca(s, i) : -1;
      if (m && k > 0) {
        solta();
        const dentro = s.slice(i + m[0].length, k), q = m[1];
        if (q === 'm' || q === 'd' || q === 'b') topo().push({ t: 'quadro', m: q, lin: separa(dentro, ';').map((l) => separa(l, '|').map((x) => analisaFolha(x.trim()))) });
        else topo().push({ t: 'marca', m: q as MarcaTexto, f: analisaFolha(dentro) });
        i = k + 1; continue;
      }
    }
    txt += s[i++];
  }
  solta();
  return raiz;
}

/** o que o leitor de tela e a busca leem de uma conta: "a sobre b", "raiz de x" (o mesmo texto que o HTML leva) */
export function puraMat(nos: NoMat[]): string {
  return nos.map((n): string => {
    switch (n.t) {
      case 'txt': return n.v;
      case 'frac': return `${puraMat(n.n)} sobre ${puraMat(n.d)}`;
      case 'raiz': return `raiz de ${puraMat(n.v)}`;
      case 'esp': return ' ';
      default: return puraMat(n.v);
    }
  }).join('');
}
function puraNos(ns: NoFolha[]): string {
  return ns.map((n): string => {
    switch (n.t) {
      case 'txt': return n.v;
      case 'mat': return puraMat(n.nos);
      case 'br': return ' ';
      case 'quadro': return n.lin.map((l) => l.map(puraNos).join(' ')).join('; ');
      default: return puraNos(n.f);
    }
  }).join('');
}
/** O texto da folha sem marcas, como se lê em voz alta. As posições do marca-texto do aluno contam neste texto. */
export function textoFolha(s: string): string { return puraNos(analisaFolha(s)); }

/** Os parágrafos de uma folha, na ordem de leitura: é neles que o aluno passa o marca-texto (o número é a posição). */
export function paragrafosDaFolha(f: Folha): string[] {
  return [...f.ideia, ...(f.porque?.txt || []), ...(f.mais || []).map((m) => m.txt), f.cuidado];
}
/** Tudo o que a folha diz, para a busca. */
export function camposDaFolha(f: Folha): string[] {
  const tab = (t?: TabFolha) => (t ? [t.tit || '', (t.cab || []).join(' '), ...t.lin.map((l) => l.join(' '))] : []);
  return [f.titulo, ...f.ideia, f.regra.conta || '', f.regra.txt || '', f.regra.nota || '', f.regra.lembrete || '', ...tab(f.regra.tabela), f.porque?.tit || '', ...(f.porque?.txt || []), f.porque?.conta || '',
    ...tab(f.tabela), f.exemplo.p, ...f.exemplo.passos.flatMap((p) => [p.faz, p.conta]), ...(f.mais || []).flatMap((m) => [m.tit, m.txt]), f.cuidado, ...((f.fig as FigPronta | undefined)?.falas || [])].filter(Boolean);
}
/**
 * Quanto o pé da folha sobe (ou desce, se negativo) para a pauta não riscar "Levar para a véspera" no meio das letras.
 * A pauta passa em y = 57 + 30n; a base do texto fica 30px acima do fim do pé, mais o respiro. Só mexe quando a linha cortaria a letra.
 */
export function sobePe(H: number, respiro: number): number {
  const base = H - respiro - 16, falta = ((57 - base) % 30 + 30) % 30; // da base do texto até a linha de baixo
  if (falta >= 2 && falta <= 15) return 0;
  if (falta < 2) return 3 - falta;
  return falta < 20 ? 15 - falta : 33 - falta; // desce até a linha de cima passar por fora, ou sobe e senta na linha
}

/** "Não some os denominadores" vira "não some..." depois de "Cuidado:". Letra de conta ("A − B", "P(A)") e sigla ficam. */
export const minuscula = (s: string): string => s.replace(/^[A-ZÀ-Ú](?=[a-zà-ú])|^[AOEÀÉ](?= [a-zà-ú]{2})/, (c) => c.toLowerCase());

/* ============================================================ conferência dos dados */

const txtOk = (x: unknown): x is string => typeof x === 'string' && x.trim().length > 0;
/** fração escrita na linha ("3/5"), proibida no site; "km/h" e "m/s" são unidades */
const FRACAO_NA_LINHA = /\d\s*\/\s*\d|[)\d]\s*\/\s*[(a-z]|√|(?:^|\s)[a-z]\/[a-z](?:\s|$)/;

function confereTexto(s: string, onde: string, er: string[]) {
  const semMat = s.replace(/\$[^$]*\$/g, '');
  if ((s.match(/\$/g) || []).length % 2) er.push(`${onde}: cifrão sem par`);
  if ((s.match(/\*\*/g) || []).length % 2) er.push(`${onde}: negrito sem par`);
  for (const m of semMat.matchAll(/\[(cos|sen|r|n|m|d|b|f):/g)) if (fimDaMarca(s, s.indexOf(m[0])) < 0) er.push(`${onde}: marca ${m[0]} sem fechar`);
  if (FRACAO_NA_LINHA.test(semMat.replace(/\b(?:km|m|cm|g|L)\/(?:h|s|min|L|cm|m)\b[²³]?/g, ''))) er.push(`${onde}: fração ou raiz fora de $…$ ("${s.slice(0, 50)}")`);
  if (/<\/?[a-z]/i.test(s)) er.push(`${onde}: tem HTML`);
}
function confereTab(t: TabFolha, onde: string, er: string[]) {
  if (!Array.isArray(t.lin) || !t.lin.length) { er.push(`${onde}: tabela sem linhas`); return; }
  const n = t.lin[0].length;
  if (t.lin.some((l) => !Array.isArray(l) || l.length !== n)) er.push(`${onde}: linhas com números diferentes de células`);
  if (t.cab && t.cab.length && t.cab.length !== n) er.push(`${onde}: o cabeçalho tem ${t.cab.length} células e a linha, ${n}`);
  [...(t.cab || []), ...t.lin.flat()].forEach((x) => confereTexto(String(x), onde, er));
}
/** Confere uma folha. Devolve a lista de erros (vazia = boa). */
export function validaFolha(x: unknown, onde = 'folha', figuras?: readonly string[]): string[] {
  const er: string[] = [], f = x as Partial<Folha> | null;
  if (!f || typeof f !== 'object') return [`${onde}: não é um objeto`];
  if (!txtOk(f.titulo)) er.push(`${onde}: falta o título`);
  if (!Array.isArray(f.ideia) || !f.ideia.length || f.ideia.length > 3 || !f.ideia.every(txtOk)) er.push(`${onde}: "ideia" tem de 1 a 3 frases`);
  const r = f.regra;
  if (!r || (!txtOk(r.conta) && !txtOk(r.txt) && !r.tabela)) er.push(`${onde}: falta a regra (conta, txt ou tabela)`);
  else if (r.conta && r.nota && !r.alta && /\\frac|\[[mdb]:/.test(r.conta)) er.push(`${onde}: regra com fração e nota precisa de "alta"`);
  else if (r.tabela) confereTab(r.tabela, `${onde}, regra`, er);
  const g = f.fig as FigFolha | undefined;
  if (!g || !txtOk(g.tipo)) er.push(`${onde}: falta a figura`);
  else if (g.tipo === 'svg') {
    const p = g as FigPronta;
    if (!txtOk(p.desc)) er.push(`${onde}: figura sem descrição`);
    if (p.cena !== undefined || p.falas !== undefined) {
      if (!txtOk(p.cena) || !Array.isArray(p.falas) || p.falas.length < 4 || p.falas.length > 8 || !p.falas.every(txtOk)) er.push(`${onde}: cena sem nome ou sem as 4 a 8 frases`);
      else for (const x of p.falas) if (x.length > 38 || /\*\*|[{}]|\[(?:sen|cos):/.test(x)) er.push(`${onde}: frase da cena com mais de 38 letras ou com marca ("${x}")`);
    }
    /* a peça ilustrada (figuras/ilustra.mjs) é a única imagem que entra: um arquivo de ilustracoes/cenas, com ou sem a janelinha do recorte */
    const soDesenho = (x: string) => x.replace(/<image class="f-img" href="ilustracoes\/cenas\/[\w-]+\/[\w-]+\.webp" /g, '<rect ').replace(/<svg (?=[^>]*overflow="hidden")/g, '<g ').replace(/<\/svg>/g, '</g>');
    if (!Array.isArray(p.svgs) || !p.svgs.length || p.svgs.some((s) => !txtOk(s.svg) || !(s.alt > 0) || s.alt % 30)) er.push(`${onde}: figura com altura fora da pauta (múltiplo de 30) ou sem desenho`);
    else if (p.svgs.some((s) => /<(?!\/?(?:g|path|line|circle|ellipse|rect|polygon|polyline|text|tspan)\b)|\son\w+=|href|style="[^"]*url/i.test(soDesenho(s.svg)))) er.push(`${onde}: figura com peça que não é de desenho`);
  } else if (figuras && !figuras.includes(g.tipo)) er.push(`${onde}: figura "${g.tipo}" não existe`);
  if (f.porque && (!txtOk(f.porque.tit) || !Array.isArray(f.porque.txt) || !f.porque.txt.every(txtOk))) er.push(`${onde}: "porque" sem título ou sem frase`);
  if (f.tabela) confereTab(f.tabela, `${onde}, tabela`, er);
  const e = f.exemplo;
  if (!e || !txtOk(e.p) || !Array.isArray(e.passos) || e.passos.length < 2 || e.passos.length > 5 || !e.passos.every((p) => txtOk(p.faz) && txtOk(p.conta))) er.push(`${onde}: o exemplo precisa da pergunta e de 2 a 5 passos com "faz" e "conta"`);
  else if (!e.passos.some((p) => p.conta.includes('[r:'))) er.push(`${onde}: nenhuma resposta marcada com [r:…] no exemplo`);
  if (f.mais && !f.mais.every((m) => txtOk(m.tit) && txtOk(m.txt))) er.push(`${onde}: caso a mais sem título ou sem frase`);
  if (!txtOk(f.cuidado)) er.push(`${onde}: falta o cuidado`);
  if (!er.length) camposDaFolha(f as Folha).forEach((t) => confereTexto(t, onde, er));
  return er;
}

/** palavra que liga: vai junto com a seguinte, nunca sozinha no fim da linha */
/** palavra que nunca vai grande no título; na de baixo entram também os numerais, que não fecham uma linha */
export const PEQUENA = /^(a|o|as|os|um|uma|e|ou|é|d[aeo]s?|n[ao]s?|aos?|à|em|com|por|para|pel[ao]s?|entre|sem|que|se)$/i;
/** começo que não diz o assunto: "As duas / bissetrizes", "Quantas / soluções há" */
export const FRACA = /^(dois|duas|três|quatro|quant[oa]s?|qual|quais|como)$/i;
const LIGA = /^(a|o|as|os|um|uma|e|ou|é|d[aeo]s?|n[ao]s?|aos?|à|em|com|por|para|pel[ao]s?|entre|sem|dois|duas|três|que|se|próprio)$/i;
/**
 * O título do caderno em duas linhas (dono, 31/12/2026: "Ocupar duas linhas misturar a fonte atual com a fonte original do aprendice"):
 * [começo, o que diferencia o tema]. A segunda linha é a última palavra, a que levava o risco verde, com o que a liga à frase
 * ("Regra de três / simples", "Teorema / de Pitágoras", "Equação / do 1.º grau"). Título de uma palavra só: ['', palavra].
 */
export function parteTitulo(t: string, /** a mistura que põe o começo em cursiva grande */ curta = false): [string, string] {
  const p = t.trim().split(/[ \u00A0]+/), num = (x: string) => /[\d×°]/.test(x), fraca = (x: string) => !/\p{L}{4}/u.test(x) && !/^[A-Z]{2,}$/.test(x);
  const nomeFixo = (k: number) => /^regra de três$/i.test(p.slice(k - 3, k).join(' '));
  let i = p.length - 1;
  if (!i) return ['', p[0]];
  const dois = p.findIndex((x) => x.endsWith(':')); // "Parábola: / foco e diretriz"
  if (dois >= 0 && dois < i) return [p.slice(0, dois + 1).join(' '), p.slice(dois + 1).join(' ')];
  // três que a regra parte de um jeito estranho de ler ("Distância de ponto / a reta")
  const aMao = ({ 'Distância de ponto a reta': 1, 'Total menos os casos ruins': 2, 'Um sólido dentro do outro': 2 } as Record<string, number>)[p.join(' ')];
  if (aMao) return [p.slice(0, aMao).join(' '), p.slice(aMao).join(' ')];
  // o último nome inteiro: número, sinal e palavra muito curta puxam o de antes ("2 × 2", "1.º grau", "soluções há")
  while (i > 1 && (fraca(p[i]) || num(p[i - 1])) && !(LIGA.test(p[i]) && !p.slice(0, i).some(num))) i--;
  if ((!LIGA.test(p[i]) && !LIGA.test(p[i - 1])) || nomeFixo(i)) { // adjetivo depois de "e" vai com o nome dele ("Dispersão / e desvio padrão")
    const e = p.lastIndexOf('e', i - 1);
    if (e > 0 && i - e <= 2) i = e;
  } else while (i > 1 && LIGA.test(p[i - 1]) && !nomeFixo(i)) i--;
  // artigo não abre o título sozinho ("O que é / uma função")
  if (i === 1 && p.length > 2 && LIGA.test(p[0]) && LIGA.test(p[1])) while (i < p.length - 1 && LIGA.test(p[i]) && !/^uma?$/.test(p[i])) i++;
  // a cursiva grande em cima: começo comprido passa o que puder para a linha de baixo ("Par ordenado / e produto cartesiano")
  if (curta && p.slice(0, i).join(' ').length > 20) { const ate = (k: number) => p.slice(0, k).join(' '); let k = i; while (k > 1 && (ate(k).length > 20 || LIGA.test(p[k - 1]))) k--; if (!LIGA.test(p[k - 1]) && !num(p[k])) i = k; }
  return [p.slice(0, i).join(' '), p.slice(i).join(' ')];
}
