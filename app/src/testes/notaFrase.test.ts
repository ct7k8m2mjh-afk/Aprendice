import { describe, expect, it } from 'vitest';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { lacuna, linhasFixe, pedeTentativa, SEM_ACENTO, termos } from '../logica/cicloRevisao';
import { confereLacuna, palavrasDoTema } from '../logica/notaFrase';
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
  it('o "não" e o "sem" valem palavra por palavra, em qualquer ponto da frase', () => {
    expect(nota('Apoptose: morte programada, sem inflamação.', 'morte programada')).toBe('a');
    expect(nota('Apoptose: morte programada, sem inflamação.', 'morte programada, com inflamação')).toBe('q');
    expect(nota('Sem força tentando mover, o atrito é zero.', 'mover, o atrito não é zero')).toBe('q');
    expect(nota('Eclusa é o elevador de barcos do rio de planalto.', 'não é de barcos do rio de planalto')).not.toBe('a');
    expect(nota('Hemólise: hipotônico. Plasmólise e crenação: hipertônico.', 'hipotônico, não hipertônico')).toBe('a');
    // sem acento, como se digita
    expect(nota('Parede celular da bactéria: peptidoglicano, não celulose.', 'peptidoglicano, nao celulose')).toBe('a');
    expect(nota('Parede celular da bactéria: peptidoglicano, não celulose.', 'celulose, nao peptidoglicano')).not.toBe('a');
  });
  it('número, expoente e fórmula contam inteiros', () => {
    expect(nota('5% dos homens afetados: só 0,25% das mulheres.', 'só 25% das mulheres')).toBe('q');
    expect(nota('Luz no vácuo: 3 · 10⁸ m/s, em qualquer referencial.', '3 · 10⁹ m/s')).toBe('q');
    expect(nota('Fóton: E = h·f; mais intensidade é mais fótons.', 'E=h·f')).toBe('a');
  });
  it('palavra vizinha do tema não vale como erro de digitação', () => {
    const tema = palavrasDoTema({ slides: { X: [{ tipo: 'conceito', titulo: 'Centríolo e centrômero', texto: '', destaque: '' }] } } as unknown as Pick<TemaRevisao, 'slides'>);
    expect(confereLacuna('maioridade antecipada.', 'menoridade', '1840:')).toBe('e');
    expect(confereLacuna('para o Sudeste.', 'para o Sudoeste', 'Êxodo:')).toBe('e');
    expect(tema.has('centriolo')).toBe(true);
  });
  it('duas afirmações misturadas não são "Lembrei"', () => {
    expect(nota('Wittgenstein: Tractatus, forma lógica; Investigações, significado é uso.', 'Tractatus, uso; Investigações, forma lógica')).toBe('q');
  });
  it('os itens de uma lista valem em qualquer ordem, e uma parte da lista é "Quase"', () => {
    expect(nota('Paleolítico: nomadismo, caça, coleta e pedra lascada.', 'caça, pedra lascada, nomadismo e coleta')).toBe('a');
    expect(nota('Plantation: o tripé latifúndio, monocultura e mão de obra escravizada.', 'monocultura')).toBe('q');
    expect(nota('Propriedade = vida, liberdade e bens; o trabalho a funda.', 'vida e liberdade')).toBe('q');
  });
  it('quem repete a pista antes de responder não perde nada', () => {
    expect(nota('Eclipse solar: lua nova. Eclipse lunar: lua cheia.', 'eclipse solar: lua nova')).toBe('a');
    expect(nota('Eclipse solar: lua nova. Eclipse lunar: lua cheia.', 'R: lua nova')).toBe('a');
    expect(nota('v = v₀ + a·t e s = s₀ + v₀·t.', 'v₀ + a·t e s = s₀ + v₀·t')).toBe('a');
  });
  it('em todos os slides, a resposta do slide é "Lembrei": inteira, com a pista na frente ou só a primeira afirmação', () => {
    const raiz = join(DOCS, 'revisao'), erradas: string[] = [];
    for (const m of existsSync(raiz) ? readdirSync(raiz, { withFileTypes: true }).filter((d) => d.isDirectory()) : []) {
      for (const f of readdirSync(join(raiz, m.name)).filter((x) => /^[A-Z]\d{2}\.json$/.test(x))) {
        const t = JSON.parse(readFileSync(join(raiz, m.name, f), 'utf-8')) as TemaRevisao;
        if (!t.slides) continue;
        const v = palavrasDoTema(t);
        for (const [sub, l] of Object.entries(t.slides)) l.forEach((s, k) => {
          for (const x of pedeTentativa(s) === 'frase' ? [s.destaque!] : s.tipo === 'fixe' ? linhasFixe(s) : []) {
            const { pista, falta } = lacuna(x), primeira = falta.split(/[;:.](?!\d)/)[0];
            if (!termos(falta).length) continue;
            for (const r of [falta, `${pista} ${falta}`, SEM_ACENTO(falta)]) if (confereLacuna(falta, r, pista, v) !== 'a') erradas.push(`${sub}/${k + 1} ${r}`);
            if (termos(primeira).length && confereLacuna(falta, primeira, pista, v) === 'e') erradas.push(`${sub}/${k + 1} ${primeira}`);
          }
        });
      }
    }
    expect(erradas).toEqual([]);
  });
  it('2.664 respostas corrigidas por professores: errada quase nunca é "Lembrei", e a curta certa cai menos em "Não lembrei"', () => {
    const l = JSON.parse(readFileSync(join(DOCS, 'revisao-site', 'atelie', 'entrega-6', 'respostas-de-aluno.json'), 'utf-8')) as { pista: string; resposta: string; alunos: [string, string, string][] }[];
    const t = l.flatMap((x) => x.alunos.map(([tipo, certa, texto]) => ({ tipo, certa, dada: confereLacuna(x.resposta, texto, x.pista) })));
    const conta = (tipo: string, certa: string, dada: string) => t.filter((x) => (!tipo || x.tipo === tipo) && x.certa === certa && x.dada === dada).length;
    expect(t.length).toBe(2664);
    // antes: 246 erradas com "Lembrei"; 74 curtas certas com "Lembrei" e 203 com "Não lembrei"
    expect(conta('', 'e', 'a')).toBeLessThanOrEqual(12);
    expect(conta('curta', 'a', 'a')).toBeGreaterThanOrEqual(165);
    expect(conta('curta', 'a', 'e')).toBeLessThanOrEqual(97);
  });
});
