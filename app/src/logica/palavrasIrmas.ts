/**
 * Palavras-irmãs por matéria (dono, 16/12/2026: "ampliar o vocabulário/dicionário de palavras"). São palavras que ficam a
 * uma ou duas letras de um termo da matéria, mas são OUTRO conceito: sulfato x sulfito, estômato x estômago, sessão x
 * cessão. A grafia (grafia.ts, travas a e b) não aceita uma delas como erro de digitação da resposta certa.
 * Cada linha é um grupo de palavras que o aluno confunde; a ordem não importa, e acento e maiúscula não contam.
 * A lista soma ao vocabulário que vem dos próprios cartões e do dicionário da matéria. Levantada com os termos das
 * respostas dos cartões e as palavras vizinhas que aparecem nas questões, na teoria e nas resoluções de cada matéria.
 */
const COMUNS = [
  // parônimos e homófonos do português (valem em todas as matérias, menos Inglês)
  'sessão cessão seção secção', 'descrição discrição descrito discreto', 'ratificar retificar ratificação retificação',
  'comprimento cumprimento', 'eminente iminente', 'emigrar imigrar emigrante imigrante emigração imigração',
  'tráfego tráfico', 'mandado mandato', 'censo senso', 'concerto conserto', 'acender ascender', 'infligir infringir',
  'deferir diferir', 'delatar dilatar', 'despensa dispensa', 'emergir imergir emersão imersão', 'flagrante fragrante',
  'incipiente insipiente', 'intercessão interseção', 'vultoso vultuoso', 'absolver absorver', 'caçar cassar',
  'conjetura conjuntura', 'discriminar descriminar', 'estrato extrato', 'inflação infração', 'prescrever proscrever',
  'tachar taxar', 'causal casual', 'exceção excesso', 'moral mortal mural', 'tributo tribuno', 'elipse eclipse',
  'cela sela', 'cerrar serrar', 'revolução resolução', 'acidente incidente', 'arrear arriar', 'comprimento cumprimento',
  'estático extático', 'peão pião', 'soar suar', 'sortido surtido', 'tráfico tráfego', 'vadear vadiar', 'docente discente',
  'aferir auferir', 'apreçar apressar', 'coser cozer', 'espiar expiar', 'esperto experto', 'senso censo', 'sexta cesta sesta',
];

