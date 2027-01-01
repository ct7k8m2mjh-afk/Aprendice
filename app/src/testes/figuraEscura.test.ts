// Revisão de 21/11/2026 (matérias-2 R3): figuras de Biologia no tema escuro. Dentro de <img> a figura fica sempre com a
// paleta clara (texto #1E2440, sem fundo) e some no cartão escuro; o site mostra no escuro a versão com a paleta escura
// que a própria figura traz. Aqui: a versão escura existe para toda figura de Bio com as duas paletas, o tema claro não
// muda, e todo texto da versão escura tem pelo menos 4,5:1 sobre o que está atrás dele: o cartão escuro de Bio ou a
// forma colorida pintada embaixo (passada 3 N2: etiquetas, pirâmide, faixas).
import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { ALVO_TELA, CARTAO_BIO_ESCURO, LETRA_ESCURA_FIG, TONS_ESCURO, contrasteNaTela, cartaoEscuro, figuraEscura, fundosDosTextos, svgClaroNoEscuro, svgEscuro } from '../logica/figuraEscura';
import { contraste, mistura } from '../logica/contraste';
import { MATERIAS } from '../dados/materias';

const ARQ = (m: string) => resolve(__dirname, '../../public/conteudo', m, 'figuras.json');
const decodifica = (u: string) => {
  const [cab, dados] = u.split(',', 2);
  return cab.includes(';base64') ? Buffer.from(dados, 'base64').toString('utf8') : decodeURIComponent(dados);
};
const figuras = (m: string) => Object.values(JSON.parse(readFileSync(ARQ(m), 'utf8')) as Record<string, { t: string; u: string }[]>).flat();

describe('figuras de Bio no tema escuro (matérias-2 R3)', () => {
  it('a versão escura só troca o <style>: tira a paleta clara e deixa a escura', () => {
    const svg = '<svg><style>svg{color:#E7E9F5}.s{fill:#9AA0BD}@media (prefers-color-scheme: light){svg{color:#1E2440}}svg{color:#1E2440}</style><text fill="currentColor">p = 0,99</text></svg>';
    const esc = svgEscuro(svg)!;
    expect(esc).toContain('svg{color:#E7E9F5}');
    expect(esc).not.toContain('#1E2440');
    expect(esc.replace(/<style>[\s\S]*<\/style>/, '')).toBe(svg.replace(/<style>[\s\S]*<\/style>/, ''));
    expect(svgEscuro('<svg><text fill="#1E2440">x</text></svg>')).toBeNull();
  });

  // varredura de 22/12/2026: "já servem aos dois temas" não era verdade (letra escura com contorno branco sobre o cartão escuro)
  it.skipIf(!existsSync(ARQ('mat')))('Mat, Quí e Por: toda letra trocada na versão escura fica legível sobre o que está atrás (3,5:1 nas letras grandes; 4,5:1 no cartão)', () => {
    const baixas: string[] = [];
    for (const m of ['mat', 'qui', 'por']) for (const f of figuras(m)) {
      const esc = svgClaroNoEscuro(decodifica(f.u), cartaoEscuro(m));
      if (!esc) continue;
      // o contorno (na cor do cartão) não é letra; branco e cor por classe já eram assim no claro
      for (const t of fundosDosTextos(esc, cartaoEscuro(m))) if (![cartaoEscuro(m).toUpperCase(), '#FFFFFF', '#000000'].includes(t.cor) && t.contraste < (t.forma ? 3.5 : 4.5)) baixas.push(`${m} | ${f.t} | ${t.texto} | ${t.cor} em ${t.fundo} ${t.contraste.toFixed(2)}`);
    }
    expect(baixas).toEqual([]);
  });
  it('a troca de cores não mexe no desenho', () => {
    const svg = '<svg><rect fill="#FFFFFF" stroke="#D3D8EA"/><text x="1" fill="#FFFFFF" stroke="#FFFFFF">a</text><text x="1" fill="#1E2440">a</text><path d="M0 0" style="fill: #6E779C"/></svg>';
    expect(svgClaroNoEscuro(svg, '#101010')).toBe('<svg><rect fill="#101010" stroke="#3C435F"/><text x="1" fill="#101010" stroke="#101010">a</text><text x="1" fill="#E7E9F5">a</text><path d="M0 0" style="fill: #6E779C"/></svg>');
    expect(svgClaroNoEscuro('<svg><path fill="#ABCDEF"/></svg>', '#101010')).toBeNull();
  });

  it('o contraste é medido contra a forma pintada atrás do texto, não só contra o cartão', () => {
    const cab = '<svg viewBox="0 0 200 100"><style>svg{color:#E7E9F5}.s{fill:#9AA0BD}@media (prefers-color-scheme: light){svg{color:#1E2440}}svg{color:#1E2440}</style>';
    // letra escura numa etiqueta vermelha a 80%: sobre o cartão daria 1,1:1; sobre a etiqueta, 3,9:1 (abaixo de 4,5)
    const svg = cab + '<rect x="10" y="10" width="60" height="30" fill="#F0566E" fill-opacity="0.8"/><text x="40" y="25" font-size="17" text-anchor="middle" dominant-baseline="middle" fill="#0F1529">E</text>'
      + '<g transform="translate(100 0)"><circle cx="40" cy="60" r="30" fill="#E7E9F5"/><text x="40" y="60" font-size="14" text-anchor="middle" dominant-baseline="middle" class="s">3</text></g></svg>';
    const antes = fundosDosTextos(svg.replace(/@media[\s\S]*<\/style>/, '</style>'));
    expect(antes.map((t) => t.texto)).toEqual(['E', '3']);
    expect(antes[0].forma?.cor).toBe('#F0566E');
    expect(antes[0].contraste).toBeGreaterThan(3.5);
    expect(antes[0].contraste).toBeLessThan(4.5);
    expect(antes[1].forma?.tag).toBe('circle'); // dentro do <g transform>
    expect(antes[1].contraste).toBeLessThan(4.5); // cinza sobre o disco claro (só o cartão daria mais de 6:1)
    // a versão escura deixa a etiqueta mais opaca: a letra escura chega a 4,5:1; o resto do desenho fica igual
    const esc = svgEscuro(svg)!;
    const t = fundosDosTextos(esc);
    expect(t[0].contraste).toBeGreaterThanOrEqual(4.5);
    expect(esc).toMatch(/<rect x="10" y="10" width="60" height="30" fill="#F0566E" fill-opacity="(0\.9|0\.95|1)"\/>/);
    expect(esc).toContain('<circle cx="40" cy="60" r="30" fill="#E7E9F5"/>');
  });

  it('os tons de letra da paleta escura ficam ≥ 4,5:1 no cartão de Bio, e o claro não muda', () => {
    for (const [de, para] of Object.entries(TONS_ESCURO)) {
      expect(contraste(para, CARTAO_BIO_ESCURO), `${de} → ${para}`).toBeGreaterThanOrEqual(4.5);
      expect(contraste(de, CARTAO_BIO_ESCURO)).toBeLessThan(contraste(para, CARTAO_BIO_ESCURO));
    }
  });

  it.skipIf(!existsSync(ARQ('bio')))('toda figura de Bio com as duas paletas tem versão escura, e todo texto dela fica ≥ 4,5:1 sobre o que está atrás (cartão ou forma)', () => {
    const bio = MATERIAS.find((x) => x.id === 'bio')!;
    // cartão (.fig-teoria, var(--folha)) dentro de Bio no escuro: color-mix(in srgb, --p 11%, #121417) (base.css)
    expect(CARTAO_BIO_ESCURO).toBe(mistura(bio.escuro.p, 0.11, '#121417'));
    const baixos: string[] = [];
    let n = 0, textos = 0, sobreForma = 0;
    for (const f of figuras('bio')) {
      const svg = decodifica(f.u);
      if (!svg.includes('@media (prefers-color-scheme: light){')) continue;
      const u = figuraEscura(f.u);
      expect(u, f.t).not.toBeNull();
      n++;
      for (const t of fundosDosTextos(decodifica(u!))) {
        textos++;
        if (t.forma) sobreForma++;
        if (t.contraste < 4.5) baixos.push(`${f.t}: «${t.texto}» ${t.cor} sobre ${t.fundo} ${t.contraste.toFixed(2)}`);
      }
    }
    expect(n).toBeGreaterThan(150);
    expect(textos).toBeGreaterThan(3500);
    expect(sobreForma).toBeGreaterThan(300); // a medida olha a forma de baixo, não só o cartão
    expect([...new Set(baixos)]).toEqual([]);
  });

  it.skipIf(!existsSync(ARQ('bio')))('no tema claro a figura é a original, sem nenhuma mudança', () => {
    // a tela usa f.u no claro; a versão escura só muda o <style> e, onde precisa, fill-opacity/fill de formas
    for (const f of figuras('bio')) {
      const svg = decodifica(f.u);
      const esc = svgEscuro(svg);
      if (!esc) continue;
      const semEstilo = (x: string) => x.replace(/<style>[\s\S]*?<\/style>/, '').replace(/\s(fill-opacity|fill)="[^"]*"/g, '');
      expect(semEstilo(esc), f.t).toBe(semEstilo(svg));
    }
  });
});

