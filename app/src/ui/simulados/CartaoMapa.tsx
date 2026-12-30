import { Link } from 'react-router-dom';
import type { KeyboardEvent, ReactNode } from 'react';
import { Icone } from '../Icone';
import { plural } from '../comum';
import { LINKS_DO_CATALOGO, ROMANOS, falaDoCartao, quantosVestibulares, rotuloDosAtalhos, verboDoCartao, type Escolha, type Grupo, type Instituicao, type Sugestao } from '../../logica/mapaProvas';
import type { ParteEnem } from '../../logica/simulados';
import { setasDoGrupo } from './setas';

/** O que o corpo do cartão do mapa mostra, do mais específico ao mais geral: o resultado da busca, a prova escolhida,
 *  a lista de uma cidade, o estado aberto ou, no Brasil inteiro, os atalhos do aluno ("Suas provas" para quem escolheu
 *  provas-alvo; "Prova nacional", com o ENEM, para quem ainda não escolheu). */
export interface CartaoMapaProps {
  /** resultado da busca; null quando nada foi digitado */
  sug: { linhas: Sugestao[]; mais: number } | null;
  /** a busca deu num estado que ainda não tem prova: a frase do mapa ("Ainda não temos provas da Bahia."); vazio nos outros casos */
  semProva: string;
  escolha: Escolha | null;
  lugar: Grupo | null;
  /** o estado aberto: nome e instituições */
  estado: { nome: string; lista: Instituicao[] } | null;
  atalhos: { suas: boolean; provas: Instituicao[] };
  /** para onde a seta do cartão volta ("São Paulo"); null no Brasil inteiro */
  voltaPara: string | null;
  aoVoltar: () => void;
  /** `ano`: o ano digitado na busca ("enem 2024"); a prova abre nele */
  aoAbrirProva: (id: string, ano?: string) => void;
  aoAbrirCidade: (id: string) => void;
  aoAbrirUf: (uf: string) => void;
  aoTrocarAno: (ano: string) => void;
  aoTrocarProva: (edId: string) => void;
  aoTrocarParte: (pt: ParteEnem) => void;
  aoIr: () => void;
  /** a seta para cima na primeira linha da busca devolve o foco ao campo */
  aoSairDaLista: () => void;
}

function Atalho({ o, aoAbrir }: { o: Instituicao; aoAbrir: (id: string) => void }) {
  return (
    <button type="button" className="sbr-atalho" data-k={`at:${o.id}`} onClick={() => aoAbrir(o.id)}>
      <span className="sbr-atxt"><b>{o.sigla}</b><span>{o.onde}</span></span>
      <Icone nome="direita" tam={20} />
    </button>
  );
}

