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
  // bio-d001 (hemólise) e bio-d002 (bomba de sódio-potássio): desenhos prontos, à espera do cartão de uma palavra
  'bio-d001': { arquivo: 'bio-d001.webp', alt: 'Hemácia normal, depois inchada com água entrando, depois rompida', f: [164, 21, 520], m: [3, 13, 90], fundo: 'agua' },
  'bio-d002': { arquivo: 'bio-d002.webp', alt: 'Bomba de sódio e potássio na membrana levando sódio para fora e potássio para dentro com gasto de ATP', f: [309, 12, 230], m: [17, 3, 62], fundo: 'ions' },
  // os cartões de uma palavra com a mesma pergunta (conteudo-fonte/flash-uma-palavra/bio.json) usam o mesmo desenho
  'bio-p27': { arquivo: 'bio-d060.webp', alt: 'Broto num vaso se curvando em direção a uma lâmpada', f: [235, 6, 305], m: [14, 3, 68], s: [385, 184, 92], fundo: 'luz' },
  'bio-p21': { arquivo: 'bio-d047.webp', alt: 'Corte de um lago coberto de algas, com escoamento de uma lavoura e um peixe morto no fundo', f: [300, 8, 248], m: [16, 3, 64], s: [436, 187, 236], fundo: 'lago' },
};

/** Arte da matéria no lugar do desenho: quadrada, centrada na faixa (mesma altura útil dos desenhos). */
export const ARTE_NO_LUGAR: Pick<DesenhoFlash, 'f' | 'm'> = { f: [336, 14, 168], m: [24, 2, 48] };

export function urlDesenhoFlash(arquivo: string): string {
  return import.meta.env.BASE_URL + 'ilustracoes/flash/' + arquivo;
}
