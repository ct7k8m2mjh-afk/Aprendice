// Flashcard (decisões do dono, 16/12/2026): resposta certa sem acento, com acento trocado, sem hífen ou com uma letra
// errada conta como certa, com aviso curto e o trecho errado marcado num tom da matéria na palavra certa (logica/grafia.ts);
// resposta aparentada (campo quase) vale "Foi quase"; as travas não deixam passar outra palavra da matéria (mitose por
// meiose, hipertônico por hipotônico). Também as 3 falhas antigas do corretor (milhar, "igual", negação) e a varredura
// dos cartões reais. Revisão de 16/12/2026 (dois revisores): um teste por achado, no fim do arquivo.
import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { comparaGrafia, criaVocab, mesmaPalavra } from '../logica/grafia';
import { confereCompletar, confereCompletarDet, criaCorretor, nums } from '../logica/correcao';
import type { Completar, Flashcard } from '../dados/tipos';

const RAIZ = join(__dirname, '..', '..', '..');
const ler = (p: string) => JSON.parse(readFileSync(join(RAIZ, p), 'utf-8'));
const cartao = (id: string, verso: string, extra: Partial<Flashcard> = {}): Flashcard => ({ id, mod: 'X01', sub: 'X01.1', frente: 'Pergunta?', verso, ...extra });
const g = (r: string, alvos: string[], v?: ReturnType<typeof criaVocab>) => comparaGrafia(r, alvos, v);

describe('grafia: acento, letra e hífen contam como certo, com aviso e marca na palavra certa', () => {
  it('hemolise -> Hemólise: falta de acento, marca no ó (índice 3)', () => {
    const x = g('hemolise', ['Hemólise']);
    expect(x.casa).toBe('grafia');
    expect(x.grafia).toEqual({ certa: 'Hemólise', digitada: 'hemolise', tipos: ['acento'], marcas: [{ i: 3, n: 1, tipo: 'acento' }], aviso: 'Faltou o acento.' });
    expect('Hemólise'[x.grafia!.marcas[0].i]).toBe('ó');
    expect(g('Hemólise', ['Hemólise']).casa).toBe('exata');
    expect(g('  HEMÓLISE. ', ['Hemólise']).casa).toBe('exata');
  });
  it('a cedilha não é acento: "Faltou a cedilha." (Espaco por Espaço) e, faltando os dois, uma frase só (coordenação, 21/12/2026)', () => {
    const e = g('Espaco amostral', ['Espaço amostral']);
    expect(e.casa).toBe('grafia');
    expect(e.grafia!.aviso).toBe('Faltou a cedilha.');
    expect(e.grafia!.marcas).toEqual([{ i: 4, n: 1, tipo: 'acento' }]);
    expect('Espaço amostral'[e.grafia!.marcas[0].i]).toBe('ç');
    expect(g('acao', ['Ação']).grafia!.aviso).toBe('Faltou o acento e a cedilha.');
    expect(g('acoes e eleicoes', ['Ações e eleições']).grafia!.aviso).toBe('Faltaram os acentos e as cedilhas.');
    expect(g('Moça', ['Moca']).grafia!.aviso).toBe('Não tem cedilha.');
    expect(g('Açao', ['Ação']).grafia!.aviso).toBe('Faltou o acento.');
    expect(g('Acão', ['Ação']).grafia!.aviso).toBe('Faltou a cedilha.');
    expect(g('acao', ['Ação']).grafia!.tipos).toEqual(['acento']);
  });
  it('hemolize (s/z, meio erro) e emólise (h inicial) e hemólse (falta uma letra)', () => {
    const z = g('hemolize', ['Hemólise']).grafia!;
    expect(z.marcas).toEqual([{ i: 3, n: 1, tipo: 'acento' }, { i: 6, n: 1, tipo: 'trocou' }]);
    expect(z.aviso).toBe('Faltou o acento. Erro de digitação.');
    expect(z.tipos).toEqual(['acento', 'letra']);
    const h = g('emólise', ['Hemólise']).grafia!;
    expect(h.marcas).toEqual([{ i: 0, n: 1, tipo: 'faltou' }]);
    expect(h.aviso).toBe('Faltou uma letra.');
    const l = g('hemólse', ['Hemólise']).grafia!;
    expect(l.marcas).toEqual([{ i: 5, n: 1, tipo: 'faltou' }]);
    expect(l.aviso).toBe('Faltou uma letra.');
    // acento no lugar errado
    expect(g('hemolíse', ['Hemólise']).grafia!.aviso).toBe('Acento trocado.');
  });
  it('auxnia -> Auxina: letras trocadas de lugar valem um erro', () => {
    const x = g('auxnia', ['Auxina', 'AIA', 'auxinas']);
    expect(x.casa).toBe('grafia');
    expect(x.grafia!.certa).toBe('Auxina');
    expect(x.grafia!.marcas).toEqual([{ i: 3, n: 2, tipo: 'trocou' }]);
    expect(x.grafia!.aviso).toBe('Erro de digitação.');
    // primeira letra trocada não passa (trava d)
    expect(g('uaxina', ['Auxina']).casa).toBe('nao');
  });
  it('sodio potassio -> Bomba de sódio-potássio: acentos e hífen, aviso com duas ideias', () => {
    const x = g('bomba de sodio potassio', ['Bomba de sódio-potássio']).grafia!;
    expect(x.tipos).toEqual(['acento', 'hifen']);
    expect(x.aviso).toBe('Faltaram os acentos. Faltou o hífen.');
    const certa = 'Bomba de sódio-potássio';
    expect(x.marcas).toEqual([{ i: certa.indexOf('ó'), n: 1, tipo: 'acento' }, { i: certa.indexOf('-'), n: 1, tipo: 'hifen' }, { i: certa.indexOf('á'), n: 1, tipo: 'acento' }]);
    expect(g('sodio potassio', ['Sódio-potássio']).grafia!.aviso).toBe('Faltaram os acentos. Faltou o hífen.');
    expect(g('sodiopotassio', ['Sódio-potássio']).casa).toBe('grafia');
    // hífen a mais: "Não tem hífen." (revisão 16/12: "Sem hífen." lia como se o aluno tivesse esquecido o hífen)
    const h = g('habeas-corpus', ['Habeas corpus']).grafia!;
    expect(h.aviso).toBe('Não tem hífen.');
    expect(h.marcas).toEqual([{ i: 6, n: 0, tipo: 'hifen' }]);
  });
  it('pacto varsovia -> Pacto de Varsóvia: preposição omitida vale; a certa é a forma acentuada, não a variante sem acento da lista', () => {
    const x = g('pacto varsovia', ['Pacto de Varsóvia', 'Pacto de Varsovia', 'Varsovia', 'Tratado de Varsóvia']);
    expect(x.casa).toBe('grafia');
    expect(x.grafia!.certa).toBe('Pacto de Varsóvia');
    expect(x.grafia!.marcas).toEqual([{ i: 'Pacto de Varsóvia'.indexOf('ó'), n: 1, tipo: 'acento' }]);
    expect(x.grafia!.aviso).toBe('Faltou o acento.');
    // a variante sem acento listada no cartão também ganha o aviso
    expect(g('sublimacao', ['Sublimação', 'sublimacao']).grafia!.aviso).toBe('Faltou o acento e a cedilha.');
    // artigo omitido, sem erro de grafia: casa, sem nada a avisar
    const a = g('ligada x', ['Ligada ao X']);
    expect(a.casa).toBe('grafia');
    expect(a.grafia!.tipos).toEqual([]);
    expect(g('ligada ao y', ['Ligada ao X']).casa).toBe('nao');
  });
  it('habeas corpos -> Habeas corpus', () => {
    const x = g('habeas corpos', ['Habeas corpus', 'habeas-corpus', 'HC', 'o habeas corpus']).grafia!;
    expect(x.certa).toBe('Habeas corpus');
    expect(x.marcas).toEqual([{ i: 11, n: 1, tipo: 'trocou' }]);
    expect(x.aviso).toBe('Erro de digitação.');
  });
  it('sigla só exata: OTAN', () => {
    expect(g('otan', ['OTAN']).casa).toBe('exata');
    expect(g('Otan.', ['OTAN']).casa).toBe('exata');
    for (const r of ['OTAM', 'OTNA', 'otn', 'O.T.A.N.']) expect(g(r, ['OTAN']).casa).toBe('nao');
    expect(g('pico de lj', ['Pico de LH']).casa).toBe('nao');
  });
  it('número só exato na grafia; o valor fica com a lógica antiga (2,5 kWh)', () => {
    expect(g('2,5 kwh', ['2,5 kWh']).casa).toBe('exata');
    expect(g('2,6 kWh', ['2,5 kWh']).casa).toBe('nao');
    expect(g('-6', ['+6', '6+']).casa).toBe('nao');
    expect(g('tres', ['três']).casa).toBe('grafia'); // numeral por extenso: só o acento é livre
    expect(g('tes', ['três']).casa).toBe('nao');
    const c = cartao('fis-d053', '2,5 kWh', { essencial: ['2,5'], aceita: ['2,5 kWh', '2.5 kWh', '2,5', '2.5', '2,5 kW·h', '2,5 quilowatts-hora', '2,5 quilowatt-hora'] });
    const corr = criaCorretor([c]);
    expect(corr(c, '2,5 kwh').veredito).toBe('certo');
    expect(corr(c, '2.5 kWh').veredito).toBe('certo');
    expect(corr(c, '2,5 quilowats-hora').veredito).toBe('certo');
    expect(corr(c, '25 kWh').veredito).toBe('errado');
    expect(corr(c, '2,6 kWh').veredito).toBe('errado');
  });
  it('singular e plural casam sem aviso', () => {
    const x = g('auxinas', ['Auxina']);
    expect(x.casa).toBe('grafia');
    expect(x.grafia!.tipos).toEqual([]);
    expect(g('telomero', ['Telômeros']).grafia!.aviso).toBe('Faltou o acento.');
  });
  it('trocas de som na primeira letra (c/s, x/ch) passam; as outras não', () => {
    expect(g('setona', ['Cetona']).casa).toBe('grafia');
    expect(g('chilema', ['Xilema']).casa).toBe('grafia');
    expect(g('jene', ['Gene']).casa).toBe('grafia'); // g/j antes de e/i
    expect(g('jato', ['Gato']).casa).toBe('nao'); // g antes de a não soa como j
    expect(g('dlema', ['Xilema']).casa).toBe('nao');
  });
});