const IRMAS: Record<string, string[]> = {
  qui: [
    // ânions e sais: -ato, -ito, -eto
    'sulfato sulfito sulfeto bissulfato bissulfito tiossulfato', 'nitrato nitrito nitreto', 'clorato clorito cloreto perclorato hipoclorito',
    'fosfato fosfito fosfeto', 'carbonato carbeto bicarbonato', 'bromato bromito brometo', 'iodato iodito iodeto', 'fluoreto',
    'cianeto cianato', 'acetato', 'permanganato manganato', 'cromato dicromato', 'hidreto hidrato hidróxido', 'óxido peróxido superóxido',
    // ácidos: -ico, -oso, -ídrico
    'sulfúrico sulfuroso sulfídrico', 'nítrico nitroso', 'clórico cloroso clorídrico perclórico hipocloroso', 'fosfórico fosforoso',
    'carbônico carbonila carboxila carbonato', 'acético', 'cianídrico',
    // hidrocarbonetos e funções orgânicas
    'metano metanol metanal metanoico metanoato metila metil metal metílico metálico', 'etano eteno etino etanol etanal etenol etanoico etanoato etila etil',
    'propano propeno propino propanol propanal propanona propanoico propanoato', 'butano buteno butino butanol butanal butanona',
    'pentano penteno hexano hexeno benzeno tolueno', 'alcano alceno alcino alcadieno ciclano cicleno alcool',
    'álcool aldeído cetona éster éter ácido amina amida amino azida nitrila fenol fenil enol haleto anidrido',
    'éteres ésteres', 'glicose glicerol glicogênio',
    // conceitos vizinhos
    'isótopo isótono isóbaro isômero isomeria isotopia', 'molar molal molaridade molalidade mobilidade', 'absorção adsorção absorver adsorver',
    'eletrólise eletrólito hidrólise hidrolase pirólise análise', 'oxidante redutor oxidado reduzido oxidação redução', 'ânodo cátodo ânion cátion',
    'endotérmica exotérmica endotérmico exotérmico endergônica exergônica', 'catalisador canalizador catálise', 'amônia amônio',
    'ozônio', 'lítio litro', 'polar apolar', 'quiral aquiral', 'halogênio halogênios calcogênio calcogênios', 'alcalino alcalinoterroso',
    'sublimação solidificação fusão ebulição evaporação condensação liquefação', 'covalente', 'diluição dissolução', 'solvente soluto solução',
    'próton fóton nêutron elétron', 'saponificação esterificação', 'reação redação relação', 'adição adoção',
  ],
  bio: [
    'mitose meiose', 'estômato estômago', 'tradução transdução transcrição transformação', 'conjugação conjunção',
    'cloroplasto cromoplasto leucoplasto amiloplasto', 'aldosterona androsterona testosterona progesterona', 'timina tiamina timidina',
    'citosina citocina citocinina', 'insulina inulina', 'lipase ligase lactase lactose maltase maltose sacarase sacarose amilase protease',
    'hemizigoto homozigoto heterozigoto', 'hipotônico hipertônico isotônico', 'tirosina tiroxina', 'valina vacina', 'trófico trópico',
    'tropismo tactismo', 'fetal fecal fatal', 'renal real', 'amonificação amplificação nitrificação desnitrificação', 'autossômica autonômica',
    'glicólise glicogênese gliconeogênese glicogenólise', 'osteócito osteoblasto osteoclasto', 'linfócito leucócito', 'floema xilema',
    'haploide diploide triploide', 'fagocitose pinocitose endocitose exocitose', 'simpático parassimpático simpátrico alopátrico',
    'hemolítica hemofílica', 'ribossomo lisossomo peroxissomo', 'antígeno anticorpo', 'metáfase prófase anáfase telófase intérfase',
    'miosina mielina', 'célula cédula', 'mutação mutualismo', 'parasita parasitismo', 'bactéria bateria', 'gene gema',
    'alelo', 'auxina', 'estigma estame', 'átrio', 'ovócito ovário', 'gameta', 'ácido ácida árido amido', 'fecundação fermentação',
  ],
  mat: [
    'elipse eclipse', 'parábola hipérbole hipérbola', 'seno cosseno', 'tangente secante cossecante', 'raio raiz', 'diâmetro perímetro',
    'área aresta', 'vértice', 'prisma', 'mediana média mediatriz bissetriz', 'arranjo', 'permutação combinação',
    'dízima décima', 'divisor dividendo', 'rotação translação', 'cento censo', 'terço termo', 'sexto sexta', 'setecentos seiscentos',
  ],
  fis: [
    'potência potencial', 'tensão torção', 'refração reflexão difração', 'convecção condução', 'impulso impulsão',
    'fusão fissão', 'côncavo convexo', 'próton fóton nêutron elétron', 'quantidade qualidade', 'escalar escala',
    'inércia', 'empuxo', 'capacitor', 'resistor', 'densidade', 'pressão precisão',
  ],
  his: [
    'tribuno tributo', 'corveia talha banalidade', 'suserano soberano', 'monarquia oligarquia anarquia', 'senado senador',
    'tráfico tráfego', 'revolução resolução', 'edito egito', 'coronelismo', 'tenentismo', 'sesmaria', 'capitania',
    'mercantilismo', 'absolutismo', 'iluminismo', 'escravismo', 'liberal', 'plano plato', 'qaeda queda',
  ],
  geo: [
    'conurbação conurbano urbanização', 'latitude longitude altitude amplitude', 'translação rotação transição', 'umidade unidade',
    'planalto planície', 'erosão', 'estuário', 'isóbara isoterma isoieta', 'monção monções', 'emigração imigração', 'estufa estuda',
    'vapor valor', 'clima', 'relevo', 'tectônica',
  ],
  fs: [
    'etnocentrismo egocentrismo antropocentrismo teocentrismo geocentrismo heliocentrismo', 'moral mortal mural', 'ética estética estática',
    'alienação alteração', 'ideologia idealismo', 'racionalismo regionalismo', 'existencialismo essencialismo', 'autoridade alteridade',
    'anomia autonomia heteronomia', 'burocracia democracia aristocracia', 'endogamia exogamia', 'proletariado proletário',
    'empirismo', 'ceticismo', 'estoicismo', 'positivismo', 'utilitarismo', 'materialismo', 'maiêutica', 'dialética',
  ],
  por: [
    'metáfora metonímia', 'hipérbole hipérbato', 'anáfora catáfora', 'antítese', 'pleonasmo', 'elipse eclipse zeugma',
    'sinestesia anestesia cinestesia', 'aliteração assonância alteração alienação', 'polissíndeto assíndeto', 'silepse', 'gradação graduação',
    'romantismo realismo naturalismo', 'parnasianismo simbolismo modernismo', 'arcadismo barroco', 'indianismo indigenismo',
    'conjunção conjugação', 'predicativo predicado', 'próclise ênclise mesóclise', 'denotação conotação',
    'intertextualidade intratextualidade', 'prefixação sufixação', 'regência', 'concordância', 'aposto agosto aposta',
    'prefixo prefiro', 'regionalismo racionalismo', 'afetividade atividade',
  ],
  ing: [
    // parônimos do inglês
    'advice advise', 'affect effect', 'accept except', 'lose loose', 'quiet quite', 'than then', 'their there', 'were where wear',
    'weather whether', 'desert dessert', 'principle principal', 'complement compliment', 'lead led', 'past passed',
    'though through thought tough', 'breath breathe', 'cloth clothe', 'later latter', 'personal personnel', 'access excess',
    'adapt adopt', 'assure ensure insure', 'site sight cite', 'stationary stationery', 'formerly formally', 'sensible sensitive',
    'rise raise', 'lie lay', 'pretend intend', 'assist attend', 'buy by', 'whose', 'your', 'live leave', 'feel fill', 'sheep ship',
    'beach bitch', 'full fool', 'work walk', 'want won', 'county country', 'dairy diary', 'angel angle', 'costume custom',
  ],
};

/** palavras comuns do português (pronomes, preposições, advérbios): quem escreve uma delas escreveu outra palavra, não errou
 *  a grafia de um termo ("este" não é "éster"). Valem só quando a palavra digitada é exatamente uma delas (trava a). */
export const PALAVRAS_COMUNS = ('este esta esse essa isso isto aquele aquela aquilo eles elas como quando onde quais para pela pelo pelos '
  + 'pelas sobre entre mais menos muito muita pouco pouca tudo nada todo toda cada outro outra mesmo mesma ainda sempre nunca agora antes '
  + 'depois assim tambem porque pois entao logo apenas seus suas nosso nossa dele dela deles delas qual qualquer').split(' ');

/** palavras-irmãs da matéria (todas as linhas juntas), mais os parônimos comuns do português (também em Inglês, onde
 *  muitas respostas são em português) */
export function irmasDe(materia?: string): string[] {
  if (!materia) return [];
  return [...(IRMAS[materia] || []), ...COMUNS];
}

/** matérias com lista própria */
export const MATERIAS_COM_IRMAS = Object.keys(IRMAS);
