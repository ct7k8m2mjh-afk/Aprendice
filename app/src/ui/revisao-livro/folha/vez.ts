/** Na página dupla só uma coisa toca por vez: a figura (FiguraCena) ou o "Assistir" do exemplo (Caderno). Quem começa encerra a outra. */
let atual: (() => void) | null = null;
export const tomaVez = (encerra: () => void) => { const a = atual; atual = encerra; if (a && a !== encerra) a(); };
export const soltaVez = (encerra: () => void) => { if (atual === encerra) atual = null; };
export const ocupada = () => !!atual;
