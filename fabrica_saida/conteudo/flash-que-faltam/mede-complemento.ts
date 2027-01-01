// Mede a resposta certa com complemento tirado da pergunta. Copiar para app/src/testes/ com nome terminado em .test.ts, rodar e apagar (ou virar teste, com teto).
import { it } from 'vitest';
import { readFileSync } from 'fs';
import { criaCorretor } from '../logica/correcao';
const P = 'public/conteudo';
it('mede', () => {
  let n = 0, err = 0, quase = 0; const ex: string[] = []; const por: Record<string, number[]> = {};
  const vazias = new Set('que qual quais como quando onde porque para pela pelo pelas pelos uma umas uns entre sobre sem com dos das nos nas aos essa esse este esta isso cada mais menos muito pouco nome chama chamam recebe tem têm são ser foi era não sua seu suas seus seja ocorre'.split(' '));
  for (const m of 'bio qui mat fis por his geo ing fs'.split(' ')) {
    const d = JSON.parse(readFileSync(`${P}/${m}/materia.json`, 'utf8')); const cs = [...d.flash, ...(d.flashImg || [])];
    const cor = criaCorretor(cs, d.dic, m); por[m] = [0, 0, 0];
    for (const c of cs) {
      if (/["“”]/.test(c.frente) && m === 'por') continue;
      const pal = (c.frente.match(/(?:\b(?:d[oae]s?|n[oa]s?|com [oa]s?|em)\s+)[\p{L}-]{4,}/giu) || []).filter((x: string) => !vazias.has(x.split(/\s+/).pop()!.toLowerCase()));
      for (const k of pal.slice(0, 2)) {
        const r = cor(c, `${c.verso} ${k}`); n++; por[m][0]++;
        if (r.veredito === 'errado') { err++; por[m][1]++; if (ex.length < 400) ex.push(`${c.id} | ${c.frente} | ${c.verso} ${k}`); }
        else if (r.veredito === 'quase') { quase++; por[m][2]++; }
      }
    }
  }
  console.log(JSON.stringify({ n, err, quase, por })); for (let i = 0; i < ex.length; i += Math.ceil(ex.length / 28)) console.log(ex[i]);
});
