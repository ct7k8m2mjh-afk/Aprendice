/**
 * Desenhos dos flashcards (cartão aprovado pelo dono em 16/12/2026, modelo "Camadas"): PNG com fundo transparente,
 * guardados em public/ilustracoes/flash/<id do cartão>.webp. Origem: desenhos do Aprendice feitos para a página de
 * aprovação (sessão de 16/12/2026); nenhum é de terceiros.
 *
 * Enquadramento medido no cartão aprovado (920 px de largura): a faixa do desenho tem 848 × 196 e a miniatura da
 * correção 96 × 52; na tela tudo é multiplicado pela escala do cartão (--fk). f e m = [esquerda, topo, largura] da
 * imagem dentro da caixa (na faixa, a esquerda conta a partir do centro, 424 px); s = sombra de contato [centro x, topo,
 * largura]; fundo = o padrão fino atrás do desenho (água, íons, luz, lago).
 * Cartão sem desenho: a faixa mostra a arte da matéria (a mesma do IconeMateria) no mesmo lugar, com o mesmo fundo.
 */
export type FundoDesenho = 'agua' | 'ions' | 'luz' | 'lago';
export interface DesenhoFlash {
  arquivo: string;
  alt: string;
  f: [number, number, number];
  m: [number, number, number];
  s?: [number, number, number];
  fundo?: FundoDesenho;
}

export const DESENHOS_FLASH: Record<string, DesenhoFlash> = {
  // chave = id do cartão em conteudo-fonte/flash/bio.json (ids do protótipo, princípio 7); resposta de cada um entre parênteses
  'bio-d001': { arquivo: 'bio-d001.webp', alt: 'Hemácia normal, depois inchada com água entrando, depois rompida', f: [164, 21, 520], m: [3, 13, 90], fundo: 'agua' }, // (Hemólise)
  'bio-d002': { arquivo: 'bio-d002.webp', alt: 'Bomba de sódio e potássio na membrana levando sódio para fora e potássio para dentro com gasto de ATP', f: [309, 12, 230], m: [17, 3, 62], fundo: 'ions' }, // (Bomba de sódio-potássio)
  'bio-d047': { arquivo: 'bio-d047.webp', alt: 'Corte de um lago coberto de algas, com escoamento de uma lavoura e um peixe morto no fundo', f: [300, 8, 248], m: [16, 3, 64], s: [436, 187, 236], fundo: 'lago' }, // (Eutrofização)
  'bio-d060': { arquivo: 'bio-d060.webp', alt: 'Broto num vaso se curvando em direção a uma lâmpada', f: [235, 6, 305], m: [14, 3, 68], s: [385, 184, 92], fundo: 'luz' }, // (Auxina)
};

/** Arte da matéria no lugar do desenho: quadrada, centrada na faixa (mesma altura útil dos desenhos). */
export const ARTE_NO_LUGAR: Pick<DesenhoFlash, 'f' | 'm'> = { f: [336, 14, 168], m: [24, 2, 48] };

export function urlDesenhoFlash(arquivo: string): string {
  return import.meta.env.BASE_URL + 'ilustracoes/flash/' + arquivo;
}

/**
 * PROPOSTA (chave temporária "des=2d", logica/proposta.ts): o desenho 2D animado, desenhado no próprio cartão (pedido do
 * dono em 17/12/2026). Um SVG por cartão em public/ilustracoes/flash2d/<id do cartão>.svg, no contrato: viewBox recortado
 * no conteúdo (altura ~300), só <path> com fill="#rrggbb" e class="c" (contorno escuro) ou class="p" (pintura), na ordem
 * de empilhamento; sem texto, sem <image>, sem fundo. Origem: ilustrações do Aprendice geradas no Nano Banana 2 e
 * vetorizadas (sessão de 17/12/2026); nenhuma é de terceiros. Desenha: ui/Desenho2D.tsx.
 */
export const DESENHOS_2D: Record<string, { alt: string }> = {
  'bio-d004': { alt: 'Célula animal cortada ao meio, com o núcleo, o retículo, as vesículas e uma organela pequena digerindo uma partícula' }, // (Lisossomo)
  'mat-d001': { alt: 'Dois dados lançados e, ao lado, uma nuvem com todos os pares de faces possíveis' }, // (Espaço amostral)
  'fis-d001': { alt: 'Placa de metal: luz violeta arrancando elétrons e luz vermelha sendo refletida sem arrancar nenhum' }, // (Frequência de corte)
  'qui-d018': { alt: 'Armário aberto com uma blusa e bolinhas de naftalina soltando vapor' }, // (Sublimação)
};

export function urlDesenho2D(id: string): string {
  return import.meta.env.BASE_URL + 'ilustracoes/flash2d/' + id + '.svg';
}