describe('travas: outra palavra da matéria não passa por erro de grafia', () => {
  it('mitose x meiose', () => {
    const mit = cartao('b1', 'Mitose'), mei = cartao('b2', 'Meiose');
    const corr = criaCorretor([mit, mei]);
    expect(corr(mit, 'meiose').veredito).toBe('errado');
    expect(corr(mei, 'mitose').veredito).toBe('errado');
    expect(corr(mit, 'mitoze').veredito).toBe('certo');
    expect(corr(mit, 'mitoze').grafia!.aviso).toBe('Erro de digitação.');
    // (b) "miose" fica a um erro de meiose e de mitose: não dá para saber qual o aluno quis
    const v = criaVocab(['Mitose', 'Meiose']);
    expect(g('miose', ['Meiose']).casa).toBe('grafia');
    expect(g('miose', ['Meiose'], v).casa).toBe('nao');
  });
  it('(a) a palavra digitada é outro termo do vocabulário: citocina não vale por citosina', () => {
    expect(g('citocina', ['Citosina']).casa).toBe('grafia'); // sem vocabulário, é só troca de som (c/s antes de i)
    const v = criaVocab(['Citosina', 'Citocina', 'Timina']);
    expect(g('citocina', ['Citosina'], v).casa).toBe('nao');
    expect(g('citozina', ['Citosina'], v).casa).toBe('grafia');
  });
  it('(c) hipotônico x hipertônico, também com o resto da palavra errado; endo x exo; apolar x polar; anaeróbica x aeróbica', () => {
    expect(g('hipertonico', ['Hipotônico']).casa).toBe('nao');
    expect(g('hipertônica', ['Hipotônico']).casa).toBe('nao');
    expect(g('hipotonica', ['Hipotônico']).casa).toBe('grafia');
    expect(g('exotermica', ['Endotérmica']).casa).toBe('nao');
    expect(g('polar', ['Apolar']).casa).toBe('nao');
    expect(g('aerobica', ['Anaeróbica']).casa).toBe('nao');
    expect(g('anaerobica', ['Aeróbica']).casa).toBe('nao');
    const c = cartao('b3', 'Hipotônico', { aceita: ['meio hipotônico'] });
    const corr = criaCorretor([c]);
    expect(corr(c, 'hipertônico').veredito).toBe('errado');
    expect(corr(c, 'hipotonico').veredito).toBe('certo');
  });
  it('corveia x talha', () => {
    const corv = cartao('his-d008', 'Corveia', { essencial: ['corveia'], aceita: ['corvéia', 'corvee', 'corvée'] });
    const talha = cartao('his-x01', 'Talha', { essencial: ['talha'] });
    const corr = criaCorretor([corv, talha]);
    expect(corr(corv, 'talha').veredito).toBe('errado');
    expect(corr(talha, 'corveia').veredito).toBe('errado');
    expect(corr(corv, 'corvea').veredito).toBe('certo');
    // grafia antiga, com acento: conta, e o aviso mostra a forma de hoje (o aluno pôs acento onde não tem)
    const a = corr(corv, 'corvéia');
    expect(a.veredito).toBe('certo');
    expect(a.grafia!.certa).toBe('Corveia');
    expect(a.grafia!.aviso).toBe('Não tem acento.');
  });
});

describe('forma aceita: resposta inteira só no cartão de resposta curta', () => {
  it('cartão de várias ideias: a forma aceita que cobre uma delas continua "quase" (como antes)', () => {
    const weber = cartao('fs-d057', 'Tradicional, carismática e racional-legal.', { essencial: ['tradicional', 'carismática', 'racional-legal'], aceita: ['tradicional, carismática e legal', 'legal-racional', 'racional legal'] });
    const hem = cartao('bio-d001', 'Porque o meio é hipotônico: a água entra na hemácia por osmose até a membrana romper.', { essencial: ['osmose', 'hipotônico'], aceita: ['entra água por osmose', 'meio hipotônico'] });
    const corr = criaCorretor([weber, hem]);
    expect(corr(weber, 'legal-racional').veredito).not.toBe('certo');
    expect(corr(weber, 'tradicional, carismatica e racional-legal').veredito).toBe('certo');
    expect(corr(hem, 'meio hipotônico').veredito).toBe('quase');
    // a resposta-modelo inteira, sem acento, conta (com aviso)
    const r = corr(hem, 'porque o meio e hipotonico: a agua entra na hemacia por osmose ate a membrana romper.');
    expect(r.veredito).toBe('certo');
    expect(r.grafia!.aviso).toBe('Faltaram os acentos.');
  });
});

describe('quase: resposta aparentada', () => {
  const mito = cartao('bio-m01', 'Produção de energia', { frente: 'Qual a função da mitocôndria?', essencial: ['energia'], aceita: ['produção de ATP', 'ATP'], quase: ['respiração celular'] });
  const corr = criaCorretor([mito]);
  it('respiração celular = Foi quase, com ou sem acento', () => {
    expect(corr(mito, 'respiração celular')).toEqual({ veredito: 'quase', faltou: [], comentario: 'Foi quase.' });
    expect(corr(mito, 'respiracao celular').veredito).toBe('quase');
  });
  it('a resposta certa continua certa (com aviso de acento), e o resto errado', () => {
    const c = corr(mito, 'producao de energia');
    expect(c.veredito).toBe('certo');
    // o comentário é só o aviso: o veredito fica em cima da resposta certa (dono, 16/12/2026)
    expect(c.comentario).toBe('Faltou o acento e a cedilha.');
    expect(c.grafia!.certa).toBe('Produção de energia');
    expect(corr(mito, 'ATP')).toEqual({ veredito: 'certo', faltou: [], comentario: 'Você acertou.' });
    expect(corr(mito, 'fotossíntese').veredito).toBe('errado');
  });
});

