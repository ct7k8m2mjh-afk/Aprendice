// O cartão do flashcard na cor da matéria, em tons dela (logica/corCartao.ts; aprovado pelo dono em 18/12/2026: "o cartão
// precisa ter uma única cor completa. Você pode usar outros tons da cor de cada matéria"). Confere, nas nove matérias, os
// contrastes do cartão, da faixa de baixo (um tom mais fundo da mesma matéria, igual nos dois temas) e do que fica nela, e
// registra a tabela dos tons: a faixa e a letra que faltou (com o aviso), num tom da matéria (nada de vermelho no cartão).
import { describe, expect, it } from 'vitest';
import { MATERIAS } from '../dados/materias';
import { contraste, mistura } from '../logica/contraste';
import { AJUSTE_SUAVE, CLARIDADE, corDoCartao, corSuave, croma, FRACO_SUAVE, lch, oklch, principalSuave, TEXTO_SUAVE, CROMA_MIN, CREME, CREME_NA_FAIXA, distancia, LONGE_DO_TEXTO, oklab, PASSO_FAIXA, TINTA, VEU_TECLA } from '../logica/corCartao';

/** a tabela calculada (cor da matéria · texto do cartão · faixa de baixo · campo · letra que faltou) */
const TABELA: Record<string, { p: string; tx: 'creme' | 'tinta'; faixa: string; campo: string; letra: string }> = {
  mat: { p: '#1F3FA6', tx: 'creme', faixa: '#1D3063', campo: '#1F2E55', letra: '#7892E6' },
  por: { p: '#8A3FD1', tx: 'creme', faixa: '#69349C', campo: '#502D72', letra: '#D0B2ED' },
  qui: { p: '#D31A8D', tx: 'creme', faixa: '#A51B6F', campo: '#771D52', letra: '#4F0A35' },
  bio: { p: '#3FA535', tx: 'tinta', faixa: '#307B28', campo: '#275A21', letra: '#1E4E19' },
  fis: { p: '#F27700', tx: 'tinta', faixa: '#AC5402', campo: '#7B3E07', letra: '#783B00' },
  his: { p: '#75451D', tx: 'creme', faixa: '#562E0B', campo: '#4C2A0B', letra: '#C8956A' },
  geo: { p: '#0F6E7A', tx: 'creme', faixa: '#08525B', campo: '#0A4349', letra: '#74C5CF' },
  ing: { p: '#AC002A', tx: 'creme', faixa: '#7C0E25', campo: '#611623', letra: '#FF799A' },
  fs: { p: '#E8B616', tx: 'tinta', faixa: '#87680A', campo: '#634C0A', letra: '#7D620C' },
};
/** o verde e o vermelho do site no Sim e no Não ("Curtiu este cartão?") */
const SIM = '#0A7550', NAO = '#B3302A';
/** matiz (graus) no OKLab, para conferir que o tom é da mesma cor */
const matiz = (c: string) => { const [, a, b] = oklab(c); return (Math.atan2(b, a) * 180) / Math.PI; };
const difMatiz = (x: number, y: number) => { const d = Math.abs(x - y) % 360; return d > 180 ? 360 - d : d; };

