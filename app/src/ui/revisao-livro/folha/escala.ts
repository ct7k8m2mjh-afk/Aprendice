/**
 * O TAMANHO DA LETRA DO CADERNO, num lugar só: quantos px tem o texto corrido na tela. A pauta, o título, a conta e os rótulos saem dele
 * (estilo/folha.css, `.fo-nova`). Proposta `rev-tamanhos-caderno`: enquanto o dono não escolher, só existe no site de desenvolvimento.
 */
export const TEXTO: number = (import.meta.env.DEV && typeof localStorage !== 'undefined' && +(localStorage.getItem('fo-texto') || 0)) || 0;
if (TEXTO) (globalThis as unknown as { __foTexto?: number }).__foTexto = TEXTO;
