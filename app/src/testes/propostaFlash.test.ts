// Chaves temporárias de proposta do flashcard (logica/proposta.ts): des=2d, prox=a|b|c e carta=<id>. Sem a chave nada
// muda; a rodada com carta começa pelo cartão pedido; o SVG do desenho 2D é lido no contrato (só path, fill e classe).
import { describe, expect, it } from 'vitest';
import { lePropostaDe } from '../logica/proposta';
import { montaRodadaFlash } from '../logica/sessaoFlash';
import { caminhoPapel, leDesenho2D, precisaPapel } from '../ui/Desenho2D';
import { corDoCartao, CREME, TINTA } from '../logica/corCartao';
import { contraste } from '../logica/contraste';
import { MATERIAS } from '../dados/materias';

describe('chaves de proposta', () => {
  it('lê do hash inteiro e da busca', () => {
    expect(lePropostaDe('#/flashcards?m=mat&des=2d&prox=a&carta=mat-d001')).toEqual({ des: '2d', prox: 'a', carta: 'mat-d001' });
    expect(lePropostaDe('?prox=c')).toEqual({ prox: 'c' });
    expect(lePropostaDe('prox=b&des=2d')).toEqual({ des: '2d', prox: 'b' });
  });
  it('cor=materia e pilha=sem', () => {
    expect(lePropostaDe('#/flashcards?cor=materia&pilha=sem&des=2d&prox=b')).toEqual({ cor: 'materia', pilha: 'sem', des: '2d', prox: 'b' });
    expect(lePropostaDe('#/flashcards?cor=lima&pilha=com')).toEqual({});
    expect(lePropostaDe('#/flashcards?carta=fs-d005').carta).toBe('fs-d005');
    expect(lePropostaDe('#/flashcards?cor=materia&aviso=b')).toEqual({ cor: 'materia', aviso: 'b' });
    expect(lePropostaDe('#/flashcards?cor=materia&aviso=c&anel=sem')).toEqual({ cor: 'materia', aviso: 'c', anel: 'sem' });
    expect(lePropostaDe('#/flashcards?aviso=d&anel=com')).toEqual({});
  });
  it('sem chave ou com valor fora da lista: nada', () => {
    expect(lePropostaDe('#/flashcards?m=mat')).toEqual({});
    expect(lePropostaDe('#/flashcards')).toEqual({});
    expect(lePropostaDe('')).toEqual({});
    expect(lePropostaDe(undefined)).toEqual({});
    expect(lePropostaDe('#/x?des=3d&prox=d&carta=<b>')).toEqual({});
  });
  it('carta abre a rodada; sem ela, a ordem de sempre', () => {
    const mats = [{ m: 'mat' as const, cartoes: [{ id: 'mat-a', peso: 3 }, { id: 'mat-b', peso: 2 }, { id: 'mat-d001', peso: 1 }], flash: {} }];
    expect(montaRodadaFlash(mats, 20, Date.now(), undefined).map((x) => x.id)).toEqual(['mat-a', 'mat-b', 'mat-d001']);
    expect(montaRodadaFlash(mats, 20, Date.now(), 'mat-d001').map((x) => x.id)).toEqual(['mat-d001', 'mat-a', 'mat-b']);
    expect(montaRodadaFlash(mats, 2, Date.now(), 'mat-d001').map((x) => x.id)).toEqual(['mat-d001', 'mat-a']);
    expect(montaRodadaFlash(mats, 20, Date.now(), 'bio-x').map((x) => x.id)).toEqual(['mat-a', 'mat-b', 'mat-d001']);
  });
});

