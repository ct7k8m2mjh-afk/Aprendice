/**
 * A aba Simulados no mapa (pedido do Aaron, 24/12/2026, da proposta "Simulados no mapa"): o aluno acha a prova pelo
 * mapa do Brasil. Toca no estado, o mapa chega mais perto; toca no ponto, aparece a prova, com o ano e o botão de
 * começar. Aqui ficam as regras, sem tela: onde cada instituição fica, como os pontos se juntam, o que a busca acha,
 * a câmera de cada nível e para onde cada botão leva. Só lê o que o aluno já tem salvo; nada muda nos dados dele.
 * Rodadas 30, 38 e 39 da proposta (aprovadas pelo Aaron, 27 a 29/12/2026): a busca acha a sigla escrita junto e o ano,
 * o estado sem prova responde com a frase do mapa, e o painel "Estados com prova" lista os estados por região.
 *
 * Referências de comportamento vistas no 21st.dev (só a ideia de avançar com zoom a cada toque e de um voltar no
 * próprio painel; nenhum código): "Map Lens Destinations" (systra-tools), "Region Picker" (lumesec) e "Expand Map"
 * (jatin-yadav05).
 */
import type { IndiceProva } from '../dados/provasCompletas';
import type { ProvaCatalogo } from '../dados/provas';
import type { MapaBrasil } from '../dados/mapaBrasil';
import type { MateriaId } from '../dados/tipos';
import type { SimuladoAndamento, SimuladoFeito } from '../estado/tipos';
import { ORDEM_MENU, nomeMateria } from '../dados/materias';
import { materiaDaArea } from '../dados/provasCompletas';
import { ORDEM_PARTES, PARTES_ENEM, temPartes, tituloDaBarra, type ParteEnem } from './simulados';
import { acaoDaParte, andamentoDaEdicao, comRomanos, horasMinutos, questoesDaParte, sidDaParte, situacaoDaProva, tempoDaProva } from './simuladoConvite';
import { chaveAndamento } from './simuladosAndamento';

/** Os dois atalhos para as páginas do catálogo, que a proposta do mapa não tinha: "Sobre a prova" (/provas/<id>), no
 *  cartão da prova, e "Todas as N faculdades" (/provas), embaixo do mapa. Ligados, pequenos, para essas páginas não
 *  ficarem sem entrada (resposta do Aaron, 24/12/2026). Uma constante só liga e desliga os dois. */
export const LINKS_DO_CATALOGO: boolean = true;

/* ---------- regiões, cidades e sedes ---------- */
export type Regiao = 'N' | 'NE' | 'CO' | 'SE' | 'S';
export const REGIAO_DA_UF: Record<string, Regiao> = {};
for (const [r, us] of Object.entries({ N: 'AC AM AP PA RO RR TO', NE: 'AL BA CE MA PB PE PI RN SE', CO: 'DF GO MS MT', SE: 'ES MG RJ SP', S: 'PR RS SC' }))
  for (const u of us.split(' ')) REGIAO_DA_UF[u] = r as Regiao;
/** as regiões na ordem em que aparecem no painel "Estados com prova" */
export const REGIOES: { id: Regiao; nome: string }[] = [{ id: 'N', nome: 'Norte' }, { id: 'NE', nome: 'Nordeste' }, { id: 'CO', nome: 'Centro-Oeste' }, { id: 'SE', nome: 'Sudeste' }, { id: 'S', nome: 'Sul' }];
/** cada região do país leva um tom de uma cor de matéria do site (as mesmas dos botões de "Simulado por conteúdo") */
export const MATERIA_DA_REGIAO: Record<Regiao, MateriaId> = { N: 'bio', NE: 'fis', CO: 'fs', SE: 'mat', S: 'por' };

/** onde fica cada cidade: latitude e longitude, em graus */
export const CIDADES: Record<string, [number, number]> = {
  'São Paulo': [-23.55, -46.63], 'Marília': [-22.21, -49.95], 'São José do Rio Preto': [-20.82, -49.38], 'Assis': [-22.66, -50.42], 'Santo André': [-23.66, -46.53],
  'Jundiaí': [-23.19, -46.88], 'São José dos Campos': [-23.18, -45.88], 'Campinas': [-22.91, -47.06], 'Sorocaba': [-23.5, -47.46], 'Curitiba': [-25.43, -49.27], 'Londrina': [-23.31, -51.16],
  'Guarapuava': [-25.39, -51.46], 'Paranavaí': [-23.08, -52.46], 'Cascavel': [-24.96, -53.46], 'Belo Horizonte': [-19.92, -43.94], 'Betim': [-19.97, -44.2], 'Juiz de Fora': [-21.76, -43.35],
  'Uberlândia': [-18.92, -48.28], 'Montes Claros': [-16.73, -43.86], 'Rio de Janeiro': [-22.91, -43.21], 'Fortaleza': [-3.73, -38.53], 'Crato': [-7.23, -39.41], 'Sobral': [-3.69, -40.35],
  'Palmas': [-10.18, -48.33], 'Gurupi': [-11.73, -49.07], 'Florianópolis': [-27.6, -48.55], 'Porto Alegre': [-30.03, -51.23], 'Santa Maria': [-29.68, -53.81], 'Manaus': [-3.12, -60.02],
  'Boa Vista': [2.82, -60.67], 'Vitória': [-20.32, -40.34], 'Itumbiara': [-18.42, -49.22], 'São Luís': [-2.53, -44.3], 'Cáceres': [-16.07, -57.68], 'Recife': [-8.05, -34.88],
};
/** quando o catálogo não traz uma cidade só (instituição com vários campi), o ponto fica na cidade da sede; a chave é
 *  o id do catálogo */
export const SEDE: Record<string, string> = {
  einstein: 'São Paulo', fatec: 'São Paulo', saocamilo: 'São Paulo', unesp: 'São Paulo', unifesp: 'São Paulo', unespar: 'Paranavaí', unioeste: 'Cascavel', utfpr: 'Curitiba',
  cederj: 'Rio de Janeiro', uece: 'Fortaleza', unitins: 'Palmas', acafe: 'Florianópolis', uea: 'Manaus', ufam: 'Manaus', uema: 'São Luís', unemat: 'Cáceres', upe: 'Recife', pucminas: 'Betim',
};
/** o nome por extenso quando o do catálogo é o de quem aplica, não o da prova */
const NOME_CERTO: Record<string, string> = { enem: 'Exame Nacional do Ensino Médio' };

