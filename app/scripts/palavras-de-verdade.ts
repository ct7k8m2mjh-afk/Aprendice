/**
 * Gera src/dados/palavrasDeVerdade.json: as palavras do português que estão nas provas e no conteúdo do site e que a
 * tolerância da busca (logica/parecidas.ts) trocaria por outra ("japão" por "capão", "flúor" por "flor"). É a lista que
 * dados/palavrasDeVerdade.ts consulta antes de corrigir. Rodar de novo quando entrar muito conteúdo, com o conteúdo convertido
 * em public/conteudo e uma lista de palavras do português, para deixar de fora pedaço de palavra e erro de digitação das
 * provas (usada: o words.json do pacote npm an-array-of-portuguese-words 1.2.0, licença MIT):
 *
 *     for i in 0 1 2 3; do npx vite-node scripts/palavras-de-verdade.ts -- words.json $i 4 parte$i.json & done; wait
 *     npx vite-node scripts/palavras-de-verdade.ts -- junta parte*.json
 */
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { monta } from '../src/dados/conteudo';
import { montaIndiceBusca } from '../src/dados/indiceBusca';
import type { MateriaId } from '../src/dados/tipos';
import { indiceDe, raiz } from '../src/logica/busca';
import { existeNoVocabulario, mesmaPalavra, montaVocabulario, parecidas } from '../src/logica/parecidas';
import { agrupaPorCapitulo, type TopicoGeral } from '../src/logica/revisaoGeral';
import { nrm, vocabularioDaLicao, vocabularioDosCapitulos } from '../src/logica/revisaoLivro';

const [modo, ...resto] = process.argv.slice(2);
const SAIDA = 'src/dados/palavrasDeVerdade.json';

/** Nomes próprios que as listas de palavras não têm: países, capitais e estados que o aluno procura. */
const NOMES = ('afeganistão albânia alemanha andorra angola arábia argélia argentina armênia austrália áustria azerbaijão bahamas bangladesh barbados bélgica belize benin '
  + 'bielorrússia belarus bolívia bósnia botsuana brasil bulgária burundi butão camarões camboja canadá catar cazaquistão chade chile china chipre cingapura singapura colômbia congo coreia croácia '
  + 'cuba dinamarca djibuti dominica egito emirados equador eritreia escócia eslováquia eslovênia espanha estônia etiópia filipinas finlândia frança gabão gâmbia gana geórgia granada grécia groenlândia '
  + 'guatemala guiana guiné haiti holanda honduras hungria iêmen índia indonésia inglaterra irã iraque irlanda islândia israel itália iugoslávia jamaica japão jordânia kosovo kuwait laos lesoto letônia '
  + 'líbano libéria líbia liechtenstein lituânia luxemburgo macedônia madagascar malásia malaui maldivas malta marrocos maurício mauritânia méxico mianmar moçambique moldávia mônaco mongólia montenegro namíbia '
  + 'nepal nicarágua níger nigéria noruega zelândia omã palestina panamá papua paquistão paraguai pérsia peru polônia portugal prússia quênia quirguistão romênia ruanda rússia samoa senegal sérvia '
  + 'seicheles síria somália sudão suécia suíça suriname tailândia taiwan tajiquistão tanzânia tchecoslováquia tibete togo tonga trinidad tunísia turcomenistão turquia ucrânia uganda uruguai uzbequistão '
  + 'vaticano venezuela vietnã zaire zâmbia zimbábue zimbabue '
  + 'suíço suíça japonês chinês coreano alemão francês inglês italiano espanhol russo grego turco polonês sueco holandês belga mexicano argentino chileno peruano '
  + 'atenas berlim bruxelas budapeste cairo genebra havana istambul jerusalém kiev lisboa londres madri milão moscou nápoles paris pequim praga roma tóquio varsóvia veneza viena washington xangai zurique '
  + 'acre alagoas amapá amazonas bahia ceará goiás maranhão paraíba paraná pernambuco piauí rondônia roraima sergipe tocantins aracaju belém boavista brasília cuiabá curitiba florianópolis fortaleza goiânia '
  + 'macapá maceió manaus natal palmas recife salvador teresina vitória campinas santos').split(' ');

