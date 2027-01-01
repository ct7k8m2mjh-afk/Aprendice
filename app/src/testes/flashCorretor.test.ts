/**
 * Corretor dos flashcards de uma palavra (conferência do cartão aprovado com o conteúdo do PR #17, 16/12/2026).
 * Os cartões abaixo são cópias do essencial dos cartões reais do ramo flash-1palavra (app/conteudo-fonte/flash/<m>.json
 * e materias/<m>.json), fixos aqui para o teste não depender do conteúdo. Regra do dono: a resposta certa sem acento ou
 * com letra errada CONTA como certa, com o aviso ("Faltou o acento.", "Erro de digitação.") e a marca num tom da matéria, na
 * resposta certa (o verso); a grafia acentuada que o cartão declara certa não leva aviso; número e π valem pelo valor.
 */
import { describe, expect, it } from 'vitest';
import { criaCorretor, nums } from '../logica/correcao';
import type { Flashcard } from '../dados/tipos';

const k = (id: string, frente: string, verso: string, aceita: string[] = [], quase: string[] = [], essencial: string[] = [verso]): Flashcard =>
  ({ id, mod: 'X01', sub: 'X01.1', frente, verso, aceita, quase, essencial });

const GEO = [k('geo-d011', 'Para Ross, que forma de relevo é rebaixada pela erosão em relação ao entorno?', 'Depressão',
  ['depressões', 'depressão relativa', 'depressões relativas', 'depressão periférica', 'depressão marginal'],
  ['planície', 'depressão absoluta', 'vale', 'planalto residual'])];
