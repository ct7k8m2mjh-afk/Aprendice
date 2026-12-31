import { ETIQUETA_OCULTO } from '../dados/modoAdmin';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { carregaFiguras, useMateria } from '../dados/conteudo';
import { materia as infoMateria } from '../dados/materias';
import { useMateriaEstado } from '../estado/loja';
import { progressoEscada } from '../logica/estatisticas';
import { feita } from '../logica/respostas';
import { desempenhoPorNivel, nomeNivel } from '../logica/nivel';
import { Barra, Carregando, cap, plural, useCelular, useTitulo } from '../ui/comum';
import { Icone } from '../ui/Icone';
import { Lupa } from '../ui/QuestaoCartao';
import { IcTema } from '../ui/IconeTema';
import { CabMateria, FaixaTemas } from './Materia';
import { comContasMarcadas, comFracoes, comNegrito, IndiceMaiusculo } from '../ui/Fracao';
import { cadernoComLatexEhTexto, contaEhTexto, fraseLongaSemConta, materiaDoCodigo } from '../logica/fracao';
import type { CartaoTeoria, Figura, MateriaId, Modulo, Questao } from '../dados/tipos';
import { exemploDaQuestao } from '../logica/exemploDaQuestao';
import { esqueceRespostas } from '../logica/historico';
import { Formula, TextoMat, ehLatex } from '../ui/Formula';
import { pontosDaFrase } from '../logica/caderno';
import { useIndiceRevisao, useResumos } from '../dados/revisao';
import { ResumoSubtemaView } from '../ui/revisao/ResumoSubtema';
import { emDias } from '../logica/revisao';
import { legendaFigura } from '../logica/legendaFigura';
import { norm } from '../logica/correcao';
import { figuraEscura } from '../logica/figuraEscura';
import type { EstadoMateria } from '../estado/tipos';
import { AvisoRegiao, FiltroRegiaoBotao, FiltroRegiaoChips, useRegiao } from '../ui/FiltroRegiao';
import { deFiltro, filtraTema } from '../logica/regiao';

/** Linha em frase do "No caderno" (decisão d09 do dono, 02/12/2026): pauta própria, mais baixa, na medida da letra do
 *  texto; cada ponto da explicação começa numa linha, com um respiro antes (logica/caderno.ts). */
function LinhaTexto({ t }: { t: string }) {
  return <li className="texto">{pontosDaFrase(t).map((p, k) => <span key={k} className="cad-ponto">{comFracoes(p)}</span>)}</li>;
}