/** latitude e longitude para as unidades do desenho do mapa */
export function projeta(mapa: Pick<MapaBrasil, 'lon0' | 'lat0' | 'k' | 'cos'>, [lat, lon]: [number, number]): [number, number] {
  return [(lon - mapa.lon0) * mapa.cos * mapa.k, (mapa.lat0 - lat) * mapa.k];
}

const semAcento = (t: string) => String(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
/** as palavras de um texto, sem acento e em minúsculas */
export const pedacos = (t: string) => semAcento(t).split(/[^a-z0-9]+/).filter(Boolean);
export const quantosVestibulares = (n: number) => `${n} ${n === 1 ? 'vestibular' : 'vestibulares'}`;
const NB = '\u00a0';
/** "5 h 30" sem quebrar a linha entre o número e a unidade */
const semQuebra = (t: string) => t.replace(/ /g, NB);

/* ---------- as instituições ---------- */
export interface Instituicao {
  /** id do catálogo ("fuvest") */
  id: string;
  /** como a prova é chamada ("Fuvest") */
  sigla: string;
  /** nome por extenso ("Universidade de São Paulo") */
  nome: string;
  uf: string | null;
  /** a cidade do ponto no mapa (a do catálogo, ou a da sede); null na prova nacional */
  lugar: string | null;
  /** nome do estado; vazio na prova nacional */
  estado: string;
  /** o que vai escrito embaixo do nome: "São Paulo, SP", o estado ou "Brasil inteiro" */
  onde: string;
  /** por onde a busca acha: sigla, nome, cidade, UF, estado, a sigla da instituição ("USP") e a sigla escrita junto ("pucsp") */
  palavras: string[];
  /** os nomes que são a própria prova, escritos junto: a sigla ("pucsp") e a sigla com o estado por extenso ("pucsaopaulo") */
  iguais: string[];
  /** o ponto no desenho do mapa */
  xy: [number, number] | null;
  /** anos com prova, do mais novo ao mais antigo */
  anos: string[];
  /** as provas, do ano mais novo ao mais antigo; no mesmo ano, I antes de II */
  eds: IndiceProva[];
  /** posição entre as provas-alvo do aluno; -1 quando não é uma delas */
  alvo: number;
}

/**
 * As instituições com prova completa no site (índice das provas), com o lugar de cada uma no mapa (catálogo). Prova sem
 * estado no catálogo é nacional (ENEM). Uma instituição nova, de cidade ainda sem coordenada, fica no ponto do estado
 * dela até a cidade entrar em CIDADES (o teste de logica avisa).
 */
export function montaInstituicoes(indice: IndiceProva[], catalogo: Pick<ProvaCatalogo, 'id' | 'instituicao' | 'sigla' | 'uf' | 'cidade'>[], mapa: MapaBrasil, alvos: string[] = []): Instituicao[] {
  const porId = new Map<string, IndiceProva[]>();
  for (const ed of indice) { const l = porId.get(ed.catalogoId) || []; l.push(ed); porId.set(ed.catalogoId, l); }
  const lista: Instituicao[] = [];
  for (const [id, provas] of porId) {
    const c = catalogo.find((x) => x.id === id);
    const eds = comRomanos(provas).map((x) => x.ed);
    const sigla = eds[0].escola;
    const nome = NOME_CERTO[id] || c?.instituicao || sigla;
    const uf = c?.uf && mapa.uf[c.uf] ? c.uf : null;
    const cidade = c?.cidade || null;
    const estado = uf ? mapa.uf[uf].n : '';
    const lugar = !uf ? null : cidade && CIDADES[cidade] ? cidade : SEDE[id] && CIDADES[SEDE[id]] ? SEDE[id] : cidade || estado;
    const onde = !uf ? 'Brasil inteiro' : cidade ? `${cidade}, ${uf}` : estado;
    const xy = !uf || !lugar ? null : CIDADES[lugar] ? projeta(mapa, CIDADES[lugar]) : mapa.uf[uf].c;
    const daSigla = pedacos(sigla);
    // a sigla escrita junto ("pucsp", "pucrio") também é uma palavra da prova
    const palavras = pedacos([sigla, nome, cidade, uf, estado, c?.sigla].filter(Boolean).join(' ')).concat(daSigla.length > 1 ? [daSigla.join('')] : []);
    // "PUC-SP" e "PUC São Paulo" são a mesma prova: quem digita o nome dela vê essa prova primeiro
    const iguais = [daSigla.join('')];
    if (uf && daSigla.length > 1 && daSigla[daSigla.length - 1] === uf.toLowerCase()) iguais.push(daSigla.slice(0, -1).join('') + pedacos(estado).join(''));
    lista.push({ id, sigla, nome, uf, lugar, estado, onde, palavras, iguais, xy, anos: [...new Set(eds.map((e) => e.ano))], eds, alvo: alvos.indexOf(id) });
  }
  return lista.sort((a, b) => a.sigla.localeCompare(b.sigla, 'pt'));
}

/** as instituições de cada estado (a prova nacional fica de fora) */
export function porEstado(lista: Instituicao[]): Record<string, Instituicao[]> {
  const r: Record<string, Instituicao[]> = {};
  for (const o of lista) if (o.uf) (r[o.uf] = r[o.uf] || []).push(o);
  return r;
}

export interface EstadosComProva {
  /** as regiões que têm algum estado com prova, na ordem de REGIOES; os estados em ordem alfabética da sigla */
  regioes: { id: Regiao; nome: string; ufs: { uf: string; nome: string; n: number }[] }[];
  /** quantos vestibulares têm estado (a prova nacional fica de fora) */
  vestibulares: number;
  estados: number;
  /** "56 vestibulares em 15 estados" */
  resumo: string;
}
/** O painel "Estados com prova" (rodada 39): os estados com prova no site, por região. A ordem alfabética dentro da
 *  região é a que o aluno prevê sem ver o número. Tudo sai do catálogo de verdade. */
export function estadosComProva(lista: Instituicao[]): EstadosComProva {
  const doUf = porEstado(lista);
  const regioes = REGIOES.map((r) => ({
    ...r, ufs: Object.keys(doUf).filter((u) => REGIAO_DA_UF[u] === r.id).sort((a, b) => a.localeCompare(b, 'pt')).map((u) => ({ uf: u, nome: doUf[u][0].estado, n: doUf[u].length })),
  })).filter((r) => r.ufs.length);
  const estados = Object.keys(doUf).length, vestibulares = lista.filter((o) => o.uf).length;
  return { regioes, vestibulares, estados, resumo: `${quantosVestibulares(vestibulares)} em ${estados} ${estados === 1 ? 'estado' : 'estados'}` };
}

/** Os atalhos do cartão: as provas-alvo do aluno que têm prova no site, na ordem dele; sem nenhuma, a prova nacional
 *  (a prova de todo mundo, como no convite antigo e no Início). `suas` diz qual dos dois casos é. */
export function atalhosDoAluno(lista: Instituicao[]): { suas: boolean; provas: Instituicao[] } {
  const suas = lista.filter((o) => o.alvo >= 0).sort((a, b) => a.alvo - b.alvo);
  if (suas.length) return { suas: true, provas: suas };
  return { suas: false, provas: lista.filter((o) => !o.uf).slice(0, 1) };
}
/** O rótulo em cima dos atalhos: "Suas provas" só para quem escolheu provas-alvo; quem ainda não escolheu vê a prova
 *  nacional com o nome que ela tem (rodada 39: o aluno novo não vê "Suas provas"). */
export function rotuloDosAtalhos(a: { suas: boolean; provas: Pick<Instituicao, 'uf'>[] }): string {
  /* o cadastro já deixa o ENEM marcado: quem só tem a prova nacional vê o nome que ela tem, e não "Sua prova" */
  if (!a.suas || a.provas.every((o) => !o.uf)) return 'Prova nacional';
  return a.provas.length > 1 ? 'Suas provas' : 'Sua prova';
}

/* ---------- o nome de cada prova de um ano ---------- */
/** nome da edição sem o ano ("Verão", "1º semestre", "Medicina") */
export function faseCurta(ed: Pick<IndiceProva, 'fase'>): string {
  let f = (ed.fase || '').trim();
  f = f.replace(/^PSU [\d./]+\s*\((\w+)\/(\d{4})\)/, 'PSU de $1/$2');
  if (/ver[aã]o|inverno/i.test(f)) f = f.replace(/\s*\d{4}[./]\d\b/, '');
  f = f.replace(/(\d)\/\d{4}\b/g, '$1').replace(/\b(\d{4})[./](\d)(?![\d/])/g, (_m, _a, n) => n + 'º semestre').replace(/(^|[\s(])\d{4}(?=$|[\s,)–—])/g, '$1');
  f = f.replace(/^Vestibular\s+(?=\d)/, '').replace(/\(\s*\)/g, '').replace(/\s{2,}/g, ' ').replace(/\s+([,)])/g, '$1').replace(/^[\s–—\-·.,/]+|[\s–—\-·.,/]+$/g, '').replace(/\s[–—]\s/g, ', ');
  return f === 'Vestibular' ? '' : f.charAt(0).toUpperCase() + f.slice(1);
}
const maiuscula = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
/** os nomes das provas de um mesmo ano: sem "1ª fase" quando ainda assim cada uma fica com um nome só dela */
export function nomesDoAno(doAno: Pick<IndiceProva, 'fase'>[]): string[] {
  const cheios = doAno.map(faseCurta);
  const curtos = cheios.map((f) => maiuscula(f.replace(/\b\dª fase\b/gi, '').replace(/\s{2,}/g, ' ').replace(/^[\s,]+|[\s,]+$/g, '').replace(/\s+,/g, ',').replace(/,\s*,/g, ',')));
  const comNome = curtos.filter(Boolean);
  const unicos = new Set(comNome).size === comNome.length && curtos.length - comNome.length <= 1;
  return unicos ? curtos : cheios;
}
export const ROMANOS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];