export function CartaoMapa(p: CartaoMapaProps) {
  const seta = p.voltaPara
    ? <button type="button" className="sbr-volta" data-k="c-volta" aria-label={`Voltar para ${p.voltaPara}`} onClick={p.aoVoltar}><Icone nome="esquerda" tam={20} /></button>
    : null;
  const cabeca = (nome: string, extra?: ReactNode) => <div className="sbr-cab">{seta}<h3 className="sbr-nome">{nome}</h3>{extra}</div>;

  if (p.sug) {
    if (!p.sug.linhas.length) return <p className="sbr-cvazio" role="status">{p.semProva || 'Não achamos essa prova.'}<span>Tente o nome da universidade, da cidade ou do estado.</span></p>;
    // setas para cima e para baixo andam pela lista; acima da primeira linha, o foco volta ao campo
    const anda = (ev: KeyboardEvent<HTMLUListElement>) => {
      if (ev.key !== 'ArrowDown' && ev.key !== 'ArrowUp') return;
      const b = (ev.target as HTMLElement).closest('button');
      if (!b) return;
      ev.preventDefault();
      const todos = [...ev.currentTarget.querySelectorAll('button')], i = todos.indexOf(b) + (ev.key === 'ArrowDown' ? 1 : -1);
      if (i < 0) p.aoSairDaLista(); else todos[i]?.focus();
    };
    return (
      <>
        <ul className="sbr-sug" aria-label="Resultados da busca" onKeyDown={anda}>
          {p.sug.linhas.map((x, i) => (
            <li key={x.tipo + (x.tipo === 'uf' ? x.uf : x.id)}>
              <button type="button" data-k={`sug:${i}`} onClick={() => (x.tipo === 'uf' ? p.aoAbrirUf(x.uf) : x.tipo === 'cidade' ? p.aoAbrirCidade(x.id) : p.aoAbrirProva(x.id, x.ano))}>
                <b>{x.t}</b><span>{x.s}</span>
              </button>
            </li>
          ))}
        </ul>
        {p.sug.mais > 0 && <p className="sbr-sug-mais">E mais {p.sug.mais}. Continue digitando.</p>}
      </>
    );
  }

  if (p.escolha) {
    const s = p.escolha, o = s.inst;
    return (
      <div className="sbr-prova">
        {cabeca(o.sigla, o.alvo >= 0 ? <span className="sbr-sua">Sua prova</span> : null)}
        <p className="sbr-sub">{o.nome !== o.sigla && <>{o.nome}<br /></>}{o.onde}</p>
        {o.anos.length === 1 ? <p className="sbr-um num">{s.ano}</p> : (
          <div className="sbr-grupo">
            <span className="sbr-rot" id="sbr-rot-ano">Ano</span>
            <div className="sbr-chips" role="radiogroup" onKeyDown={setasDoGrupo} aria-labelledby="sbr-rot-ano">
              {o.anos.map((a) => <button key={a} type="button" role="radio" className="sbr-chip num" data-k={`ano:${a}`} aria-checked={a === s.ano} tabIndex={a === s.ano ? 0 : -1} onClick={() => p.aoTrocarAno(a)}>{a}</button>)}
            </div>
          </div>
        )}
        {s.partes ? (
          <div className="sbr-grupo">
            <span className="sbr-rot" id="sbr-rot-ed">Qual parte</span>
            <div className="sbr-chips" role="radiogroup" onKeyDown={setasDoGrupo} aria-labelledby="sbr-rot-ed">
              {s.partes.map((x) => <button key={x.id} type="button" role="radio" className="sbr-chip" data-k={`ed:${x.id}`} aria-checked={x.id === s.parte} tabIndex={x.id === s.parte ? 0 : -1} onClick={() => p.aoTrocarParte(x.id)}>{x.nome}</button>)}
            </div>
          </div>
        ) : s.doAno.length > 1 && (
          <div className="sbr-grupo">
            <span className="sbr-rot" id="sbr-rot-ed">Qual prova de {s.ano}</span>
            <div className="sbr-chips" role="radiogroup" onKeyDown={setasDoGrupo} aria-labelledby="sbr-rot-ed">
              {s.doAno.map((x, i) => (
                <button key={x.id} type="button" role="radio" className="sbr-chip" data-k={`ed:${x.id}`} data-ed="" aria-checked={x.id === s.ed.id} tabIndex={x.id === s.ed.id ? 0 : -1} onClick={() => p.aoTrocarProva(x.id)}>
                  <b>{ROMANOS[i] || i + 1}</b>{s.nomes[i] && <span>{s.nomes[i]}</span>}
                </button>
              ))}
            </div>
          </div>
        )}
        <div className="sbr-pe">
          <p className="sbr-info num"><b>{plural(s.q, 'questão', 'questões')}</b><span aria-hidden="true">·</span>{s.tempo}</p>
          <button type="button" className="sbr-tecla lima sbr-ir" data-k="c-ir" aria-label={falaDoCartao(s)} onClick={p.aoIr}>
            {verboDoCartao(s.acao)}<span className="sbr-seta" aria-hidden="true"><Icone nome="seta" tam={18} /></span>
          </button>
          {LINKS_DO_CATALOGO && <Link className="sbr-sobre" to={`/provas/${o.id}`}>Sobre a prova</Link>}
        </div>
      </div>
    );
  }

  if (p.lugar) {
    const g = p.lugar;
    return (
      <>
        {cabeca(g.texto)}
        <p className="sbr-sub">{quantosVestibulares(g.membros.length)}</p>
        <div className="sbr-sigs">
          {g.membros.map((o) => <button key={o.id} type="button" className={'sbr-sig' + (o.alvo >= 0 ? ' sua' : '')} data-k={`sig:${o.id}`} aria-label={o.alvo >= 0 ? `${o.sigla}, sua prova` : undefined} onClick={() => p.aoAbrirProva(o.id)}>{o.sigla}</button>)}
        </div>
      </>
    );
  }

  if (p.estado) {
    const suas = p.estado.lista.filter((o) => o.alvo >= 0).sort((a, b) => a.alvo - b.alvo);
    return (
      <>
        {cabeca(p.estado.nome)}
        <p className="sbr-sub">{quantosVestibulares(p.estado.lista.length)}</p>
        {suas.length > 0 && <>
          <span className="sbr-rot sbr-rot2">{suas.length > 1 ? 'Suas provas aqui' : 'Sua prova aqui'}</span>
          <div className="sbr-atalhos">{suas.map((o) => <Atalho key={o.id} o={o} aoAbrir={p.aoAbrirProva} />)}</div>
        </>}
      </>
    );
  }

  if (!p.atalhos.provas.length) return null;
  return (
    <>
      <span className="sbr-rot">{rotuloDosAtalhos(p.atalhos)}</span>
      <div className="sbr-atalhos">{p.atalhos.provas.map((o) => <Atalho key={o.id} o={o} aoAbrir={p.aoAbrirProva} />)}</div>
    </>
  );
}