describe('as 3 falhas antigas do corretor', () => {
  it('(i) milhar com vários pontos e com espaço', () => {
    expect(nums('3.600.000').map((x) => x.v)).toEqual([3600000]);
    expect(nums('10 000').map((x) => x.v)).toEqual([10000]);
    expect(nums('1 000 000 J').map((x) => x.v)).toEqual([1000000]);
    expect(nums('10 20').map((x) => x.v)).toEqual([10, 20]);
    expect(nums('4.2').map((x) => x.v)).toEqual([4.2]);
    expect(nums('4,2').map((x) => x.v)).toEqual([4.2]);
    expect(nums('1.000').map((x) => x.v)).toEqual([1000]);
    expect(nums('3.600,5').map((x) => x.v)).toEqual([3600.5]);
    const j = cartao('fis-d052', '3,6·10^6 J', { essencial: ['3,6·10^6'], aceita: ['3,6·10^6 J', '3600000 J'] });
    const cal = cartao('fis-d030', '10000 cal', { essencial: ['10000'], aceita: ['10000 cal', '10.000 cal'] });
    const corr = criaCorretor([j, cal]);
    expect(corr(j, '3.600.000 J').veredito).toBe('certo');
    expect(corr(cal, '10 000 cal').veredito).toBe('certo');
    expect(corr(cal, '1 000 cal').veredito).not.toBe('certo');
  });
  const constante = cartao('fis-d031', 'Constante', { frente: 'Na fusão do gelo a 0 °C, a temperatura aumenta, diminui ou fica constante?', essencial: ['constante'], aceita: ['fica igual', 'permanece constante', 'não varia', 'não muda'] });
  const corr = criaCorretor([constante]);
  it('(ii) "igual" não é palavra vazia: "fica maior" não vale por "fica igual"', () => {
    expect(corr(constante, 'fica maior').veredito).not.toBe('certo');
    expect(corr(constante, 'fica igual').veredito).toBe('certo');
    // "igual" que vem do sinal de igual não pesa: a expressão continua conferida
    const x = cartao('mat-x01', 'x = 2', { essencial: ['x = 2'] });
    const cx = criaCorretor([x]);
    expect(cx(x, 'x igual a 2').veredito).toBe('certo');
    expect(cx(x, 'x=2').veredito).toBe('certo');
    expect(cx(x, 'x = 3').veredito).toBe('errado');
  });
  it('(iii) negação: "aumenta, não fica constante" é errado', () => {
    expect(corr(constante, 'aumenta, não fica constante').veredito).toBe('errado');
    expect(corr(constante, 'aumenta, não fica igual').veredito).toBe('errado');
    expect(corr(constante, 'não é constante').veredito).toBe('errado');
    // negação que a própria resposta aceita tem, ou que nega outra coisa, continua valendo
    expect(corr(constante, 'não varia').veredito).toBe('certo');
    expect(corr(constante, 'não muda, fica igual').veredito).toBe('certo');
    expect(corr(constante, 'constante, não aumenta').veredito).toBe('certo');
    // a negação que todas as formas têm não pode faltar
    const nd = cartao('bio-p10', 'Não disjunção', { aceita: ['não-disjunção', 'não separação dos cromossomos'] });
    const cn = criaCorretor([nd]);
    expect(cn(nd, 'disjunção').veredito).not.toBe('certo');
    expect(cn(nd, 'nao disjuncao').veredito).toBe('certo');
    expect(cn(nd, 'não disjunção cromossômica').veredito).not.toBe('errado');
  });
});

describe('frase para completar com grafia', () => {
  const c: Completar = { id: 'bio-k9', mod: 'B01', sub: 'B01.5', frase: 'A respiração celular acontece na ___.', resp: 'mitocôndria', aceita: ['mitocôndrias'] };
  it('sem acento = certo com aviso; confereCompletar fica igual', () => {
    const r = confereCompletarDet(c, 'mitocondria');
    expect(r.veredito).toBe('certo');
    expect(r.grafia!.aviso).toBe('Faltou o acento.');
    expect(confereCompletarDet(c, 'mitocôndria')).toEqual({ veredito: 'certo' });
    expect(confereCompletarDet(c, 'ribossomo').veredito).toBe('errado');
    expect(confereCompletar(c, 'mitocondria')).toBe('certo');
  });
});

// ——— varredura dos cartões reais ———
const sa = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
/** a mesma resposta, a menos de acento, maiúscula, pontuação, artigo e plural */
const chave = (s: string) => sa(s).replace(/[^a-z0-9]+/g, ' ').trim().split(' ').filter((w) => !/^(o|a|os|as|de|do|da|dos|das|ao|aos|em|no|na)$/.test(w)).map((w) => w.replace(/s$/, '')).join(' ');
/** exceções legítimas: a resposta do outro cartão também responde a este (mesma resposta, escrita de outro jeito) */
const EXCECOES: Record<string, string> = {
  'bio-d028<-bio-p13': '"Ligada ao X" responde "por que o daltonismo é mais comum em homens" (forma aceita "ligado ao X")',
  'fis-d043<-fis-d041': '"Côncavo" responde a lente que corrige a miopia (forma aceita "côncava": lente côncava = divergente)',
};
const junta = (a: Flashcard[], b: Flashcard[]) => { const ids = new Set(b.map((x) => x.id)); return [...a.filter((x) => !ids.has(x.id)), ...b]; };
function materias(): Record<string, { cartoes: Flashcard[]; dic: { termo?: string; formas?: string[] }[] }> {
  const out: Record<string, { cartoes: Flashcard[]; dic: { termo?: string; formas?: string[] }[] }> = {};
  const amostra = existsSync(join(RAIZ, 'fabrica_saida/conteudo/flash-1palavra-amostra/final.json')) ? ler('fabrica_saida/conteudo/flash-1palavra-amostra/final.json') : {};
  for (const m of ['fis', 'his', 'geo', 'ing', 'fs']) {
    const p = `app/conteudo-fonte/materias/${m}.json`;
    if (!existsSync(join(RAIZ, p))) continue;
    const d = ler(p);
    out[m] = { cartoes: junta(d.flash || [], amostra[m] || []), dic: d.dic || [] };
  }
  for (const m of ['bio', 'qui', 'mat', 'por']) {
    const p = `app-atual/${m}/dados.json`, pil = `fabrica_saida/conteudo/flash-1palavra-piloto/${m}-final.json`;
    if (!existsSync(join(RAIZ, p))) continue;
    const d = ler(p);
    // os cartões de uma palavra (16/12/2026) ficam em conteudo-fonte/flash/<m>.json, como o converte lê
    const novo = `app/conteudo-fonte/flash/${m}.json`;
    const flash = existsSync(join(RAIZ, novo)) ? [...(ler(novo).flash || []), ...(ler(novo).flash_img || [])] : d.flash || [];
    out[m] = { cartoes: junta(flash, existsSync(join(RAIZ, pil)) ? ler(pil) : []), dic: d.dic || [] };
  }
  return out;
}

describe('varredura dos cartões reais (todas as matérias, com as amostras de uma palavra)', () => {
  const mats = materias();
  it.skipIf(!Object.keys(mats).length)('(i) a resposta de cada cartão, sem acento e em minúsculas, dá certo', () => {
    const falhas: string[] = [];
    let n = 0;
    for (const [m, { cartoes, dic }] of Object.entries(mats)) {
      const corr = criaCorretor(cartoes, dic);
      for (const c of cartoes) { n++; const r = corr(c, sa(c.verso)); if (r.veredito !== 'certo') falhas.push(`${m} ${c.id}: ${c.verso} -> ${r.veredito}`); }
    }
    expect(n).toBeGreaterThan(500);
    expect(falhas).toEqual([]);
  });
  // com o dicionário da matéria e sem ele (a tela chama criaCorretor(cartoes), sem o dic): as duas configurações
  it.skipIf(!Object.keys(mats).length).each([true, false])('(ii) a resposta de nenhum outro cartão da matéria passa por certa pela grafia (com dic: %s)', (comDic) => {
    const falhas: string[] = [], legitimas: string[] = [];
    for (const [m, { cartoes, dic: dicM }] of Object.entries(mats)) {
      const dic = comDic ? dicM : [];
      const corr = comDic ? criaCorretor(cartoes, dic) : criaCorretor(cartoes);
      const vocab = criaVocab(cartoes.flatMap((c) => [c.verso, ...(c.essencial || []), ...(c.aceita || []), ...(c.quase || [])]).concat(dic.flatMap((d) => [d.termo || '', ...(d.formas || [])])), m);
      for (const a of cartoes) {
        const formas = [a.verso, ...(a.aceita || []), ...(a.essencial || [])];
        for (const b of cartoes) {
          if (a === b) continue;
          // o piloto (bio-p, qui-p) não vai ao site e cobre os mesmos fatos dos cartões de uma palavra (16/12/2026):
          // piloto só se compara com piloto, e cartão do site só com cartão do site
          if (/-p\d/.test(a.id) !== /-p\d/.test(b.id)) continue;
          const r = corr(a, b.verso);
          const pelaGrafia = (r.veredito === 'certo' && !!r.grafia) || comparaGrafia(b.verso, [a.verso, ...(a.aceita || [])], vocab).casa !== 'nao';
          if (!pelaGrafia) continue;
          const k = `${a.id}<-${b.id}`;
          if (formas.some((f) => chave(f) === chave(b.verso)) || EXCECOES[k]) legitimas.push(`${m} ${k}`);
          else falhas.push(`${m} ${k}: "${b.verso}" passou por "${a.verso}"`);
        }
      }
    }
    expect(falhas).toEqual([]);
    // hoje: bio-d028<-bio-p13, bio-d045<-bio-p20, bio-d060<-bio-p27, qui-d002<-qui-p27, qui-d003<-qui-p01, qui-d048<-qui-p25
    expect(legitimas.length).toBeLessThanOrEqual(10);
  }, 120000);
});

