import { describe, expect, it } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

// Super revisão (01/12/2026): o React 18 avisa no console "does not recognize the `fetchPriority` prop" quando a prop
// vai em camelCase num elemento do DOM. O atributo certo para o React 18 é `fetchpriority`, em minúsculas.
function arquivos(dir: string): string[] {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? arquivos(p) : /\.tsx$/.test(n) ? [p] : [];
  });
}

describe('props do DOM que o React 18 não reconhece', () => {
  it('nenhum componente usa fetchPriority em camelCase', () => {
    const raiz = join(__dirname, '..');
    const achados = arquivos(raiz).filter((f) => /fetchPriority\s*=/.test(readFileSync(f, 'utf-8')));
    expect(achados).toEqual([]);
  });
});