/* ---------- a prova escolhida no cartão ---------- */
/** o que o aluno trocou no cartão de uma instituição */
export interface EscolhaSalva { ano?: string; ed?: string; parte?: ParteEnem }
type Feito = Pick<SimuladoFeito, 'sid' | 'ts' | 'acertos' | 'total'>;
export interface ParteDoCartao { id: ParteEnem; nome: string; q: number; tempo: string }
export interface Escolha {
  inst: Instituicao;
  ano: string;
  ed: IndiceProva;
  /** as provas do ano escolhido */
  doAno: IndiceProva[];
  /** o nome de cada prova do ano (vazio quando o ano tem uma só) */
  nomes: string[];
  /** as partes do ENEM; null nas outras provas */
  partes: ParteDoCartao[] | null;
  parte: ParteEnem | null;
  q: number;
  tempo: string;
  /** sid do simulado desta escolha: "prova:<id>" ou "prova:<id>:d1" */
  sid: string;
  titulo: string;
  /** "1º dia", "Verão", "prova II"; vazio quando o ano tem uma prova só */
  detalhe: string;
  acao: 'continuar' | 'refazer' | 'comecar';
  /** o simulado parado desta escolha, quando a ação é continuar */
  parado: SimuladoAndamento | null;
}

/**
 * O que o cartão da instituição mostra: o ano (o mais novo, até o aluno trocar), a prova do ano e, no ENEM, a parte.
 * Sem escolha do aluno, a prova e a parte são as que ele deixou pela metade; no ENEM com um dia entregue, o dia que
 * falta. As regras de continuar, refazer e começar são as do convite (logica/simuladoConvite).
 */
