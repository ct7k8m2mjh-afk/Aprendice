// Decisão d13 do dono (02/12/2026), "Conteúdos relacionados" no painel da questão: "reduza esta informação, está muito
// espaçada, ocupando muito espaço da tela". Lista compacta, letra de informação e ponto na altura da 1ª linha.
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const css = (f: string) => readFileSync(join(__dirname, '../estilo', f), 'utf-8');

describe('conteúdos relacionados compactos (d13)', () => {
  const s = css('sistema.css');
  it('menos espaço: bloco, título, linhas e entre linhas', () => {
    expect(s).toMatch(/\.q-rel \{ margin-top: 18px; padding-top: 12px;/);
    expect(s).toMatch(/\.q-rel h3 \{ margin: 0 0 4px;/);
    expect(s).toMatch(/\.q-rel-g \{[^}]*gap: 0 12px; \}/);
    expect(s).toMatch(/\.q-rel-g a \{[^}]*align-items: flex-start;[^}]*padding: 5px 6px;/);
  });
  it('letra de informação e sem a altura mínima de 44px por linha no celular', () => {
    expect(s).toMatch(/\.q-rel-g a span \{[^}]*font-size: var\(--fs-info\); line-height: 1\.3;/);
    expect(s).not.toMatch(/\.q-rel-g a \{ min-height: 44px; \}/);
  });
  it('ponto centrado na primeira linha do nome, na mesma medida da letra', () => {
    expect(css('icones-tema.css')).toMatch(/\.q-rel-g \.ponto-sub \{ align-self: flex-start; font-size: var\(--fs-info\); margin-top: calc\(\(1\.3em - 8px\) \/ 2\); \}/);
  });
});