const CRASE = ['por-k007', 'por-k009', 'por-k010'];
describe('varredura das frases para completar (Bio, Quí, Mat, Por)', () => {
  const fontes = ['bio', 'qui', 'mat', 'por'].filter((m) => existsSync(join(RAIZ, `app-atual/${m}/dados.json`)));
  it.skipIf(!fontes.length)('a lacuna sem acento dá certo, e a resposta de outra frase não passa pela grafia', () => {
    const falhas: string[] = [];
    for (const m of fontes) {
      const d = ler(`app-atual/${m}/dados.json`);
      const frases: Completar[] = d.essencial?.completar || [];
      const vocab = criaVocab([...frases.flatMap((f) => [f.resp, ...(f.aceita || [])]), ...(d.dic || []).flatMap((x: { termo?: string; formas?: string[] }) => [x.termo || '', ...(x.formas || [])])], m);
      for (const f of frases) {
        // a crase é o conteúdo da frase: "a" não vale por "à" (Português, revisão 16/12)
        if (!CRASE.includes(f.id) && confereCompletarDet(f, sa(f.resp), vocab).veredito !== 'certo') falhas.push(`${m} ${f.id}: ${f.resp}`);
        for (const o of frases) {
          // a mesma palavra em outro gênero ("básica" e "básico") é a mesma resposta fora de Português
          if (o === f || chave(o.resp) === chave(f.resp) || (f.aceita || []).some((a) => chave(a) === chave(o.resp)) || (m !== 'por' && mesmaPalavra(o.resp, f.resp))) continue;
          if (confereCompletarDet(f, o.resp, vocab).grafia) falhas.push(`${m} ${f.id}: "${o.resp}" passou por "${f.resp}"`);
        }
      }
    }
    expect(falhas).toEqual([]);
  });
});

// ——— revisão de 16/12/2026 (dois revisores independentes): cada achado com o seu teste ———
const MATS = materias();
const temReais = Object.keys(MATS).length > 0;
const real = (m: string, id: string) => MATS[m].cartoes.find((c) => c.id === id)!;
/** o corretor como a tela usa: os cartões da matéria, sem o dicionário */
const telas: Record<string, ReturnType<typeof criaCorretor>> = {};
const tela = (m: string) => (telas[m] ||= criaCorretor(MATS[m].cartoes));
/** um cartão de uma palavra somado ao baralho real da matéria, corrigido como a tela corrige */
const umaPalavra = (m: string, certa: string, r: string) => {
  const c = cartao(m + '-zz', certa, { essencial: [certa.toLowerCase()] });
  return criaCorretor([...(MATS[m]?.cartoes || []), c])(c, r);
};

describe('achado: palavra vizinha de outro conceito não passa por erro de digitação (sem depender do dicionário)', () => {
  const PARES: [string, string, string][] = [
    ['qui', 'Sulfato', 'sulfito'], ['qui', 'Sulfato', 'sulfeto'], ['qui', 'Nitrato', 'nitrito'], ['qui', 'Cloreto', 'clorato'], ['qui', 'Fosfato', 'fosfito'],
    ['qui', 'Metanol', 'metanal'], ['qui', 'Propanol', 'propanal'], ['qui', 'Alcano', 'alceno'], ['qui', 'Alcano', 'alcino'], ['qui', 'Alceno', 'alcino'],
    ['qui', 'Isótopo', 'isótono'], ['qui', 'Isótopos', 'isótonos'], ['qui', 'Molar', 'molal'], ['qui', 'Endergônica', 'exergônica'], ['qui', 'Exergônica', 'endergônica'],
    ['qui', 'Hidrólise', 'hidrolase'], ['qui', 'Catalisador', 'canalizador'], ['qui', 'Absorção', 'adsorção'], ['qui', 'Eletrólise', 'eletrólito'],
    ['qui', 'Molaridade', 'molalidade'], ['qui', 'Eteno', 'etino'], ['qui', 'Fenol', 'fenil'],
    ['bio', 'Estômato', 'estômago'], ['bio', 'Transdução', 'tradução'], ['bio', 'Cloroplasto', 'cromoplasto'], ['bio', 'Aldosterona', 'androsterona'],
    ['bio', 'Lipase', 'ligase'], ['bio', 'Timina', 'tiamina'], ['bio', 'Citosina', 'citocina'], ['bio', 'Insulina', 'inulina'], ['bio', 'Lactase', 'lactose'],
    ['por', 'Sessão', 'cessão'], ['por', 'Seção', 'sessão'], ['por', 'Causal', 'casual'], ['por', 'Indianismo', 'indigenismo'],
    ['por', 'Intertextualidade', 'intratextualidade'], ['por', 'Conjugação', 'conjunção'], ['por', 'Ratificar', 'retificar'], ['por', 'Descrição', 'discrição'],
    ['por', 'Comprimento', 'cumprimento'], ['ing', 'Advice', 'advise'], ['ing', 'Lose', 'loose'], ['ing', 'Quiet', 'quite'], ['his', 'Tribuno', 'tributo'],
    ['fs', 'Etnocentrismo', 'egocentrismo'], ['fs', 'Moral', 'mortal'], ['geo', 'Conurbação', 'conurbano'], ['mat', 'Elipse', 'eclipse'],
  ];
  it.skipIf(!temReais).each(PARES)('%s: %s <- %s = errado', (m, certa, r) => {
    expect(umaPalavra(m, certa, r).veredito).toBe('errado');
  });
  it.skipIf(!temReais)('o erro de digitação de verdade continua certo, com aviso', () => {
    expect(umaPalavra('qui', 'Sulfato', 'sulfatto').veredito).toBe('certo');
    expect(umaPalavra('bio', 'Estômato', 'estomato').grafia!.aviso).toBe('Faltou o acento.');
    expect(umaPalavra('ing', 'Advice', 'advise').veredito).toBe('errado');
    expect(umaPalavra('ing', 'Environment', 'enviroment').veredito).toBe('certo');
    // troca de som da especificação (ç/ss, sc/xc): é a mesma palavra escrita errado, não outro conceito
    expect(umaPalavra('fis', 'Massa', 'maça').veredito).toBe('certo');
    expect(umaPalavra('por', 'Exceção', 'exessão').veredito).toBe('certo');
  });
  it('sufixo de nomenclatura trocado é trava, também sem vocabulário (trava e)', () => {
    for (const [r, a] of [['sulfito', 'Sulfato'], ['metanal', 'Metanol'], ['lactose', 'Lactase'], ['isotonos', 'Isótopos'], ['acido sulfuroso', 'Ácido sulfúrico']]) {
      const x = g(r, [a]);
      expect(x.casa, `${a} <- ${r}`).toBe('nao');
    }
    expect(g('sulfito', ['Sulfato']).trava).toBe(true);
  });
});

describe('achado: a trava da grafia vale no corretor inteiro (a correção antiga não a desfaz)', () => {
  const PARES: [string, string, string][] = [['Citosina', 'Citocina', 'cito'], ['Lipase', 'Ligase', ''], ['Ratificar', 'Retificar', ''], ['Mitose', 'Meiose', '']];
  it.each(PARES)('%s x %s: um não vale pelo outro, nos dois sentidos', (a, b) => {
    const ca = cartao('bio-y1', a, { essencial: [a.toLowerCase()] }), cb = cartao('bio-y2', b, { essencial: [b.toLowerCase()] });
    const corr = criaCorretor([ca, cb]);
    expect(corr(ca, b.toLowerCase()).veredito).toBe('errado');
    expect(corr(cb, a.toLowerCase()).veredito).toBe('errado');
    expect(corr(ca, a.toLowerCase()).veredito).toBe('certo');
  });
  it('"miose" no baralho Mitose/Meiose: errado nos dois cartões', () => {
    const mit = cartao('bio-y3', 'Mitose'), mei = cartao('bio-y4', 'Meiose');
    const corr = criaCorretor([mit, mei]);
    expect(corr(mit, 'miose').veredito).toBe('errado');
    expect(corr(mei, 'miose').veredito).toBe('errado');
    expect(corr(mit, 'miose').grafia).toBeUndefined();
  });
  it('comparaGrafia devolve trava: true quando quem recusou foi a trava', () => {
    const v = criaVocab(['Citosina', 'Citocina']);
    expect(g('citocina', ['Citosina'], v)).toEqual({ casa: 'nao', trava: true });
    expect(g('guanina', ['Citosina'], v)).toEqual({ casa: 'nao' });
  });
  it('frase de completar: a trava também dá errado', () => {
    const cit: Completar = { id: 'bio-k90', mod: 'B', sub: 'B.1', frase: 'No DNA, a guanina pareia com a ___.', resp: 'citosina' };
    const lip: Completar = { id: 'bio-k91', mod: 'B', sub: 'B.1', frase: 'A enzima que digere lipídios é a ___.', resp: 'lipase' };
    expect(confereCompletarDet(cit, 'citocina').veredito).toBe('errado');
    expect(confereCompletarDet(lip, 'ligase').veredito).toBe('errado');
    expect(confereCompletarDet(cit, 'citozina').veredito).toBe('certo');
  });
});

