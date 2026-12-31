// Toda frase que os slides da revisão mandam completar de memória (conceito com frase-chave e as 3 linhas do "fixe"), com a
// mesma divisão pista/lacuna da tela. Saída: app/.confere/frases.json, lida por ferramentas/revisao/frases_que_caem.py.
// Uso: cd app && npx vite-node scripts/frases_revisao.ts
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { frasesPedidas } from './frasesPedidas';

const APP = join(__dirname, '..');
const frases = frasesPedidas(join(APP, '..', 'docs', 'revisao'));
mkdirSync(join(APP, '.confere'), { recursive: true });
writeFileSync(join(APP, '.confere', 'frases.json'), JSON.stringify(frases, null, 1));
console.log(frases.length, 'frases');
