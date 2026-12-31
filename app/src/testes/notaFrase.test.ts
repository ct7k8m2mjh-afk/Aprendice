import { describe, expect, it } from 'vitest';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { lacuna, linhasFixe, pedeTentativa, termos } from '../logica/cicloRevisao';
import { confereLacuna } from '../logica/notaFrase';
import type { TemaRevisao } from '../dados/revisao';

const DOCS = join(__dirname, '..', '..', '..', 'docs');
const nota = (frase: string, escrito: string) => { const { pista, falta } = lacuna(frase); return confereLacuna(falta, escrito, pista); };

describe('nota sugerida na frase dos slides', () => {
  it('a resposta curta que responde à pista é "Lembrei", mesmo sem o complemento', () => {
    expect(nota('Molécula que forma a bicamada: fosfolipídio, com parte polar e apolar.', 'fosfolipídio')).toBe('a');
    expect(nota('Ácido nucleico que deixa o núcleo: RNA, pelos poros; o DNA fica dentro.', 'RNA')).toBe('a');
    expect(nota('Neurônios maduros: fase G0, fora do ciclo celular.', 'G0')).toBe('a');
    expect(nota('Cílios e flagelos dos eucariontes: formados por microtúbulos, como o fuso.', 'microtúbulos')).toBe('a');
    expect(nota('Hemólise: hipotônico. Plasmólise e crenação: hipertônico.', 'hipotônico')).toBe('a');
    expect(nota('Espermatozoides humanos: haploides, formados por meiose.', 'são haploides')).toBe('a');
  });
  it('erro de digitação vale como no flashcard, palavra vizinha não', () => {
    expect(nota('Molécula que forma a bicamada: fosfolipídio, com parte polar e apolar.', 'fosfolipideo')).toBe('a');
    expect(nota('Hemólise: hipotônico. Plasmólise e crenação: hipertônico.', 'hipertônico')).toBe('e');
    expect(nota('Ácido nucleico que deixa o núcleo: RNA, pelos poros; o DNA fica dentro.', 'DNA')).toBe('e');
    expect(nota('Neurônios maduros: fase G0, fora do ciclo celular.', 'fase M')).toBe('e');
  });
  it('uma palavra trocada, a ordem trocada ou o contraste invertido não é "Lembrei"', () => {
    expect(nota('Nucléolo grande, muita síntese de proteína.', 'pouca síntese de proteína')).toBe('q');
    expect(nota('Quanto mais parecido o DNA: mais próximo o parentesco entre as espécies.', 'mais distante o parentesco entre as espécies')).toBe('q');
    expect(nota('Oclusão veda, desmossomo prende, gap comunica.', 'comunica, gap prende')).not.toBe('a');
    expect(nota('Eclipse solar: lua nova. Eclipse lunar: lua cheia.', 'lua cheia. Eclipse lunar: lua nova')).not.toBe('a');
    expect(nota('Parede celular da bactéria: peptidoglicano, não celulose.', 'celulose, não peptidoglicano')).not.toBe('a');
  });
  it('os itens de uma lista valem em qualquer ordem, e uma parte da lista é "Quase"', () => {
    expect(nota('Paleolítico: nomadismo, caça, coleta e pedra lascada.', 'caça, pedra lascada, nomadismo e coleta')).toBe('a');
    expect(nota('Plantation: o tripé latifúndio, monocultura e mão de obra escravizada.', 'monocultura')).toBe('q');
  });
  it('quem repete a pista antes de responder não perde nada', () => {
    expect(nota('Eclipse solar: lua nova. Eclipse lunar: lua cheia.', 'eclipse solar: lua nova')).toBe('a');
    expect(nota('v = v₀ + a·t e s = s₀ + v₀·t.', 'v₀ + a·t e s = s₀ + v₀·t')).toBe('a');
  });
  it('em todos os slides, a resposta do slide é "Lembrei": inteira, com a pista na frente ou só a primeira afirmação', () => {
    const raiz = join(DOCS, 'revisao'), erradas: string[] = [];
    for (const m of existsSync(raiz) ? readdirSync(raiz, { withFileTypes: true }).filter((d) => d.isDirectory()) : []) {
      for (const f of readdirSync(join(raiz, m.name)).filter((x) => /^[A-Z]\d{2}\.json$/.test(x))) {
        const t = JSON.parse(readFileSync(join(raiz, m.name, f), 'utf-8')) as TemaRevisao;
        for (const [sub, l] of Object.entries(t.slides || {})) l.forEach((s, k) => {
          for (const x of pedeTentativa(s) === 'frase' ? [s.destaque!] : s.tipo === 'fixe' ? linhasFixe(s) : []) {
            const { pista, falta } = lacuna(x), primeira = falta.split(/[;:.](?!\d)/)[0];
            if (!termos(falta).length) continue;
            for (const r of [falta, `${pista} ${falta}`]) if (confereLacuna(falta, r, pista) !== 'a') erradas.push(`${sub}/${k + 1} ${r}`);
            if (termos(primeira).length && confereLacuna(falta, primeira, pista) === 'e') erradas.push(`${sub}/${k + 1} ${primeira}`);
          }
        });
      }
    }
    expect(erradas).toEqual([]);
  });
  it('1.824 respostas corrigidas por professores: errada quase nunca é "Lembrei", e a curta certa não cai tanto em "Não lembrei"', () => {
    const l = JSON.parse(readFileSync(join(DOCS, 'revisao-site', 'atelie', 'entrega-6', 'respostas-de-aluno.json'), 'utf-8')) as { pista: string; resposta: string; alunos: [string, string, string][] }[];
    const t = l.flatMap((x) => x.alunos.map(([tipo, certa, texto]) => ({ tipo, certa, dada: confereLacuna(x.resposta, texto, x.pista) })));
    const conta = (tipo: string, certa: string, dada: string) => t.filter((x) => (!tipo || x.tipo === tipo) && x.certa === certa && x.dada === dada).length;
    expect(t.length).toBe(1824);
    // antes: 159 erradas com "Lembrei"; 54 curtas certas com "Lembrei" e 131 com "Não lembrei"
    expect(conta('', 'e', 'a')).toBeLessThanOrEqual(10);
    expect(conta('curta', 'a', 'a')).toBeGreaterThanOrEqual(124);
    expect(conta('curta', 'a', 'e')).toBeLessThanOrEqual(66);
  });
});