describe('achado: juntar ou separar as palavras passa pelas mesmas travas', () => {
  const h1 = cartao('bio-j1', 'Hipotônico'), h2 = cartao('bio-j2', 'Hipertônico'), e1 = cartao('qui-j3', 'Endotérmica'), e2 = cartao('qui-j4', 'Exotérmica');
  const mac = cartao('bio-j5', 'Macroevolução'), er = cartao('bio-j6', 'Eritroblastose fetal'), od = cartao('por-j7', 'Objeto direto'), cit = cartao('bio-j8', 'Citosina');
  const corr = criaCorretor([h1, h2, e1, e2, mac, er, cit]);
  it.each([[h1, 'hiper-tônico'], [h1, 'hiper tonico'], [h2, 'hipo-tônico'], [e1, 'exo termica'], [e1, 'exo-térmica'], [e2, 'endo termica'], [e2, 'endo-térmica'],
    [mac, 'micro evolucao'], [er, 'eritroblastosebetal'], [cit, 'cito cina']] as [Flashcard, string][])('%s <- "%s" = errado', (c, r) => {
    expect(corr(c, r).veredito).toBe('errado');
  });
  it('objetoindireto não é "Objeto direto"', () => { expect(criaCorretor([od])(od, 'objetoindireto').veredito).toBe('errado'); });
  it.skipIf(!temReais)('cartão real qui-p16 "Exotérmica": endo-térmica e endo térmica dão errado', () => {
    const c = real('qui', 'qui-p16');
    for (const r of ['endo-térmica', 'endo térmica', 'endotérmica']) expect(tela('qui')(c, r).veredito).toBe('errado');
    expect(tela('qui')(c, 'exo térmica').veredito).toBe('certo');
  });
  it('juntar ou separar a palavra certa continua valendo, com a marca no espaço', () => {
    expect(g('mosaicofluido', ['Mosaico fluido']).grafia!.marcas).toEqual([{ i: 7, n: 1, tipo: 'espaco' }]);
    expect(g('mosaicofluido', ['Mosaico fluido']).grafia!.aviso).toBe('Faltou o espaço.');
    expect(g('eutro fizacao', ['Eutrofização']).casa).toBe('grafia');
    expect(g('sodiopotassio', ['Sódio-potássio']).casa).toBe('grafia');
  });
});

describe('achado: singular e plural nas travas (éteres não é éster)', () => {
  it.skipIf(!temReais)('qui-p23 "Éster": éteres, eteres, éter e este dão errado; ésteres e estre dão certo', () => {
    const c = real('qui', 'qui-p23'), corr = tela('qui');
    for (const r of ['éteres', 'eteres', 'éter', 'este']) expect(corr(c, r).veredito, r).toBe('errado');
    expect(corr(c, 'esteres').veredito).toBe('certo');
    expect(corr(c, 'estre').veredito).toBe('certo'); // erro de digitação ("este" é palavra comum: só barra igual)
  });
  it('faltar o "e" do fim é tropeço, mesmo com o plural da palavra no vocabulário; palavra comum no meio de um nome não barra (01/01/2027)', () => {
    const vb = criaVocab(['Reagentes', 'contato entre reagentes', 'tipo injuntivo', 'Tempo', 'Éster'], 'qui');
    expect(comparaGrafia('reagent limitante', ['Reagente limitante'], vb).casa).toBe('grafia');
    expect(comparaGrafia('estre', ['Éster'], vb).casa).toBe('grafia');
    expect(comparaGrafia('tmpo', ['Tempo'], vb).casa).toBe('grafia');
    // digitada igual, a palavra comum continua sendo outra palavra
    expect(comparaGrafia('entre', ['Éster'], vb).casa).toBe('nao');
    expect(comparaGrafia('tipo', ['Tempo'], vb).casa).toBe('nao');
  });
  it('plural de palavra curta e plural especial casam: íons, rins, fenóis', () => {
    expect(g('íons', ['Íon']).casa).toBe('grafia');
    expect(g('ions', ['Íon']).grafia!.aviso).toBe('Faltou o acento.');
    expect(g('rins', ['Rim']).casa).toBe('grafia');
    expect(g('fenois', ['Fenol']).casa).toBe('grafia');
  });
});

describe('achado: Português — concordância, modo verbal, acento e crase são o conteúdo', () => {
  it.skipIf(!temReais)('reescritas reais: flexão errada não é "erro de digitação" (no máximo quase)', () => {
    const corr = tela('por');
    const casos: [string, string][] = [['por-d058', 'É proibido a entrada'], ['por-d053', 'Aluga-se salas comerciais'],
      ['por-d019', 'Embora o remédio seje caro, funciona'], ['por-d019', 'Embora o remédio seja caro, funcione']];
    for (const [id, r] of casos) { const x = corr(real('por', id), r); expect(x.veredito, r).not.toBe('certo'); expect(x.grafia).toBeUndefined(); }
    expect(corr(real('por', 'por-d019'), 'Embora o remedio seja caro, funciona').veredito).toBe('certo');
  });
  it('a flexão no fim da palavra e o acento que sobra ou troca não passam; falta de acento só em palavra de 5 letras ou mais', () => {
    const o = { materia: 'por' };
    expect(comparaGrafia('haviam', ['Havia'], undefined, o).casa).toBe('nao');
    expect(comparaGrafia('proibido', ['proibida'], undefined, o).casa).toBe('nao');
    expect(comparaGrafia('àquele', ['aquele'], undefined, o).casa).toBe('nao');
    expect(comparaGrafia('concluíra', ['concluirá'], undefined, o).casa).toBe('nao');
    expect(comparaGrafia('por que', ['porque'], undefined, o).casa).toBe('nao');
    expect(comparaGrafia('a', ['à'], undefined, o).casa).toBe('nao');
    expect(comparaGrafia('saisse', ['saísse'], undefined, o).casa).toBe('grafia');
    expect(comparaGrafia('presisa-se', ['Precisa-se'], undefined, o).casa).toBe('grafia'); // erro no meio da palavra continua valendo
  });
  it.skipIf(!temReais)('frases reais de completar: Haviam, proibido, fossem, concluiria, concluíra, aquela, àquele, por que, porquê dão errado', () => {
    const fr = Object.fromEntries(((ler('app-atual/por/dados.json').essencial?.completar || []) as Completar[]).map((f) => [f.id, f]));
    const errados: [string, string][] = [['por-k001', 'Haviam'], ['por-k016', 'proibido'], ['por-k026', 'fossem'], ['por-k020', 'concluiria'], ['por-k020', 'concluíra'],
      ['por-k023', 'aquela'], ['por-k023', 'àquele'], ['por-k011', 'por que'], ['por-k011', 'porquê'], ['por-k035', 'haviam'], ['por-k007', 'a']];
    for (const [id, r] of errados) expect(confereCompletarDet(fr[id], r).veredito, `${id} <- ${r}`).toBe('errado');
    for (const [id, r] of [['por-k024', 'saisse'], ['por-k031', 'fenomeno'], ['por-k020', 'concluira']]) expect(confereCompletarDet(fr[id], r).veredito, r).toBe('certo');
  });
});

describe('achado: "quase" só para resposta aparentada; oposto e outra resposta dão errado', () => {
  it.skipIf(!temReais)('cartões reais: oposto ou outro termo no lugar de uma palavra', () => {
    const casos: [string, string, string][] = [['qui', 'qui-p08', 'agente redutor'], ['qui', 'qui-p24', 'carbono aquiral'], ['qui', 'qui-p27', 'ácido sulfuroso'],
      ['qui', 'qui-p27', 'ácido sulfídrico'], ['bio', 'bio-p13', 'ligada ao y'], ['bio', 'bio-p08', 'prófase II'], ['bio', 'bio-p08', 'metáfase I'], ['his', 'his-d016', 'engenheiro']];
    for (const [m, id, r] of casos) expect(tela(m)(real(m, id), r).veredito, `${id} <- ${r}`).toBe('errado');
    expect(tela('bio')(real('bio', 'bio-p08'), 'prófase').veredito).toBe('quase'); // parte da resposta
  });
  it('sintéticos: Dom Pedro II, Luís XVI', () => {
    const d = cartao('his-q1', 'Dom Pedro I'), l = cartao('his-q2', 'Luís XIV'), corr = criaCorretor([d, l]);
    expect(corr(d, 'dom pedro II').veredito).toBe('errado');
    expect(corr(l, 'luis XVI').veredito).toBe('errado');
    expect(corr(l, 'luis xiv').veredito).toBe('certo');
  });
  it('a palavra essencial com outra palavra de conteúdo não é certo: antônimo dá errado, palavra desconhecida dá quase', () => {
    const mito = cartao('bio-m02', 'Produção de energia', { frente: 'Qual a função da mitocôndria?', essencial: ['energia'], aceita: ['produção de ATP', 'ATP'], quase: ['respiração celular'] });
    const corr = criaCorretor([mito]);
    expect(corr(mito, 'consumo de energia').veredito).toBe('errado');
    expect(corr(mito, 'gasto de energia').veredito).toBe('errado');
    expect(corr(mito, 'gerar energia').veredito).toBe('quase');
    expect(corr(mito, 'produção de energia pela respiração celular').veredito).toBe('certo');
  });
});