if (modo === 'junta') {
  const todas = [...new Set(resto.flatMap((f) => JSON.parse(readFileSync(f, 'utf8')) as string[]))].sort(), por: Record<string, string> = {};
  for (const w of todas) por[w[0]] = (por[w[0]] ? por[w[0]] + ' ' : '') + w;
  writeFileSync(SAIDA, JSON.stringify(por, null, 1) + '\n');
  console.log(`${todas.length} palavras em ${SAIDA}`);
} else {
  const [i, n, saida] = [Number(resto[0]), Number(resto[1]), resto[2]];
  const MATS: MateriaId[] = ['mat', 'por', 'qui', 'bio', 'fis', 'his', 'geo', 'ing', 'fs'];
  const ler = (p: string) => JSON.parse(readFileSync('public/conteudo/' + p, 'utf8'));
  const portugues = new Set((JSON.parse(readFileSync(modo, 'utf8')) as string[]).map((w) => nrm(w)));
  const todas = MATS.map((m) => monta(m, ler(m + '/banco.json'), ler(m + '/materia.json'), undefined, false));
  const gerais = Object.fromEntries(MATS.map((m) => [m, ler(m + '/revisao/geral.json').topicos])) as Record<MateriaId, TopicoGeral[]>;
  const provas = ler('provas/indice.json');
  const topo = indiceDe(montaIndiceBusca({ todas, provas: provas.provas ?? provas, regiao: { conj: null, filtro: 'todas', minhas: [] }, gerais })).vocab;
  // o livro de Matemática: títulos e termos, mais o texto das lições (a busca do livro olha os dois)
  const licoes = readdirSync('public/conteudo/mat/revisao/licoes').map((f) => ler('mat/revisao/licoes/' + f));
  const livro = montaVocabulario([...vocabularioDosCapitulos(agrupaPorCapitulo(gerais.mat)).ord, ...licoes.flatMap((l) => vocabularioDaLicao(l).ord)]);

  /** quantas vezes cada palavra aparece: nas questões (menos as de Inglês), com sobra de pedaço de palavra e de grafia antiga, e
   *  no que o Aprendice escreveu (teoria, dicionário e cartões), onde uma vez basta */
  const provasTem = new Map<string, number>(), siteTem = new Map<string, number>();
  const conta = (x: unknown, vezes: Map<string, number>): void => {
    if (typeof x === 'string') for (const w of nrm(x.replace(/https?:\S+|\\[a-z]+/g, ' ')).split(/[^a-z]+/)) { if (w.length > 4) vezes.set(w, (vezes.get(w) || 0) + 1); }
    else if (Array.isArray(x)) x.forEach((y) => conta(y, vezes));
    else if (x && typeof x === 'object') for (const [k, v] of Object.entries(x)) if (!/^(id|sub|mod|modulo|url|fonte|img|abc|prova|print)$/.test(k)) conta(v, vezes);
  };
  for (const mc of todas) {
    if (mc.id === 'ing') continue;
    conta(mc.banco.map((q) => [q.enun, q.alts, q.conceito, q.pista]), provasTem);
    for (const f of readdirSync(`public/conteudo/${mc.id}/txt`)) conta(ler(`${mc.id}/txt/${f}`), provasTem);
    conta([mc.conteudo.modulos, mc.conteudo.dic, mc.conteudo.flash, mc.conteudo.essencial.completar, mc.conteudo.glossario], siteTem);
  }
  const nomes = new Set(NOMES.map(nrm));
  const olhar = [...new Set([...nomes, ...siteTem.keys(), ...[...provasTem].filter(([w, k]) => k > 1 && portugues.has(w)).map(([w]) => w)])].sort();
  const trocaria = (v: typeof topo, w: string, p: string) => !existeNoVocabulario(v, p) && parecidas(v, p, w.length).some((x) => !mesmaPalavra(p, x.w));
  const fica = olhar.filter((w, k) => k % n === i && (trocaria(topo, w, raiz(w)) || trocaria(livro, w, w)));
  writeFileSync(saida, JSON.stringify([...new Set(fica.map(raiz))].sort()));
  console.log(`parte ${i}: ${fica.length} de ${Math.ceil(olhar.length / n)}`);
}
