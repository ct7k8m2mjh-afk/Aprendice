import { atualiza } from './loja';

/** Grava (ou apaga, com valor vazio) a data de uma prova-alvo no perfil. */
export function salvaDataProva(id: string, valor: string) {
  atualiza((x) => {
    if (!x.perfil) return x;
    const d = { ...(x.perfil.datasProva || {}) };
    if (valor) d[id] = valor; else delete d[id];
    return { ...x, perfil: { ...x.perfil, datasProva: d } };
  });
}
