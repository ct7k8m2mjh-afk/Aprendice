import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { Lembrou } from '../../estado/tipos';
import type { MateriaId, Resolucao } from '../../dados/tipos';
import { MATERIAS_ANIMADAS, type PassoSlide, type Slide, type TemaRevisao } from '../../dados/revisao';
import { lacuna, opcoesFormula, pedeTentativa } from '../../logica/cicloRevisao';
import { confereLacuna, palavrasDoTema } from '../../logica/notaFrase';
import { latexParaMotor } from '../../logica/latex';
import { contaEhTexto, partesFracao } from '../../logica/fracao';
import { ResolucaoAnimada } from '../ResolucaoAnimada';

import { Formula, textoRev } from '../Formula';
import { Icone } from '../Icone';
import { FotoSlide } from './FotoSlide';
import { FonteSlide } from './FonteSlide';
import { animaEscrita } from '../motorAnima';

export const NOME_TIPO: Record<Slide['tipo'], string> = {
  abertura: 'Abertura', conceito: 'Conceito', formula: 'Fórmula', grafico: 'Gráfico', exemplo: 'Exemplo',
  pegadinha: 'Pegadinha', na_prova: 'Como cai na prova', fixe: 'Para levar',
};

const contaFracoes = (l: string) => partesFracao(l).filter((p) => p.t === 'frac').length;

/** Passos do exemplo no formato do motor único (ui/ResolucaoAnimada.tsx). null: alguma conta não se escreve sem perda. */
export function passosParaMotor(passos: PassoSlide[], texto = false): Resolucao | null {
  const out: NonNullable<Resolucao['passos']> = [];
  for (const p of passos) {
    const conta = latexParaMotor(p.conta, contaFracoes, texto);
    if (conta == null) return null;
    out.push({ faz: p.faz, conta, porque: '' });
  }
  return { passos: out };
}

/**
 * Um slide da revisão (docs/revisao/FORMATO.md): etiqueta do tipo, título, texto, frase-chave, fórmula (à mão, fração
 * empilhada), legenda, a conta do exemplo pelo motor único e o visual (roteiro animado ou foto com crédito).
 * Conceito com frase-chave e fórmula pedem a tentativa antes de mostrar (lembrar sem olhar): `aoLembrar` recebe o
 * resultado; `lembrou` é o que o aluno já respondeu (volta a abrir revelado).
 */