/** `q`: a questão aberta ao lado, ainda sem resposta. O exemplo que é ela mesma, já resolvida, só aparece depois de responder. */
export function CartaoTeoriaView({ c, figs, q }: { c: CartaoTeoria; figs?: Figura[]; q?: Questao }) {
  const [lupa, setLupa] = useState<{ src: string; alt: string } | null>(null);
  const cita = (t: string) => !!q && exemploDaQuestao(t, q);
  const caderno = c.caderno?.filter((x) => !cita(x));
  return (
    <article className="cartao-teoria">
      <h3>{comContasMarcadas(c.titulo, true)}</h3>
      {c.oque && <p>{comNegrito(c.oque, true)}</p>}
      {c.identificar && <p><b>Como reconhecer na prova. </b>{comNegrito(c.identificar.replace(/^Pistas:\s*/i, ''), true)}</p>}
      {c.exemplo && !cita(c.exemplo) && <p><b>Exemplo. </b>{comNegrito(c.exemplo, true)}</p>}
      {caderno && caderno.length > 0 && (
        <ul className="caderno">{caderno.map((x, i) => ehLatex(x)
          // revisão (docs/revisao): texto na letra da interface com as fórmulas entre $…$ à mão
          ? <li key={i} className="texto com-fm"><TextoMat t={x} prosa={contaEhTexto('1 + 1', materiaDoCodigo(c.sub))} /></li>
          // a letra vem da lista inteira, não de cada linha (questão-correção 2 R9), também com linhas $…$ na lista (4ª passada T2)
          // frase longa sem sinal de conta fica na letra do texto mesmo numa lista de fórmulas (dono, 23/11/2026)
          : cadernoComLatexEhTexto(c.caderno!, materiaDoCodigo(c.sub), ehLatex, true) || fraseLongaSemConta(x) ? <LinhaTexto key={i} t={x} />
            : <li key={i}>{comFracoes(x, false, false, true)}</li>)}</ul>
      )}
      {c.cuidado && !cita(c.cuidado) && <p className="cuidado"><Icone nome="info" tam={16} /> <span><b>Cuidado: </b>{comNegrito(c.cuidado, true)}</span></p>}
      {figs && figs.map((f, i) => {
        // figura com paleta própria para o escuro (Bio): uma imagem por tema, trocada pelo botão Dia/Noite (matérias-2 R3)
        const esc = figuraEscura(f.u, materiaDoCodigo(c.sub));
        // toque na figura abre a lupa do print da questão, com a imagem do tema em uso (dono, 23/11/2026)
        const abre = () => setLupa({ src: esc && document.documentElement.dataset.theme === 'dark' ? esc : f.u, alt: f.t });
        return (
        <figure key={i} className="fig-teoria">
          <button type="button" className="fig-amplia" onClick={abre} aria-label={`Ampliar a figura: ${f.t}`}>
            <img src={f.u} alt={f.t} loading="lazy" className={esc ? 'fig-claro' : undefined} />
            {esc && <img src={esc} alt={f.t} loading="lazy" className="fig-escuro" />}
          </button>
          <figcaption><span className="fig-t">{comFracoes(f.t)}</span><small title={f.fonte}>{legendaFigura(f.fonte, f.licenca)}</small></figcaption>
        </figure>
        );
      })}
      {lupa && <Lupa src={lupa.src} alt={lupa.alt} figura aoFechar={() => setLupa(null)} />}
    </article>
  );
}

export function TeoriaModulo({ m, mod }: { m: MateriaId; mod: Modulo }) {
  const [figs, setFigs] = useState<Figura[]>([]);
  useEffect(() => { carregaFiguras(m).then((f) => setFigs(f[mod.id] || [])); }, [m, mod.id]);
  return (
    <IndiceMaiusculo.Provider value={m === 'fis'}>
    <div className="teoria">
      <section className="bloco teoria-resumo">
        <p className="resumo-mod">{comFracoes(mod.resumo)}</p>
        {mod.formulas.length > 0 && (<><h3>No caderno</h3><ul className="caderno">{mod.formulas.map((f, i) => ehLatex(f)
          // (4ª passada T2: o rótulo em \text{} vai na letra da fórmula, com uma palavra ou várias; a lista inteira numa letra)
          ? (contaEhTexto('1 + 1', m) ? <li key={i} className="texto"><Formula tex={f} prosa /></li> : <li key={i}><Formula tex={f} bloco={false} rotulosNaMao /></li>)
          : cadernoComLatexEhTexto(mod.formulas, m, ehLatex, false) || fraseLongaSemConta(f) ? <LinhaTexto key={i} t={f} />
            : <li key={i}>{comFracoes(f, false, false, true)}</li>)}</ul></>)}
        {mod.erro && <p className="cuidado"><Icone nome="info" tam={16} /> <span><b>O erro mais comum: </b>{comFracoes(mod.erro)}</span></p>}
      </section>
      <div className="grade g2" style={{ marginTop: 16 }}>
        {figurasPorCartao(mod.cartoes, figs).map((fs, i) => <CartaoTeoriaView key={i} c={mod.cartoes[i]} figs={fs} />)}
      </div>
    </div>
    </IndiceMaiusculo.Provider>
  );
}

