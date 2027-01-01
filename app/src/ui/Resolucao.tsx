import { Link } from 'react-router-dom';
import { avisoGabarito, type Letra, type Questao, type Resolucao } from '../dados/tipos';
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { Paginas, type AvancaParte, type Peca } from './Paginas';
import { Icone } from './Icone';
import { MATERIAS_ANIMADAS } from '../dados/revisao';
import { ResolucaoAnimada } from './ResolucaoAnimada';
import { FracoesDaResposta, comFracoes, MateriaDoTexto } from './Fracao';
import { textoCorrecao } from '../logica/aspas';
import { itensDaConta } from '../logica/motorConta';
import { erroEPegadinha } from '../logica/pegadinhaRepetida';

/** texto da correção: aspas curvas, ordinal certo e frações empilhadas (o texto dos dados não muda) */
const txt = (s: string) => <FracoesDaResposta texto={textoCorrecao(s)} frase />;
import { materiaDoCodigo } from '../logica/fracao';
import { materiaDaArea } from '../dados/provasCompletas';

/**
 * Correção da questão (decisão do dono, 05/11/2026): só 4 blocos, nesta ordem —
 * 1. Por que eu errei (res.erradas[letra marcada]; some quando acerta) · 2. Resposta correta + a pegadinha
 * (res.resposta + res.armadilha) · 3. Resolução animada · 4. Por que as outras estão erradas (fechado).
 * Se a letra marcada é a da pegadinha e os dois textos contam o mesmo erro, ele aparece uma vez só, no bloco 1 (30/12/2026).
 * Os demais campos (antes, checagem, essencial, alerta, pista, caminhos) continuam nos dados e não ocupam a correção.
 */
/** Resolução animada (vídeo) só em Biologia, Química, Matemática e Física (dono, 09/11/2026);
 *  nas outras matérias a resolução é texto, passo a passo. */
// a regra das matérias animadas mora num lugar só (dados/revisao.ts, decisão do dono 09/11/2026)
const ANIMADAS = MATERIAS_ANIMADAS;

/** Modelo de Português (aprovado pelo dono, 02/12/2026): trilha numerada; o trecho vem num cartão com a etiqueta de
 *  onde ele está; o raciocínio em texto normal; palavras e contexto (notas) numa caixa azul com o "i", separada da
 *  resolução. */
function ResolucaoTrilha({ passos, materia }: { passos: NonNullable<Resolucao['passos']>; materia?: string }) {
  return (
    <div className="cor-bloco cor-texto">
      <h3 className="cor-tit">Refaça a questão em {passos.length} passos</h3>
      <ol className="cor-trilha">
        {passos.map((p, i) => (
          <li key={i} className={i === passos.length - 1 ? 'ultimo' : undefined}>
            {p.faz && <p className="cor-trilha-faz">{comFracoes(textoCorrecao(p.faz), false, true)}</p>}
            {p.conta && (
              <div className="cor-prova">
                {p.onde && <span className="cor-prova-onde">{p.onde}</span>}
                <Trecho conta={p.conta} materia={materia} />
              </div>
            )}
            {p.porque && <p className="cor-expl">{txt(p.porque)}</p>}
            {!!p.notas?.length && (
              <div className="cor-nota" role="note">
                <span className="cor-nota-i" aria-hidden="true">i</span>
                <div>{p.notas.map(([t, e], k) => <p key={k}><b>{t}:</b> {txt(e)}</p>)}</div>
              </div>
            )}
          </li>
        ))}
      </ol>
    </div>
  );
}

function ResolucaoTexto({ r, materia }: { r: Resolucao; materia?: string }) {
  const passos = (r.passos || []).filter((p) => p.faz || p.conta || p.porque);
  if (!passos.length) return null;
  if (materia === 'por') return <ResolucaoTrilha passos={passos} materia={materia} />;
  return (
    <div className="cor-bloco cor-texto">
      <h3 className="cor-tit">Resolução</h3>
      <ol className="cor-passos">
        {passos.map((p, i) => (
          <li key={i}>
            {p.faz && <p className="cor-expl"><b>{comFracoes(textoCorrecao(p.faz), false, true)}</b></p>}
            {p.conta && <Trecho conta={p.conta} materia={materia} />}
            {p.porque && <p className="cor-expl">{txt(p.porque)}</p>}
          </li>
        ))}
      </ol>
    </div>
  );
}

