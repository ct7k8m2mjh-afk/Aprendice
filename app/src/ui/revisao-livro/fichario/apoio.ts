/**
 * FICHÁRIO: o que cada lição mostra nas caixas "Antes você precisa saber" e na ficha do capítulo (R10 do plano do
 * Fichário: o que vai além da aritmética do ensino fundamental tem de estar à vista na folha que o usa).
 * Aqui ficam só os NÚMEROS dos pontos de cada tópico de antes (a contar do zero): o texto vem de
 * docs/revisao/<m>/geral.json, palavra por palavra, e nunca é escrito aqui.
 * Cada parada mostra os pontos que ela usa, na folha onde a conta está: A, a folha do texto; B, a do exemplo. Nada do
 * que aparece é a resposta da pergunta da parada (a parada dos notáveis não mostra o ponto "Notáveis" de M10.1).
 */
import type { ItemAntes } from './pecas';

export interface ApoioLicao {
  /** por parada (id): os pontos de pré-requisito de cada folha */
  antes: Record<string, { A?: ItemAntes[]; B?: ItemAntes[] }>;
  /** paradas em que a caixa da folha do texto entra sempre (se não couber junto do texto, ele continua na folha C) */
  obrig: string[];
  /** ficha do capítulo (mapa): os pontos de cada tópico de antes, que entram se couberem */
  mapa: Record<string, ItemAntes>;
  /** folha do exemplo: o raio que o exemplo usa (a leitura da figura mostra o arco com ele) */
  raioEx?: Record<string, { r: number; un: string }>;
  /** paradas em que ainda não há valor para testar na figura: a dica diz o que ver */
  dica?: Record<string, string>;
}

const RAZOES: ItemAntes = { id: 'M10.1', formulas: [0, 1], maisFormulas: [2] };
const GIRO = 'Arraste o ponto P e veja o giro.';

export const APOIO: Record<string, ApoioLicao> = {
  'M10.4': {
    antes: {
      porque: { A: [RAZOES] },
      // a volta mede 2π · r (texto); multiplicar por π sobre 180° (exemplo)
      radiano: { A: [{ id: 'M08.3', lista: [0] }], B: [{ id: 'M01.1', lista: [1] }] },
      arco: { B: [{ id: 'M01.1', lista: [1] }] },
      sencos: { A: [RAZOES] },
      // dividir frações (1/2 dividido por √3/2) e √a · √b (racionalizar 1 sobre √3)
      notaveis: { A: [{ id: 'M01.1', lista: [2] }, { id: 'M01.2', lista: [3] }] },
      // Pitágoras e as ternas no texto; no exemplo, passar termos trocando o sinal e, se couber, dividir e somar frações
      fundamental: { A: [{ id: 'M09.1', lista: [0, 2] }], B: [{ id: 'M04.1', lista: [1] }, { id: 'M01.1', lista: [2], maisLista: [0], opc: true }] },
    },
    obrig: ['notaveis'],
    mapa: {
      'M10.1': RAZOES, 'M09.1': { id: 'M09.1', formulas: [0] },
      'M01.1': { id: 'M01.1', lista: [1, 2] }, 'M08.3': { id: 'M08.3', lista: [0] }, 'M01.2': { id: 'M01.2', lista: [3] }, 'M04.1': { id: 'M04.1', lista: [1] },
    },
    raioEx: { arco: { r: 6, un: 'cm' } },
    dica: { porque: GIRO, radiano: GIRO, arco: GIRO, ciclo: GIRO },
  },
};

export const apoioDe = (licao: string): ApoioLicao => APOIO[licao] || { antes: {}, obrig: [], mapa: {} };