/** O título da figura não diz de que cartão ela é: aqui, à mão (o resto sai pelo texto, em figurasPorCartao). */
const FIGURA_DO_CARTAO: Record<string, string> = {
  'Vitaminas (carências) e sais minerais (funções)': 'Vitaminas e carências',
  'Equilíbrio químico: concentração × tempo (A ⇄ B)': 'Expressão de Kc',
  'Equilíbrio dinâmico: velocidades direta e inversa × tempo': 'Expressão de Kc',
  'Deslocamento de equilíbrio por adição de reagente (A ⇄ B)': 'Le Chatelier: concentração',
  'Monóxido de carbono (CO)': 'Óxidos: classificação',
  'Trióxido de enxofre (SO₃)': 'Óxidos: classificação',
  'Estrutura de Lewis: Água (H₂O)': 'Covalente: quantas ligações',
  'Estrutura de Lewis: Amônia (NH₃)': 'Covalente: quantas ligações',
  'Estrutura de Lewis: Dióxido de carbono (CO₂)': 'Ligações sigma e pi',
  'Estrutura de Lewis: Ácido cianídrico (HCN)': 'Ligações sigma e pi',
  'Água (H₂O)': 'Geometria pelas nuvens',
  'Metano (CH₄)': 'Geometria pelas nuvens',
  'Etanoato de sódio (sal de ácido carboxílico)': 'Hidrólise de sais',
  'cis-but-2-eno (Z)': 'Isomeria geométrica',
  'trans-but-2-eno (E)': 'Isomeria geométrica',
  'Ácido 2-hidroxipropanoico (ácido lático): álcool + ácido': 'Carbono quiral e isomeria óptica',
  'Ácido lático: par de enantiômeros': 'Carbono quiral e isomeria óptica',
  'Função f(x) = |x² − 4| (reflexão da parte negativa)': 'Módulo',
  'Função modular deslocada f(x) = |x − 2| − 1': 'Módulo',
  'Soma 1 + 2 + … + 10 = 55 como metade de um retângulo 10 × 11': 'Soma da PA',
  'Crescimento exponencial: N(t) = 1000·2^(t/20)': 'Função exponencial',
  // devolução da coordenação (22/12/2026): figuras do próprio assunto do cartão que a regra das palavras deixava de fora
  'Escala de pH com exemplos': 'pH e pOH',
  'CFC-12 (diclorodifluorometano)': 'Camada de ozônio',
  'Cone circular reto: raio r, altura h e geratriz g': 'Pirâmides e cones',
  'Paralelepípedo retângulo: dimensões a, b, c e diagonal d': 'Prismas',
  'Conversão de 13 para a base 2 por divisões sucessivas': 'Bases e algoritmos',
  'Curva normal: 68,27% a ±1σ, 95,45% a ±2σ, 99,73% a ±3σ': 'Desvio padrão',
  'Plano de Argand-Gauss: z = 3 + 4i, módulo 5 e argumento θ': 'Números complexos',
  'Célula animal (eucarionte) com organelas rotuladas': 'Comparação entre células',
  'Principais hormônios humanos: glândula, hormônio e efeito': 'Tireoide, adrenais e cálcio',
  'Ciclo do HIV (retrovírus) no linfócito T CD4': 'Infecções sexualmente transmissíveis',
  'Verminoses: agente e via de entrada': 'Nematoides parasitas',
  'Sistema digestório: tubo digestório e glândulas anexas (esquema frontal)': 'Digestão química',
  'Vilosidade intestinal: capilares, vaso quilífero e microvilosidades': 'Absorção, fígado e pâncreas',
  'Sistema urinário: rins, ureteres, bexiga e uretra': 'Néfron e formação da urina',
  'Néfron: filtração, reabsorção, secreção; ação do ADH e da aldosterona': 'Néfron e formação da urina',
  'Rim': 'ADH e aldosterona',
  'Sistemas reprodutores feminino e masculino (esquema)': 'Ciclo menstrual',
  'Relações ecológicas: efeitos (+, −, 0) e exemplos': 'Relações harmônicas',
  'Resposta imune primária × secundária (memória imunológica)': 'Saneamento e vacinação',
  'Bacteriófago: ciclo lítico e ciclo lisogênico': 'Vírus',
  'Cladograma dos vertebrados com novidades evolutivas': 'Vertebrados',
  'Cinco reinos, hierarquia taxonômica e nomenclatura binomial': 'Classificação e cladogramas',
  'Ácido fosforoso (H₃PO₃): diácido': 'Nome dos ácidos',
  'Gráfico de f(x) = sen x': 'Funções trigonométricas',
  'Média, mediana e moda num gráfico de frequências': 'Média aritmética',
  'Estrutura do texto dissertativo-argumentativo (4 parágrafos)': 'Tipos de argumento',
  'Gêneros jornalísticos, pirâmide invertida e gêneros multimodais': 'Notícia',
  'Análise sintática de uma oração em árvore (sujeito, predicado, complementos, adjuntos)': 'Sujeito simples, composto e oculto',
  'Termos essenciais, integrantes e acessórios da oração': 'Complemento nominal × adjunto',
  'Linha do tempo das escolas literárias (Trovadorismo ao Contemporâneo), proporcional': 'Barroco',
  'Árvore de 3 lançamentos de moeda: 8 resultados equiprováveis': 'Probabilidade simples',
  'Leitura: explícito, pressuposto, subentendido; tema, tese e argumento': 'Sentido implícito',
  'Lei de Lavoisier: combustão do metano': 'Balanceamento por tentativa',
};