export function SlideRevisao({ m, tema, sub, k, s, pos, total, aviso, lembrou, aoLembrar }: {
  m: MateriaId; tema: TemaRevisao; sub: string; k: number; s: Slide; pos: number; total: number;
  /** marca do pilar 1.2 ("você errou na pergunta inicial") */ aviso?: string;
  lembrou?: Lembrou; aoLembrar?: (v: Lembrou) => void;
}) {
  const t0 = aoLembrar ? pedeTentativa(s) : null;
  // fórmula sem outras do tema para comparar: não há escolha a fazer, o slide abre direto
  const tent = t0 === 'formula' && opcoesFormula(tema, sub, k).opcoes.length < 2 ? null : t0;
  const [revelado, setRevelado] = useState(!tent || lembrou !== undefined);
  // Humanas (Filosofia e Sociologia...): passos de raciocínio e "fórmulas" em frase, na letra da interface
  // ("1 + 1" é conta em Física e Matemática e texto nas matérias em que o passo é sempre texto)
  const prosa = contaEhTexto('1 + 1', m);
  // só Bio, Quí, Mat e Fís animam (decisão do dono, 09/11/2026); as outras ficam com texto
  const anima = MATERIAS_ANIMADAS.has(m);
  const res = useMemo(() => (s.passos?.length ? passosParaMotor(s.passos, prosa) : null), [s.passos, prosa]);
  // visual: só o que o motor desenha de verdade (a foto que entra). O roteiro de produção nunca aparece (auditoria A1)
  const temVisual = !!s.visual?.foto?.img;
  // lembrar sem olhar (proposta `slide-sem-olhar`): o texto fica à vista para ler, se cobre enquanto o aluno escreve a frase e volta quando ele confere
  // (ou apaga tudo). Em quatro de cada dez slides, ele trazia as palavras que faltavam
  const [fase, setFase] = useState<FaseFrase>('le');
  const coberto = tent === 'frase' && !revelado && fase === 'escreve';
  const cartao = useRef<HTMLElement>(null);
  const marca = (v: Lembrou) => { aoLembrar?.(v); setRevelado(true); cartao.current?.focus({ preventScroll: true }); };
  // ver acontecer: a fórmula e a frase-chave se escrevem à mão pelo motor quando o slide abre (ou quando são reveladas)
  const escrita = useRef<HTMLDivElement>(null);
  const menos = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  useLayoutEffect(() => {
    if (menos || !anima || !revelado || !escrita.current) return;
    const c = animaEscrita(escrita.current, '.fm-linha, .rv-destaque', 250);
    return () => c.cancela();
  }, [revelado, menos, anima]);
  // exemplo: a frase-chave vem depois da conta, para não entregar a resposta antes (auditoria B6)
  const destaqueDepois = s.tipo === 'exemplo' && !!s.passos?.length;
  const destaque = s.destaque && <p className="rv-destaque">{textoRev(s.destaque)}</p>;

  return (
    <article className={`rv-slide folha t-${s.tipo}` + (temVisual ? ' com-vis' : '')} aria-labelledby={`rv-tit-${k}`} ref={cartao} tabIndex={-1}>
      <header className="rv-cab">
        {/* "Gráfico" só quando há imagem: o motor ainda não desenha os dos roteiros, e a etiqueta prometia o que não está na tela (31/12/2026) */}
        {(s.tipo !== 'grafico' || temVisual) && <span className="etq cor">{NOME_TIPO[s.tipo]}</span>}
        {aviso && <span className="etq rv-aviso"><Icone nome="alvo" tam={14} />{aviso}</span>}
        <span className="rv-pos num">{pos} de {total}</span>
      </header>
      <div className="rv-corpo">
        <div className="rv-txt">
          <h2 id={`rv-tit-${k}`} className="rv-tit">{s.titulo}</h2>
          {s.texto && <p className={'rv-texto rv-cobre' + (coberto ? ' sim' : '')} aria-hidden={coberto || undefined}>{textoRev(s.texto)}</p>}
          {tent === 'formula' && !revelado ? (
            <EscolheFormula tema={tema} sub={sub} k={k} prosa={prosa} aoResponder={marca} />
          ) : tent === 'frase' && !revelado ? (
            <CompletaFrase tema={tema} frase={s.destaque!} aoResponder={marca} fase={fase} aoMudar={setFase} />
          ) : (
            <div className="rv-escrita" ref={escrita}>
              {!destaqueDepois && destaque}
              {s.formula && <Formula tex={s.formula} prosa={prosa} className="rv-formula" />}
              {tent && lembrou && <p className={'rv-lembrou v-' + lembrou}>{lembrou === 'a' ? 'Você lembrou.' : lembrou === 'q' ? 'Quase: releia com atenção.' : 'Este item volta na próxima revisão.'}</p>}
            </div>
          )}
          {s.legenda && s.legenda.length > 0 && (revelado || tent !== 'formula') && (
            <ul className={'rv-leg rv-cobre' + (coberto ? ' sim' : '')} aria-hidden={coberto || undefined}>{s.legenda.map((l, i) => <li key={i}>{textoRev(l)}</li>)}</ul>
          )}
          {s.passos && s.passos.length > 0 && (res && anima
            ? <div className="rv-conta"><ResolucaoAnimada r={res} materia={m} /></div>
            : <PassosFormula passos={s.passos} prosa={prosa} todos={!anima} />)}
          {destaqueDepois && destaque}
          {s.fonte && <FonteSlide fonte={s.fonte} obra={tema.obra} />}
        </div>
        {temVisual && <div className="rv-vis-col"><FotoSlide key={sub + k} m={m} v={s.visual!} anima={anima} semAlt={coberto} /></div>}
      </div>
    </article>
  );
}

