// Nenhum cartão e nenhuma frase entregam a própria resposta (coordenação, 31/12/2026): o corretor real não pode aceitar
// palavras tiradas da pergunta, da frase ou da descrição do desenho. Lê a FONTE do conteúdo (não a conversão), para valer
// sempre. Dois critérios: (1) qualquer trecho seguido do texto, de até 6 palavras; (2) uma forma aceita cujas palavras
// estão todas no texto, mesmo separadas ("especiação geográfica" numa pergunta com "especiação" e "barreira geográfica").
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { confereCompletarDet, criaCorretor } from '../logica/correcao';
import type { Completar, Flashcard } from '../dados/tipos';

const APP = join(__dirname, '..', '..');
const ler = (p: string) => JSON.parse(readFileSync(join(APP, p), 'utf-8'));
const DO_PROTOTIPO = ['bio', 'qui', 'mat', 'por'];
const MATS = [...DO_PROTOTIPO, 'fis', 'fs', 'geo', 'his', 'ing'];
const DESENHOS = ler('src/dados/desenhos2d.json') as Record<string, { alt: string }>;

/** Onde a palavra TEM de estar no texto: a tarefa é achá-la ali, ou é um número do dado que coincide com o do resultado. */
const EXCECOES: Record<string, string> = {
  'por-d016': 'pede o núcleo do sujeito dentro do verso citado',
  'por-d020': 'pede o sujeito dentro da frase citada',
  'por-d021': '"sujeito de Choveu" passa por "sujeito inexistente" só na tolerância de grafia do corretor; a resposta não está na pergunta',
  'por-d034': 'pede o trecho ambíguo dentro da frase citada',
  'por-d035': 'pede a palavra ambígua dentro da frase citada',
  'por-d056': 'a frase corrigida tem as mesmas palavras em outra ordem; a errada, copiada da pergunta, dá "quase" (teste abaixo)',
  'por-d069': 'pede o termo separado pela vírgula: apontá-lo na frase também é resposta certa',
  'ing-d059': 'leitura em inglês: a quem o pronome se refere dentro da frase citada',
  'por-k036': 'pede o nome retomado, um dos dois da frase',
  'ing-k007': 'leitura em inglês: escolher um dos dois horários do texto',
  'ing-k008': 'leitura em inglês: a cidade está no texto lido',
  'ing-k019': 'leitura em inglês: o assunto está no texto lido',
  'mat-k021': 'número: a distância coincide com uma coordenada dada',
  'mat-k039': 'número: a soma das raízes sai do coeficiente da equação',
  'fis-k013': 'número: a velocidade coincide com o valor de g',
  'fis-k026': 'número: a dilatação em mm coincide com o comprimento em m',
};

const LIGA = new Set('a o as os um uma de do da dos das em no na nos nas e ou por para com que se the of to an in'.split(' '));
const palavras = (t: string) => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').split(/[^\p{L}\p{N}]+/u).filter(Boolean);
function trechos(t: string): string[] {
  const p = t.split(/\s+/).filter(Boolean), s = new Set<string>();
  const limpa = (x: string) => x.replace(/^[\s"'“”‘’(),.;:?!—–-]+|[\s"'“”‘’(),.;:?!—–-]+$/g, '');
  for (let i = 0; i < p.length; i++) for (let n = 1; n <= 6 && i + n <= p.length; n++) {
    const x = p.slice(i, i + n).join(' ');
    for (const y of [x, limpa(x)]) if (y && !palavras(y).every((w) => LIGA.has(w) && w.length > 1)) s.add(y);
  }
  // pedaços de palavra com hífen ou barra ("deixe-me", "Portugal/Brasil")
  for (const w of p) for (const y of w.split(/[-/]/)) if (limpa(y).length > 2) s.add(limpa(y));
  return [...s];
}
/** Formas aceitas com todas as palavras de conteúdo no texto. */
function soltas(formas: string[], t: string): string[] {
  const tem = new Set(palavras(t));
  return formas.filter((f) => { const c = palavras(f).filter((w) => !LIGA.has(w)); return c.some((w) => w.length > 1) && c.every((w) => tem.has(w)); });
}

const dados = MATS.map((m) => {
  const proto = DO_PROTOTIPO.includes(m);
  const base = ler(proto ? `../app-atual/${m}/dados.json` : `conteudo-fonte/materias/${m}.json`);
  const novo = proto ? ler(`conteudo-fonte/flash/${m}.json`) : base;
  const cartoes = [...novo.flash, ...(novo.flash_img ?? novo.flashImg ?? [])] as Flashcard[];
  const frases = (base.essencial.completar as Completar[]).map((f) => ({ ...f, ...(proto ? novo.completar?.[f.id] : {}) }));
  return { m, cartoes, frases, dic: [...(base.dic ?? []), ...(proto ? novo.dic_extra ?? [] : [])] };
});

describe('nenhum cartão nem frase entrega a resposta', () => {
  const vistas = new Set<string>();
  const confere = (id: string, achados: string[], falhas: string[]) => {
    if (!achados.length) return;
    if (EXCECOES[id]) { vistas.add(id); return; }
    falhas.push(`${id}: ${achados.slice(0, 3).map((x) => `"${x}"`).join(', ')}`);
  };
  for (const { m, cartoes, frases, dic } of dados) {
    it(`${m}: a pergunta e a descrição do desenho`, { timeout: 120_000 }, () => {
      const corr = criaCorretor(cartoes, dic, m), falhas: string[] = [];
      for (const c of cartoes) for (const t of [c.frente, DESENHOS[c.id]?.alt].filter(Boolean) as string[])
        confere(c.id, [...trechos(t).filter((r) => corr(c, r).veredito === 'certo'), ...soltas([c.verso, ...(c.aceita ?? [])], t)], falhas);
      expect(falhas).toEqual([]);
    });
    it(`${m}: a frase de completar`, { timeout: 120_000 }, () => {
      const falhas: string[] = [];
      for (const f of frases) {
        const t = f.frase.replace(/_{2,}/g, ' ');
        confere(f.id, [...trechos(t).filter((r) => confereCompletarDet(f, r).veredito === 'certo'), ...soltas([f.resp, ...(f.aceita ?? [])], t)], falhas);
      }
      expect(falhas).toEqual([]);
    });
  }
  it('por-d056: a frase errada da pergunta não conta como certa; a corrigida conta', () => {
    const { cartoes, dic } = dados.find((d) => d.m === 'por')!, c = cartoes.find((x) => x.id === 'por-d056')!, corr = criaCorretor(cartoes, dic, 'por');
    for (const r of ['não deixe-me', 'deixe-me', 'Não deixe-me sozinho', 'deixe-me sozinho']) expect(corr(c, r).veredito, r).not.toBe('certo');
    for (const r of ['próclise', 'não me deixe', 'não me deixe sozinho']) expect(corr(c, r).veredito, r).toBe('certo');
  });
  it('confere todos: 559 cartões e 360 frases, e a lista de exceções não tem sobra', () => {
    expect(dados.reduce((s, d) => s + d.cartoes.length, 0)).toBeGreaterThanOrEqual(559);
    expect(dados.reduce((s, d) => s + d.frases.length, 0)).toBeGreaterThanOrEqual(360);
    expect(Object.keys(EXCECOES).filter((k) => !vistas.has(k))).toEqual([]);
  });
});
