import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const DEST = join(__dirname, '..', '..', 'public', 'conteudo', 'provas');
const temProvas = existsSync(join(DEST, 'indice.json'));
const ler = (p: string) => JSON.parse(readFileSync(p, 'utf-8'));

describe.skipIf(!temProvas)('provas completas (recorte oficial)', () => {
  const indice = temProvas ? ler(join(DEST, 'indice.json')) : [];
  const provas = indice.map((x: { id: string }) => ler(join(DEST, x.id, 'prova.json')));

  it('há provas completas e cada uma bate com o índice', () => {
    expect(provas.length).toBeGreaterThanOrEqual(19);
    // o índice conta as questões que entram no simulado e, à parte, as sem gabarito (anuladas; revisão de 15/12/2026)
    for (const [i, p] of provas.entries()) {
      expect(p.questoes.length).toBe(indice[i].questoes + (indice[i].sem_gabarito || 0));
      expect(p.questoes.filter((q: { gab: string | null }) => !!q.gab).length).toBe(indice[i].questoes);
    }
  });

  it('ids únicos em todas as provas e com prefixo P', () => {
    const ids = provas.flatMap((p: { questoes: { id: string }[] }) => p.questoes.map((q) => q.id));
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(id).toMatch(/^P[0-9a-f]{8}$/);
  });

  it('gabarito oficial dentro das alternativas da prova; anuladas fora', () => {
    for (const p of provas) {
      const letras = 'ABCDE'.slice(0, p.alternativas);
      for (const q of p.questoes) {
        // princípio 2 (dono, 11/11/2026): sem gabarito publicado, gab null (e, se houver, a letra do preliminar)
        if (q.gab === null) {
          if (q.gab_preliminar != null) expect(letras).toContain(q.gab_preliminar);
        } else expect(letras).toContain(q.gab);
      }
    }
  });

  it('todo print existe e a numeração não se repete', () => {
    for (const p of provas) {
      const ns = p.questoes.map((q: { n: number }) => q.n);
      expect(new Set(ns).size).toBe(ns.length);
      for (const q of p.questoes) expect(existsSync(join(DEST, p.id, q.print))).toBe(true);
    }
  });

  it('nota da prova (mostrada no simulado) sem site didático nem detalhe interno da coleta', () => {
    // revisão de 21/11/2026, dados N2: o registro da coleta fica na fonte; no site, só o texto para o aluno
    for (const p of provas) {
      expect(p.nota, p.id).not.toMatch(/brasil\s*escola|brasilescola|mundo\s*educa|prepara\s*enem|infoescola/i);
      expect(p.nota, p.id).not.toMatch(/acesso autom|\bdono\b|c[oó]pia|daqui|gab_preliminar|pacote|https?:|\bdrive\b|estrat[eé]gia/i);
    }
  });

  it('nota da prova coerente com o gabarito em uso (revisão de 21/11/2026, dados R2)', () => {
    for (const p of provas) {
      const qs = p.questoes as { gabFonte?: string; gab_fonte?: string }[];
      const usaAprendice = qs.some((q) => q.gab_fonte === 'aprendice' || q.gabFonte === 'aprendice');
      // não diz ao mesmo tempo que o definitivo foi publicado e que não foi
      expect(/foi publicado|Gabarito oficial definitivo:/.test(p.nota) && /não publicado/.test(p.nota), p.id).toBe(false);
      // gabarito do Aprendice na nota só quando a prova o usa
      if (!usaAprendice) expect(p.nota, p.id).not.toMatch(/gabarito do Aprendice|Só o gabarito PRELIMINAR/);
    }
  });

  it('nenhum texto entrega a resposta (caderno comentado ou marcado)', () => {
    for (const p of provas) for (const q of p.questoes) {
      expect(q.texto).not.toMatch(/Alternativa correta|►|Gabarito:/);
    }
  });

  it('transcrição só com todas as alternativas e sem notação especial nem resposta', () => {
    let n = 0;
    for (const p of provas) for (const q of p.questoes) {
      if (!q.transcricao) continue;
      n++;
      expect(Object.keys(q.transcricao.alts).join('')).toBe('ABCDE'.slice(0, p.alternativas));
      expect(q.transcricao.enun.length).toBeGreaterThan(0);
      const tudo = JSON.stringify(q.transcricao);
      expect(tudo).not.toMatch(/Alternativa correta|►|Gabarito/);
      expect(tudo).not.toMatch(/[\u{1D400}-\u{1D7FF}]/u);
    }
    expect(n).toBeGreaterThan(500);
  });

  it('fonte oficial registrada para cada prova', () => {
    for (const p of provas) {
      expect(Object.keys(p.fontes).length).toBeGreaterThan(0);
      for (const u of Object.values(p.fontes) as string[]) expect(u).toMatch(/^https:\/\//);
    }
  });
});

// Conteúdo mínimo do print (auditoria de 06/11/2026: prints só com o cabeçalho, sem as alternativas, cortados no meio do
// texto ou levando o texto das questões seguintes). Exceções conferidas abrindo o print: alternativas desenhadas em
// imagem ou em fórmula sem a letra na camada de texto, texto lido por OCR (Fuvest 2021), citação de obra ("questões 84-89"
// da Suma de Teologia) e errata impressa no caderno (UPE 2023: "questões 6 e 7" no lugar de 16 e 17).
const SEM_LETRA_NO_TEXTO: Record<string, number[]> = {
  'cmmg-2025-1': [59], 'enem-2020': [176, 177], 'enem-2022': [156, 160, 180], 'enem-2024': [112, 121, 127, 131, 161, 168, 174], 'enem-2025': [107, 108, 119, 127, 130, 135, 138, 169],
  'fuvest-2021': [4, 5, 10, 11, 18, 28, 48, 55, 87], 'udesc-2024-1': [4], 'udesc-2024-2': [8, 11, 14], 'udesc-2025-1': [1, 9, 28],
  'udesc-2026-2': [8], 'ime-2021': [30],   // IME 2021 q30: alternativas (A)–(E) são circuitos desenhados (print conferido)
};
const FAIXA_CONFERIDA: Record<string, number[]> = { 'fuvest-2021': [82], 'unifesp-2022': [23], 'ufu-2022': [13], 'upe-ssa3-2023': [58, 59], 'urca-2025-3': [114], 'urca-2023-1': [118], 'uft-2022-2': [8], 'uft-ead-2022-2': [10], 'uema-paes-2024': [20], 'fempar-2027': [16, 17, 18, 19, 20, 21, 22, 23, 24, 25] };   // UFT 2022/2 q8 e EaD 2022/2 q10 comparam os textos I e II (o I é o das questões anteriores): conferido. UEMA PAES 2024 q20 manda comparar os três textos da prova (os das questões 16 a 19 e o dela): conferido. Fempar 2027 16–25: o bloco de inglês numera as instruções de 01 a 10 ("answer questions 01 to 05"): conferido
type QPrint = { n: number; nq?: string; alt: number; larg: number; texto: string; print: string };
const letrasNoTexto = (t: string) => {
  const s = new Set<string>();
  for (const rx of [/(?:^|[\s(])\(?([A-E])\s?[)\.\-–]/gm, /^\s*([A-E])\s+\S/gm, /\b([A-E])\s*\(\s*\)/g]) for (const m of t.matchAll(rx)) s.add(m[1]);
  return s;
};

describe.skipIf(!temProvas)('print de cada questão: conteúdo mínimo', () => {
  const indice = temProvas ? ler(join(DEST, 'indice.json')) : [];
  const provas: { id: string; alternativas: number; questoes: QPrint[] }[] = indice.map((x: { id: string }) => ler(join(DEST, x.id, 'prova.json')));

  it('nenhum print é só uma linha (cabeçalho sem texto nem alternativas)', () => {
    for (const p of provas) for (const q of p.questoes) expect(q.alt, `${p.id} q${q.n}: print com ${q.alt}px de altura`).toBeGreaterThanOrEqual(80);
  });

  it('quando a camada de texto traz as letras das alternativas, toda questão as traz no recorte', () => {
    for (const p of provas) {
      const letras = 'ABCDE'.slice(0, p.alternativas || 5).split('');
      const tem = p.questoes.map((q) => letras.filter((l) => letrasNoTexto(q.texto || '').has(l)).length >= letras.length - 1);
      if (tem.filter(Boolean).length < 0.9 * p.questoes.length) continue;   // letras desenhadas (círculos, imagens): não dá para conferir pelo texto
      p.questoes.forEach((q, i) => {
        if (!tem[i] && !(SEM_LETRA_NO_TEXTO[p.id] || []).includes(q.n)) expect.fail(`${p.id} q${q.n}: recorte sem as alternativas A–${letras.at(-1)}`);
      });
    }
  });

  it('o recorte não leva o texto de apoio de outras questões ("texto para as questões X a Y")', () => {
    for (const p of provas) for (const q of p.questoes) {
      if ((FAIXA_CONFERIDA[p.id] || []).includes(q.n)) continue;
      const nCad = q.nq ? parseInt(q.nq, 10) : q.n;
      for (const m of (q.texto || '').matchAll(/quest\p{L}*[^\p{L}\p{N}]{0,3}(?:de|das|dos|from|nos)?\s*(\d{1,3})\s*(?:a|e|to|and|–|-|até)\s*(\d{1,3})(?!\d)/giu)) {
        const [a, b] = [+m[1], +m[2]];
        if (a < b && b - a < 30) expect(a <= nCad && nCad <= b || (a <= q.n && q.n <= b), `${p.id} q${q.n}: traz o texto das questões ${a} a ${b}`).toBe(true);
      }
    }
  });

  it('provas que renumeram o 2º caderno mostram o número do caderno com o dia/caderno', () => {
    for (const p of provas) {
      const com = p.questoes.filter((q) => q.nq);
      if (!com.length) continue;
      expect(com.length, p.id).toBe(p.questoes.length);
      for (const q of com) {
        expect(q.nq, `${p.id} q${q.n}`).toMatch(/^\d{1,3} \(.+\)$/);
        expect(parseInt(q.nq!, 10)).toBeLessThanOrEqual(q.n);
      }
    }
  });
});