/** Figuras de cada cartão: até 2 do conteúdo dele, e cada figura uma vez só no tema (revisão de 19/11/2026, item 9:
 *  a mesma figura não se repete em cartões vizinhos do mesmo conteúdo).
 *  Quando o conteúdo tem mais de um cartão ("Carboidratos" e "Lipídios"), a figura vai para o cartão que fala dela: antes
 *  iam na ordem do arquivo, e "Carboidratos" mostrava a membrana (varredura de 22/12/2026). */
export function figurasPorCartao(cartoes: Pick<CartaoTeoria, 'sub' | 'titulo' | 'oque' | 'identificar' | 'exemplo' | 'caderno'>[], figs: Figura[]): Figura[][] {
  const raizes = (t: string) => new Set((norm(t).match(/[a-z]{4,}/g) || []).map((w) => w.slice(0, 6)));
  const doCartao = cartoes.map((c) => ({ tit: raizes(c.titulo || ''), txt: raizes([c.oque, c.identificar, c.exemplo, ...(c.caderno || [])].filter(Boolean).join(' ')) }));
  const nota = (f: Figura, i: number) => (FIGURA_DO_CARTAO[f.t] === cartoes[i].titulo ? 100 : 0) + [...raizes(f.t || '')].reduce((n, w, k) => n + (doCartao[i].tit.has(w) ? 4 + 2 / (k + 1) : doCartao[i].txt.has(w) ? 1 : 0), 0);
  const unicas = figs.filter((f, k) => figs.findIndex((g) => g.u === f.u) === k);
  const pares = unicas.flatMap((f, k) => {
    const l = cartoes.map((_, i) => i).filter((i) => f.subs.includes(cartoes[i].sub)).map((i) => ({ k, i, n: nota(f, i) }));
    const topo = Math.max(...l.map((x) => x.n));
    // primeiro o cartão que mais fala dela (ou outro que a tenha no título); sem outro cartão, é dele
    return l.map((x) => ({ ...x, certo: l.length === 1 || (x.n > 0 && (x.n === topo || x.n >= 4)) }));
  }).sort((x, y) => y.n - x.n || x.k - y.k || x.i - y.i);
  const out: number[][] = cartoes.map(() => []), usadas = new Set<number>();
  const poe = ({ k, i }: { k: number; i: number }) => { if (!usadas.has(k) && out[i].length < 2) { usadas.add(k); out[i].push(k); } };
  pares.filter((x) => x.certo).forEach(poe);
  // depois, a que ficou de fora entra numa vaga de cartão que também fala dela. Sem palavra em comum, não entra: seria a
  // figura no cartão errado
  pares.filter((x) => x.n > 0).forEach(poe);
  return out.map((l) => l.sort((x, y) => x - y).map((k) => unicas[k]));
}

/** Primeira frase do cartão de teoria do conteúdo: o resumo de uma linha em "O que você vai encontrar". */
function fraseDe(mod: Modulo, sub: string): string {
  const c = mod.cartoes.find((x) => x.sub === sub && x.oque);
  if (!c?.oque) return '';
  return primeiraFrase(c.oque);
}

