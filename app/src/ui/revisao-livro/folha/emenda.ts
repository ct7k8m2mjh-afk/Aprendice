/**
 * Troca o desenho de uma cena pelo do quadro seguinte SEM refazer o que já está na tela. Com `innerHTML`, cada quadro cria de novo todas
 * as <image>, e às vezes o navegador pinta antes de a imagem nova estar pronta: a peça pisca (visto nos vídeos do vaso, 30/12/2026:
 * até 20 quadros em 885). Aqui a mesma <image> fica no lugar do começo ao fim, e só os números dela mudam.
 */
const NS = 'http://www.w3.org/2000/svg';
/** de que imagem este nó cuida (ele mesmo ou o grupo dela): é o que não pode ser refeito */
const imagem = (n: Element): string => (n.nodeName === 'image' ? n : n.querySelector('image'))?.getAttribute('href') || '';
const chave = (n: Node): string => (n.nodeType === 1 ? `${n.nodeName}|${(n as Element).getAttribute('class') || ''}|${imagem(n as Element)}` : `#${n.nodeType}`);

function atributos(a: Element, b: Element) {
  const x = a.attributes, y = b.attributes;
  // os mesmos nomes, na mesma ordem: muda só o valor que mudou (o href igual nunca é tocado: a imagem não recarrega)
  if (x.length === y.length && Array.from(y).every((q, i) => x[i].name === q.name)) { for (let i = 0; i < y.length; i++) if (x[i].value !== y[i].value) x[i].value = y[i].value; return; }
  while (x.length) a.removeAttribute(x[0].name);
  for (const q of Array.from(y)) a.setAttribute(q.name, q.value);
}
function filhos(a: Node, b: Node) {
  const novos = Array.from(b.childNodes), chaves = novos.map(chave), comImagem = novos.map((n) => n.nodeType === 1 && !!imagem(n as Element));
  let v: ChildNode | null = a.firstChild;
  for (let i = 0; i < novos.length; i++) {
    const n = novos[i], k = chaves[i];
    // procura o par sem passar por cima de uma imagem que ainda vai ser usada mais adiante
    let m = v; while (m && chave(m) !== k) { const c = chave(m); m = chaves.some((x, j) => j > i && comImagem[j] && x === c) ? null : m.nextSibling; }
    // sem par daqui para a frente, o nó é novo; com par adiante, o que ficou no meio saiu de cena
    if (!m) { a.insertBefore(n, v); continue; }
    while (v && v !== m) { const s: ChildNode | null = v.nextSibling; v.remove(); v = s; }
    v = m.nextSibling;
    if (m.nodeType !== 1) { if (m.nodeValue !== n.nodeValue) m.nodeValue = n.nodeValue; } else { atributos(m as Element, n as Element); filhos(m, n); }
  }
  while (v) { const s: ChildNode | null = v.nextSibling; v.remove(); v = s; }
}
/** deixa `g` igual a `svg`, aproveitando os nós que já estão nele */
export function emenda(g: Element, svg: string) {
  if (!g.firstChild) { g.innerHTML = svg; return; }
  // o rascunho é de outro documento, sem janela: as imagens dele não são pedidas ao navegador
  const r = (g.ownerDocument.implementation.createHTMLDocument('')).createElementNS(NS, 'g');
  r.innerHTML = svg;
  filhos(g, r);
}