const HIS = [
  k('his-d001', 'Em Atenas, no século V a.C., quem podia votar na assembleia?', 'Cidadãos',
    ['cidadãos atenienses', 'homens cidadãos', 'cidadãos homens', 'homens adultos cidadãos', 'cidadãos do sexo masculino', 'homens livres atenienses', 'homens adultos atenienses', 'cidadão', 'os cidadãos'],
    ['homens livres', 'homens livres adultos', 'homens adultos', 'proprietários de terras']),
  k('his-d002', 'Como se chamava a educação militar e estatal dos jovens de Esparta?', 'Agogê', ['educação agogê', 'agogé'], ['paideia', 'efebia']),
  k('his-d004', 'Que edito de 313 deu liberdade de culto aos cristãos no Império Romano?', 'Edito de Milão',
    ['Edicto de Milão', 'Milão', 'Edito de Constantino e Licínio', 'Édito de Milão'], ['Edito de Tessalônica', 'Concílio de Niceia', 'Edito de Galério']),
  k('his-d008', 'Que obrigação feudal exigia do servo dias de trabalho nas terras do senhor?', 'Corveia', ['corvée', 'corvéias', 'jeira'], [], ['corveia']),
  // nome longo (5 palavras de conteúdo): o his-d049 que a conferência viu
  k('his-z049', 'Que documento de 1789 proclamou os direitos individuais na Revolução Francesa?', 'Declaração dos Direitos do Homem e do Cidadão'),
];
const FS = [
  k('fs-d001', 'Que termo grego nomeia a explicação racional que sucede o mito?', 'Logos', ['logos grego', 'lógos'], ['Razão', 'Arché', 'Physis', 'Filosofia', 'Episteme']),
  k('fs-d020', 'Para Hume, como se chamam as percepções vivas das quais as ideias são cópias?', 'Impressões', ['impressão', 'as impressões', 'impressões sensíveis'], ['Experiência', 'Sensações', 'Hábito']),
  k('fs-d032', 'Como Weber chama a conduta com sentido, orientada pela conduta dos outros?', 'Ação social', ['ações sociais', 'agir social'], ['Relação social', 'Interação social', 'Ação racional']),
];
const QUI = [
  k('qui-d054', 'Que tipo de isomeria plana há entre etanol e metoximetano (C₂H₆O)?', 'De função', ['função', 'funcional', 'isomeria funcional', 'isomeria de função', 'de funções'], ['tautomeria', 'metameria'], ['função']),
  k('qui-d060', 'Qual o monômero do polietileno?', 'Eteno', ['etileno', 'CH₂=CH₂', 'CH2=CH2', 'H2C=CH2', 'C₂H₄', 'C2H4'], ['polieteno'], ['eteno']),
  k('qui-z1', 'Qual o alcano de dois carbonos?', 'Etano'),
  k('qui-z2', 'Qual o alcino de dois carbonos?', 'Etino', ['acetileno']),
];
const POR = [
  k('por-d012', 'Na voz passiva analítica, como fica o verbo de “Vendem-se casas na praia”?', 'São vendidas', ['casas são vendidas na praia', 'casas são vendidas'], ['é vendida', 'são vendidos', 'foram vendidas'], ['são vendidas']),
  k('por-d032', 'No registro formal, como fica “A gente vai” em “A gente vai ver isso amanhã”?', 'Nós vamos', ['nós iremos', 'vamos'], ['nós vai', 'nós'], ['nós vamos']),
  k('por-d034', 'Que trecho torna ambígua a frase “Vi o acidente do prédio”?', 'Do prédio', ['prédio', 'a expressão do prédio', 'o termo do prédio'], ['acidente', 'o acidente'], ['do prédio']),
  k('por-d021', 'Qual é o sujeito de “choveu” em “Choveu a noite toda”?', 'Inexistente', ['sujeito inexistente', 'oração sem sujeito', 'sem sujeito', 'não há sujeito', 'não tem sujeito', 'nenhum'], ['sujeito oculto', 'sujeito indeterminado'], ['inexistente']),
  k('por-d025', 'Que sentido tem o prefixo de “inviável” em “O plano era inviável”?', 'Negação', ['sentido de negação', 'ideia de negação', 'negativo', 'privação', 'não'], ['contrário'], ['negação']),
  k('por-d055', 'Que acento falta em “Ontem fui a farmácia”, pela norma-padrão?', 'Acento grave', ['crase', 'acento indicativo de crase', 'grave', 'à'], ['acento agudo', 'acento circunflexo'], ['acento grave']),
  k('por-d058', 'Mantido o artigo, como fica “proibido” em “É proibido a entrada de estranhos”?', 'Proibida', ['é proibida a entrada', 'é proibida'], ['proibidas', 'proibidos'], ['proibida']),
  k('por-z1', 'Concordância: “Eles ___ razão” (verbo ter).', 'Eles têm', [], [], ['têm']),
  k('por-z2', 'Crase: “Fui ___ escola”.', 'À escola', [], [], ['à']),
];
const ING = [
  k('ing-d015', 'Como se diz, em inglês, ‘tirinha de jornal’?', 'Comic strip', ['comic strips', 'strip', 'strips', 'comics', 'comic', 'cartoon strip', 'funnies', 'funny', 'cartoon', 'cartoons'], ['comic book', 'graphic novel']),
  k('ing-d017', 'Em ‘She hardly slept’, quanto ela dormiu?', 'Quase nada', ['pouco', 'muito pouco', 'mal', 'mal dormiu', 'quase não dormiu'], ['com dificuldade', 'nada']),
  k('ing-z1', 'Passado de ‘throw’?', 'Threw'),
  k('ing-z2', 'Como se diz ‘silencioso’?', 'Quiet'),
];
const MAT = [
  k('mat-d016', 'Juros simples: R$ 2.000 viraram R$ 2.400 em 5 meses. Qual a taxa mensal?', '4% ao mês', ['4%', '4% a.m.', '0,04', 'quatro por cento ao mês'], ['R$ 80'], ['4%']),
  k('mat-d023', 'Quadrado de lado 2 com círculo inscrito: área fora do círculo?', '4 − π', ['4-π', '4 - pi', '4 − pi', '≈ 0,86'], [], ['4 − π']),
  k('mat-d032', 'Reta que passa por (1, 2) e (3, 6): qual o coeficiente angular?', '2', ['m = 2', 'dois'], [], ['2']),
  k('mat-d039', 'Qual a função inversa de f(x) = 2x + 3?', '(x − 3)/2', ['(x-3)/2', 'x/2 − 3/2', 'x/2 - 3/2', '0,5x − 1,5', 'f⁻¹(x) = (x − 3)/2', 'y = (x − 3)/2'], [], ['(x − 3)/2']),
  k('mat-d046', 'População dobra a cada hora: em quantas horas ela se multiplica por 10? (log 2 = 0,3)', '10/3 h',
    ['10/3', '3,3 h', '3,3', '3,33 h', '≈ 3,3 h', '3 h 20 min', '200 min', '3,32 h'], ['3 h'], ['10/3']),
  k('mat-d053', 'R$ 900 divididos em partes proporcionais a 2 e 7: qual a menor parte?', 'R$ 200', ['R$ 200,00', '200 reais', 'duzentos reais'], ['R$ 100'], ['200']),
  k('mat-d033', 'Qual o ângulo de inclinação da reta y = x + 3 em relação ao eixo x?', '45°', ['45 graus', '45º', 'π/4', 'π/4 rad'], ['1'], ['45°']),
];

