import type { MotorFigura, RotaFigura } from './tipos';

/**
 * Toca movimentos em sequência numa figura: cada parágrafo e cada passagem do exemplo levam a figura por uma lista de
 * [valor, ms], com uma pausa curta entre um movimento e o seguinte (como no protótipo aprovado).
 */
export class Tocador {
  private t: ReturnType<typeof setTimeout> | undefined;
  constructor(readonly motor: MotorFigura, private cenaPadrao: string) {}
  /** toca a cena da parada do começo */
  toca() { clearTimeout(this.t); this.motor.cena(this.cenaPadrao); }
  cena(nome: string, parada?: boolean) { clearTimeout(this.t); this.motor.cena(nome, parada); }
  rota(r: RotaFigura | null | undefined) {
    clearTimeout(this.t); this.motor.para();
    if (!r || !r.length) return;
    // com "reduzir movimento", a figura vai direto ao último ponto do passo (cada passo aparece pronto)
    if (typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches) { this.motor.vai(r[r.length - 1][0], 0); return; }
    let i = 0;
    const prox = () => {
      if (i >= r.length) return;
      const [a, ms] = r[i++];
      this.motor.vai(a, ms);
      this.t = setTimeout(prox, ms + (ms < 450 ? 120 : 560));
    };
    prox();
  }
  para() { clearTimeout(this.t); this.motor.para(); }
}
