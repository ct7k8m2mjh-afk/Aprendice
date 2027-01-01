/**
 * "Ver em texto", embaixo do print (varredura de 22/12/2026). O texto vem da camada de texto do PDF da prova: serve para
 * ler e copiar, mas chega com a quebra de linha do caderno, o número da questão, sobras da página ("ENEM2024ENEM2024…")
 * e, quando há fração ou símbolo desenhado, com pedaço faltando. Os dados não mudam; muda o que aparece:
 * - o número some fora do simulado da prova inteira, como no print (dono, 07/12/2026);
 * - quebra no meio da frase vira espaço; palavra partida volta a ser uma só. Na dúvida (norte-americano, chamá-la) fica como na prova;
 * - texto que perdeu fração, potência, símbolo ou letra da figura não é oferecido (princípio 3): fica só o print, que está completo.
 */
const LETRA = 'a-zà-öø-ÿ';
/** O hífen é da palavra, não da quebra de linha: verbo + pronome e compostos. Na dúvida não junta: fica como está na prova.
 *  As listas saíram da leitura de todas as 26 mil quebras do banco (scripts/confere-ver-em-texto.ts mostra o que elas não cobrem). */
const PRONOME = /^(se|me|lhes?|l[oa]s?|[oa]s?|que|graduação|chave|american[oa]s?|brasileir[oa]s?|estar|sucedid[oa]s?|direita|esquerda|oeste|leste|feira|prima)$/;
const PREFIXO = /^(.|pós|pré|pró|bem|mal|norte|sul|centro|afro|anti|recém|latino|ibero|luso|anglo|franco|greco|judaico|vice|meia|meio|mato|grã|grão|micro|não|sócio|social|econômico|político|histórico|étnico|técnico|científico|artístico|físico|mítico|lírico|simbólico|linguístico|teórico|socrático|democrático|agrário|urbano|côncavo|arbóreo|alcalinos?|estados?|países|células?|cromátides|carbono|eu|íon|rh|cl|br|oh|cn|primeir[oa]|segund[oa]|terç[ao]|quart[ao]|quinta|sexta|guarda|porta|beija|cana|matérias?|cidades|palavra|água|obra|alto|baixo|ácido)$/;
const EX = /^(presidente|ministr|governador|prefeit|alun|marido|mulher|colônia|escrav|combatente|diretor|jogador|funcionári|mágico|namorad|tenentista)/;
const COMPOSTO = new RegExp('^(?:' + [
  'amarel[oa]-(?:alaranjad|clar|escur)', 'marrom-(?:clar|escur)', 'verdes?-(?:clar|escur)', 'claro-escuro', 'ar-condicionado', 'ação-reação', 'aldeído-cetona', 'americano-', 'auto-obs', 'autora?-personagem',
  'narrador(?:a|es)?-(?:personage|protagonist)', 'baixos-relevos', 'bate-fundos', 'cartões-postais', 'casa-camisa', 'cirúrgicas-perf', 'cobra-verde', 'compreensão-', 'conceitos-mestres', 'conselheiro-mor',
  'contra-(?:arg|ele)', 'creatina-fosfato', 'crônicas-', 'custo-benefício', 'córnea-', 'dipolo-dipolo', 'espaço-t', 'extra-ama', 'formas-objetos', 'fruto-tec', 'galinhas-verdes', 'galináceos-', 'gama-amino', 'gatos-pingados',
  'gavião-carr', 'geo-história', 'gesto-visual', 'glicólico-', 'hidróxi-', 'hipotálamo-', 'indo-austr', 'inseto-inseto', 'inter-(?:regiona|agência|relaç)', 'inverno-verão', 'know-how', 'lesa-humanidade', 'leste-', 'licença-', 'livre-(?:arbítrio|docência)',
  'lobo-', 'longas?-metrage', 'lulas?-gigante', 'magmático-', 'mais-trabalho', 'maneiro-pau', 'mapas?-múndi', 'marca-passo', 'maré-vermelha', 'massa-mola', 'meias-', 'meta-análise', 'metóxi-', 'mil-réis', 'mosca-branca', 'mão-cheia', 'nabo-', 'nacional-soc', 'neuro-hip', 'lontras-marinhas', 'patrão-empregado', 'português-carioca', 'sítio-espec', 'troca-troca',
  'norma-padrão', 'núcleo-', 'objeto-arte', 'onda-partícula', 'para-subst', 'pau-cravo', 'plano-conv', 'pombo-pass', 'prontos?-socorro', 'quebra-cabeça', 'raposas-', 'representativo-', 'rodas?-gigante', 'rã-touro', 'sapo-tan', 'sobre-exp',
  'sociais-virt', 'ses-membros', 'stico-', 'sociedade-natureza', 'solução-padrão', 'supra-', 'tanto-tanto', 'terc-', 'terceiro-', 'toca-discos', 'tsé-', 'ultra-nac', 'vaga-lume', 'vale-transp', 'varicela-', 'velame-', 'vestes-', 'vida-morte', 'vira-lata', 'zum-zum',
].join('|') + ')');
/** pronome que também é fim de palavra ("me-nos", "independentemen-te"): só depois de verbo ("baseando-nos", "abandonou-te") */
const VERBO_PRONOME = /(?:(?:ndo|ou|mo|ete)-nos|(?:ndo|ou|ei|igo)-te|(?:am|em)-n[oa]s?)$/;
const ENDERECO = /https?:|www\.|\.(com|org|gov|net|html?)\b/i;
/** pedaço de endereço da internet ou de composto comprido, sem "http" na mesma linha ("noticias/queimadas-na-" + "amazonia-…") */
const emEndereco = (fim: string, comeco: string) => /[/_\d]|\.\S/.test(fim) || /[-/_\d]|\.[^\s)"”]/.test(comeco);