describe('achado: unidade e prefixo da unidade', () => {
  it.skipIf(!temReais)('número certo com unidade errada é quase; com a unidade certa (ou sem unidade), certo', () => {
    const quase: [string, string][] = [['fis-d045', '2 km'], ['fis-d045', '2 cm'], ['fis-d045', '2 mm'], ['fis-d053', '2,5 W'], ['fis-d053', '2,5 Wh'],
      ['fis-d053', '2,5 kJ'], ['fis-d053', '2,5 MWh'], ['fis-d054', '2 kΩ'], ['fis-d032', '1 kPa']];
    for (const [id, r] of quase) expect(tela('fis')(real('fis', id), r).veredito, `${id} <- ${r}`).toBe('quase');
    for (const [id, r] of [['fis-d045', '2 m'], ['fis-d045', '2 metros'], ['fis-d053', '2,5 kwh'], ['fis-d054', '2 ohms'], ['fis-d032', '1 atm']]) {
      expect(tela('fis')(real('fis', id), r).veredito, `${id} <- ${r}`).toBe('certo');
    }
  });
  it.skipIf(!temReais)('tráfico de drogas não é "Tráfico negreiro" (no máximo quase)', () => {
    expect(tela('his')(real('his', 'his-d015'), 'tráfico de drogas').veredito).not.toBe('certo');
  });
});

describe('achado: o campo quase aceita a resposta aparentada com uma palavra a mais, a menos ou trocada, e o número pelo valor', () => {
  const mito = cartao('bio-m03', 'Produção de energia', { frente: 'Qual a função da mitocôndria?', essencial: ['energia'], aceita: ['produção de ATP', 'ATP'], quase: ['respiração celular'] });
  const corr = criaCorretor([mito]);
  it.each(['respiração', 'respiração aeróbica', 'respiração celular aeróbica', 'fazer a respiração celular', 'a respiração celular'])('"%s" = quase', (r) => {
    expect(corr(mito, r)).toEqual({ veredito: 'quase', faltou: [], comentario: 'Foi quase.' });
  });
  it.skipIf(!temReais)('3600 J, 3.600 J e 3 600 J; 2500 kWh e 2.500 kWh = quase', () => {
    for (const r of ['3600 J', '3.600 J', '3 600 J']) expect(tela('fis')(real('fis', 'fis-d052'), r).veredito, r).toBe('quase');
    for (const r of ['2500 kWh', '2.500 kWh']) expect(tela('fis')(real('fis', 'fis-d053'), r).veredito, r).toBe('quase');
    expect(tela('fis')(real('fis', 'fis-d052'), '3.600.000 J').veredito).toBe('certo');
  });
});

describe('achado: aluno que sabe e era recusado', () => {
  it.skipIf(!temReais)('Plano Marshall (sh/ch, ll), Floema (florma), Constante (permanece igual, continua igual, negação em outra oração)', () => {
    expect(tela('his')(real('his', 'his-d059'), 'plano marchal').veredito).toBe('certo');
    expect(tela('bio')(real('bio', 'bio-p28'), 'florma').veredito).toBe('certo');
    // "libera" é outro termo quando o baralho tem a palavra (antes vinha de versos longos; o baralho de uma palavra não tem)
    const lib = cartao('bio-zzlib', 'Libera', { essencial: ['libera'] });
    expect(criaCorretor([...MATS.bio.cartoes, lib])(real('bio', 'bio-p28'), 'libera').veredito).toBe('errado');
    const k = real('fis', 'fis-d031'), corr = tela('fis');
    for (const r of ['permanece igual', 'continua igual', 'não aumenta, fica constante', 'não, fica constante']) expect(corr(k, r).veredito, r).toBe('certo');
    for (const r of ['aumenta, não fica constante', 'fica maior']) expect(corr(k, r).veredito, r).toBe('errado');
  });
  it('sc/xc soam como s: exessão por Exceção', () => { expect(g('exessão', ['Exceção']).casa).toBe('grafia'); });
});

describe('achado: avisos curtos e inequívocos; comentário sem repetir o veredito', () => {
  it('acento onde não tem, hífen a mais, espaço que falta ou sobra', () => {
    expect(g('bipartidarísmo', ['Bipartidarismo']).grafia!.aviso).toBe('Não tem acento.');
    expect(g('carbono quirál', ['Carbono quiral']).grafia!.aviso).toBe('Não tem acento.');
    expect(g('hemolíse', ['Hemólise']).grafia!.aviso).toBe('Acento trocado.');
    expect(g('habeas-corpus', ['Habeas corpus']).grafia!.aviso).toBe('Não tem hífen.');
    expect(g('habeascorpus', ['Habeas corpus']).grafia!.aviso).toBe('Faltou o espaço.');
    expect(g('foto sintese', ['Fotossíntese']).grafia!.tipos).toContain('espaco');
  });
  it('três ideias: "Erro de digitação." cobre letra, hífen e espaço (nada marcado fica sem aviso)', () => {
    const x = g('bomba de sodio potasio', ['Bomba de sódio-potássio']).grafia!;
    expect(x.tipos).toEqual(['acento', 'letra', 'hifen']);
    expect(x.aviso).toBe('Faltaram os acentos. Erro de digitação.');
  });
  it('no cartão curto o comentário é só o veredito ou o aviso', () => {
    const c = cartao('bio-v1', 'Hemólise', { essencial: ['hemólise'] }), corr = criaCorretor([c]);
    expect(corr(c, 'Hemólise').comentario).toBe('Você acertou.');
    expect(corr(c, 'hemolise').comentario).toBe('Faltou o acento.');
    expect(corr(c, 'osmose')).toEqual({ veredito: 'errado', faltou: [], comentario: 'Você errou.' });
  });
});

describe('achado: marcas visíveis e sem repetir lugar', () => {
  it('espaço com tipo próprio; inserções no mesmo ponto viram uma marca', () => {
    expect(g('habeascorpus', ['Habeas corpus']).grafia!.marcas).toEqual([{ i: 6, n: 1, tipo: 'espaco' }]);
    const b = g('bomba de sodio e potassio', ['Bomba de sódio-potássio']).grafia!.marcas;
    expect(b.filter((x) => x.i === 14 && x.n === 0)).toHaveLength(1);
  });
  it('o -s só some quando é plural: nome próprio, Atlas, Ônibus e "ss" a mais ficam marcados', () => {
    expect(g('getulio varga', ['Getúlio Vargas']).grafia!.marcas).toContainEqual({ i: 13, n: 1, tipo: 'faltou' });
    expect(g('atla', ['Atlas']).grafia!.marcas).toEqual([{ i: 4, n: 1, tipo: 'faltou' }]);
    expect(g('onibu', ['Ônibus']).grafia!.marcas).toContainEqual({ i: 5, n: 1, tipo: 'faltou' });
    expect(g('hemolisess', ['Hemólise']).grafia!.marcas).toContainEqual({ i: 8, n: 0, tipo: 'sobrou' });
    expect(g('telomero', ['Telômeros']).grafia!.marcas).toEqual([{ i: 3, n: 1, tipo: 'acento' }]);
  });
});

describe('achado: apóstrofo e traços tipográficos', () => {
  it('apóstrofo curvo = reto; travessão = hífen; apóstrofo que falta tem aviso próprio', () => {
    expect(g('don’t', ["don't"]).casa).toBe('exata');
    expect(g('menos vapor d’água', ["menos vapor d'água"]).casa).toBe('exata');
    expect(g('bomba de sódio–potássio', ['Bomba de sódio-potássio']).casa).toBe('exata');
    expect(g('dont', ["don't"], undefined).grafia!.aviso).toBe('Faltou o apóstrofo.');
  });
});

