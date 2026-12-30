/**
 * O TAMANHO DE CADA PAPEL DE TEXTO na tela, num lugar só (dono, 30/12/2026: "continua com o ERRO de TAMANHOS DE TEXTOS MUITO GRANDES E IGUAIS.
 * Percebe que isso sera passado ao aluno em uma tela de computador entao nao precisa serGRANDE"). O olho acha primeiro a conta, depois a frase,
 * depois os nomes. A entrelinha da nota (0,82) é a aprovada por ele e não muda.
 */
export const TELA = { rotulo: 14, numero: 18, conta: 23, nota: [18, 21] };
/** os mesmos tamanhos em px do desenho: `z` = quanto a folha encolhe a figura. `u` = a conta comparada com a letra à mão cheia (28) */
export const letras = (z = 1) => { const k = ((globalThis.__foTexto || 17) / 17) / z, [t1, t2] = TELA.nota.map((v) => v * k); return { rot: TELA.rotulo * k, num: TELA.numero * k, conta: TELA.conta * k, u: (TELA.conta * k) / 28, t1, t2, salta: t2 * 0.82 }; };
