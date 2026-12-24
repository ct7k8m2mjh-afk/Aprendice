import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MATERIAS_MENU } from '../../dados/materias';
import type { MateriaId } from '../../dados/tipos';
import { QTDS_CONTEUDO } from '../../logica/simulados';
import { enderecoDaEscolhaDeConteudo } from '../../logica/mapaProvas';
import { Icone } from '../Icone';
import { setasDoGrupo } from './setas';

/**
 * Simulado por conteúdo, na aba Simulados (pedido do Aaron, 24/12/2026): o aluno escolhe a matéria e a quantidade, e
 * "Escolher os conteúdos" abre, na própria aba, a escolha de conteúdos que o site já tem, com a matéria e a quantidade
 * já marcadas. Sem matéria, o botão não leva a lugar nenhum: avisa "Escolha a matéria primeiro." e põe o foco nas matérias.
 */
export function BlocoConteudo() {
  const nav = useNavigate();
  const [m, setM] = useState<MateriaId | null>(null);
  const [n, setN] = useState<number>(20);
  const [falta, setFalta] = useState(false);
  const mats = useRef<HTMLDivElement>(null);
  const ir = () => {
    if (!m) { setFalta(true); mats.current?.querySelector<HTMLElement>('button')?.focus(); return; }
    nav(enderecoDaEscolhaDeConteudo(m, n));
  };
  return (
    <section className={'sbr-bloco sbr-b2' + (m ? ` com-mat m-${m}` : '')} aria-labelledby="sbr-tit-conteudo">
      <h2 className="sbr-tt" id="sbr-tit-conteudo">Simulado <span className="sbr-t2">por conteúdo</span></h2>
      <p className="sbr-frase">Questões de prova só dos conteúdos que você escolher.</p>
      <div className="sbr-mats" ref={mats} role="radiogroup" aria-label="Matéria" onKeyDown={setasDoGrupo}>
        {MATERIAS_MENU.map((x, i) => (
          <button key={x.id} type="button" role="radio" className={`m-${x.id}`} aria-checked={m === x.id} tabIndex={m === x.id || (!m && i === 0) ? 0 : -1} onClick={() => { setM(x.id); setFalta(false); }}>
            <i aria-hidden="true" /><Icone nome="check" tam={16} />{x.nome}
          </button>
        ))}
      </div>
      <p className={'sbr-b2-nota' + (falta && !m ? ' sbr-nota' : '')} role="status">{falta && !m ? 'Escolha a matéria primeiro.' : ''}</p>
      <div className="sbr-b2-pe">
        <div className="sbr-qtd" role="radiogroup" aria-label="Quantas questões" onKeyDown={setasDoGrupo}>
          {QTDS_CONTEUDO.map((k) => <button key={k} type="button" role="radio" className="num" aria-checked={n === k} tabIndex={n === k ? 0 : -1} onClick={() => setN(k)}>{k}</button>)}
        </div>
        <span className="sbr-qtd-rot" aria-hidden="true">questões</span>
        <button type="button" className="sbr-tecla sbr-b2-ir" onClick={ir}>Escolher os conteúdos</button>
      </div>
    </section>
  );
}
