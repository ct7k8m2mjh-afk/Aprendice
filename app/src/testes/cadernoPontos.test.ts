// Decisão d09 do dono (02/12/2026), "No caderno" da teoria: "fazer linhas menores, visando que a letra é menor, e dar
// espaço a outros pontos quando introduz outras informações na mesma explicação" (logica/caderno.ts).
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { pontosDaFrase } from '../logica/caderno';

describe('caderno: cada ponto da explicação numa linha (d09)', () => {
  it('Mat M02: a consequência depois da seta vira um ponto novo; o rótulo curto "direta:" fica junto', () => {
    expect(pontosDaFrase('direta: dobrando uma, a outra dobra (razão constante) → mantém a ordem'))
      .toEqual(['direta: dobrando uma, a outra dobra (razão constante)', '→ mantém a ordem']);
    expect(pontosDaFrase('inversa: dobrando uma, a outra cai à metade (produto constante) → inverte uma das razões'))
      .toEqual(['inversa: dobrando uma, a outra cai à metade (produto constante)', '→ inverte uma das razões']);
  });
  it('Quí Q01: ";" e ":" depois de uma frase abrem ponto novo', () => {
    expect(pontosDaFrase('íon é átomo com carga: cátion (íon positivo) perdeu elétron e ânion (íon negativo) ganhou elétron; o número de prótons não se mexe'))
      .toEqual(['íon é átomo com carga:', 'cátion (íon positivo) perdeu elétron e ânion (íon negativo) ganhou elétron;', 'o número de prótons não se mexe']);
  });
  it('não quebra dentro de parênteses, nem cadeia de setas, nem rótulo de uma palavra', () => {
    expect(pontosDaFrase('hipotônico: a água entra; a célula animal incha e pode estourar (lise; na hemácia, hemólise), a vegetal só fica túrgida'))
      .toEqual(['hipotônico: a água entra;', 'a célula animal incha e pode estourar (lise; na hemácia, hemólise), a vegetal só fica túrgida']);
    expect(pontosDaFrase('rota de exportação: ribossomo → retículo rugoso → Golgi → vesícula → exocitose'))
      .toEqual(['rota de exportação:', 'ribossomo → retículo rugoso → Golgi → vesícula → exocitose']);
    expect(pontosDaFrase('glicólise: no citoplasma')).toEqual(['glicólise: no citoplasma']);
  });
  it('o texto não muda: só onde a linha quebra', () => {
    const s = 'período = número da camada mais alta ocupada; nos elementos representativos, família A = número de elétrons da última camada (na numeração de 1 a 18: grupos 1 e 2 iguais; grupos 13 a 18, some 10)';
    expect(pontosDaFrase(s).join(' ')).toBe(s);
  });
  it('CSS: frase com pauta própria na medida da letra do texto, linha curta e respiro entre pontos', () => {
    const css = readFileSync(join(__dirname, '../estilo/tipografia.css'), 'utf-8');
    expect(css).toMatch(/ul\.caderno > li\.texto \{ --tx-lh: calc\(var\(--fs-texto\) \* 1\.5\)/);
    expect(css).toMatch(/\.cad-ponto \{[^}]*padding-right: max\(0px, calc\(100% - 46ch\)\)/);
    expect(css).toMatch(/\.cad-ponto \+ \.cad-ponto \{ margin-top: 7px; \}/);
    // a pauta de cada linha passa por trás do texto, de uma borda à outra da folha
    expect(css).toMatch(/::after \{ content: ''; position: absolute; z-index: -1; inset: 0 -16px 0 -34px;/);
  });
});