const corretores: Record<string, ReturnType<typeof criaCorretor>> = {};
const DECKS: Record<string, Flashcard[]> = { geo: GEO, his: HIS, fs: FS, qui: QUI, por: POR, ing: ING, mat: MAT };
function corrige(id: string, resp: string) {
  const m = id.split('-')[0];
  const corr = (corretores[m] ??= criaCorretor(DECKS[m], [], m));
  return corr(DECKS[m].find((c) => c.id === id)!, resp);
}
const certoSemAviso = (id: string, r: string) => {
  const x = corrige(id, r);
  expect(x.veredito, `${id} "${r}"`).toBe('certo');
  expect(x.grafia?.tipos ?? [], `${id} "${r}"`).toEqual([]);
};
const avisa = (id: string, r: string, aviso: string, certa?: string) => {
  const x = corrige(id, r);
  expect(x.veredito, `${id} "${r}"`).toBe('certo');
  expect(x.grafia?.aviso, `${id} "${r}"`).toBe(aviso);
  expect(x.grafia!.marcas.length, `${id} "${r}"`).toBeGreaterThan(0);
  if (certa) expect(x.grafia!.certa).toBe(certa);
};
const veredito = (id: string, r: string) => corrige(id, r).veredito;

describe('1. sem acento conta como certo, com o aviso e a marca, na resposta certa do cartão', () => {
  it('forma aceita no plural ou singular não esconde o acento que faltou (antes: certo sem aviso)', () => {
    avisa('geo-d011', 'Depressao', 'Faltou o acento.', 'Depressão');
    avisa('his-d001', 'Cidadaos', 'Faltou o acento.', 'Cidadãos');
    avisa('his-d001', 'cidadao', 'Faltou o acento.', 'Cidadãos');
    avisa('fs-d020', 'Impressoes', 'Faltou o acento.', 'Impressões');
    avisa('qui-d054', 'De funcao', 'Faltou o acento e a cedilha.', 'De função');
    avisa('fs-d032', 'Acao social', 'Faltou o acento e a cedilha.', 'Ação social');
    // a marca cai no ã de "Depressão" (posição 7)
    expect(corrige('geo-d011', 'Depressao').grafia!.marcas).toEqual([{ i: 7, n: 1, tipo: 'acento' }]);
  });
  it('artigo e verbo na frente da resposta certa não tiram o acerto, em nenhuma matéria (01/01/2027)', () => {
    const LIVRE = [
      k('bio-z91', 'Qual a ruptura da hemácia?', 'Hemólise'), k('bio-z92', 'Como se chamam animais que se aquecem com o ambiente?', 'Ectotérmicos'),
      k('qui-z91', 'Qual modelo tem órbitas com energia fixa?', 'Modelo de Bohr', ['Bohr']),
    ], LP = [k('por-z91', 'Que figura compara sem conectivo?', 'Metáfora'), k('por-z2', 'Crase: “Fui ___ escola”.', 'À escola', [], [], ['à'])];
    const bio = criaCorretor(LIVRE, [], 'bio'), qui = criaCorretor(LIVRE, [], 'qui'), por = criaCorretor(LP, [], 'por');
    for (const r of ['a hemólise', 'uma hemólise', 'é a hemólise', 'é uma hemólise']) expect(bio(LIVRE[0], r).veredito, r).toBe('certo');
    for (const r of ['a metáfora', 'uma metáfora', 'é metáfora', 'é uma metáfora']) expect(por(LP[0], r).veredito, r).toBe('certo');
    // onde o artigo é a gramática, ele continua contando
    expect(por(LP[1], 'A escola').veredito).toBe('errado');
    // o oposto a uma letra de distância não é erro de digitação
    expect(bio(LIVRE[1], 'endotérmicos').veredito).toBe('errado');
    // só a categoria certa não aproxima
    expect(qui(LIVRE[2], 'modelo de Thomson').veredito).toBe('errado');
  });

  it('Português: o acento que falta na palavra curta de uma resposta de duas palavras avisa (antes: certo sem aviso)', () => {
    avisa('por-d012', 'Sao vendidas', 'Faltou o acento.', 'São vendidas');
    avisa('por-d032', 'Nos vamos', 'Faltou o acento.', 'Nós vamos');
    avisa('por-d021', 'nao ha sujeito', 'Faltaram os acentos.', 'não há sujeito');
    avisa('por-d025', 'nao', 'Faltou o acento.', 'não');
    // "é" não é o foco do cartão (o essencial é "proibida"): o acento que faltou nele avisa
    avisa('por-d058', 'e proibida', 'Faltou o acento.', 'é proibida');
    // onde o acento é a gramática e é o foco do cartão (verbo, crase), sem ele é outra palavra: errado, sem passar pela
    // correção de ideias, que ignora acento (antes: "Eles tem" e "a" davam certo sem aviso)
    expect(veredito('por-z1', 'Eles tem')).toBe('errado');
    expect(veredito('por-z2', 'A escola')).toBe('errado');
    expect(veredito('por-d055', 'a')).toBe('errado');
    certoSemAviso('por-z1', 'Eles têm');
  });
  it('nome longo (5 palavras de conteúdo) com uma letra trocada: certo com aviso (antes: certo sem aviso)', () => {
    avisa('his-z049', 'Declatação dos Direitos do Homem e do Cidadão', 'Erro de digitação.', 'Declaração dos Direitos do Homem e do Cidadão');
    avisa('his-z049', 'Declaracao dos Direitos do Homem e do Cidadao', 'Faltaram os acentos e a cedilha.');
  });
  it('grafia acentuada declarada no cartão é certa sem aviso (antes: "Não tem acento." / "Acento trocado.")', () => {
    certoSemAviso('his-d004', 'Édito de Milão');
    certoSemAviso('his-d002', 'agogé');
    certoSemAviso('fs-d001', 'lógos');
  });
  it('o plural da resposta certa sem acento a mais não ganha aviso da grafia antiga ("corveias", não "corvéias")', () => {
    certoSemAviso('his-d008', 'corveias');
    certoSemAviso('his-d008', 'Corveia');
  });
});