/** Numeração das linhas do texto, na margem (5, 10, 15… de três em três ou uma a uma): sai. Tabela, eixo de gráfico e
 *  qualquer outra fila de números ficam: são dado da questão. Só nas matérias de leitura e só com a conta certinha. */
function semNumeracao(t: string, materia?: string, questao = 0, comNumero = false): string {
  if (!/^(por|ing|fs)$/.test(materia || '')) return t;
  const seguida = (n: number[]) => {
    const l = n[0] === 1 && n[1] === 5 ? n.slice(1) : n, passo = l[1] - l[0];
    return l.every((v, i) => i === 0 || v - l[i - 1] === passo)
      && ((passo === 5 && l[0] % 5 === 0 && l[0] > 0 && l.length >= 4) || (passo === 3 && l[0] % 3 === 0 && l[0] > 0 && l.length >= 5) || (passo === 1 && l.length >= 10));
  };
  return t.replace(/(?:^\d{1,3}\n+){4,}/gm, (b) => {
    const linhas = b.trim().split(/\n+/), n = linhas.map(Number), fim = n.length - 1;
    // o número da questão grudado no fim da fila ("80 / 85 / 90 / 2"): sai com ela, e só fica na prova inteira
    if (questao && n[fim] === questao && n[fim] < n[fim - 1] && seguida(n.slice(0, fim))) return comNumero ? linhas[fim] + '\n' : '';
    return seguida(n) ? '' : b;
  });
}

/** Linha justificada que o PDF entregou uma palavra por vez ("Só / que / a / partir / deste / ano"): quatro ou mais linhas
 *  seguidas de uma palavra só voltam a ser uma linha. Só quando é frase: tem palavra de ligação no meio, ou a linha de cima ou a
 *  de baixo, comprida, é a mesma frase. Lista em coluna ("into, / by, / from,", "fast / hard / good"), sigla e letra solta de
 *  figura ficam como estão. */
const LIGA = /^(?:[aoeàéy]|[ao]s|às?|aos?|d[aeo]s?|em|n[ao]s?|que|com|como|para|por|pel[ao]s?|um|uns|umas?|não|se|ou|the|of|to|and|in|is|are|that|for|on|with|by|an)$/;
const PALAVRA_SO = new RegExp(`^(?!\\(?(?:[A-E]|[a-e]|[IVX]{1,5})[).]$)\\S*[${LETRA}]\\S*$`, 'i');
/** letra minúscula sozinha que não é palavra é letra de figura ou de alternativa ("c / b / a / e / d", "j / p / p") */
const SOLTA = /^[b-df-hj-np-wz]$/;
/** começo de frase com artigo ou "É" em maiúscula: "A / filosofia / africana", "Os / vocábulos" */
const ABRE = /^(?:[AO]s?|É) [a-zà-ÿ]{3}/;
/** ponto final seguido de maiúscula e hífen no fim da palavra ficam na quebra (a regra do hífen decide depois) */
const cola = (a: string, b: string) => !/-$/.test(a) && !(/(?:[^\p{Lu}.]|\.\.)[.!?:][”"’)]?$/u.test(a) && /^[“"‘(]?\p{Lu}/u.test(b));
const mesmaFrase = (a: string, b: string) => cola(a, b) && new RegExp(`[${LETRA},]$`, 'i').test(a) && new RegExp(`^[${LETRA}]`).test(b)
  && !/^[a-e]\s?[).]/.test(b) && !ENDERECO.test(a) && !ENDERECO.test(b);