describe('achado: números e o "=" na resposta', () => {
  it('nums: 0.001 e 0.125 são decimais; milhar com espaço só com 3 dígitos depois', () => {
    expect(nums('0.001').map((x) => x.v)).toEqual([0.001]);
    expect(nums('0.125').map((x) => x.v)).toEqual([0.125]);
    expect(nums('0 100').map((x) => x.v)).toEqual([0, 100]);
    expect(nums('3 600 J').map((x) => x.v)).toEqual([3600]);
  });
  it.skipIf(!temReais)('fis-d034: o "=" da resposta vale pelo "igual" da forma aceita (como antes)', () => {
    // o cartão antigo fis-d034 (antes do formato de uma palavra), fixo aqui para o teste não depender do conteúdo
    const c = cartao('fis-zz34', 'A soma dos calores trocados é zero: ΣQ = 0.', { frente: 'Corpos trocam calor num sistema isolado: qual a equação do equilíbrio térmico?', essencial: ['soma', 'zero'], aceita: ['ΣQ = 0', 'Q_cedido + Q_recebido = 0', 'calor cedido igual ao recebido'] });
    const corr = criaCorretor([...MATS.fis.cartoes, c]);
    expect(corr(c, 'Q_cedido + Q_recebido = 0').veredito).toBe('certo');
    // "certo" aqui dependia do peso das palavras no baralho antigo (versos longos); sem ele, o mínimo é "quase"
    expect(corr(c, 'Q cedido = Q recebido').veredito).not.toBe('errado');
    expect(corr(c, 'calor cedido = calor recebido').veredito).not.toBe('errado');
  });
});

describe('achado: negação escrita de outro jeito ("Não disjunção")', () => {
  it.skipIf(!temReais)('falta de, noa, ñ e n contam como negação: no mínimo quase; sem negação, errado', () => {
    const c = real('bio', 'bio-p10'), corr = tela('bio');
    for (const r of ['falta de disjunção', 'noa disjuncao', 'ñ disjunção', 'n disjunção']) expect(corr(c, r).veredito, r).not.toBe('errado');
    expect(corr(c, 'disjunção').veredito).toBe('errado');
    expect(corr(c, 'nao disjuncao').veredito).toBe('certo');
  });
});

describe('achado: desempenho com vocabulário grande', () => {
  it('50 mil palavras no vocabulário: a correção continua rápida', () => {
    const letrasAz = 'abcdefghijklmnopqrstuvwxyz';
    let semente = 7;
    const sorteia = () => { semente = (semente * 1103515245 + 12345) % 2147483648; return semente; };
    const palavras: string[] = [];
    for (let k = 0; k < 50000; k++) { let w = ''; const n = 5 + (sorteia() % 8); for (let j = 0; j < n; j++) w += letrasAz[sorteia() % 26]; palavras.push(w); }
    const v = criaVocab(palavras);
    const t0 = performance.now();
    for (let k = 0; k < 50; k++) g('bomba de sodio potasio e hemolize', ['Bomba de sódio-potássio e hemólise'], v);
    expect((performance.now() - t0) / 50).toBeLessThan(25);
  });
});

describe('achado: Inglês sem as trocas de som do português, mas só na palavra inglesa', () => {
  it('quiet x quite e lose x loose dão errado; a resposta em português de um cartão de Inglês aceita o erro de digitação', () => {
    expect(umaPalavra('ing', 'Quiet', 'quite').veredito).toBe('errado');
    expect(umaPalavra('ing', 'Lose', 'loose').veredito).toBe('errado');
    expect(umaPalavra('ing', 'Paisagem', 'paisagen').veredito).toBe('certo');
  });
  it.skipIf(!temReais)('ing-d052 "Algo muito fácil.": "algo muito facl" conta como certo', () => {
    // o cartão antigo ing-d052, fixo aqui para o teste não depender do conteúdo
    const c = cartao('ing-zz52', 'Algo muito fácil.', { essencial: ['fácil'], aceita: ['moleza', 'canja', 'tarefa simples'] });
    expect(criaCorretor([...MATS.ing.cartoes, c])(c, 'algo muito facl').veredito).toBe('certo');
  });
});

describe('achado (coordenação, 16/12/2026): grafia acentuada declarada no cartão é certa, sem aviso', () => {
  it('Édito/Edito de Milão, agogé/Agogê, lógos/Logos', () => {
    expect(g('Édito de Milão', ['Edito de Milão', 'Édito de Milão']).casa).toBe('exata');
    expect(g('Edito de Milão', ['Edito de Milão', 'Édito de Milão']).casa).toBe('exata');
    expect(g('agogé', ['Agogê', 'agogé']).casa).toBe('exata');
    expect(g('lógos', ['Logos', 'lógos']).casa).toBe('exata');
    // a variante sem acento listada continua com o aviso
    expect(g('sublimacao', ['Sublimação', 'sublimacao']).grafia!.aviso).toBe('Faltou o acento e a cedilha.');
  });
});