describe('2. números, frações e π valem pelo valor', () => {
  it('π é um valor: "4 − π" não passa por "4%" (antes: certo); "π/2" e "3π/4" são números com π', () => {
    expect(nums('4 − π').map((x) => [x.v, x.pi])).toEqual([[4, false], [-1, true]]);
    expect(nums('4-π').map((x) => [x.v, x.pi])).toEqual([[4, false], [-1, true]]);
    expect(nums('π/2').map((x) => [x.v, x.pi])).toEqual([[0.5, true]]);
    expect(nums('3π/4').map((x) => [x.v, x.pi])).toEqual([[0.75, true]]);
    expect(veredito('mat-d016', '4 − π')).toBe('errado');
    expect(veredito('mat-d033', '4 − π')).toBe('errado');
    for (const r of ['4 − π', '4-pi', '4 - π', '≈ 0,86', '0,86']) expect(veredito('mat-d023', r), r).toBe('certo');
    for (const r of ['π/4', 'π/4 rad', '45°', '45 graus']) expect(veredito('mat-d033', r), r).toBe('certo');
    for (const r of ['4%', '4% ao mês', '0,04', '4% a.m.']) expect(veredito('mat-d016', r), r).toBe('certo');
  });
  it('expressão com variável quando a resposta é um número: errado (antes: quase)', () => {
    expect(veredito('mat-d032', '(x − 3)/2')).toBe('errado');
    expect(veredito('mat-d032', 'x/2 − 3/2')).toBe('errado');
    for (const r of ['2', 'm = 2', 'dois']) expect(veredito('mat-d032', r), r).toBe('certo');
    for (const r of ['(x − 3)/2', '(x-3)/2', 'x/2 - 3/2', 'y = (x − 3)/2']) expect(veredito('mat-d039', r), r).toBe('certo');
  });
  it('mesmo número com unidade de outra grandeza: errado (antes: quase); da mesma grandeza continua quase', () => {
    expect(veredito('mat-d046', 'R$ 200')).toBe('errado');
    expect(veredito('mat-d046', '200 reais')).toBe('errado');
    expect(veredito('mat-d053', '200 min')).toBe('errado');
    expect(veredito('mat-d046', '200 h')).toBe('quase');
    for (const r of ['10/3 h', '200 min', '3 h 20 min', '3,3 h']) expect(veredito('mat-d046', r), r).toBe('certo');
    for (const r of ['R$ 200', '200 reais', '200']) expect(veredito('mat-d053', r), r).toBe('certo');
  });
});