/** Saída do pedido 2 ao motor (docs/revisao/PEDIDOS-MOTOR.md): os passos com a fórmula desenhada, um de cada vez. */
function PassosFormula({ passos, prosa, todos }: { passos: PassoSlide[]; prosa: boolean; todos?: boolean }) {
  // todos: matéria sem animação (texto): os passos aparecem juntos, sem revelar um a um
  const [ate, setAte] = useState(todos ? passos.length - 1 : 0);
  return (
    <section className="rv-conta rv-passos" aria-label="Resolução passo a passo">
      <h3 className="cor-tit">{todos ? 'Resolução' : 'Resolução passo a passo'}</h3>
      <ol>
        {passos.map((p, i) => (
          <li key={i} hidden={i > ate || undefined} className={i === ate && !todos ? 'entra' : undefined}>
            <span className="rv-passo-n num" aria-hidden>{i + 1}</span>
            <div><b>{p.faz}</b><Formula tex={p.conta} prosa={prosa} /></div>
          </li>
        ))}
      </ol>
      {ate < passos.length - 1
        ? <button type="button" className="btn sec peq" onClick={() => setAte(ate + 1)}>Próximo passo <Icone nome="direita" tam={15} /></button>
        : passos.length > 1 && !todos && <button type="button" className="ra-link" onClick={() => setAte(0)}>Ver do começo</button>}
    </section>
  );
}

/** Lembrar sem olhar no slide de fórmula: escolher entre 3 antes de ver. */
function EscolheFormula({ tema, sub, k, prosa, aoResponder }: { tema: TemaRevisao; sub: string; k: number; prosa: boolean; aoResponder: (v: Lembrou) => void }) {
  const { opcoes, certa } = useMemo(() => opcoesFormula(tema, sub, k), [tema, sub, k]);
  const [esc, setEsc] = useState<number | null>(null);
  if (opcoes.length < 2) return null;
  return (
    <div className="rv-tenta" role="group" aria-labelledby={`rv-tf-${k}`}>
      <p id={`rv-tf-${k}`} className="rv-tenta-p"><Icone nome="lampada" tam={17} /> {prosa ? 'Antes de ver: qual é a ideia certa?' : 'Antes de ver: qual é a fórmula?'}</p>
      <div className="rv-opcoes">
        {opcoes.map((f, i) => (
          <button key={i} type="button" className={'rv-opcao' + (esc === i ? (i === certa ? ' certa' : ' errada') : esc != null && i === certa ? ' certa' : '')}
            disabled={esc != null} onClick={() => setEsc(i)} aria-label={`Opção ${i + 1}`}>
            <Formula tex={f} prosa={prosa} />
          </button>
        ))}
      </div>
      {esc == null
        ? <button type="button" className="ra-link" onClick={() => aoResponder('e')}>Não lembro: mostrar</button>
        : <button type="button" className="btn peq" onClick={() => aoResponder(esc === certa ? 'a' : 'e')}>{esc === certa ? 'Isso. Ver o slide' : prosa ? 'Ver a resposta certa' : 'Ver a fórmula certa'} <Icone nome="direita" tam={15} /></button>}
    </div>
  );
}

/** Onde o aluno está na frase: lendo o texto, escrevendo (o texto se cobre) ou com a resposta conferida. */
type FaseFrase = 'le' | 'escreve' | 'conferiu';
const ROTULO_FRASE: Record<FaseFrase, string> = { le: 'O texto some quando você escreve', escreve: 'O texto volta quando você conferir', conferiu: 'Compare com o texto' };

/** Lembrar sem olhar no slide de conceito: completar a frase-chave com o texto coberto. */
function CompletaFrase({ tema, frase, aoResponder, fase, aoMudar }: { tema: TemaRevisao; frase: string; aoResponder: (v: Lembrou) => void; fase: FaseFrase; aoMudar: (f: FaseFrase) => void }) {
  return (
    <div className="rv-tenta">
      <p className="rv-tenta-p" role="status"><Icone nome="lampada" tam={17} /> {ROTULO_FRASE[fase]}</p>
      <Lacuna tema={tema} frase={frase} id="rv-frase" aoResponder={aoResponder} aoMudar={aoMudar} />
    </div>
  );
}

const NOTAS: [Lembrou, string, string][] = [['e', 'Não lembrei', '1'], ['q', 'Quase', '2'], ['a', 'Lembrei', '3']];