export function escolhaDe(inst: Instituicao, salva: EscolhaSalva | undefined, feitos: Feito[], andamentos: SimuladoAndamento[]): Escolha {
  const s = salva || {};
  const ano = s.ano && inst.anos.includes(s.ano) ? s.ano : inst.anos[0];
  const doAno = inst.eds.filter((e) => e.ano === ano);
  const ed = doAno.find((x) => x.id === s.ed) || doAno.find((x) => !!andamentoDaEdicao(x, andamentos)) || doAno[0];
  const sit = situacaoDaProva(ed, feitos);
  const titulo = `${inst.sigla} ${ano}`;
  if (temPartes(ed)) {
    const partes: ParteDoCartao[] = ORDEM_PARTES.map((pt) => ({ id: pt, nome: pt === 'inteira' ? PARTES_ENEM[pt].nome : PARTES_ENEM[pt].dia, q: questoesDaParte(ed, pt), tempo: semQuebra(PARTES_ENEM[pt].tempo) }));
    const falta: ParteEnem | null = sit.estado === 'parcial' ? (sit.dias.includes('d1') ? 'd2' : 'd1') : null;
    const parte = s.parte || andamentoDaEdicao(ed, andamentos)?.parte || falta || 'd1';
    const p = partes.find((x) => x.id === parte) || partes[0];
    const sid = sidDaParte(ed, parte);
    const acao = acaoDaParte(ed, parte, sit, andamentos);
    return { inst, ano, ed, doAno, nomes: [], partes, parte, q: p.q, tempo: p.tempo, sid, titulo, detalhe: p.nome, acao, parado: acao === 'continuar' ? andamentos.find((x) => x.sid === sid) || null : null };
  }
  const nomes = doAno.length > 1 ? nomesDoAno(doAno) : [];
  const i = doAno.indexOf(ed);
  const sid = sidDaParte(ed, null);
  const acao = acaoDaParte(ed, null, sit, andamentos);
  return {
    inst, ano, ed, doAno, nomes, partes: null, parte: null, q: ed.questoes, tempo: semQuebra(horasMinutos(tempoDaProva(ed).seg)), sid, titulo,
    detalhe: doAno.length > 1 ? nomes[i] || `prova ${ROMANOS[i] || i + 1}` : '', acao, parado: acao === 'continuar' ? andamentos.find((x) => x.sid === sid) || null : null,
  };
}

/** a palavra do botão do cartão */
export function verboDoCartao(acao: Escolha['acao']): string {
  return acao === 'continuar' ? 'Continuar' : acao === 'refazer' ? 'Refazer' : 'Começar';
}
/** o que o leitor de tela ouve no botão: "Começar ENEM 2025, 1º dia" */
export function falaDoCartao(e: Pick<Escolha, 'acao' | 'titulo' | 'detalhe'>): string {
  return `${verboDoCartao(e.acao)} ${e.titulo}${e.detalhe ? ', ' + e.detalhe : ''}`;
}

/* ---------- para onde cada botão leva ---------- */
/** a tela de preparo do simulado de uma prova: /simulados/prova/<id>, com ?parte= no ENEM */
export function enderecoDaProva(id: string, parte: ParteEnem | null): string {
  return `/simulados/prova/${encodeURIComponent(id)}${parte ? `?parte=${parte}` : ''}`;
}
/** rota: é só ir. retoma: primeiro o simulado parado volta a ser o aberto (retomaSimulado com a chave), depois a rota. */
export type Destino = { tipo: 'rota'; para: string } | { tipo: 'retoma'; chave: string; para: string };
/** Começar e Refazer abrem a tela de preparo da prova; Continuar retoma direto o simulado parado, sem passar por ela */
export function destinoDoCartao(e: Pick<Escolha, 'ed' | 'parte' | 'parado'>): Destino {
  if (e.parado) return { tipo: 'retoma', chave: chaveAndamento(e.parado), para: '/simulado/agora' };
  return { tipo: 'rota', para: enderecoDaProva(e.ed.id, e.parte) };
}
/** abrir o mapa já numa prova e num ano (o Início manda para cá quando o ano tem mais de uma prova) */
export function enderecoNoMapa(catalogoId: string, ano?: string): string {
  return `/simulados?prova=${encodeURIComponent(catalogoId)}${ano ? `&ano=${encodeURIComponent(ano)}` : ''}`;
}
/** a escolha de conteúdos do simulado por conteúdo, já com a matéria e a quantidade */
export function enderecoDaEscolhaDeConteudo(m: MateriaId, n: number): string {
  return `/simulados?aba=conteudo&m=${m}&n=${n}`;
}
export const enderecoDeRefazer = (ts: number) => `/simulados/refazer/${ts}`;
export const enderecoDaCorrecao = (ts: number) => `/simulado/resultado/${ts}`;

/* ---------- os pontos do mapa ---------- */
export interface Grupo {
  /** as cidades juntas neste ponto */
  lugares: string[];
  membros: Instituicao[];
  x: number;
  y: number;
  /** a cidade com mais provas */
  principal: string;
  /** o que vai escrito no pino */
  rotulo: string;
  /** o nome no cartão e na trilha */
  texto: string;
  /** tamanho do rótulo, em pixels da tela */
  w: number;
  h: number;
  /** onde o rótulo fica em relação ao ponto: em cima, embaixo, à direita, à esquerda */
  pos: 'c' | 'b' | 'd' | 'e';
}
type Semente = Pick<Grupo, 'lugares' | 'membros' | 'x' | 'y'>;
/** a menor distância, em pixels, entre dois pontos antes de virarem um só */
const PERTO = 34;
export const chaveGrupo = (g: Pick<Grupo, 'membros'>) => g.membros.map((o) => o.id).join('|');
export const contem = (g: Pick<Grupo, 'membros'>, id: string) => g.membros.some((o) => o.id === id);

/**
 * Os pinos de um estado numa escala: cada cidade é um ponto com um rótulo ao lado. Pontos muito perto viram um só; o
 * rótulo procura lugar livre (em cima, embaixo, à direita, à esquerda) e, se não achar, o ponto se junta ao vizinho.
 */