/* Revisão de 21/11/2026, 4ª passada T1: a caixa cinza da translocação (B05) dava 4,54:1 na conta e 4,49:1 no print (o
 * navegador mistura em 8 bits). A conta agora é a da tela, e a forma reforçada chega a 4,6:1 com folga. */
describe('T1: letra escura sobre forma, medida como na tela', () => {
  it('a caixa #9AA0BD a 0,75 sobre o cartão rgb(20,27,25): a conta da tela fica abaixo de 4,5, como o print', () => {
    const caixa = mistura('#9AA0BD', 0.75, '#141B19');
    expect(contraste(LETRA_ESCURA_FIG, caixa)).toBeGreaterThan(4.5);
    expect(contrasteNaTela(LETRA_ESCURA_FIG, caixa)).toBeLessThan(4.5);
    expect(contrasteNaTela(LETRA_ESCURA_FIG, '#787E94')).toBeLessThanOrEqual(contraste(LETRA_ESCURA_FIG, '#787E94'));
  });
  it.skipIf(!existsSync(ARQ('bio')))('B05: "J", "K", "H" e "I" da translocação ≥ 4,6:1, e toda letra escura sobre forma também', () => {
    let menor = Infinity, n = 0;
    const b05: number[] = [];
    for (const f of figuras('bio')) {
      const u = figuraEscura(f.u);
      if (!u) continue;
      for (const t of fundosDosTextos(decodifica(u))) {
        if (t.cor !== LETRA_ESCURA_FIG || !t.forma) continue;
        n++;
        menor = Math.min(menor, t.contraste);
        if (/^Alterações cromossômicas estruturais/.test(f.t) && /^[JKHI]$/.test(t.texto)) b05.push(t.contraste);
      }
    }
    expect(ALVO_TELA).toBeGreaterThanOrEqual(4.6);
    expect(b05.length).toBeGreaterThanOrEqual(4);
    expect(Math.min(...b05)).toBeGreaterThanOrEqual(4.6);
    expect(n).toBeGreaterThan(150);
    expect(menor).toBeGreaterThanOrEqual(4.6);
  });
});