/**
 * Uma lacuna: a pista fica à vista, o resto o aluno escreve de memória (ou pede para ver). Ao conferir, aparece a frase
 * inteira ao lado do que ele escreveu, com a sugestão do site; quem decide é o aluno (Não lembrei · Quase · Lembrei).
 */
export function Lacuna({ tema, frase, id, valor, aoResponder, aoMudar, foco }: { tema?: TemaRevisao; frase: string; id: string; valor?: Lembrou; aoResponder: (v: Lembrou) => void; aoMudar?: (f: FaseFrase) => void; foco?: boolean }) {
  const { pista, falta } = useMemo(() => lacuna(frase), [frase]);
  const [txt, setTxt] = useState('');
  const [conf, setConf] = useState<Lembrou | null>(valor ? valor : null);
  const inp = useRef<HTMLInputElement>(null), grupo = useRef<HTMLDivElement>(null);
  // o campo some ao conferir e os botões somem com a nota: o teclado segue no que apareceu, em vez de voltar ao começo da página (31/12/2026)
  useEffect(() => { if (!valor && conf != null) grupo.current?.focus({ preventScroll: true }); }, [valor, conf]);
  // as lacunas do passo 3 já estão montadas, escondidas: o autoFocus só valeria na montagem
  useEffect(() => { if (foco) inp.current?.focus(); }, [foco]);
  const confere = (naoSei = false) => { setConf(naoSei ? 'e' : confereLacuna(falta, txt, pista, tema && palavrasDoTema(tema))); aoMudar?.('conferiu'); };
  const escreve = (v: string) => { setTxt(v); aoMudar?.(v.trim() ? 'escreve' : 'le'); };
  // teclas 1, 2 e 3 escolhem Não lembrei, Quase e Lembrei depois de conferir (auditoria B5)
  useEffect(() => {
    if (valor || conf == null) return;
    const f = (e: KeyboardEvent) => {
      const alvo = e.target as HTMLElement;
      if (alvo && (alvo.tagName === 'INPUT' || alvo.tagName === 'TEXTAREA') || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      const v = ({ '1': 'e', '2': 'q', '3': 'a' } as Record<string, Lembrou>)[e.key];
      if (v) { e.preventDefault(); aoResponder(v); }
    };
    addEventListener('keydown', f);
    return () => removeEventListener('keydown', f);
  }, [valor, conf, aoResponder]);
  if (valor) {
    return (
      <div className={'rv-lacuna feita v-' + valor}>
        <p className="rv-lacuna-l"><span className="rv-pista">{textoRev(pista)}</span> <mark className="rv-falta">{textoRev(falta)}</mark></p>
        <span className={'rv-selo v-' + valor}>{NOTAS.find((x) => x[0] === valor)![1]}</span>
      </div>
    );
  }
  return (
    <div className="rv-lacuna">
      <p className="rv-lacuna-l">
        <span className="rv-pista">{textoRev(pista)}</span>
        {conf == null
          ? <input id={id} ref={inp} className="rv-in" value={txt} onChange={(e) => escreve(e.target.value)} placeholder="complete de memória" autoComplete="off"
              aria-label={`Complete: ${pista}`} onKeyDown={(e) => { // tecla ainda segurada da linha anterior: não escreve nem confere esta
                if (e.repeat && (e.key === 'Enter' || !txt)) { e.preventDefault(); return; }
                if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); confere(); } }} />
          : <mark className="rv-falta">{textoRev(falta)}</mark>}
      </p>
      {conf == null ? (
        <div className="rv-tenta-acoes">
          <button type="button" className="btn peq" onClick={() => confere()}>Conferir</button>
          <button type="button" className="ra-link" onClick={() => confere(true)}>Não lembro: mostrar</button>
        </div>
      ) : (
        <>
          {txt.trim() && <p className="rv-escreveu"><span>Você escreveu:</span> {txt}</p>}
          <div className="notas rv-notas" role="group" aria-label="Como foi" ref={grupo} tabIndex={-1}>
            <span className="fraco">Como foi?</span>
            {NOTAS.map(([v, t, k]) => (
              <button key={v} type="button" className={'nota n-' + v + (conf === v ? ' sugerida' : '')} onClick={() => aoResponder(v)}><b>{t}</b><kbd>{k}</kbd></button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
