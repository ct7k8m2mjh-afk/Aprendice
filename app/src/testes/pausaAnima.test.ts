// @vitest-environment jsdom
/** Resolução animada: pausar e tocar não reescreve o passo, e quem rola a folha com o mouse não é puxado de volta (30/12/2026).
 *  O jsdom não tem animações: as de mentira daqui seguem a regra do navegador que causou o defeito (`play()` numa animação que já
 *  acabou a recomeça do zero, e `pause()` só para no quadro seguinte). */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import type { Resolucao } from '../dados/tipos';
import { ResolucaoAnimada } from '../ui/ResolucaoAnimada';

class Falsa {
  static todas: Falsa[] = [];
  playState = 'running'; currentTime: number | null = 0; playbackRate = 1; onfinish: (() => void) | null = null; recomecos = 0;
  fim: number; vazia: boolean;
  constructor(public alvo: Element, kf: Keyframe[], o: KeyframeAnimationOptions) { this.fim = Number(o.delay || 0) + Number(o.duration || 0); this.vazia = !kf.length; Falsa.todas.push(this); }
  play() { if ((this.currentTime ?? 0) >= this.fim) { this.currentTime = 0; this.recomecos++; } this.playState = 'running'; }
  pause() { this.playState = 'paused'; this.currentTime = Math.min(this.fim, this.currentTime! + 16); }
  finish() { this.currentTime = this.fim; this.playState = 'finished'; this.onfinish?.(); }
  get effect() { return { getComputedTiming: () => ({ endTime: this.fim }) }; }
  cancel() { this.playState = 'idle'; this.currentTime = null; }
  updatePlaybackRate(v: number) { this.playbackRate = v; }
  anda(ms: number) { if (this.playState !== 'running') return; this.currentTime = Math.min(this.fim, this.currentTime! + ms * this.playbackRate); if (this.currentTime >= this.fim) { this.playState = 'finished'; this.onfinish?.(); } }
}
const passa = async (ms: number, q = 50) => { for (let i = 0; i < ms; i += q) await act(async () => { for (const a of [...Falsa.todas]) a.anda(q); }); };

const r = { passos: [{ faz: 'Ache a massa', conta: 'm = 2 + 3 = 5', porque: 'A massa total é a soma das duas massas do enunciado, e nenhuma se perde.' }, { faz: 'Divida por dois', conta: 'x = 5 + 1 = 6', porque: 'Cada lado fica com a metade, porque a balança está em equilíbrio.' }], resposta: 'B' } as unknown as Resolucao;
let raiz: Root, casa: HTMLElement;
const q = <T extends Element = HTMLElement>(s: string) => casa.querySelector<T>(s)!;
const clica = (s: string) => act(async () => { q<HTMLButtonElement>(s).click(); });
const explica = (k: number) => Falsa.todas.filter((a) => a.playState !== 'idle' && a.alvo === q(`[data-passo="${k}"] .ra-porque`) && !a.vazia);

beforeEach(async () => {
  (globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT = true;
  Falsa.todas = []; localStorage.clear();
  Element.prototype.animate = function (this: Element, kf: Keyframe[], o: KeyframeAnimationOptions) { return new Falsa(this, kf, o); } as unknown as Element['animate'];
  Element.prototype.scrollIntoView = vi.fn();
  casa = document.body.appendChild(document.createElement('div')); raiz = createRoot(casa);
  await act(async () => { raiz.render(createElement(ResolucaoAnimada, { r, materia: 'mat', encaixada: true })); });
  Object.defineProperty(q('.ra-folha'), 'clientHeight', { configurable: true, value: 400 }); // a explicação cabe na folha
  await clica('.ra-assistir .btn');
});
afterEach(async () => { await act(async () => raiz.unmount()); casa.remove(); });

/** anda até a explicação do passo k estar toda à vista */
const lendo = async (k: number) => { for (let i = 0; i < 400 && explica(k)[0]?.playState !== 'finished'; i++) await passa(50); expect(explica(k)[0].playState).toBe('finished'); };

describe('pausar e tocar no meio do passo', () => {
  it('durante a explicação: nada do que já está escrito se apaga nem recomeça, e o passo segue dali', async () => {
    await lendo(0); await passa(200);
    const relogio = Falsa.todas.filter((a) => a.vazia && a.playState === 'running').sort((a, b) => b.fim - a.fim)[0], falta = relogio.fim - relogio.currentTime!;
    await clica('[aria-label="Pausar"]'); await passa(3000);
    expect(relogio.fim - relogio.currentTime!).toBe(falta - 16); // pausado é pausado
    await clica('[aria-label="Tocar"]'); await passa(100);
    expect(Falsa.todas.filter((a) => a.recomecos).length).toBe(0);
    expect(explica(0)[0].currentTime).toBe(explica(0)[0].fim);
    await passa(falta);
    expect(q('.ra-pp .curto').textContent).toBe('2 de 2');
  });
  it('durante a escrita: o que ainda não entrou espera, e entra na hora certa', async () => {
    await passa(400); const p = explica(0)[0], t = p.currentTime!;
    await clica('[aria-label="Pausar"]'); await passa(2000); expect(p.currentTime).toBe(t + 16);
    await clica('[aria-label="Tocar"]'); await lendo(0); expect(p.recomecos).toBe(0);
  });
});

describe('pausar no último instante de uma animação', () => {
  it('ela é dada por acabada, sem recomeçar', async () => {
    const p = explica(0)[0]; while (p.fim - p.currentTime! > 12) await passa(4, 4);
    await clica('[aria-label="Pausar"]'); expect([p.playState, p.currentTime]).toEqual(['paused', p.fim]);
    await clica('[aria-label="Tocar"]'); expect([p.playState, p.recomecos]).toEqual(['finished', 0]);
  });
});

describe('o mouse manda na folha', () => {
  const roda = () => act(async () => { q('.ra-folha').dispatchEvent(new Event('wheel', { bubbles: true })); });
  it('a escrita acompanha a linha, até o aluno rolar; no passo seguinte volta a acompanhar', async () => {
    const vai = Element.prototype.scrollIntoView as ReturnType<typeof vi.fn>;
    await passa(400); expect(vai).toHaveBeenCalled();
    await roda(); vai.mockClear(); await lendo(0); expect(vai).not.toHaveBeenCalled();
    await clica('[aria-label="Próximo passo"]'); await lendo(1); expect(vai).toHaveBeenCalled();
  });
  it('no fim, a folha vai até a última linha; se o aluno rolou no último passo, fica onde ele deixou', async () => {
    for (const rolou of [false, true]) {
      const f = q('.ra-folha'); Object.defineProperty(f, 'scrollHeight', { configurable: true, value: 500 });
      await clica('[aria-label="Recomeçar"]'); await clica('[aria-label="Próximo passo"]'); await lendo(1);
      f.scrollTop = 40; if (rolou) await roda();
      await passa(4000); expect(q('.ra-ctl .ra-bt').getAttribute('aria-label')).toBe('Assistir de novo');
      expect(f.scrollTop).toBe(rolou ? 40 : 500);
    }
  });
});
