/**
 * Prefixos que mudam o sentido da palavra, usados pela correção antiga (correcao.ts: oposto) e pela grafia (grafia.ts:
 * trava c). Ficam aqui, num módulo só deles, para os dois lerem a mesma lista sem um importar o outro.
 */

/** prefixos de negação ("apolar" x "polar", "desidratação" x "hidratação") */
export const NEGACOES: readonly string[] = ['a', 'an', 'des', 'in', 'im', 'ir', 'i', 'nao'];
/** palavra com prefixo de negação: grupo 1 = o prefixo, grupo 2 = o resto */
export const OPOSTO = new RegExp('^(' + NEGACOES.join('|') + ')(.+)$');
/** prefixos de sentido contrário: "hipertônico" não vale por "hipotônico" (só uma letra de diferença; revisão 02/12);
 *  inter/intra e ender/exer entraram em 16/12/2026 (intertextualidade x intratextualidade, endergônica x exergônica) */
export const PARES: readonly [string, string][] = [['hipo', 'hiper'], ['endo', 'exo'], ['intra', 'extra'], ['anabol', 'catabol'],
  ['hetero', 'homo'], ['poli', 'mono'], ['macro', 'micro'], ['infra', 'ultra'], ['ana', 'cata'], ['inter', 'intra'], ['ender', 'exer']];
/** palavras de sentido contrário (sem acento) que, ao lado da palavra certa, viram outra resposta: "consumo de energia" não
 *  é "produção de energia", "agente redutor" não é "agente oxidante" (16/12/2026) */
export const ANTONIMOS: readonly [string, string][] = [['producao', 'consumo'], ['producao', 'gasto'], ['produz', 'consome'], ['ganho', 'perda'],
  ['aumento', 'diminuicao'], ['aumenta', 'diminui'], ['entrada', 'saida'], ['entra', 'sai'], ['absorcao', 'liberacao'], ['absorve', 'libera'],
  ['sintese', 'degradacao'], ['oxidante', 'redutor'], ['oxidacao', 'reducao'], ['maior', 'menor'], ['acido', 'basico'], ['acida', 'basica'],
  ['positivo', 'negativo'], ['positiva', 'negativa'], ['dominante', 'recessivo'], ['dominante', 'recessiva'], ['anabolismo', 'catabolismo'],
  ['concava', 'convexa'], ['concavo', 'convexo'], ['direto', 'indireto'], ['direta', 'indireta'], ['ativo', 'passivo'], ['ativa', 'passiva'],
  ['norte', 'sul'], ['leste', 'oeste'], ['oriental', 'ocidental'], ['vertical', 'horizontal'], ['interno', 'externo'], ['interna', 'externa'],
  ['primario', 'secundario'], ['primaria', 'secundaria'], ['real', 'virtual'], ['forte', 'fraco'], ['forte', 'fraca'], ['alta', 'baixa'], ['alto', 'baixo']];
/** as duas palavras (sem acento) têm sentido contrário pela lista ANTONIMOS */
export function antonimos(x: string, y: string): boolean { return ANTONIMOS.some(([a, b]) => (x === a && y === b) || (x === b && y === a)); }