/** A primeira frase de um texto, sem cortar em abreviações ("séc. XV", "D. Pedro", "c. 1680"; revisão funcional de 15/12/2026). */
export function primeiraFrase(t: string): string {
  const fim = /(\S*)[.!?](?=\s|$)/g;
  for (let m = fim.exec(t); m; m = fim.exec(t)) {
    const antes = m[1].replace(/^[(“"']+/, '');
    const depois = t.slice(m.index + m[0].length).trimStart();
    const abreviacao = /^(séc|sécs|D|Dr|Dra|Sr|Sra|Pe|Sto|Sta|pág|cf|aprox|c)$/.test(antes) || /^[IVXL]+(?![\p{L}\p{N}])/u.test(depois);
    if (!abreviacao || !depois) return t.slice(0, m.index + m[0].length).trim();
  }
  return t.trim();
}

/** Tela do tema (sistema do protótipo, #v-modulo): "Todos os temas", capa do tema (ícone, números, barras por nível,
 *  Começar e Teoria em cartões) e "O que você vai encontrar" (os conteúdos, cada um com a sua frase). */
export function Tema() {
  const cel = useCelular();
  const { m, mod: modId } = useParams() as { m: MateriaId; mod: string };
  const [qs, setQs] = useSearchParams();
  const abaPedida = qs.get('aba') === 'teoria' ? 'teoria' : qs.get('aba') === 'revisao' ? 'revisao' : 'conteudos';
  const mc = useMateria(m);
  const s = useMateriaEstado(m);
  const mod = mc?.conteudo.modulos.find((x) => x.id === modId);
  const indRev = useIndiceRevisao(m);
  const resumos = useResumos(m);
  const rg = useRegiao();
  useTitulo(mod?.nome || 'Tema');
  if (!mc) return <div className="conteudo"><Carregando /></div>;
  if (!mod) return <div className="conteudo vazio"><h3>Tema não encontrado</h3><Link className="btn sec" to={`/m/${m}`}>Voltar à matéria</Link></div>;

  const nomeMat = infoMateria(m)?.nome || '';
  const mods = mc.conteudo.modulos;
  const idx = mods.findIndex((x) => x.id === mod.id);
  const ant = idx > 0 ? mods[idx - 1] : undefined;
  const prox = idx < mods.length - 1 ? mods[idx + 1] : undefined;
  const subs = mod.subs.filter((x) => mc.porSub.get(x.id)?.length);
  // conteúdo ainda sem questão não some: aparece no fim da lista, sem link, com "ainda sem questões" (revisão 20/11, matérias 12)
  const semQuestao = mod.subs.filter((x) => !mc.porSub.get(x.id)?.length);
  // modo administrador (dono, 20/11/2026): conteúdo cujas questões estão todas escondidas do aluno abre, com a etiqueta
  const subsOcultos = semQuestao.filter((x) => mc.ocultasPorSub?.get(x.id)?.length);
  // pedido do dono (09/11/2026): questões da região do aluno (+ ENEM); conteúdo sem nenhuma da região usa todas (reserva)
  // critério único de contagem (logica/regiao.ts: filtraTema), o mesmo da matéria, da faixa e do aviso
  const ft = filtraTema(subs.map((x) => x.id), (id) => mc.porSub.get(id) || [], rg.conj);
  const porSubR = ft.porSub;
  const qsDe = (id: string) => porSubR.get(id)?.l || [];
  const todas = ft.l;
  const p = progressoEscada(todas, s);
  const pct = (a: number, b: number) => `${b ? Math.round((a / b) * 100) : 0}%`;
  const niveis = desempenhoPorNivel(todas, s);
  const temTeoria = mod.cartoes.length > 0 || !!mod.resumo;
  // revisão em slides do tema (docs/revisao/<m>/<TEMA>.json): conteúdos com slides
  const revTema = indRev?.temas[mod.id];
  const subsRev = revTema ? mod.subs.filter((x) => revTema.subs[x.id]) : [];
  // revisão essencial (comando 33): quando o tema tem, ela é a revisão; os slides ficam como "Aprofundar"
  const nEss = revTema?.essencial || 0;
  const subsResumo = resumos ? mod.subs.filter((x) => resumos[x.id]?.length) : [];
  const temRev = subsRev.length > 0 || nEss > 0 || subsResumo.length > 0;
  const aba = abaPedida === 'teoria' && temTeoria ? 'teoria' : abaPedida === 'revisao' && temRev ? 'revisao' : 'conteudos';
  // Começar: o primeiro conteúdo com questão por fazer, na ordem do mais fácil ao mais difícil
  let alvo: string | undefined;
  for (const sub of subs) { const q = qsDe(sub.id).find((x) => !feita(s.q[x.id])); if (q) { alvo = q.id; break; } }
  const primeira = subs.length ? qsDe(subs[0].id)[0].id : undefined;
  const destino = alvo || primeira;

  return (
    <div className={`conteudo m-${m}`}>
      <CabMateria m={m} nome={nomeMat} titulo={false} />
      <FaixaTemas mc={mc} s={s} atual={mod.id} compacta />
      <div className="tp-topo"><Link to={`/m/${m}`} className="tp-volta"><Icone nome="esquerda" />Todos os temas</Link></div>
      {subs.length > 0 && <div className="tp-regiao">{/* computador: um botão só (designer das matérias, 07/12/2026); celular sem mudança */}{cel ? <FiltroRegiaoChips /> : <FiltroRegiaoBotao />}<AvisoRegiao f={ft} onde="neste tema" semNumero /></div>}

      <section className="tp-capa" aria-labelledby="tp-tit">
        <div className="tp-cab">
          <span className="tp-ic"><IcTema m={m} tema={mod.id} tam={100} /></span>
          <div className="tp-cab-txt">
            <p className="tp-rot num">Tema {idx + 1} de {mods.length} · {nomeMat}</p>
            <h1 id="tp-tit">{mod.nome}</h1>
            <p className="tp-stat num">
              {todas.length
                ? <><b>{pct(p.feitas, p.total)}</b> feito{p.feitas > 0 && <> · acerto <b>{pct(p.certas, p.feitas)}</b></>} · {plural(subs.length, 'conteúdo', 'conteúdos')}</>
                : 'Questões em preparação'}
            </p>
          </div>
        </div>
        {todas.length > 0 && (
          <div className="tp-niveis" role="list" aria-label="Progresso por nível">
            {niveis.map((n) => (
              <div key={n.nivel} className="tp-nivel" role="listitem">
                <span className="r">{nomeNivel(n.nivel)}</span><span className="n num">{pct(n.feitas, n.total)}</span>
                <Barra valor={n.total ? n.feitas / n.total : 0} rotulo={`${nomeNivel(n.nivel)}: ${pct(n.feitas, n.total)} feito`} />
              </div>
            ))}
          </div>
        )}
        <div className="tp-acoes">
          {destino && <Link to={`/m/${m}/q/${destino}?ctx=escada`} className="btn tp-comecar" onClick={() => { if (!alvo) esqueceRespostas(todas.map((x) => x.id)); }}><Icone nome="raio" />{p.feitas === 0 ? 'Começar' : alvo ? 'Continuar' : 'Refazer'}</Link>}
          {todas.length > 0 && <p className="tp-comp num">Do mais fácil ao mais difícil</p>}
          {temRev && (
            <button className="btn sec tp-teo tp-rev" aria-pressed={aba === 'revisao'} onClick={() => setQs(aba === 'revisao' ? {} : { aba: 'revisao' })}>
              <Icone nome="play" />{aba === 'revisao' ? 'Ver os conteúdos' : nEss || !subsRev.length ? 'Revisão' : 'Revisão em slides'}
            </button>
          )}
          {temTeoria && (
            <button className={'btn sec tp-teo' + (temRev ? ' tp-teo2' : '')} aria-pressed={aba === 'teoria'} onClick={() => setQs(aba === 'teoria' ? {} : { aba: 'teoria' })}>
              <Icone nome="livro" />{aba === 'teoria' ? 'Ver os conteúdos' : `Teoria em cartões · ${mod.cartoes.length}`}
            </button>
          )}
        </div>
      </section>

      {aba === 'revisao' ? (
        <>
          {nEss > 0 && (
            <section className="tp-bloco es-chamada" aria-labelledby="tp-ess-tit">
              <h2 id="tp-ess-tit" className="tp-h">Revisão essencial</h2>
              <p className="miolo tp-rev-p">O essencial do tema: o que mais cai, o mapa mental, {plural(nEss, 'tela', 'telas')} de conteúdo, uma Questão Aprendice resolvida e a ligação com outras matérias.</p>
              <Link className="btn tp-comecar" to={`/m/${m}/essencial/${mod.id}`}><Icone nome="play" />Começar a revisão</Link>
            </section>
          )}
          {subsResumo.length > 0 && !nEss && (
            <section className="tp-bloco rs-tema" aria-labelledby="tp-rs-tit">
              <h2 id="tp-rs-tit" className="tp-h">Resumo de cada conteúdo <small className="num">{plural(subsResumo.reduce((n, x) => n + resumos![x.id].length, 0), 'resumo', 'resumos')}</small></h2>
              <div className="rs-grade">{subsResumo.flatMap((x) => resumos![x.id].map((r, k) => <ResumoSubtemaView key={x.id + k} m={m} r={r} compacto />))}</div>
            </section>
          )}
          {subsRev.length > 0 && (nEss > 0
            ? <details className="tp-bloco es-aprofundar-tema"><summary className="tp-h">Aprofundar: revisão completa em slides</summary>
                <RevisaoDoTema m={m} mod={mod} subs={subsRev.map((x) => ({ ...x, n: revTema!.subs[x.id] }))} s={s} questoes={(id) => (porSubR.get(id)?.l.length ?? mc.porSub.get(id)?.length) || 0} embutida />
              </details>
            : <RevisaoDoTema m={m} mod={mod} subs={subsRev.map((x) => ({ ...x, n: revTema!.subs[x.id] }))} s={s} questoes={(id) => (porSubR.get(id)?.l.length ?? mc.porSub.get(id)?.length) || 0} />)}
        </>
      ) : aba === 'teoria' ? (
        <section className="tp-bloco" aria-labelledby="tp-teo-tit">
          <h2 id="tp-teo-tit" className="tp-h">Teoria em cartões <small className="num">{plural(mod.cartoes.length, 'cartão', 'cartões')}</small></h2>
          <TeoriaModulo m={m} mod={mod} />
        </section>
      ) : !subs.length ? (
        <section className="tp-bloco preparo">
          <h2 className="tp-h">Questões em preparação</h2>
          <p className="miolo">As questões de {mod.nome.toLowerCase()} chegam com as provas completas, cada uma com fonte (prova, ano, número e link), gabarito e nível: básico, intermediário ou avançado.</p>
          <div className="preparo-acoes"><Link to="/simulados" className="btn sec">Ver simulados</Link></div>
          {subsOcultos.length > 0 && <ul className="tp-enc">{subsOcultos.map((sub) => <SubOculto key={sub.id} m={m} sub={sub} frase={fraseDe(mod, sub.id)} n={mc.ocultasPorSub!.get(sub.id)!.length} />)}</ul>}
        </section>
      ) : (
        <section className="tp-bloco" aria-labelledby="tp-enc-tit">
          <h2 id="tp-enc-tit" className="tp-h">O que você vai encontrar</h2>
          <ul className="tp-enc">
            {subs.map((sub) => {
              const l = qsDe(sub.id);
              const pe = progressoEscada(l, s);
              const frase = fraseDe(mod, sub.id);
              return (
                <li key={sub.id}>
                  <Link to={`/m/${m}/escada/${sub.id}`}>
                    <i className="ponto-sub" aria-hidden />
                    <span className="t"><b>{comContasMarcadas(cap(sub.nome), true)}</b>{frase && <span>{comContasMarcadas(frase)}</span>}{rg.conj && porSubR.get(sub.id)?.reserva && <span className="tp-outras">Sem questões {deFiltro(rg.filtro, rg.minhas)}: {l.length === 1 ? 'esta é de outra região' : 'estas são de outras regiões'}</span>}</span>
                    <span className="p"><span className="num">{pe.feitas} de {pe.total}</span><Barra valor={pe.total ? pe.feitas / pe.total : 0} rotulo={`Progresso em ${sub.nome}`} /></span>
                    <Icone nome="direita" className="tp-seta" />
                  </Link>
                </li>
              );
            })}
            {semQuestao.map((sub) => {
              const frase = fraseDe(mod, sub.id);
              if (subsOcultos.includes(sub)) return <SubOculto key={sub.id} m={m} sub={sub} frase={frase} n={mc.ocultasPorSub!.get(sub.id)!.length} />;
              return (
                <li key={sub.id}>
                  <div className="tp-semq">
                    <i className="ponto-sub" aria-hidden />
                    <span className="t"><b>{comContasMarcadas(cap(sub.nome), true)}</b>{frase && <span>{comContasMarcadas(frase)}</span>}<span className="tp-outras">Ainda sem questões</span></span>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {(ant || prox) && (
        <nav className="tp-viz" aria-label="Outros temas">
          {ant ? <Link to={`/m/${m}/tema/${ant.id}`}><Icone nome="esquerda" /><span><small>Tema anterior</small><b>{ant.nome}</b></span></Link> : <span />}
          {prox && <Link to={`/m/${m}/tema/${prox.id}`} className="d"><span><small>Próximo tema</small><b>{prox.nome}</b></span><Icone nome="direita" /></Link>}
        </nav>
      )}
    </div>
  );
}

/** Aba "Revisão em slides" do tema: os conteúdos com revisão, cada um com o ciclo de 5 tempos e quando volta. */
function RevisaoDoTema({ m, mod, subs, s, questoes, embutida }: { m: MateriaId; mod: Modulo; subs: { id: string; nome: string; n: number }[]; s: EstadoMateria; questoes: (sub: string) => number; embutida?: boolean }) {
  const agora = Date.now();
  return (
    <section className={embutida ? 'tp-rev-embutida' : 'tp-bloco'} aria-labelledby="tp-rev-tit">
      {!embutida && <h2 id="tp-rev-tit" className="tp-h">Revisão em slides <small className="num">{plural(subs.length, 'conteúdo', 'conteúdos')}</small></h2>}
      <p className="miolo tp-rev-p">Cada conteúdo em 5 tempos: pergunta primeiro, ver acontecer, lembrar sem olhar, aplicar numa questão nova e voltar no dia certo.</p>
      <ul className="tp-enc tp-rev-l">
        {subs.map((sub) => {
          const r = s.revs?.[sub.id];
          const est = r?.and ? 'Em andamento' : !r?.hist.length ? 'Nova' : r.vence <= agora ? 'Para revisar hoje' : `Volta ${emDias(r.vence, agora)}`;
          const nq = questoes(sub.id);
          return (
            <li key={sub.id}>
              <Link to={`/m/${m}/revisao/${sub.id}`}>
                <i className="ponto-sub" aria-hidden />
                <span className="t"><b>{cap(sub.nome)}</b><span>{plural(sub.n, 'slide', 'slides')}{nq ? ` · ${plural(nq, 'questão', 'questões')}` : ''}{fraseDe(mod, sub.id) ? ` · ${fraseDe(mod, sub.id)}` : ''}</span></span>
                <span className="p"><span className={'etq ' + (r?.and ? 'cor' : r?.hist.length && r.vence <= agora ? 'aviso' : '')}>{est}</span></span>
                <Icone nome="direita" className="tp-seta" />
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/** Modo administrador: conteúdo só com questões escondidas do aluno, com link e a etiqueta "oculto para o aluno". */
function SubOculto({ m, sub, frase, n }: { m: MateriaId; sub: { id: string; nome: string }; frase?: string | null; n: number }) {
  return (
    <li>
      <Link to={`/m/${m}/escada/${sub.id}`}>
        <i className="ponto-sub" aria-hidden />
        <span className="t"><b>{comContasMarcadas(cap(sub.nome), true)}</b>{frase && <span>{comContasMarcadas(frase)}</span>}<span className="tp-outras num">{plural(n, 'questão', 'questões')} · <span className="etq aviso">{ETIQUETA_OCULTO}</span></span></span>
        <Icone nome="direita" className="tp-seta" />
      </Link>
    </li>
  );
}