function semPalavraPorLinha(ls: string[]): string[] {
  const out: string[] = [], comprida = (x: string) => x.split(' ').length >= 4;
  for (let i = 0; i < ls.length; i++) {
    let j = i;
    while (j < ls.length && PALAVRA_SO.test(ls[j]) && !SOLTA.test(ls[j]) && !ENDERECO.test(ls[j])) j++;
    const p = ls.slice(i, j), cima = out[out.length - 1] || '', baixo = ls[j] || '', longas = p.filter((x) => x.replace(/[^\p{L}]/gu, '').length >= 5).length;
    const frase = p.length >= 4 && longas > 0 && p.filter((x) => /[,;]$/.test(x)).length <= p.length / 2
      && ((longas > 1 && (p.slice(1).some((x) => LIGA.test(x)) || ABRE.test(p[0] + ' ' + p[1]))) || (comprida(cima) && mesmaFrase(cima, p[0])) || (comprida(baixo) && mesmaFrase(p[p.length - 1], baixo)));
    if (!frase) { out.push(...ls.slice(i, Math.max(j, i + 1))); i = Math.max(j, i + 1) - 1; continue; }
    if (out.length && mesmaFrase(cima, p[0])) out[out.length - 1] += ' ' + p.shift(); else out.push(p.shift()!);
    // depois de um ponto final, o resto só é frase se tiver palavra de ligação, vírgula, pontuação no fim ou seguir na linha de
    // baixo: "estruturais." fecha o enunciado; "Pilus / Ribossomo / Cápsula", logo abaixo, são rótulos da figura
    const ehFrase = (f: string[]) => f.some((x) => LIGA.test(x) || /[,;]$/.test(x)) || (f.length > 1 && ABRE.test(f[0] + ' ' + f[1]))
      || /[.:!?”"’)-]$/.test(f[f.length - 1]) || mesmaFrase(f[f.length - 1], baixo);
    for (let k = 0, junta = true; k < p.length; k++) {
      if (junta && cola(out[out.length - 1], p[k])) { out[out.length - 1] += ' ' + p[k]; continue; }
      if (junta) junta = ehFrase(p.slice(k));
      out.push(p[k]);
    }
    if (j < ls.length && mesmaFrase(out[out.length - 1], baixo)) { out[out.length - 1] += ' ' + baixo; j++; }
    i = j - 1;
  }
  return out;
}

/** Sobras do caderno e da fonte do PDF (varredura de 31/12/2026, perto de 400 questões): a âncora "{67}" da Fuvest, o "AA" e o
 *  "10 / 27" da UEL, o "R A S C U N H O" do pé, o quadradinho lido como "V" ou "VI" antes de "Questão 46", as pernas das letras da
 *  linha cortada embaixo ("q q p ,") e as aspas que a fonte Symbol trocou ("―caimbé‖", "‗indústria cultural‘"). Só o par completo
 *  vira aspas: "―" sozinho pode ser o travessão da fala. */
function semSobrasDaPagina(t: string, comNumero: boolean, materia?: string): string {
  let r = t.replace(/^\{(\d{1,3})\}$\n?/gm, (_, n: string) => (comNumero ? n + '.\n' : ''))
    .replace(/^(?:AA|\d{1,2} \/ \d{2}|R A S C U N H O)$\n?/gm, '')
    .replace(/^VI? (?=Questão \d{1,3}$)/gm, '')
    .replace(/―([^―‖]*)‖/g, '“$1”').replace(/‗([^‗‘]*)‘/g, '‘$1’');
  if (!/^(mat|fis|qui)$/.test(materia || '')) r = r.replace(/\n[jpqçgy ,\n]{3,}$/, '');
  return r.replace(/\n{3,}/g, '\n\n').trim();
}

/** Número solto na última linha, depois do fim da questão (31/12/2026: a UERJ e a Fatec põem o número da questão no pé; a PUC
 *  Minas e a UEL deixam o da página). Sai só depois de frase ou de alternativa escrita: embaixo de outro número, de fração, de letra
 *  sem texto ("E)" / "5") ou de eixo de gráfico, fica. No simulado da prova inteira, o número do pé sobe para a primeira linha. */
function semNumeroNoPe(t: string, n: number, comNumero: boolean, materia?: string): string {
  const m = /^(mat|fis|qui)$/.test(materia || '') ? null : t.match(/^([\s\S]*\n)?([^\n]*\S[^\n]*)\n\s*(\d{1,3})$/);
  if (!m) return t;
  const corpo = (m[1] || '') + m[2], linha = m[2].trim();
  if (PEDE_NUMERO.test(corpo) || /^\(?[A-Ea-e]\s?[).]?$/.test(linha)) return t;
  if (n && Number(m[3]) === n) {
    if (/^[\d\s.,–-]+$/.test(linha)) return t;
    return comNumero && !new RegExp(`^(?:quest\\S*\\s*)?0*${n}(?!\\d)`, 'i').test(corpo) ? `${m[3]}.\n${corpo}` : corpo;
  }
  // número da página: só depois da última alternativa, escrita com palavra ou com algarismo romano
  const fim = corpo.slice(corpo.search(/^\(?[Dd]\s?[).]/m));
  return /^\(?[Dd]\s?[).]/.test(fim) && fim.length < 900 && /(?:\p{L}{3,}|\b[IVX]+(?:-[A-E])?)[)"”]?[.;]?$/u.test(linha) ? corpo : t;
}

/** a frase de cima pede um número ("responda às questões 13 e" / "14.", "para responder a QUESTÃO" / "21."): ele fica */
const PEDE_NUMERO = /(?:^|[\s(])(?:e|a|ao|à|às|and|to|de|n[º°o]\.?|quest(?:ão|ões|oes|ao)|questions?|itens|item|textos?)$/i;

export function textoDoPrint(bruto: string, { numero, comNumero = false, materia }: { numero?: string | number; comNumero?: boolean; materia?: string } = {}): string {
  let t = bruto.replace(/\r/g, '').replace(/[\u000e\u0010]/g, '–').replace(/[\u0000-\u0008\u000b\u000c\u000f\u0011-\u001f\u0080-\u009f]/g, ' ')   // travessão e marcas invisíveis da prova
    .replace(/[ \t\u00a0]+/g, ' ').replace(/ ?\n ?/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
  t = t.replace(/^.*?([A-Z]{3,}\s?\d{4})(?:\s?\1){2,}.*$/gm, '').trim();   // marca d'água da página
  const n = Number(String(numero ?? '').match(/\d+/)?.[0]) || 0;
  t = semNumeroNoPe(semSobrasDaPagina(t, comNumero, materia), n, comNumero, materia);
  t = semNumeracao(t, materia, n, comNumero)
    .replace(/(^|[^-\wà-ÿ])([a-zà-ÿ]*f[il]) (?=[a-zà-ÿ]{2})/gi, (m, a: string, b: string) => (/^(?:wifi|bfi|safi|molefi|sci-?fi|hi-?fi)$/i.test(b) ? m : a + b))   // "confi ssão"
    .replace(/(?<!\bm)([aiu]çã) o(?![a-zà-ÿ])/g, '$1o');                           // "consolidaçã o"
  if (!comNumero) t = semNumeroDaQuestao(t, n);
  const verso = materia === 'por' || materia === 'ing', minimo = verso ? 60 : 30;
  const ls = semPalavraPorLinha(t.split('\n'));
  let out = ls[0] || '';
  for (let i = 1; i < ls.length; i++) {
    const a = ls[i - 1], b = ls[i];
    // o pedaço que já tem hífen antes ("mestre-de-", "técnico-científico-") ou que está num endereço não junta
    const partida = a.match(new RegExp(`(?:^|[^-${LETRA}])([${LETRA}]+)-$`, 'i')), resto = b.match(new RegExp(`^([${LETRA}]+)`));
    if (partida && resto && materia !== 'ing' && !ENDERECO.test(a) && !ENDERECO.test(b) && !emEndereco(a.split(' ').pop() || '', b.split(' ')[0])) {
      const p = partida[1].toLowerCase(), par = p + '-' + resto[1];
      if (!PRONOME.test(resto[1]) && !PREFIXO.test(p) && !COMPOSTO.test(par) && !VERBO_PRONOME.test(par) && !(p === 'ex' && EX.test(resto[1]))) { out = out.slice(0, -1) + b; continue; }
    }
    // letra da alternativa sozinha na linha: "(A)" e, embaixo, o texto dela
    if (/^\(?[A-Ea-e]\s?[).]( \()?$/.test(a) && b && !/^\(?[A-Ea-e]\s?[).]/.test(b)) { out += ' ' + b; ls[i] = b === '(' ? a + ' (' : b; continue; }
    // linha justificada que o PDF entregou uma palavra por vez
    const solta = !verso && new RegExp(`^[${LETRA}]+,?$`, 'i').test(a) && new RegExp(`^[${LETRA}]`).test(b) && !/^[a-e]\s?[).]/.test(b);
    const segue = solta || a.length >= minimo && new RegExp(`[${LETRA},]$`).test(a) && new RegExp(`^[${LETRA}]`).test(b) && !/^[a-e]\s?[).]/.test(b) && !ENDERECO.test(a);
    out += (segue ? ' ' : '\n') + b;
  }
  return out;
}

/** O número da questão some fora do simulado da prova inteira (dono, 07/12/2026). Tira só o que é número de questão: a linha
 *  "QUESTÃO 12", o "12." ou "12)" que abre o texto e, quando ele não abre (texto de apoio antes), o número igual ao da questão
 *  no começo de uma linha seguida de frase. Dado do enunciado igual ao número ("raio / 7.") fica. */
export function semNumeroDaQuestao(texto: string, n: number): string {
  // "questão" em qualquer caixa, mas a frase que vem depois do número tem de começar com maiúscula, aspas ou parêntese
  const QUESTAO = '[Qq][Uu][Ee][Ss][Tt][ÃãAaIi][Oo][Nn]?\\s*(?:[Nn][º°o]\\.?)?\\s*', FRASE = '["“‘(\\[A-ZÀ-Ú]';
  const pedido = (t: string, onde: number) => PEDE_NUMERO.test(t.slice(0, onde).trimEnd());
  let t = texto, tirou = false;
  t = t.replace(new RegExp(`^(?:${QUESTAO}\\d{1,3}|\\d{1,3}ª ${QUESTAO.replace(/\\s\*$/, '')})[ ]*[.:)–-]?[ ]*$\\n?`, 'gm'), (m, onde: number, tudo: string) => {
    if (pedido(tudo, onde)) return m;
    tirou = true; return '';
  });
  if (n) {
    t = t.replace(new RegExp(`^0*${n}[ ]*(?:[.)–:-](?=\\s|${FRASE})\\s*|\\n\\s*(?=(?:[–—-][ ]?)?${FRASE}))`, 'm'), (m, onde: number, tudo: string) => {
      if (onde && (tirou || onde >= 200 || pedido(tudo, onde))) return m;
      tirou = true; return '';
    });
    // "Questão 20. No contexto…", no começo ou depois do texto de apoio
    t = t.replace(new RegExp(`^${QUESTAO}0*${n}[ ]*[.:)–-]\\s+(?=${FRASE})`, 'gm'), (m, onde: number, tudo: string) => {
      if (pedido(tudo, onde)) return m;
      tirou = true; return '';
    });
  }
  t = t.replace(new RegExp(`^${QUESTAO}\\d{1,3}[ ]*[.:)–-]?\\s+`), () => { tirou = true; return ''; });
  if (n && !tirou) t = semNumeroNoMeio(t, n);
  // provas em que a numeração recomeça: outro número abre o texto. Se ele abre uma lista ("1 –", "2 –"), fica
  if (!tirou) t = t.replace(new RegExp(`^(\\d{1,3})(?:[ ]?[.)–-]\\s+|\\n\\s*)(?=${FRASE})`), (m, k: string) => (new RegExp(`^0*${+k + 1}\\s?[.)–-]\\s`, 'm').test(t) ? m : ''));
  return t.trim();
}

/** Texto de apoio comprido antes: o número da questão vem sozinho numa linha, entre o fim do texto (ponto, fonte, nota) e a frase
 *  do enunciado (31/12/2026: Santa Casa, FMABC, Famerp, PUC-Rio…). Sai só quando é um número só e não faz parte de uma fila: nem o
 *  vizinho (n − 1, n + 1) nem o passo de 5 da numeração das linhas aparecem sozinhos perto dele, e a linha de cima não é "4" nem "1". */
function semNumeroNoMeio(t: string, n: number): string {
  const ls = t.split('\n').map((x) => x.trim()), so = (x: string) => (/^\d{1,3}$/.test(x) ? Number(x) : -1);
  const solto = new Set(ls.map(so)), antes = (i: number) => { let j = i - 1; while (j > 0 && !ls[j]) j--; return ls[j] || ''; };
  const vale = ls.map((_, i) => i).filter((i) => {
    if (i === 0 || so(ls[i]) !== n || !/^["“‘'(\[A-ZÀ-Ú]/.test(ls.slice(i + 1).find(Boolean) || '') || /^\(?[A-E]\s?[).]/.test(ls.slice(i + 1).find(Boolean) || '')) return false;
    const cima = antes(i);
    if (PEDE_NUMERO.test(cima)) return false;
    if (so(cima) >= 0) return so(cima) > n + 5 && !solto.has(n + 1);     // depois da numeração das linhas ("85 / 90 / 3")
    return /(?:[.!?:;…)\]>”"’]|\d{4})$|https?:|www\./.test(cima) && ![n - 1, n + 1, ...(n % 5 ? [] : [n - 5, n + 5])].some((k) => solto.has(k));
  });
  if (vale.length !== 1) return t;
  const linhas = t.split('\n');
  linhas.splice(vale[0], 1);
  return linhas.join('\n');
}

/** O texto do PDF perdeu alguma coisa que só o print mostra (fração, potência, índice, símbolo, letra de figura)? */
export function textoIncompleto(bruto: string, materia?: string): boolean {
  if (/[\ue000-\uf8ff\ufffd]/.test(bruto)) return true;                       // símbolo sem equivalente em texto
  // PDF com letra embaralhada (PUC-SP 2024: "-v0-u-|-vŊ") ou sinal de conta perdido: vem com caractere invisível no lugar
  if (/[\u0018-\u001f]/.test(bruto) || (bruto.match(/[\u0002-\u0006\u0008\u0080-\u009f]/g) || []).length >= 3) return true;
  const ls = bruto.split('\n').map((x) => x.trim()).filter(Boolean);
  // bolinhas do gabarito soltas ("c / b / a / e / d", UFSM 2023): as alternativas perderam a letra e o texto saiu fora de ordem
  const bolas = ls.filter((x) => /^[a-e]$/.test(x)).join('');
  if (bolas.length === 5 && new Set(bolas).size === 5 && bolas !== 'abcde') return true;
  if (ls.slice(1).some((x) => /^[.,;:](\s|$)/.test(x))) return true;          // a frase continua depois de uma fração que sumiu
  if (/[×x·.]\s?10\s?[-–−]?\s?\d/.test(bruto)) return true;                      // potência que desceu para a linha: "2 × 10–24", "10 · 1010"
  if (!/^(mat|fis|qui)$/.test(materia || '')) return false;
  // expoente e índice viram número comum ("10 m2", "x2", "1010 moléculas", "E0"): só passa a questão sem nenhum
  if (/[=√∫∑]|[A-Za-zÀ-ÿ)\]]\d|\b10\d{2}\s+(?:mol|íon|átom|elétron|part)|\b10[-–−]\d/.test(bruto.replace(/\b(?:https?:|www\.)\S+/g, ''))) return true;
  // contas: linha só com número ou sinal é numerador, denominador, expoente ou rótulo de figura fora do lugar
  return ls.slice(1).some((x) => !/^\(?[A-Ea-e]\s?[).]?$/.test(x) && (/^[-–−+]?[\d.,]+$/.test(x) || x.length <= 2 || /^[^A-Za-zÀ-ÿ]{1,6}$/.test(x)));
}