// 25/12/2026 (coordenação, regra do dono de 16/12: "com a palavra escrita errada conta como certa, e o site avisa"): o
// tropeço de digitação na última letra dava "Você errou" (em Português, qualquer erro nas duas últimas letras; nas outras
// matérias, quando o resto da palavra sem o -s batia com o resto de outra forma). Conferido comparando o corretor antigo
// e o novo em 27 mil respostas (certa, sem acento, cada letra trocada, faltando e sobrando, flexão errada) e em 94 mil
// (todas as letras do alfabeto nas duas últimas posições de cada palavra): nenhuma resposta piorou.
describe('achado (25/12/2026): tropeço de digitação na última letra vale, com aviso; a flexão e a outra palavra continuam fora', () => {
  const o = { materia: 'por' };
  it('Português: Metáfors, Paradoxi, Barroci, Eufemismi, Sujeiti, letra que falta ou sobra no fim', () => {
    for (const [r, certa] of [['Metáfors', 'Metáfora'], ['Paradoxi', 'Paradoxo'], ['Barroci', 'Barroco'], ['Eufemismi', 'Eufemismo'], ['Sujeiti', 'Sujeito'],
      ['sujeit', 'Sujeito'], ['eufemismoo', 'Eufemismo'], ['metaforr', 'Metáfora'], ['ironix', 'Ironia']]) {
      const x = comparaGrafia(r, [certa], undefined, o);
      expect(x.casa, r).toBe('grafia');
      expect(x.grafia!.tipos.length, r).toBeGreaterThan(0); // sempre com aviso
    }
    expect(comparaGrafia('Paradoxi', ['Paradoxo'], undefined, o).grafia!.aviso).toBe('Erro de digitação.');
    expect(comparaGrafia('sujeit', ['Sujeito'], undefined, o).grafia!.aviso).toBe('Faltou uma letra.');
  });
  it('Português: o que tem cara de outra flexão ou de outra palavra continua fora', () => {
    const fora: [string, string][] = [['haviam', 'Havia'], ['havias', 'Havia'], ['proibido', 'Proibida'], ['proibidas', 'Proibida'], ['proibia', 'Proibida'],
      ['sujeita', 'Sujeito'], ['sujeitos', 'Sujeito'], ['paradoxa', 'Paradoxo'], ['leitora', 'Leitor'], ['leitos', 'Leitor'], ['leito', 'Leitor'],
      ['margem', 'Margens'], ['margen', 'Margens'], ['aquela', 'Aquele'], ['aqueles', 'Aquele'], ['causar', 'Causa'], ['causam', 'Causa'],
      ['hiperbola', 'Hipérbole'], ['assisti', 'Assiste'], ['concluiria', 'Concluísse'], ['editoria', 'Editorial'], ['editorias', 'Editorial']];
    for (const [r, certa] of fora) expect(comparaGrafia(r, [certa], undefined, o).casa, r).toBe('nao');
    // achados do conferente independente (25/12/2026): outra pessoa, tempo ou número, e outra palavra da família
    const mais: [string, string][] = [['assistiu', 'assisti'], ['assisto', 'assisti'], ['assista', 'assisti'], ['assistia', 'assisti'], ['deixei', 'deixe'],
      ['chego', 'Chegou'], ['chegou', 'Chego'], ['chegue', 'Cheguei'], ['apresento', 'Apresentou'], ['vendo', 'Vendi'], ['venda', 'Vendi'], ['vendia', 'Vendi'],
      ['comercial', 'comerciais'], ['responsável', 'Responsáveis'], ['restrita', 'Restritiva'], ['possessão', 'Possessivo'], ['possesso', 'Possessivo'],
      ['personificado', 'Personificação'], ['condicionou', 'Condicional'], ['condicione', 'Condicional'], ['conversa', 'Conversão'], ['casara', 'Casarão'],
      ['sujeitou', 'Sujeito'], ['sujeitão', 'Sujeito'], ['margenm', 'Margens']];
    for (const [r, certa] of mais) expect(comparaGrafia(r, [certa], undefined, o).casa, r).toBe('nao');
    // palavra de até 4 letras: o fim continua valendo como sempre ("seje" e o som dele, "seji")
    for (const r of ['seje', 'seji', 'sejs', 'sej']) expect(comparaGrafia(r, ['Seja'], undefined, o).casa, r).toBe('nao');
  });
  it('Português: a outra forma que a pergunta mostra não passa por erro de digitação, nem o que fica entre as duas', () => {
    const p = { materia: 'por', pergunta: 'Que forma do verbo haver corrige “Haviam muitos candidatos na sala”?' };
    for (const r of ['haviam', 'havim', 'haviaa', 'havima']) expect(comparaGrafia(r, ['Havia'], undefined, p).casa, r).toBe('nao');
    for (const r of ['havxa', 'havi', 'haviia']) expect(comparaGrafia(r, ['Havia'], undefined, p).casa, r).toBe('grafia');
    const q = { materia: 'por', pergunta: 'Mantido o artigo, como fica “proibido” em “É proibido a entrada de estranhos”?' };
    for (const r of ['proibido', 'proibid', 'proibidi', 'proibids']) expect(comparaGrafia(r, ['Proibida'], undefined, q).casa, r).toBe('nao');
    expect(comparaGrafia('proibixa', ['Proibida'], undefined, q).casa).toBe('grafia');
  });
  it('cartões de Português como estão no site (exemplo congelado): o tropeço vale; Haviam, proibido, Aluga-se, seje e leitora continuam sem "certo"', () => {
    const P = (id: string, frente: string, verso: string, aceita: string[] = [], quase: string[] = []): Flashcard => ({ id, mod: 'P01', sub: 'P01.1', frente, verso, essencial: [verso.toLowerCase()], aceita, quase });
    const cs = [
      P('por-d002', 'Que figura une ideias que se contradizem em “É um contentamento descontente”?', 'Paradoxo', ['oxímoro'], ['antítese']),
      P('por-d005', 'Que figura suaviza a ideia em “Ele partiu desta para melhor”?', 'Eufemismo', ['eufemismos']),
      P('por-d007', 'Que figura de linguagem há em “Meu coração é um balde despejado”?', 'Metáfora', ['metáforas'], ['comparação']),
      P('por-d069', 'Que termo da oração concorda com o verbo em “Chegaram os convidados”?', 'Sujeito', ['o sujeito'], ['objeto direto']),
      P('por-d070', 'A que estilo de época pertence Gregório de Matos?', 'Barroco', ['barroca'], ['arcadismo']),
      P('por-d052', 'Que forma do verbo haver corrige “Haviam muitos candidatos na sala”?', 'Havia', ['havia muitos candidatos na sala'], ['houve', 'há']),
      P('por-d053', 'Mantido o “se”, que forma verbal corrige “Aluga-se salas comerciais” pela norma-padrão?', 'Alugam-se', ['alugam-se salas comerciais'], ['alugam', 'se alugam']),
      P('por-d058', 'Mantido o artigo, como fica “proibido” em “É proibido a entrada de estranhos”?', 'Proibida', ['é proibida a entrada', 'é proibida'], ['proibidas', 'proibidos']),
      P('por-d019', 'Ao reescrever “O remédio é caro, mas funciona” com “embora”, que forma toma “é”?', 'Seja', ['embora seja caro'], ['fosse', 'for']),
      P('por-d037', 'Em “Não consultes dicionários” (Dom Casmurro), a quem o narrador se dirige?', 'Leitor', ['ao leitor', 'o leitor', 'leitores'], ['Capitu']),
      P('por-d016', 'Qual é o núcleo do sujeito de “ouviram” em “Ouviram do Ipiranga as margens plácidas”?', 'Margens', ['as margens']),
      P('por-d014', 'No discurso indireto, que pronome substitui “este” em “— Este livro é meu — disse ele”?', 'Aquele', ['aquele livro'], ['esse']),
      P('por-d004', 'Que figura de linguagem há em “Já pedi mil vezes que você fechasse a porta”?', 'Hipérbole', ['hipérboles'], ['exagero']),
    ];
    const corr = criaCorretor(cs), de = (id: string) => cs.find((c) => c.id === id)!;
    for (const [id, r] of [['por-d007', 'metafors'], ['por-d002', 'paradoxi'], ['por-d070', 'barroci'], ['por-d005', 'eufemismi'], ['por-d069', 'sujeiti'], ['por-d052', 'havxa'],
      ['por-d053', 'alugxm-se'], ['por-d058', 'proibixa']]) {
      const x = corr(de(id), r);
      expect(x.veredito, r).toBe('certo');
      expect(x.grafia?.tipos.length, r).toBeGreaterThan(0);
    }
    for (const [id, r] of [['por-d052', 'haviam'], ['por-d052', 'havim'], ['por-d058', 'proibido'], ['por-d058', 'proibid'], ['por-d053', 'aluga-se'], ['por-d053', 'alugax-se'],
      ['por-d019', 'seje'], ['por-d019', 'seji'], ['por-d037', 'leitora'], ['por-d037', 'leitoa'], ['por-d016', 'margem'], ['por-d014', 'aquela'], ['por-d004', 'hiperbola']]) {
      expect(corr(de(id), r).veredito, `${id} <- ${r}`).not.toBe('certo');
    }
  });
  it('palavra de verdade com outro sentido não vale como tropeço: "culto da força" não é "culto da forma"', () => {
    const c = cartao('por-x44', 'Culto da forma', { mod: 'P10', essencial: ['forma'], aceita: ['culto à forma'] }), corr = criaCorretor([c], undefined, 'por');
    for (const r of ['culto da força', 'culto da forca']) expect(corr(c, r).veredito, r).not.toBe('certo');
    expect(corr(c, 'culto da forms').veredito).toBe('certo');
  });
  it('outras matérias: o resto que sobra ao tirar o -s não é palavra e não barra ("divergents", "torqus")', () => {
    const lente = cartao('fis-x1', 'Lente divergente', { aceita: ['lentes divergentes'] }), torque = cartao('fis-x2', 'Torque', { aceita: ['torques'] });
    const corr = criaCorretor([lente, torque, cartao('fis-x3', 'Lente convergente', { aceita: ['lentes convergentes'] })], undefined, 'fis');
    expect(corr(lente, 'lente divergents').veredito).toBe('certo');
    expect(corr(torque, 'torqus').veredito).toBe('certo');
    expect(corr(lente, 'lente convergente').veredito).toBe('errado'); // o outro termo continua errado
  });
  it('outra forma do mesmo verbete do dicionário não barra o tropeço ("isotopoa"); digitada inteira, continua outra palavra', () => {
    const iso = cartao('qui-x4', 'Isótopos', { aceita: ['isótopo'], quase: ['isóbaros', 'isótonos'] });
    const corr = criaCorretor([iso, cartao('qui-x5', 'Isóbaros')], [{ termo: 'isótopo', formas: ['isótopo', 'isótopos', 'isotopia'] }], 'qui');
    const x = corr(iso, 'isotopoa');
    expect(x.veredito).toBe('certo');
    expect(x.grafia?.certa).toBe('Isótopos');
    expect(corr(iso, 'isotopia').veredito).not.toBe('certo');
    expect(corr(iso, 'isobaros').veredito).not.toBe('certo');
  });
  it('o radical que o próprio cartão dá como essencial não barra a palavra certa ("endotermics"); o oposto continua errado', () => {
    const endo = cartao('qui-x6', 'Endotérmica', { essencial: ['endotérmic'], aceita: ['endotérmico'] });
    const corr = criaCorretor([endo, cartao('qui-x7', 'Exotérmica', { essencial: ['exotérmic'], aceita: ['exotérmico'] })], undefined, 'qui');
    expect(corr(endo, 'endotermics').veredito).toBe('certo');
    expect(corr(endo, 'exotermics').veredito).toBe('errado');
    expect(corr(endo, 'exotermica').veredito).toBe('errado');
    // o essencial que é outra palavra inteira ("tropical", de "Tropicalismo") continua barrando
    const trop = cartao('his-x1', 'Tropicalismo', { essencial: ['tropical'], aceita: ['Tropicália'] });
    expect(criaCorretor([trop], undefined, 'his')(trop, 'tropical').veredito).not.toBe('certo');
  });
  it('Química: a letra do fim que muda a substância continua errada (metanol, metanal, metano)', () => {
    const metanol = cartao('qui-x1', 'Metanol'), corr = criaCorretor([metanol, cartao('qui-x2', 'Metanal'), cartao('qui-x3', 'Metano')], undefined, 'qui');
    for (const r of ['metanal', 'metano', 'metanoa']) expect(corr(metanol, r).veredito, r).toBe('errado');
  });
});