export function agrupa(lista: Instituicao[], s: number): Grupo[] {
  const porLugar: Record<string, Semente> = {};
  for (const o of lista) {
    if (!o.lugar || !o.xy) continue;
    (porLugar[o.lugar] = porLugar[o.lugar] || { lugares: [o.lugar], membros: [], x: o.xy[0], y: o.xy[1] }).membros.push(o);
  }
  const tam: Record<string, number> = Object.fromEntries(Object.entries(porLugar).map(([k, g]) => [k, g.membros.length]));
  let gs: Semente[] = Object.values(porLugar);
  const junta = (a: Semente, b: Semente): Semente => {
    const na = a.membros.length, nb = b.membros.length;
    return { lugares: [...a.lugares, ...b.lugares], membros: [...a.membros, ...b.membros], x: (a.x * na + b.x * nb) / (na + nb), y: (a.y * na + b.y * nb) / (na + nb) };
  };
  const dist = (a: Semente, b: Semente) => Math.hypot(a.x - b.x, a.y - b.y) * s;
  const veste = (g: Semente): Grupo => {
    const n = g.membros.length;
    const principal = [...g.lugares].sort((a, b) => tam[b] - tam[a] || a.localeCompare(b, 'pt'))[0];
    const rotulo = n === 1 ? g.membros[0].sigla : principal;
    const texto = n === 1 ? g.membros[0].sigla : g.lugares.length > 1 ? `${principal} e região` : g.lugares[0];
    return { ...g, principal, rotulo, texto, w: 28 + rotulo.length * 8.8 + (n > 1 ? 28 : 0), h: 36, pos: 'c' };
  };
  for (;;) { // pontos muito perto
    let par: [Semente, Semente] | null = null, menor = PERTO;
    for (let i = 0; i < gs.length; i++) for (let j = i + 1; j < gs.length; j++) { const d = dist(gs[i], gs[j]); if (d < menor) { menor = d; par = [gs[i], gs[j]]; } }
    if (!par) break;
    const [a, b] = par;
    gs = gs.filter((g) => g !== a && g !== b).concat(junta(a, b));
  }
  let vestidos: Grupo[] = [];
  for (;;) { // lugar dos rótulos
    vestidos = gs.map(veste).sort((a, b) => b.membros.length - a.membros.length || a.y - b.y || a.x - b.x);
    const postos: { x: number; y: number; w: number; h: number }[] = [];
    let sobrou: Grupo | null = null;
    for (const g of vestidos) {
      const px = g.x * s, py = g.y * s;
      const cands: [Grupo['pos'], number, number][] = [['c', px - g.w / 2, py - 12 - g.h], ['b', px - g.w / 2, py + 12], ['d', px + 12, py - g.h / 2], ['e', px - 12 - g.w, py - g.h / 2]];
      const ok = cands.find(([, x, y]) => !postos.some((r) => x < r.x + r.w + 6 && r.x < x + g.w + 6 && y < r.y + r.h + 4 && r.y < y + g.h + 4)
        && !vestidos.some((o) => o !== g && o.x * s > x - 9 && o.x * s < x + g.w + 9 && o.y * s > y - 9 && o.y * s < y + g.h + 9));
      if (!ok) { sobrou = g; break; }
      g.pos = ok[0]; postos.push({ x: ok[1], y: ok[2], w: g.w, h: g.h });
    }
    if (!sobrou) break;
    if (vestidos.length === 1) { sobrou.pos = 'c'; break; }
    const quem = sobrou;
    const viz = vestidos.filter((o) => o !== quem).sort((a, b) => dist(a, quem) - dist(b, quem))[0];
    gs = vestidos.filter((g) => g !== quem && g !== viz).map<Semente>(({ lugares, membros, x, y }) => ({ lugares, membros, x, y })).concat(junta(quem, viz));
  }
  for (const g of vestidos) g.membros = [...g.membros].sort((a, b) => a.sigla.localeCompare(b.sigla, 'pt'));
  return vestidos.sort((a, b) => a.y - b.y || a.x - b.x);
}

/* ---------- a câmera ---------- */
/** escala (pixels por unidade do mapa) e o ponto do mapa que fica no meio da área livre */
export interface Camera { s: number; cx: number; cy: number }
/** o palco: largura, altura e a largura do cartão que fica por cima, à direita */
export interface Palco { W: number; H: number; cartao: number }
/** o mais perto que o mapa chega (pixels por unidade do mapa) */
export const S_MAX = 16;
/** A área livre do palco: fora do título (em cima), do cartão (à direita) e da dica (embaixo). No Brasil inteiro a
 *  placa do título é baixa (sem trilha), e o mapa pode ser maior. */
