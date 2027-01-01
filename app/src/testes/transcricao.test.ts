import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { blocosDoParagrafo, juntaQuebrasDoPdf, negritoNoMeio, perdeDestaque, semMarcas } from '../logica/transcricao';
import { TextoBanca } from '../ui/QuestaoCartao';

// Revisão do site de 19/11/2026 (questao-correcao.md itens 4 e 5): transcrição organizada como a banca organizou
describe('quebras de linha da transcrição', () => {
  it('quebra do PDF no meio da frase, num parágrafo de prosa, vira espaço', () => {
    const t = 'A fermentação láctica pode ser realizada por bactérias e fungos, enquanto as células da\nmusculatura do corpo dos animais realizam fermentação acética, segundo o que se afirma a seguir no texto.';
    expect(juntaQuebrasDoPdf(t, 'bio')).not.toContain('\n');
    const p = 'Em 1976, o compositor e cantor Belchior lançou a música que traz a seguinte estrofe sobre a vida e os horrores do mundo moderno, e a vida realmente é\ndiferente do que se canta.';
    expect(juntaQuebrasDoPdf(p, 'his')).toBe(p.replace('\n', ' '));
  });
  it('afirmativa numerada e comando da questão em linhas curtas do PDF', () => {
    expect(juntaQuebrasDoPdf('IV. A fermentação láctica pode ser realizada por\nbactérias e fungos, enquanto as células da\nmusculatura do corpo dos animais realizam\nfermentação acética.', 'bio'))
      .toBe('IV. A fermentação láctica pode ser realizada por bactérias e fungos, enquanto as células da musculatura do corpo dos animais realizam fermentação acética.');
    expect(juntaQuebrasDoPdf('Atente para o que se afirma a seguir sobre\nfermentação:', 'bio')).toBe('Atente para o que se afirma a seguir sobre fermentação:');
  });
  it('verso, estrofe, negrito atravessando a quebra e Português ficam', () => {
    const verso = 'Leia o trecho a seguir da música “Ciranda da Bailarina”, de Edu Lobo e Chico Buarque.\n**Procurando bem\nTodo mundo tem pereba\nMarca de bexiga ou vacina**\nNeste trecho';
    expect(juntaQuebrasDoPdf(verso, 'bio')).toBe(verso);
    const estrofe = 'Caminho de grota\nmaioria é calado\nremói terra de quintal\naflora na rua quando quer';
    expect(juntaQuebrasDoPdf(estrofe, 'geo')).toBe(estrofe);
    const drummond = 'Provisoriamente não cantaremos o amor, que se refugiou mais abaixo dos subterrâneos, longe de tudo o que existe.\nCantaremos o medo, que esteriliza os abraços,\nnão cantaremos o ódio porque esse não existe,';
    expect(juntaQuebrasDoPdf(drummond, 'por')).toBe(drummond);
    const negrito = 'Texto comprido de apresentação do trecho que vem a seguir, com mais de cento e dez letras para correr na largura.\n**um verso que começa com minúscula e vai longe,\ne continua no outro verso**';
    expect(juntaQuebrasDoPdf(negrito, 'his')).toContain('longe,\ne continua');
  });
  it('linha que termina a frase não se junta', () => {
    const t = 'Um texto longo de prosa que termina aqui com ponto final e tem tamanho de linha de jornal comum.\nOutra frase começa com maiúscula.';
    expect(juntaQuebrasDoPdf(t, 'bio')).toBe(t);
  });
});

describe('sublinhado da prova', () => {
  const tr = (t: string) => ({ enun: [{ a: 'e' as const, t }], alts: { A: 'nega.' } });
  it('fala do termo sublinhado sem a marcação: só o print mostra', () => {
    expect(perdeDestaque(tr('Em “não trai a sua existência”, o termo sublinhado pode ser substituído por:'))).toBe(true);
    expect(perdeDestaque(tr('A palavra grifada no texto indica'))).toBe(true);
    expect(perdeDestaque(tr('The underlined word in the text means'))).toBe(true);
    expect(perdeDestaque(tr('The __underlined__ word in the text means'))).toBe(false);
  });
  it('com a marcação, ou sem falar de sublinhado, a transcrição basta', () => {
    expect(perdeDestaque(tr('Em “não __trai__ a sua existência”, o termo sublinhado pode ser substituído por:'))).toBe(false);
    expect(perdeDestaque(tr('Complete a lacuna: o ______ do texto.'))).toBe(false);
    expect(perdeDestaque(undefined)).toBe(false);
  });
});