describe('cartão na cor da matéria, uma cor só em tons', () => {
  for (const mi of MATERIAS) {
    const c = corDoCartao(mi.paleta.principal, mi.paleta.fundoClaro, mi.paleta.fundoEscuro);
    const t = TABELA[mi.id];
    it(`${mi.nome}: a tabela`, () => {
      expect(t).toBeDefined();
      expect(c.fundo).toBe(t.p);
      expect(c.texto).toBe(t.tx === 'creme' ? CREME : TINTA);
      expect(c.faixa).toBe(t.faixa);
      expect(c.campo).toBe(t.campo);
      expect(c.letra).toBe(t.letra);
    });
    it(`${mi.nome}: o cartão`, () => {
      expect([CREME, TINTA]).toContain(c.texto); // nunca branco nem preto puros
      expect(contraste(c.texto, c.fundo)).toBeGreaterThanOrEqual(4.5); // pergunta, palavra certa, resultado
      expect(contraste(c.fraco, c.fundo)).toBeGreaterThanOrEqual(4.5); // letra pequena
      for (const v of ['certo', 'quase', 'errado'] as const) {
        expect(contraste(c.res[v].f, c.fundo)).toBeGreaterThanOrEqual(3); // faixa do alto e anel
        expect(contraste(c.res[v].icg, c.res[v].ic)).toBeGreaterThanOrEqual(3); // traço do ícone no círculo do site
      }
    });
    it(`${mi.nome}: a faixa de baixo é um tom mais fundo da mesma matéria`, () => {
      // nasce da principal com o fundo suave escuro da própria matéria (nunca um tom claro de outra cor)
      const ks = Array.from({ length: 101 }, (_, k) => mistura(mi.paleta.principal, k / 100, mi.paleta.fundoEscuro));
      expect(ks).toContain(c.faixa);
      expect(oklab(c.fundo)[0] - oklab(c.faixa)[0]).toBeGreaterThanOrEqual(PASSO_FAIXA); // se vê a separação
      expect(oklab(c.faixa)[0]).toBeLessThan(oklab(c.fundo)[0]); // mais escura, não mais clara
      expect(difMatiz(matiz(c.faixa), matiz(c.fundo))).toBeLessThanOrEqual(20); // a mesma cor
      expect(contraste(c.faixaTx, c.faixa)).toBeGreaterThanOrEqual(CREME_NA_FAIXA); // Não sei, foco do teclado
      expect(contraste(c.faixaFraco, c.faixa)).toBeGreaterThanOrEqual(4.5); // "Curtiu este cartão?"
      expect(contraste(CREME, c.campo)).toBeGreaterThanOrEqual(7); // o que o aluno digita
      expect(contraste(c.campoPh, c.campo)).toBeGreaterThanOrEqual(4.5); // "Digite a palavra…"
      expect(contraste(c.acaoTx, c.acao)).toBeGreaterThanOrEqual(7); // Corrigir
      expect(contraste(CREME, SIM)).toBeGreaterThanOrEqual(4.5); // Sim e Não: letra creme
      expect(contraste(CREME, NAO)).toBeGreaterThanOrEqual(4.5);
    });
    it(`${mi.nome}: a letra que faltou num tom da matéria`, () => {
      expect(contraste(c.letra, c.fundo)).toBeGreaterThanOrEqual(3); // texto grande (a palavra certa e o aviso em Caveat 30)
      expect(distancia(c.letra, c.texto)).toBeGreaterThanOrEqual(LONGE_DO_TEXTO); // se distingue do resto da palavra
      expect(croma(c.letra)).toBeGreaterThanOrEqual(CROMA_MIN); // ainda tem a cor da matéria
      expect(oklab(c.letra)[0]).toBeGreaterThanOrEqual(CLARIDADE[0]); // nem quase preto
      expect(oklab(c.letra)[0]).toBeLessThanOrEqual(CLARIDADE[1]); // nem quase branco
      expect(difMatiz(matiz(c.letra), matiz(c.fundo))).toBeLessThanOrEqual(25); // a mesma matiz (nada de rosa num azul)
      expect(croma(c.letra)).toBeLessThanOrEqual(croma(c.fundo) + 0.005); // nunca mais viva que a principal (nada de ciano neon no petróleo)
    });
  }
});