export function areaLivre(p: Palco, brasil = false): { x: number; y: number; w: number; h: number } {
  const cart = p.cartao + 20, topo = brasil ? 92 : 132, pe = brasil ? 56 : 72;
  return { x: 30, y: topo, w: Math.max(200, p.W - cart - 30 - 40), h: Math.max(200, p.H - topo - pe) };
}
/** o ponto da tela em que fica o centro da câmera: sempre o mesmo, para a câmera não pular quando a área livre muda de nível */
export function ancora(p: Palco): [number, number] { const l = areaLivre(p); return [l.x + l.w / 2, l.y + l.h / 2]; }
/** a câmera que põe a caixa b ([x0, y0, x1, y1], em unidades do mapa) inteira na área livre */
export function enquadra(b: [number, number, number, number], p: Palco, brasil = false, max = S_MAX): Camera {
  const l = areaLivre(p, brasil), [ax, ay] = ancora(p), bw = Math.max(b[2] - b[0], .001), bh = Math.max(b[3] - b[1], .001), e = Math.min(l.w / bw, l.h / bh, max);
  return { s: e, cx: (b[0] + b[2]) / 2 - (l.x + l.w / 2 - ax) / e, cy: (b[1] + b[3]) / 2 - (l.y + l.h / 2 - ay) / e };
}
export const camBrasil = (mapa: MapaBrasil, p: Palco): Camera => enquadra([0, 0, mapa.w, mapa.h], p, true);
export function camUf(mapa: MapaBrasil, uf: string, p: Palco): Camera {
  const b = mapa.uf[uf].b, fx = (b[2] - b[0]) * .06, fy = (b[3] - b[1]) * .06;
  return enquadra([b[0] - fx, b[1] - fy, b[2] + fx, b[3] + fy], p);
}
export function camZona(g: Pick<Grupo, 'membros'>, p: Palco): Camera {
  const pts = g.membros.map((o) => o.xy).filter((v): v is [number, number] => !!v);
  const xs = pts.map((v) => v[0]), ys = pts.map((v) => v[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), f = Math.max(x1 - x0, y1 - y0, 1.2) * .55;
  return enquadra([x0 - f, y0 - f, x1 + f, y1 + f], p);
}
/** o ponto do mapa na tela, para uma câmera */
export function naTela([x, y]: [number, number], c: Camera, p: Palco): [number, number] {
  const [ax, ay] = ancora(p);
  return [ax + (x - c.cx) * c.s, ay + (y - c.cy) * c.s];
}

/* ---------- os níveis do mapa ---------- */
/** uf: estado aberto; zona: grupo de cidades vizinhas em que o mapa chegou mais perto; lugar: cidade com mais de uma
 *  prova (a lista aparece no cartão); prova: a instituição escolhida (id do catálogo) */
export interface Nivel { uf: string | null; zona: Grupo | null; lugar: Grupo | null; prova: string | null }
export const BRASIL: Nivel = { uf: null, zona: null, lugar: null, prova: null };
export function camDoNivel(n: Pick<Nivel, 'uf' | 'zona'>, mapa: MapaBrasil, p: Palco): Camera {
  return n.zona ? camZona(n.zona, p) : n.uf ? camUf(mapa, n.uf, p) : camBrasil(mapa, p);
}
/** chegar mais perto separa os pontos deste grupo? */
export function separa(g: Grupo, doEstado: Instituicao[], p: Palco): boolean {
  const perto = agrupa(doEstado, camZona(g, p).s).find((x) => contem(x, g.membros[0].id));
  return !!perto && perto.membros.length < g.membros.length;
}
/** Toque num pino: uma prova só abre a prova; cidades vizinhas, o mapa chega mais perto; uma cidade com várias provas,
 *  a lista vai para o cartão. */
export function nivelDoToque(atual: Nivel, g: Grupo, doEstado: Instituicao[], p: Palco): Nivel {
  if (g.membros.length === 1) return { ...atual, prova: g.membros[0].id, lugar: null };
  if (g.lugares.length > 1 && separa(g, doEstado, p)) return { ...atual, zona: g, lugar: null, prova: null };
  return { ...atual, lugar: g, prova: null };
}
/** Vai direto a uma prova (atalho, busca, lista da cidade ou endereço): o mapa desce até a cidade dela. `soCidade`:
 *  veio pela cidade, o cartão mostra a lista dela. */
export function nivelDaProva(o: Instituicao, doEstado: Instituicao[], mapa: MapaBrasil, p: Palco, soCidade = false): Nivel {
  if (!o.uf) return { uf: null, zona: null, lugar: null, prova: o.id };
  const n: Nivel = { uf: o.uf, zona: null, lugar: null, prova: o.id };
  const primeiro = agrupa(doEstado, camUf(mapa, o.uf, p).s).find((x) => contem(x, o.id));
  if (!primeiro) return n;
  let g: Grupo = primeiro;
  for (let i = 0; i < 3 && g.lugares.length > 1; i++) { // desce até a cidade dela
    const perto: Grupo | undefined = agrupa(doEstado, camZona(g, p).s).find((x) => contem(x, o.id));
    if (!perto || perto.membros.length >= g.membros.length) break;
    n.zona = g; g = perto;
  }
  if (g.membros.length > 1) n.lugar = g;
  if (soCidade && n.lugar) n.prova = null;
  return n;
}
/** um nível para trás: da prova para a lista ou o estado, da lista para o estado, da região para o estado, do estado
 *  para o Brasil; null quando já está no Brasil inteiro */
export function nivelDeVolta(n: Nivel): Nivel | null {
  if (n.prova) return { ...n, prova: null };
  if (n.lugar) return { ...n, lugar: null };
  if (n.zona) return { ...n, zona: null };
  if (n.uf) return { ...n, uf: null };
  return null;
}
/** No degrau da região o cartão já mostra o estado inteiro: a seta do cartão pula esse degrau, para todo toque mudar o
 *  cartão. */
export const naRegiao = (n: Nivel, busca: string) => !!(n.zona && !n.lugar && !n.prova && !busca);
/** a trilha: Brasil › estado › cidade ou região › prova */
export function trilhaDoNivel(n: Nivel, mapa: MapaBrasil, lista: Instituicao[]): { k: 'br' | 'uf' | 'zona' | 'lugar' | 'prova'; t: string }[] {
  const itens: { k: 'br' | 'uf' | 'zona' | 'lugar' | 'prova'; t: string }[] = [{ k: 'br', t: 'Brasil' }];
  const estado = n.uf ? mapa.uf[n.uf].n : '';
  if (n.uf) itens.push({ k: 'uf', t: estado });
  // um degrau só entre o estado e a prova: a cidade (se a lista dela está aberta) ou a região
  if (n.lugar) itens.push({ k: 'lugar', t: n.lugar.texto === estado ? `${n.lugar.texto} (cidade)` : n.lugar.texto });
  else if (n.zona) itens.push({ k: 'zona', t: n.zona.texto });
  const o = n.prova ? lista.find((x) => x.id === n.prova) : null;
  if (o) itens.push({ k: 'prova', t: o.sigla });
  return itens;
}
/** para onde a seta do cartão volta ("Voltar para São Paulo") */
export function voltaPara(n: Nivel, busca: string, mapa: MapaBrasil, lista: Instituicao[]): string | null {
  if (naRegiao(n, busca)) return 'Brasil';
  const t = trilhaDoNivel(n, mapa, lista);
  return t.length > 1 ? t[t.length - 2].t : null;
}
const DE: Record<string, string> = { AC: 'do', AP: 'do', AM: 'do', CE: 'do', DF: 'do', ES: 'do', MA: 'do', PA: 'do', PR: 'do', PI: 'do', RJ: 'do', RN: 'do', RS: 'do', TO: 'do', BA: 'da', PB: 'da' };
/** o recado do estado ainda sem prova no site ("do Acre", "da Bahia"; Mato Grosso e Mato Grosso do Sul levam "de") */
export const avisoSemProva = (uf: string, nome: string) => `Ainda não temos provas ${DE[uf] || 'de'} ${nome}.`;
/** a dica do pé do mapa: o que tocar agora */
export function dicaDoMapa(n: Nivel, nacional: boolean): string {
  if (nacional) return 'O ENEM vale no Brasil inteiro.';
  if (!n.uf) return 'Toque num estado para chegar mais perto.';
  return n.prova ? '' : n.lugar ? 'Escolha a prova na lista ao lado.' : 'Toque num ponto para ver a prova.';
}

/* ---------- a busca do cartão ---------- */
export type Sugestao =
  | { tipo: 'uf'; uf: string; t: string; s: string }
  | { tipo: 'cidade'; id: string; t: string; s: string }
  /** `ano`: o ano digitado junto ("enem 2024"); o toque abre a prova já nesse ano */
  | { tipo: 'prova'; id: string; t: string; s: string; sua: boolean; ano?: string };
/** quantas linhas a busca mostra; o resto vira "E mais N. Continue digitando." */
export const MAX_SUGESTOES = 7;
/** "dia", "fase" e o número da fase ("1", "2ª") não são nome de prova: sozinhos não acham nada, junto de um nome não atrapalham */
const ENFEITE = /^(dias?|fases?|\d{1,2}[ao]?)$/;
const ehAno = (t: string) => /^\d{4}$/.test(t);
/** a prova casa com o que foi digitado: cada pedaço é o começo de uma palavra dela ou um ano em que ela tem prova */
function casaComProva(o: Pick<Instituicao, 'palavras' | 'anos'>, ts: string[]): boolean {
  let achou = false;
  for (const t of ts) {
    if (o.palavras.some((p) => p.startsWith(t)) || (ehAno(t) && o.anos.includes(t))) { achou = true; continue; }
    if (!ENFEITE.test(t)) return false;
  }
  return achou;
}
/**
 * A busca por prova, cidade ou estado: cada palavra digitada tem de ser o começo de uma palavra do nome. Primeiro os
 * estados, depois as cidades com mais de uma prova, depois as provas (a de nome igual ao digitado na frente, depois a
 * do aluno, depois quem começa pelo que foi digitado na sigla). Um ano de 4 dígitos filtra as provas que têm esse ano.
 * null = nada digitado; linhas vazia = "não achamos".
 */
export function sugestoes(busca: string, lista: Instituicao[], mapa: MapaBrasil): { linhas: Sugestao[]; mais: number } | null {
  const ts = pedacos(busca);
  if (!ts.length) return null;
  const doUf = porEstado(lista);
  const ufs: Sugestao[] = Object.keys(doUf).filter((u) => ts.every((t) => pedacos(mapa.uf[u].n + ' ' + u).some((p) => p.startsWith(t))))
    .map((u) => ({ tipo: 'uf', uf: u, t: mapa.uf[u].n, s: `estado · ${quantosVestibulares(doUf[u].length)}` }));
  const cid: Record<string, Instituicao[]> = {};
  for (const o of lista) if (o.lugar) (cid[o.lugar + '|' + o.uf] = cid[o.lugar + '|' + o.uf] || []).push(o);
  const cs: Sugestao[] = Object.entries(cid).filter(([k, l]) => l.length > 1 && ts.every((t) => pedacos(k.split('|')[0]).some((p) => p.startsWith(t))))
    .map(([k, l]) => ({ tipo: 'cidade', id: l[0].id, t: k.split('|')[0], s: `cidade · ${quantosVestibulares(l.length)}` }));
  // o que foi digitado, junto, sem o ano e sem "dia"/"fase": para comparar com o nome da prova
  const junto = ts.filter((t) => !ehAno(t) && !ENFEITE.test(t)).join('');
  const ps = lista.filter((o) => casaComProva(o, ts))
    .map((o) => ({ tipo: 'prova' as const, id: o.id, t: o.sigla, s: o.onde, sua: o.alvo >= 0, igual: !!junto && o.iguais.includes(junto), ano: ts.find((t) => ehAno(t) && o.anos.includes(t)) }));
  ps.sort((a, b) => (Number(b.igual) - Number(a.igual)) || (Number(b.sua) - Number(a.sua)) || (Number(semAcento(b.t).startsWith(ts[0])) - Number(semAcento(a.t).startsWith(ts[0]))) || a.t.localeCompare(b.t, 'pt'));
  const todas: Sugestao[] = [...ufs, ...cs, ...ps.map(({ igual: _igual, ano, ...x }): Sugestao => (ano ? { ...x, ano } : x))];
  const linhas = todas.slice(0, MAX_SUGESTOES);
  return { linhas, mais: todas.length - linhas.length };
}
/** A busca por um estado que ainda não tem prova responde com a mesma frase do toque no mapa ("Ainda não temos provas
 *  da Bahia."); vazio quando o que foi digitado não aponta um só desses estados. */
export function avisoDaBusca(busca: string, lista: Instituicao[], mapa: MapaBrasil): string {
  const ts = pedacos(busca);
  if (!ts.length) return '';
  const doUf = porEstado(lista);
  const us = Object.keys(mapa.uf).filter((u) => !doUf[u] && ts.every((t) => pedacos(mapa.uf[u].n + ' ' + u).some((p) => p.startsWith(t))));
  // "Pará" também é o começo de "Paraíba": o nome escrito inteiro (ou a sigla) vale por ele mesmo
  const exato = us.filter((u) => pedacos(mapa.uf[u].n).join(' ') === ts.join(' ') || u.toLowerCase() === ts.join(' '));
  const u = us.length === 1 ? us[0] : exato.length === 1 ? exato[0] : '';
  return u ? avisoSemProva(u, mapa.uf[u].n) : '';
}

/* ---------- "Seus simulados" e "Meus resultados" ---------- */
const REFAZER = '|refazer:';
const PREFIXO_REFAZER = 'Refazer erradas · ';
/** o nome curto de um simulado: sem "Refazer erradas · " e sem o dia do ENEM (os dois aparecem ao lado) */
function nomeCurto(s: { sid: string; titulo: string }): string {
  let t = tituloDaBarra(s);
  if (t.startsWith(PREFIXO_REFAZER)) t = t.slice(PREFIXO_REFAZER.length);
  return t.replace(/ · [12]º dia$/, '');
}
/** de que tipo é o simulado: prova inteira, um dia do ENEM, por conteúdo ou as erradas refeitas */
export function tipoDoSimulado(sid: string): string {
  if (sid.includes(REFAZER)) return 'Erradas refeitas';
  const base = sid.split(REFAZER)[0];
  if (base.startsWith('conteudo:')) return 'Por conteúdo';
  const dia = /:(d[12])$/.exec(base);
  return dia ? PARTES_ENEM[dia[1] as 'd1' | 'd2'].dia : 'Prova inteira';
}

export interface LinhaSimulado {
  chave: string;
  nome: string;
  situacao: string;
  /** continuar: simulado parado; resultado: simulado entregue */
  acao: 'continuar' | 'resultado';
  /** chave do andamento (continuar) */
  andamento?: string;
  /** momento da entrega (resultado) */
  ts?: number;
}
/** A lista de "Seus simulados": primeiro os começados e não entregues (o aberto na frente), depois os entregues, do
 *  mais novo ao mais antigo. */
export function linhasDosSimulados(andamentos: SimuladoAndamento[], feitos: SimuladoFeito[]): LinhaSimulado[] {
  const linhas: LinhaSimulado[] = andamentos.map((s) => ({
    chave: 'and:' + chaveAndamento(s), nome: tituloDaBarra(s), situacao: `${Object.keys(s.resp || {}).length} de ${s.itens.length} respondidas`, acao: 'continuar', andamento: chaveAndamento(s),
  }));
  for (const f of [...feitos].sort((a, b) => b.ts - a.ts))
    linhas.push({ chave: 'res:' + f.ts, nome: tituloDaBarra(f), situacao: `${pctDe(f)}% de acertos`, acao: 'resultado', ts: f.ts });
  return linhas;
}

export const pctDe = (f: Pick<SimuladoFeito, 'acertos' | 'total'>) => (f.total > 0 ? Math.round((f.acertos / f.total) * 100) : 0);
const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
/** "18 dez" */
export function diaCurto(ts: number): string { const d = new Date(ts); return `${d.getDate()}${NB}${MESES[d.getMonth()]}`; }
/** "4 h 31 min", "52 min" */
export function tempoGasto(seg: number): string {
  const min = Math.max(0, Math.round(seg / 60)), h = Math.floor(min / 60), m = min % 60;
  if (!h) return seg > 0 && m === 0 ? `menos de 1${NB}min` : `${m}${NB}min`;
  return m ? `${h}${NB}h${NB}${String(m).padStart(2, '0')}${NB}min` : `${h}${NB}h`;
}

export interface Ingresso { ts: number; nome: string; tipo: string; dia: string; tempo: string; pct: number; melhor: boolean }
/** quantos resultados aparecem em "Meus resultados" */
export const MAX_INGRESSOS = 3;
/**
 * Os ingressos de "Meus resultados": os últimos simulados entregues, do mais novo ao mais antigo; a maior nota leva
 * "a melhor" (com mais de um; no empate, a mais nova). `subiu`: quantos pontos a nota subiu do mais antigo deles ao
 * mais novo (0 quando não subiu).
 */
export function ingressos(feitos: SimuladoFeito[], max = MAX_INGRESSOS): { lista: Ingresso[]; subiu: number } {
  const todos = [...feitos].sort((a, b) => b.ts - a.ts), tres = todos.slice(0, max);
  const top = Math.max(...tres.map(pctDe)), iTop = tres.findIndex((f) => pctDe(f) === top);
  const lista = tres.map((f, k) => ({ ts: f.ts, nome: nomeCurto(f), tipo: tipoDoSimulado(f.sid), dia: diaCurto(f.ts), tempo: tempoGasto(f.seg), pct: pctDe(f), melhor: tres.length > 1 && k === iTop }));
  // desde o primeiro simulado de todos, a mesma conta da pista do Início (logica/inicio.ts, resultadosDaPista)
  return { lista, subiu: todos.length > 1 ? Math.max(0, pctDe(todos[0]) - pctDe(todos[todos.length - 1])) : 0 };
}

export interface BarraResultado { chave: string; nome: string; m: MateriaId | null; certas: number; total: number; fraca: boolean }
/** matéria com menos questões que isto não entra na frase das mais fracas */
const MIN_FRACA = 4;
/**
 * Os acertos de um simulado entregue, em barras. Prova: por matéria, na ordem do menu (o que a prova não separa por
 * matéria fica na área dela, no fim). Simulado por conteúdo: por conteúdo, na cor da matéria. `fracas`: as duas com a
 * menor parte de acertos (com pelo menos 4 questões e algum erro); uma só quando há duas barras, nenhuma com uma só.
 */
export function barrasDoResultado(f: Pick<SimuladoFeito, 'sid' | 'itens' | 'porMateria' | 'porArea'>): { barras: BarraResultado[]; fracas: BarraResultado[]; porConteudo: boolean } {
  const base = f.sid.split(REFAZER)[0];
  const grupos = new Map<string, BarraResultado>();
  const soma = (chave: string, nome: string, m: MateriaId | null, certas: number, total: number) => {
    const g = grupos.get(chave) || { chave, nome, m, certas: 0, total: 0, fraca: false };
    g.certas += certas; g.total += total; grupos.set(chave, g);
  };
  if (base.startsWith('conteudo:')) {
    const m = (base.split(':')[1] || null) as MateriaId | null;
    const areas = f.porArea && Object.keys(f.porArea).length ? Object.entries(f.porArea) : null;
    if (areas) for (const [nome, p] of areas) soma('a:' + nome, nome, m, p.acertos, p.total);
    else for (const [mm, p] of Object.entries(f.porMateria) as [MateriaId, { acertos: number; total: number }][]) soma('m:' + mm, nomeMateria(mm), mm, p.acertos, p.total);
  } else if (f.itens.length) {
    for (const it of f.itens) {
      if (it.m) soma('m:' + it.m, nomeMateria(it.m), it.m, it.ok ? 1 : 0, 1);
      else soma('a:' + (it.a || 'Outras'), it.a || 'Outras', (it.a && materiaDaArea(it.a)) || null, it.ok ? 1 : 0, 1);
    }
  } else {
    for (const [nome, p] of Object.entries(f.porArea || {})) soma('a:' + nome, nome, materiaDaArea(nome) || null, p.acertos, p.total);
  }
  const ordem = (b: BarraResultado) => (b.chave.startsWith('m:') && b.m ? ORDEM_MENU.indexOf(b.m) + 1 || 50 : 99);
  const barras = [...grupos.values()].filter((b) => b.total > 0).sort((a, b) => ordem(a) - ordem(b));
  const fracas = barras.filter((b) => b.total >= MIN_FRACA && b.certas < b.total).sort((a, b) => a.certas / a.total - b.certas / b.total).slice(0, barras.length > 2 ? 2 : barras.length === 2 ? 1 : 0);
  for (const b of fracas) b.fraca = true;
  return { barras, fracas, porConteudo: base.startsWith('conteudo:') && barras.some((b) => b.chave.startsWith('a:')) };
}
