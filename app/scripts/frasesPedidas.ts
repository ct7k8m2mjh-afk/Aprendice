import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { lacuna, linhasFixe, pedeTentativa, slidesDoCiclo } from '../src/logica/cicloRevisao';
import type { TemaRevisao } from '../src/dados/revisao';

export interface FrasePedida { id: string; m: string; sub: string; k: number; onde: 'destaque' | 'fixe'; titulo: string; texto?: string; frase: string; pista: string; falta: string; fonte?: string }

/** id: "<conteúdo>#<slide>" no conceito e "<conteúdo>#<slide>:<linha>" no "fixe". */
export function frasesPedidas(pasta: string): FrasePedida[] {
  const out: FrasePedida[] = [];
  for (const m of readdirSync(pasta).filter((x) => statSync(join(pasta, x)).isDirectory()))
    for (const a of readdirSync(join(pasta, m)).filter((f) => /^[A-Z]\d{2}\.json$/.test(f))) {
      const t = JSON.parse(readFileSync(join(pasta, m, a), 'utf-8')) as TemaRevisao;
      for (const [sub, slides] of Object.entries(t.slides || {})) {
        const c = slidesDoCiclo(slides);
        for (const { s, k } of c.ver) if (pedeTentativa(s) === 'frase')
          out.push({ id: `${sub}#${k}`, m, sub, k, onde: 'destaque', titulo: s.titulo, texto: s.texto, frase: s.destaque!, ...lacuna(s.destaque!), fonte: s.fonte });
        if (c.fixe) linhasFixe(c.fixe.s).forEach((f, i) =>
          out.push({ id: `${sub}#${c.fixe!.k}:${i}`, m, sub, k: c.fixe!.k, onde: 'fixe', titulo: c.fixe!.s.titulo, frase: f, ...lacuna(f), fonte: c.fixe!.s.fonte }));
      }
    }
  return out;
}