/** Resolução em texto cortada em peças, um passo por peça (correção em partes do computador): a numeração continua
 *  de uma peça para a outra e o título vai com o 1º passo. */
function pecasTexto(r: Resolucao, materia?: string): Peca[] {
  const passos = (r.passos || []).filter((p) => p.faz || p.conta || p.porque);
  const trilha = materia === 'por';
  return passos.map((p, i) => ({
    id: `passo-${i}`,
    junto: i > 0,
    no: (
      <div className="cor-bloco cor-texto">
        {i === 0 && <h3 className="cor-tit">{trilha ? `Refaça a questão em ${passos.length} passos` : 'Resolução'}</h3>}
        {trilha ? (
          <ol className="cor-trilha" style={{ counterReset: `passo ${i}` }}>
            <li className={i === passos.length - 1 ? 'ultimo' : undefined}>
              {p.faz && <p className="cor-trilha-faz">{comFracoes(textoCorrecao(p.faz), false, true)}</p>}
              {p.conta && (
                <div className="cor-prova">
                  {p.onde && <span className="cor-prova-onde">{p.onde}</span>}
                  <Trecho conta={p.conta} materia={materia} />
                </div>
              )}
              {p.porque && <p className="cor-expl">{txt(p.porque)}</p>}
              {!!p.notas?.length && (
                <div className="cor-nota" role="note">
                  <span className="cor-nota-i" aria-hidden="true">i</span>
                  <div>{p.notas.map(([t, e], k) => <p key={k}><b>{t}:</b> {txt(e)}</p>)}</div>
                </div>
              )}
            </li>
          </ol>
        ) : (
          <ol className="cor-passos" start={i + 1}>
            <li>
              {p.faz && <p className="cor-expl"><b>{comFracoes(textoCorrecao(p.faz), false, true)}</b></p>}
              {/* citação que veio vazia dos dados (só as aspas) não desenha a caixa (varredura de 22/12/2026) */}
              {/[^\s"“”'‘’]/.test(p.conta || '') && <Trecho conta={p.conta!} materia={materia} />}
              {p.porque && <p className="cor-expl">{txt(p.porque)}</p>}
            </li>
          </ol>
        )}
      </div>
    ),
  }));
}

/** Primeira letra maiúscula quando a frase começa por palavra ("o enunciado…", "a tabela…", "calcular…"); variável e função
 *  ("a > 3", "x + 2y", "log 8", "cos 2θ") ficam como estão (varredura de 22/12/2026). */
export function comecoDeFrase(s: string): string {
  return /^(?:[oae]s? (?:\d|[a-zà-ú]{3,})|(?!(?:sen|cos|tg|cotg|sec|arc|log|ln|lim|det|p[HK]|mol|mdc|mmc)\b)[a-zà-ú]{3,}[ ,])/.test(s) ? s.charAt(0).toUpperCase() + s.slice(1) : s;
}

/** O trecho do passo (revisão de 20/11, N3): os itens separados nos dados por " | " (ou em lista com ";") ficam um por
 *  linha, como na resolução animada; o separador nunca aparece cru. */
function Trecho({ conta, materia }: { conta: string; materia?: string }) {
  const itens = itensDaConta(conta, materia);
  if (itens.length <= 1) return <p className="cor-expl cor-trecho">{txt(itens[0] ?? conta)}</p>;
  return <ul className="cor-expl cor-trecho cor-itens">{itens.map((x, k) => <li key={k}>{txt(x)}</li>)}</ul>;
}

/** "Alternativa B — 3/10" vira a letra num quadro e a resposta ao lado, em letra maior quanto mais curta ela é: é o que o aluno
 *  precisa guardar (dono, 30/12/2026, "O que importa é maior"). Texto fora desse formato ("Alternativa C (a incorreta): …") fica
 *  inteiro, como está nos dados. */
export function partesDaResposta(s: string): { letra: Letra | null; resto: string; porte: 'curta' | 'media' | 'longa' } {
  const m = /^\s*(?:Alternativa|Letra)\s+([A-E])\s*(?:[—–:.-]\s*|$)([\s\S]*)$/.exec(s);
  const resto = (m ? m[2] : s).trim();
  return { letra: m ? (m[1] as Letra) : null, resto, porte: resto.length <= 18 ? 'curta' : resto.length <= 60 ? 'media' : 'longa' };
}
/** Fração comprida não quebra linha: a resposta vai para baixo do quadro da letra, na largura toda ("(4 · cos 85°)/(…)", mat/P41b3cb88). */
const FRACAO_LARGA = /\((?:[^()]|\([^()]*\)){22,}\)\s*\/|\/\s*\((?:[^()]|\([^()]*\)){22,}\)/;
/** A resposta fica sozinha ao lado do quadrado, sem o "Alternativa C:" que vinha antes: começa com maiúscula, a não ser que comece por
 *  fórmula, unidade ou função ("x = 8", "f(x) = …", "sen x", "mol/L"). */
const PALAVRA_CURTA = /^(?:[ao]s?|e|é|à|às|aos?|uma?s?|uns|n[ao]s?|d[ao]s?|n[ue]m|em|de|se|só|há|já|ou|eu|me|lá|ir|to|in|of|on|it|is|he|by|an|at|we|if|no|so|as|do|up|be|or) (?=["“‘'«]|\p{Lu}|\p{L}{2,}|[eéaoà] \p{L}{2,}|\d)/u;
const PALAVRA = /^(?!(?:sen|cos|tan|tg|cotg|sec|arc|arcsen|log|ln|lim|det|mol|mdc|mmc|máx|mín|min|cal|atm|bar|rad|kcal|mmHg)(?!\p{L}))\p{Ll}{3,}(?:-\p{L}+)*(?=[\s.,;:)”"'’!?—–/]|$)/u;
/** fórmula escrita com letras: "xyz = x − y − z", "glu – cys – gly"; ali a minúscula tem sentido */
const FORMULA = /^\p{Ll}{1,3}\s*[=<>≤≥≠]|^\p{Ll}{3} [–-] \p{Ll}{3}(?:\s|$)/u;
export const comecaResposta = (t: string) => (!FORMULA.test(t) && (PALAVRA_CURTA.test(t) || PALAVRA.test(t)) ? t.charAt(0).toUpperCase() + t.slice(1) : t);
/** O número não se separa da unidade na quebra de linha ("1,97 × 10⁸ m/s"). */
const colaUnidade = (t: string) => t.replace(/([\d⁰¹²³⁴⁵⁶⁷⁸⁹°]) (?=(?:°C|[kcmMnµ]?(?:m|g|s|L|N|J|W|V|A|K|C|Pa|Hz|mol|cal|eV)|min|h|atm|reais|anos|dias)(?:[²³⁻·/.,;)\s]|$))/g, '$1\u00a0');
function RespostaCerta({ s }: { s: string }) {
  const { letra, resto, porte } = partesDaResposta(s);
  if (!letra) return <p className="cor-resp"><FracoesDaResposta texto={textoCorrecao(s)} /></p>;
  return (
    <p className={`cor-resp com-letra ${porte}` + (FRACAO_LARGA.test(resto) ? ' larga' : '')}>
      <span className="cor-letra"><span className="sr">Alternativa </span>{letra}</span>
      {resto && <span className="cor-valor"><FracoesDaResposta texto={textoCorrecao(colaUnidade(comecaResposta(resto)))} /></span>}
    </p>
  );
}

export function ResolucaoView({ q, r, marcada, materia, origem, partes, oculta, segunda }: { q: Questao; r: Resolucao | null | undefined; marcada: Letra | null;
  /** computador, painel ao lado (dono, 02/12/2026): a correção em partes, sem rolagem, com "Anterior" e "Próxima";
   *  `fim` é o botão da próxima questão (na última parte) e `inicio` o da anterior (na primeira) */
  partes?: { fim: ReactNode; inicio?: ReactNode; /** o botão de avançar pelo teclado (ui/Paginas.tsx) */ avanca?: AvancaParte };
  /** a letra do primeiro erro, quando houve segunda tentativa: a questão entra como errada nos dois casos (dono, 31/12/2026) */ segunda?: Letra | null;
  /** outra aba do painel está aberta: a correção fica guardada onde o aluno parou, e a animação espera */ oculta?: boolean;
  /** matéria quando a questão não tem código de conteúdo (Questão Aprendice da revisão essencial) */ materia?: string;
  /** linha de origem no cabeçalho no lugar da do gabarito e da prova (Questão Aprendice) */ origem?: ReactNode;
  /** sem efeito desde 02/12/2026: a correção não tem mais rodapé de fonte (a linha da fonte fica embaixo da questão) */ semFonte?: boolean }) {
  const acertou = marcada === q.gab;
  const erradaTxt = marcada && !acertou ? r?.erradas?.[marcada] : null;
  // a matéria decide se a "conta" de um passo é conta (letra à mão) ou texto (Português, Inglês, humanas)
  const mat = materia || materiaDoCodigo(q.modulo) || materiaDoCodigo(q.sub) || materiaDaArea(q.conceito);
  // as outras alternativas erradas (a marcada já foi explicada no bloco 1)
  const outras = (Object.entries(r?.erradas || {}) as [Letra, string][])
    .filter(([l, t]) => t && l !== q.gab && !(erradaTxt && l === marcada)).sort(([a], [b]) => a.localeCompare(b));
  // "Por que as outras" na correção em partes: aberto, cada letra vira uma peça (a lista continua na parte seguinte
  // se não couber, em vez de rolar)
  const [abertas, setAbertas] = useState(false);
  useEffect(() => setAbertas(false), [q.id, marcada]);
  const animada = ANIMADAS.has(mat || '');
  const temPassos = !!r && ((r.passos && r.passos.length > 0) || (r.quadro && r.quadro.length > 0));
  // marcou justamente a letra da pegadinha: o mesmo erro não é contado duas vezes (logica/pegadinhaRepetida.ts)
  const caiu = erroEPegadinha(r, q.gab, marcada);
  const pegadinha = caiu ? null : r?.armadilha;
  const blErrei = erradaTxt && (
    <div className="cor-bloco cor-errei">
      <div className="cor-tit-l"><h3 className="cor-tit">Por que eu errei</h3>{caiu && <span className="etq aviso">Você caiu na pegadinha</span>}</div>
      <p className="cor-expl">{txt(caiu ? comecoDeFrase(caiu) : erradaTxt)}</p>
    </div>
  );
  const blPegadinha = pegadinha && (
    <div className="cor-pegadinha">
      <b>A pegadinha</b>
      <p className="cor-expl">{txt(comecoDeFrase(pegadinha))}</p>
    </div>
  );
  const blResposta = r && (r.resposta || pegadinha) && (
    <div className="cor-bloco cor-resposta">
      <h3 className="cor-tit">Resposta correta</h3>
      {r.resposta && <RespostaCerta s={r.resposta} />}
      {(!partes || !r.resposta) && blPegadinha}
    </div>
  );
  const blOutras = outras.length > 0 && (
    <details className="cor-outras">
      <summary>Por que as outras estão erradas</summary>
      <ul>{outras.map(([l, t]) => <li key={l}><b>{l}</b><span className="cor-expl">{txt(t)}</span></li>)}</ul>
    </details>
  );
  const pecas = useMemo<Peca[]>(() => {
    if (!partes) return [];
    const l: Peca[] = [];
    if (!r) l.push({ id: 'sem', no: <p className="miolo">A resolução comentada desta questão está em revisão pela banca do Aprendice. O gabarito acima já está confirmado.</p> });
    if (blErrei) l.push({ id: 'errei', no: blErrei });
    if (blResposta) l.push({ id: 'resposta', no: blResposta });
    // resposta comprida: as duas não cabiam numa parte, e a pegadinha ficava cortada no meio, sem sinal (30/12/2026)
    if (r?.resposta && blPegadinha) l.push({ id: 'pegadinha', junto: true, comAntes: 18, no: <div className="cor-bloco cor-resposta">{blPegadinha}</div> });
    if (r && temPassos) {
      if (animada) l.push({ id: 'animada', cheia: true, no: <ResolucaoAnimada r={r} materia={mat} encaixada oculta={oculta} /> });
      else l.push(...pecasTexto(r, mat));
    }
    if (outras.length) {
      const item = ([lt, t]: [Letra, string]) => <li key={lt}><b>{lt}</b><span className="cor-expl">{txt(t)}</span></li>;
      l.push({ id: 'outras', no: (
        <details className="cor-outras" open={abertas} onToggle={(e) => setAbertas((e.currentTarget as HTMLDetailsElement).open)}>
          <summary>Por que as outras estão erradas</summary>
          {abertas && <ul>{item(outras[0])}</ul>}
        </details>
      ) });
      if (abertas) outras.slice(1).forEach((o) => l.push({ id: `outras-${o[0]}`, junto: true, no: <div className="cor-outras cont"><ul>{item(o)}</ul></div> }));
    }
    return l;
  }, [q.id, r, marcada, mat, !!partes, abertas, oculta]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <MateriaDoTexto.Provider value={mat}>
    <section className={'resolucao' + (acertou ? ' ok' : marcada ? ' err' : '') + (partes ? ' em-partes' : '')} aria-labelledby="res-tit" hidden={oculta}>
      <header className="res-cab">
        <span className={'res-selo ' + (acertou ? 'ok' : marcada ? 'err' : '')}>
          <Icone nome={acertou ? 'check' : marcada ? 'fechar' : 'info'} tam={18} />
        </span>
        <div>
          <h2 id="res-tit">{!q.gab ? 'Questão anulada: não entra na correção.' : acertou ? (segunda ? `Agora sim: é a ${q.gab}.` : 'Você acertou') : marcada ? <><span className="res-voce">Você marcou {segunda && segunda !== marcada ? `${segunda} e depois ${marcada}` : marcada}.</span> <span className="res-certa">A resposta correta é {q.gab}.</span></> : `Gabarito: ${q.gab}`}</h2>
          {/* a fonte da prova e a do gabarito ficam numa linha só, embaixo da questão (dono, 02/12/2026: nada de fonte no meio
              da correção); aqui só o aviso do gabarito do Aprendice, que o princípio 2 pede também na correção */}
          {segunda && <p className="res-gab-ap"><Link className="etq aviso sc-erros" to={`/m/${mat}`} state={{ ver: 'erros' }}><span>Conta como errada e fica em <u>Revise seus erros</u></span></Link></p>}
          {origem ?? (avisoGabarito(q) && <p className="res-gab-ap"><span className="etq aviso"><Icone nome="info" tam={14} /> {avisoGabarito(q)}</span></p>)}
        </div>
      </header>

      {partes ? <Paginas pecas={pecas} fim={partes.fim} inicio={partes.inicio} avanca={partes.avanca} chave={q.id + (marcada || '')} /> : (
        <>
          {!r && <p className="miolo">A resolução comentada desta questão está em revisão pela banca do Aprendice. O gabarito acima já está confirmado.</p>}
          {/* 1. Por que eu errei: o que faltou no raciocínio de quem marcou esta letra (só quando errou) */}
          {blErrei}
          {/* 2. Resposta correta + a pegadinha */}
          {blResposta}
          {/* 3. Resolução animada (um motor só para todas: logica/motorConta.ts) */}
          {r && temPassos && (animada ? <ResolucaoAnimada r={r} materia={mat} oculta={oculta} /> : <ResolucaoTexto r={r} materia={mat} />)}
          {/* 4. Por que as outras estão erradas: fechado, abre ao clicar */}
          {r && blOutras}
        </>
      )}
    </section>
    </MateriaDoTexto.Provider>
  );
}
