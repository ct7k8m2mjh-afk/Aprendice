// A resposta certa com um complemento tirado da própria pergunta ("parede celular da bactéria") é certa; antes, 71 de 495 davam
// "Você errou" (coordenação, 01/01/2027). Lê a FONTE do conteúdo, não a conversão.
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Flashcard } from '../dados/tipos';
import { criaCorretor } from '../logica/correcao';

const APP = join(__dirname, '..', '..');
const ler = (p: string) => JSON.parse(readFileSync(join(APP, p), 'utf-8'));
const PROTO = ['bio', 'qui', 'mat', 'por'];
const VAZIAS = new Set(('que qual quais como quando onde porque para pela pelo pelas pelos uma umas uns entre sobre sem com dos das nos nas aos essa esse esta este '
  + 'isso cada mais menos muito pouco nome chama chamam recebe tem têm são ser foi era não sua seu suas seus seja ocorre').split(' '));
const COMPLEMENTO = /\b(?:d[oae]s?|n[oa]s?|com [oa]s?|em)\s+[\p{L}-]{4,}/giu;

describe('complemento tirado da pergunta', () => {
  it('a resposta certa + preposição + palavra da pergunta é certa em todos os cartões', () => {
    const recusadas: string[] = []; let n = 0;
    for (const m of [...PROTO, 'fis', 'his', 'geo', 'ing', 'fs']) {
      const proto = PROTO.includes(m);
      const base = ler(proto ? `../app-atual/${m}/dados.json` : `conteudo-fonte/materias/${m}.json`);
      const novo = proto ? ler(`conteudo-fonte/flash/${m}.json`) : base;
      const cartoes: Flashcard[] = [...novo.flash, ...(novo.flash_img ?? novo.flashImg ?? [])];
      const corr = criaCorretor(cartoes, base.dic, m);
      for (const c of cartoes) {
        if (m === 'por' && /["“”]/.test(c.frente)) continue;
        const partes = (c.frente.match(COMPLEMENTO) ?? []).filter((x) => !VAZIAS.has(x.split(/\s+/).pop()!.toLowerCase()));
        for (const k of partes.slice(0, 2)) { n++; if (corr(c, `${c.verso} ${k}`).veredito !== 'certo') recusadas.push(`${c.id}: ${c.verso} ${k}`); }
      }
    }
    expect(n).toBeGreaterThan(400);
    expect(recusadas).toEqual([]);
  });

  it('palavra que não está na pergunta e o quase do cartão não ganham perdão', () => {
    const c: Flashcard = {
      id: 'bio-z95', mod: 'B12', sub: 'B12.5', tipo: 'conceito', frente: 'Que relação ecológica ocorre se duas espécies de nichos sobrepostos usam um recurso escasso?',
      verso: 'Competição', essencial: ['Competição'], aceita: ['competição interespecífica'], quase: ['competição dentro da espécie', 'competição na espécie'],
    } as Flashcard;
    const v = (r: string) => criaCorretor([c], [], 'bio')(c, r).veredito;
    expect(v('competição por recurso escasso')).toBe('certo');
    expect(v('competição entre espécies')).toBe('certo');
    expect(v('competição entre indivíduos da mesma espécie')).not.toBe('certo');
    expect(v('competição na espécie')).toBe('quase');
    expect(v('predação entre espécies')).toBe('errado');
  });
});
