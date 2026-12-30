import { describe, expect, it } from 'vitest';
import { areaDe, cacosDe, dezesseis, letrasNosTracos, palavrasDaPista, pistaFalada, sorteio, tracoEm16, tracosDaPista, type Ponto } from '../logica/pistaForca';

const letras = (v: string) => palavrasDaPista(v).map((p) => p.map((q) => q.letras + (q.hifen ? '-' : '')).join('')).join(' ');

describe('pista em tracinhos, como no jogo da forca (pedido do dono, 22/12/2026)', () => {
  it('um traço por letra, com espaço entre palavras; hífen separa sem contar; acento e número contam um', () => {
    expect(letras('Frequência de corte')).toBe('10 2 5');
    expect(letras('Bomba de sódio-potássio')).toBe('5 2 5-8');
    expect(letras('Meio técnico-científico-informacional')).toBe('4 7-10-13');
    expect(letras('Romance de 30')).toBe('7 2 2');
    expect(letras('Hemo\u0301lise')).toBe('8'); // o acento solto não vira letra a mais
  });
  it('as letras digitadas vão cada uma no seu traço; espaço ou hífen pula de palavra; o que sobra não aparece', () => {
    const j = (v: string, t: string) => letrasNosTracos(v, t).map((p) => p.map((c) => c || '_').join('')).join(' ');
    expect(j('Frequência de corte', 'frequên')).toBe('frequên___ __ _____');
    expect(j('Frequência de corte', 'frequencia de cor')).toBe('frequencia de cor__');
    expect(j('Frequência de corte', 'frequenciadecorte')).toBe('frequencia de corte');
    expect(j('Frequência de corte', 'onda de')).toBe('onda______ de _____');
    expect(j('Meia-vida', 'meia vida')).toBe('meia vida');
    expect(j('Meia-vida', 'meia-vidas e mais')).toBe('meia vida');
    expect(j('Auxina', '  ')).toBe('______');
    // letra a mais não empurra as palavras seguintes; hífen que falta e artigo na frente não atrapalham
    expect(j('Romance de 30', 'romances de 30')).toBe('romance de 30');
    expect(j('Linfócitos T CD4', 'linfócitoss t cd4')).toBe('linfócitos t cd4');
    expect(j('Bomba de sódio-potássio', 'bombas de sódio-potássio')).toBe('bomba de sódio potássio');
    expect(j('Bomba de sódio-potássio', 'bomba de sódiopotássio')).toBe('bomba de sódio potássio');
    expect(j('Meia-vida', 'meias-vidas')).toBe('meia vida');
    expect(j('Hemólise', 'a hemólise')).toBe('hemólise');
  });
  it('para o leitor de tela, a conta das letras sem dizer nenhuma delas', () => {
    expect(pistaFalada('Hemólise')).toBe('Pista: a palavra tem 8 letras.');
    expect(pistaFalada('Frequência de corte')).toBe('Pista: 3 palavras, com 10, 2 e 5 letras.');
    expect(pistaFalada('Vitamina D')).toBe('Pista: 2 palavras, com 8 e 1 letra.');
    // com hífen, as partes que os tracinhos mostram também são ditas
    expect(pistaFalada('Solução-tampão')).toBe('Pista: a palavra tem 13 letras, com hífen: 7 e 6.');
    expect(pistaFalada('Meio técnico-científico-informacional')).toBe('Pista: 2 palavras, com 4 e 30 letras; a segunda com hífen: 7, 10 e 13.');
  });
  it('o traço diminui até caber numa linha; a resposta comprida vai para duas, sem partir palavra', () => {
    const curta = tracosDaPista('Auxina', 530, 1.2), media = tracosDaPista('Frequência de corte', 530, 1.2), longa = tracosDaPista('Meio técnico-científico-informacional', 530, 1.2);
    expect(curta.linhas.length).toBe(1);
    expect(curta.traco).toBeCloseTo(28.8);
    expect(media.linhas.length).toBe(1);
    expect(media.traco).toBeLessThan(curta.traco);
    expect(longa.linhas.map((l) => l.map((q) => q.letras))).toEqual([[4, 7, 10], [13]]);
    for (const t of [curta, media, longa]) for (const l of t.linhas) {
      const w = l.reduce((a, q, i) => a + q.letras * t.traco + (q.letras - 1) * t.vao + (q.hifen ? t.vao + t.hifen : 0) + (i ? (q.junto ? t.vao : t.palavra) : 0), 0);
      expect(w).toBeLessThanOrEqual(530);
    }
  });
  it('os cacos cobrem a lâmpada inteira, sem sobrar nem faltar, e quebram sempre igual no mesmo cartão', () => {
    const c: Ponto[] = Array.from({ length: 48 }, (_, i) => [50 + 30 * Math.cos(i / 48 * 2 * Math.PI), 60 + 40 * Math.sin(i / 48 * 2 * Math.PI)]);
    const a = cacosDe(c, 20, sorteio('fis-d001')), b = cacosDe(c, 20, sorteio('fis-d001'));
    expect(a).toEqual(b);
    expect(a.length).toBe(20);
    expect(a.reduce((s, p) => s + areaDe(p), 0)).toBeCloseTo(areaDe(c), 3);
    for (const p of a) expect(dezesseis(p).length).toBe(16);
    expect(areaDe(tracoEm16(24, 5))).toBeCloseTo(120);
  });
});