describe('3. letra trocada: certo com aviso, mas outra palavra continua errada', () => {
  it('tecla do lado numa palavra de 5 letras ou mais (antes: errado / quase)', () => {
    avisa('por-d034', 'Do préfio', 'Erro de digitação.', 'Do prédio');
    avisa('ing-d015', 'Conic strip', 'Erro de digitação.', 'Comic strip');
    avisa('ing-d017', 'Qusse nada', 'Erro de digitação.', 'Quase nada');
  });
  it('Eteno: "Etrno" (r ao lado do e) é eteno com erro de digitação; a letra que deixa a palavra a um passo de eteno e de etino ao mesmo tempo é errado; etano e etino são outra resposta', () => {
    avisa('qui-d060', 'Etrno', 'Erro de digitação.', 'Eteno');
    // "etmno": m no lugar do e (eteno) ou do i (etino), nenhuma das duas teclas ao lado: empata, a trava barra
    expect(veredito('qui-d060', 'Etmno')).toBe('errado');
    expect(veredito('qui-d060', 'etano')).toBe('errado');
    expect(veredito('qui-d060', 'etino')).toBe('errado');
    expect(veredito('qui-z1', 'eteno')).toBe('errado');
  });
  it('Inglês: na palavra de 5 letras só vale uma consoante trocada; vogal trocada e letras fora de lugar são outra palavra', () => {
    expect(veredito('ing-z1', 'throw')).toBe('errado');
    expect(veredito('ing-z2', 'quite')).toBe('errado');
    avisa('ing-z2', 'quier', 'Erro de digitação.', 'Quiet');
  });
});