// Conferência de 22/12/2026: verso com destaque não vira estrofe à parte (URCA 2027/1 q100 e q102, UEMA PAES 2020 q24)
describe('destaque dentro da estrofe', () => {
  it('a linha inteira, ou só a primeira palavra, em negrito ou itálico fica na estrofe dela', () => {
    for (const t of [
      '[...]\nA verdade é que você (todo o brasileiro)\nTem sangue crioulo\nTem cabelo duro\n**Sarará crioulo**”',
      '[...]\nPor mais que a gente faça, à noite ele entra\n**Imperceptivelmente** em nosso quarto!”',
      '**[...]**\n**Atravessamos o mar Egeu**\n**Um barco cheio de fariseus**\nCom os Cubanos\nSírios, ciganos',
      '~~Coffea arabica~~ - tetraploide, possui 44 cromossomos e\n~~Coffea canefora~~ - diploide, possui 22 cromossomos.',
    ]) expect(blocosDoParagrafo(t)).toEqual([t]);
  });
  it('bloco marcado de várias linhas continua separado da prosa em volta', () => {
    expect(blocosDoParagrafo('Leia o trecho.\n~~um verso\noutro verso~~\nNeste trecho')).toEqual(['Leia o trecho.', '~~um verso\noutro verso~~', 'Neste trecho']);
  });
});

describe('texto da prova na tela', () => {
  const tela = (t: string) => renderToStaticMarkup(createElement(TextoBanca, { t }));
  it('acento agudo no lugar do apóstrofo: o sinal é o da prova, sem folga e sem quebra de linha antes dele', () => {
    for (const t of ['doctor´s', 'L´Égypte', 'd´~~Os Lusíadas~~']) {
      const h = tela(t);
      expect(h).toContain('<span class="tr-agudo">\u2060´</span>');
      expect(h.replace(/<[^>]+>|\u2060/g, '')).toBe(t.replace(/~~/g, ''));
    }
    expect(tela('Americana´. ´ 5´')).not.toContain('tr-agudo');
  });
  it('lacuna com o número no meio do traço (PUC-Campinas 2027 q16 e q19) não vira letra sublinhada', () => {
    const h = tela('___**I**___ ~~challenges, adolescents~~');
    expect(h).not.toContain('<u>');
    expect(h.replace(/<[^>]+>/g, '')).toBe('___I___ challenges, adolescents');
  });
});

// 01/01/2027: "a palavra destacada é" com o destaque quase igual ao resto (500 contra 700)
describe('negrito no meio da pergunta ou das alternativas', () => {
  it('só quando há texto com e sem negrito', () => {
    expect(negritoNoMeio(['Em "saiu **a** pé", a palavra destacada é'])).toBe(true);
    expect(negritoNoMeio(['O trem parou **e** logo começaram a entrar.', 'Vi que não tinha tempo.'])).toBe(true);
    expect(negritoNoMeio(['**Assinale a alternativa correta.**'])).toBe(false);
    expect(negritoNoMeio(['**Assinale a alternativa correta**.'])).toBe(false);
    expect(negritoNoMeio(['Assinale a alternativa correta.', '~~Vidas Secas~~'])).toBe(false);
  });
  it('a tela usa a marca na pergunta e nas alternativas, e o estilo tira o peso do resto', async () => {
    const { readFileSync } = await import('node:fs');
    expect(readFileSync('src/ui/QuestaoCartao.tsx', 'utf8').match(/negritoNoMeio\([^)]*\)+ \? ' com-negrito'/g)).toHaveLength(2);
    expect(readFileSync('src/estilo/telas.css', 'utf8')).toMatch(/\.alts\.com-texto\.com-negrito \.alt, \.q-resp\.no-painel \.q-pergunta\.com-negrito \{ font-weight: 400; \}/);
  });
  it('o leitor de tela não lê as marcas', () => {
    expect(semMarcas('Ele **trai** ~~Vidas Secas~~ __sempre__ e _____.')).toBe('Ele trai Vidas Secas sempre e _____.');
  });
});