describe('desenho 2D no contrato', () => {
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300">'
    + '<path class="p" fill="#ff8064" d="M10,10 C100,10 300,10 390,10 L390,290 L10,290Z"/>'
    + '<path class="c" fill="#40231b" d="M0,0 L400,0 L400,300 L0,300Z M5,5 L395,5 L395,295 L5,295Z"/>'
    + '<path class="c" fill="#40231b" d="M50,50 L80,50 L80,80Z"/>'
    + '<path class="p" fill="url(#x)" d="M0,0 L1,1Z"/><path class="c" fill="#000000" d="javascript:alert(1)"/></svg>';
  it('lê só os paths válidos, na ordem, com o tempo de cada traço', () => {
    const d = leDesenho2D(svg)!;
    expect(d.w).toBe(400);
    expect(d.h).toBe(300);
    expect(d.tracos.map((t) => [t.c, t.fill])).toEqual([[false, '#ff8064'], [true, '#40231b'], [true, '#40231b']]);
    const [pint, grande, pequeno] = d.tracos;
    expect(grande.a).toBeLessThan(pequeno.a); // o contorno maior é desenhado primeiro
    expect(pint.a).toBeGreaterThan(pequeno.a); // a pintura vem depois dos contornos
    for (const t of d.tracos) expect(t.a + t.t).toBeLessThanOrEqual(2.4);
  });
  it('fora do contrato: null', () => {
    expect(leDesenho2D('<svg xmlns="http://www.w3.org/2000/svg"><path class="c" fill="#000000" d="M0,0L1,1Z"/></svg>')).toBeNull();
    expect(leDesenho2D('não é svg')).toBeNull();
  });
});

describe('cartão na cor da matéria (cor=materia)', () => {
  for (const mi of MATERIAS) {
    it(mi.nome, () => {
      const c = corDoCartao(mi.paleta.principal, mi.paleta.fundoClaro);
      expect([CREME, TINTA]).toContain(c.texto); // nunca branco nem preto puros
      expect(contraste(c.texto, c.fundo)).toBeGreaterThanOrEqual(4.5); // pergunta, palavra certa, resultado
      expect(contraste(c.fraco, c.fundo)).toBeGreaterThanOrEqual(4.5); // letra pequena
      expect(contraste(c.grafia, c.fundo)).toBeGreaterThanOrEqual(3); // "Faltou o acento." e o trecho em vermelho (grandes)
      for (const v of ['certo', 'quase', 'errado'] as const) {
        expect(contraste(c.res[v].f, c.fundo)).toBeGreaterThanOrEqual(3); // faixa, anel e círculo do ícone
        expect(contraste(c.res[v].g, c.res[v].f)).toBeGreaterThanOrEqual(3); // traço do ícone
        expect(contraste(c.res[v].icg, c.res[v].ic)).toBeGreaterThanOrEqual(3); // traço do ícone no círculo do site
      }
      for (const folha of [c.folhaClaro, c.folhaEscuro]) {
        expect(contraste(TINTA, folha)).toBeGreaterThanOrEqual(7); // campo, Não sei, "Curtiu"
        expect(contraste(CREME, TINTA)).toBeGreaterThanOrEqual(4.5);
      }
      // aviso=a: o vermelho do site, na faixa clara de baixo, segue vermelho (só escurece se faltar contraste)
      expect(contraste(c.grafiaFolhaC, c.folhaClaro)).toBeGreaterThanOrEqual(4.5);
      expect(contraste(c.grafiaFolhaE, c.folhaEscuro)).toBeGreaterThanOrEqual(4.5);
      // aviso=c: a letra que faltou no vermelho do site sobre o marca-texto creme
      expect(c.grafiaMarca).toBe('#B3261E');
      expect(contraste(c.grafiaMarca, CREME)).toBeGreaterThanOrEqual(4.5);
      // o foco do teclado na faixa de baixo é tinta: ≥ 3:1 nos dois temas
      expect(contraste(TINTA, c.folhaClaro)).toBeGreaterThanOrEqual(3);
      expect(contraste(TINTA, c.folhaEscuro)).toBeGreaterThanOrEqual(3);
      expect(contraste(c.botaoTx, c.botao)).toBeGreaterThanOrEqual(4.5);
      expect(contraste(c.quadroTx, c.quadro)).toBeGreaterThanOrEqual(4.5);
    });
  }
});

describe('papel atrás do desenho', () => {
  const d = (fill: string) => ({ w: 100, h: 100, tracos: [{ d: '', fill, c: false, a: 0, t: 0, tam: 50 }, { d: '', fill: '#2B2722', c: true, a: 0, t: 0, tam: 80 }] });
  it('só quando a pintura some na cor do cartão', () => {
    expect(precisaPapel(d('#3A60C0'), '#1F3FA6')).toBe(true);
    expect(precisaPapel(d('#F5F0E6'), '#1F3FA6')).toBe(false);
  });
  it('forma fechada e sempre a mesma', () => {
    const a = caminhoPapel(400, 300, 20, 'mat-d001');
    expect(a).toBe(caminhoPapel(400, 300, 20, 'mat-d001'));
    expect(a.startsWith('M') && a.endsWith('Z')).toBe(true);
  });
});