// Proposta de 21/12/2026 (dono: "eu gostaria que ficasse mais suave"; CLAUDE.md, Identidade): o cartão num tom suave da
// matéria, um para cada tema (corSuave; o site usa o tom claro, aprovado em 21/12/2026). Nas nove matérias, nos dois tons e
// nos dois temas: letra tinta no tema claro e creme no escuro, todos os textos com 4,5:1, o anel e a letra que faltou
// com 3:1, a faixa separada do cartão, e o tom continua sendo da matéria (mesmo matiz).
describe('cartão no tom suave da matéria (aprovado em 21/12/2026)', () => {
  for (const mi of MATERIAS) for (const tom of ['claro', 'medio'] as const) for (const tema of ['claro', 'escuro'] as const) {
    it(`${mi.id} · tom ${tom} · tema ${tema}`, () => {
      const p = mi.paleta;
      const pr = principalSuave(mi.id, p.principal);
      const c = corSuave(pr, p.fundoClaro, p.fundoEscuro, tom, tema, mi.id);
      expect(c.texto).toBe(tema === 'claro' ? TINTA : CREME);
      // texto com maior contraste (dono, 21/12/2026): o da pergunta ≥ 7,5:1; o apagado e o texto sobre o nome da matéria
      // apagado no alto ≥ 7:1
      expect(contraste(c.texto, c.fundo)).toBeGreaterThanOrEqual(TEXTO_SUAVE);
      expect(contraste(c.fraco, c.fundo)).toBeGreaterThanOrEqual(FRACO_SUAVE);
      expect(c.nome).toBeTruthy();
      expect(contraste(c.texto, c.nome!)).toBeGreaterThanOrEqual(FRACO_SUAVE);
      // o nome se vê: mais escuro (claro) ou mais claro (escuro) que o cartão, no mesmo matiz
      const dn = oklab(c.nome!)[0] - oklab(c.fundo)[0];
      if (tema === 'claro') expect(dn).toBeLessThan(-0.05); else expect(dn).toBeGreaterThan(0.05);
      expect(difMatiz(matiz(c.nome!), matiz(c.fundo))).toBeLessThan(25);
      for (const [a, b] of [[c.texto, c.fundo], [c.fraco, c.fundo], [c.faixaTx, c.faixa], [c.faixaFraco, c.faixa], [c.campoPh, c.campo], [c.acaoTx, c.acao], [c.faixaTx, c.campo]])
        expect(contraste(a, b), `${a} sobre ${b}`).toBeGreaterThanOrEqual(4.5);
      expect(contraste(c.acaoTx, mistura(c.acaoTx, VEU_TECLA, c.acao)), 'a etiqueta Enter').toBeGreaterThanOrEqual(4.5);
      expect(contraste(c.letra, c.fundo)).toBeGreaterThanOrEqual(3);
      for (const r of Object.values(c.res)) expect(contraste(r.f, c.fundo)).toBeGreaterThanOrEqual(3);
      // suave: no tema claro, mais claro que a principal; no escuro, mais fundo que ela (ou igual, se ela já é funda)
      const L = oklab(c.fundo)[0], Lp = oklab(pr)[0];
      if (tema === 'claro') expect(L).toBeGreaterThan(Lp); else expect(L).toBeLessThanOrEqual(Lp + 1e-9);
      expect(Math.abs(oklab(c.faixa)[0] - L)).toBeGreaterThanOrEqual(0.04);
      // ainda a cor da matéria: mesmo matiz da principal (até 25°)
      expect(difMatiz(matiz(c.fundo), matiz(pr))).toBeLessThan(25);
    });
  }
  // os tracinhos da pista (dono, 22/12/2026: "uma cor diferente das letras", "da cor do flash card em um tom pouco mais
  // escuro apenas para destacar"): a cor do cartão, mais escura no tema claro e mais clara no escuro, com a opacidade que ele
  // pediu mais baixa ("Deixe uma opacidade mais baixa"), e que não se confunde com a letra; no tom forte, o do cartão do site
  for (const mi of MATERIAS) for (const tema of ['claro', 'escuro'] as const) it(`tracinhos da pista: ${mi.id} · tema ${tema}`, () => {
    const p = mi.paleta, c = corSuave(principalSuave(mi.id, p.principal), p.fundoClaro, p.fundoEscuro, 'forte', tema, mi.id);
    expect(contraste(c.traco!, c.fundo)).toBeGreaterThanOrEqual(1.35);
    expect(contraste(c.traco!, c.fundo)).toBeLessThan(3);
    expect(distancia(c.traco!, c.texto)).toBeGreaterThan(LONGE_DO_TEXTO);
    expect(difMatiz(matiz(c.traco!), matiz(c.fundo))).toBeLessThan(15);
    const d = oklab(c.traco!)[0] - oklab(c.fundo)[0];
    if (tema === 'claro') expect(d).toBeLessThan(0); else expect(d).toBeGreaterThan(0);
  });
  // "DEIXE GEOGRAFIA MAIS VERDE FOLHA. E O AZUL MAIS MATEMATICO." (dono, 21/12/2026)
  it('Geografia mais verde, ainda longe do verde-folha da Biologia; Matemática num azul sem lilás', () => {
    const geo = MATERIAS.find((x) => x.id === 'geo')!.paleta.principal, bio = MATERIAS.find((x) => x.id === 'bio')!.paleta.principal;
    const hg = lch(principalSuave('geo', geo))[2];
    expect(hg).toBeLessThan(lch(geo)[2] - 30);
    expect(hg - lch(bio)[2]).toBeGreaterThan(15);
    expect(AJUSTE_SUAVE.mat.matiz).toBeLessThan(lch(MATERIAS.find((x) => x.id === 'mat')!.paleta.principal)[2]);
  });
  it('Biologia na cor que o dono mandou (#C8EE71) no tom claro do tema claro', () => {
    const p = MATERIAS.find((x) => x.id === 'bio')!.paleta;
    expect(corSuave(principalSuave('bio', p.principal), p.fundoClaro, p.fundoEscuro, 'claro', 'claro', 'bio').fundo).toBe('#C8EE71');
  });
  it('oklch volta à cor de partida', () => {
    for (const mi of MATERIAS) { const [L, C, H] = lch(mi.paleta.principal); expect(distancia(oklch(L, C, H), mi.paleta.principal)).toBeLessThan(0.01); }
  });
});
