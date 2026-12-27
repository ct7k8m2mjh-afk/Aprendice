/** Só no ramo das propostas: liga cada ideia pelo localStorage `prop` (assistir, regra, casas, tempo, fim). Não vai ao site. */
const ligadas = new Set(((typeof localStorage === 'undefined' ? '' : localStorage.getItem('prop')) || (import.meta.env.VITE_PROP as string | undefined) || '').split(','));
export const PROP = (x: string): boolean => ligadas.has(x);
