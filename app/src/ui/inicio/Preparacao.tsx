/**
 * Sua preparação para a prova, no Início (Aaron, rodadas 15 a 19 da proposta; no site em 24/12/2026): quantos dos
 * temas que mais caem na prova aberta o aluno já treinou (rosca por matéria) e as três matérias onde falta mais, cada
 * uma com "Treinar", que leva ao Treino geral daquela matéria, o que já sorteia dos temas que mais caem (30/12/2026: antes
 * só abria a página da matéria). Vai à abertura do treino, como toda entrada de fora da matéria. Sem prova escolhida, chama para escolher a prova.
 * A conta está em logica/inicio.ts (preparacao).
 */
import { useState, type CSSProperties } from 'react';
import { useNavigate } from 'react-router-dom';
import { nomeMateria } from '../../dados/materias';
import type { MateriaId } from '../../dados/tipos';
import type { Preparacao as Prep } from '../../logica/inicio';
import { paraAProva } from './CartaoProva';
import { useAoVer, useSobe } from './pecas';

export function Preparacao({ prep, prova, aoEscolherProva }: { prep: Prep; prova: string | null; aoEscolherProva: () => void }) {
  const vai = useNavigate();
  const [ref, visto] = useAoVer<HTMLDivElement>(0.35);
  const [luz, setLuz] = useState<MateriaId | null>(null);
  const n = useSobe(prep.treinados, visto);
  const total = prep.temas;
  // a rosca: cada matéria ocupa um arco do tamanho da quantidade de temas dela; dentro, o que já foi treinado
  let ini = 0;
  const arcos = prep.materias.map((x, k) => { const a = { ...x, k, de: ini, L: x.temas * 10 - 5 }; ini += x.temas * 10; return a; });
  const rotulo = prep.treinados
    ? `${prep.treinados} de ${total} temas treinados. ${prep.materias.map((x) => `${nomeMateria(x.m)} ${x.treinados} de ${x.temas}`).join(', ')}.`
    : `Nenhum dos ${total} temas treinado ainda.`;
  const acende = (m: MateriaId | null) => setLuz(m);
  return (
    <section className={'bq p15' + (prova ? '' : ' vazia17') + (visto ? ' vivo' : '') + (luz ? ' com-luz' : '')} aria-labelledby="bq-t" data-bloco="preparacao">
      <div className="bq-cartao" ref={ref}>
        <h2 id="bq-t" className="tt mp-tit">Sua preparação <span className="t2">{paraAProva(prova)}</span></h2>
        <div className="p15-topo">
          <div className="bq-rosca" role="img" aria-label={rotulo}>
            <svg viewBox="0 0 240 240" aria-hidden="true">
              {arcos.map((a) => {
                const comum = { cx: 120, cy: 120, r: 96, pathLength: total * 10, strokeDashoffset: -a.de, 'data-id': a.m };
                const cheio = { '--lf': ((a.L * a.treinados) / a.temas).toFixed(1), '--k': a.k } as CSSProperties;
                const cl = (b: string) => `${b} m-${a.m}${luz === a.m ? ' luz' : ''}`;
                return [
                  <circle key={a.m + 't'} className={cl('bq-t')} {...comum} strokeDasharray={`${a.L} ${total * 10 - a.L}`} />,
                  <circle key={a.m + 'b'} className={cl('bq-b')} {...comum} style={cheio} />,
                  <circle key={a.m + 'f'} className={cl('bq-f')} {...comum} style={cheio} />,
                ];
              })}
            </svg>
          </div>
          {prova
            ? <p className="p15-num"><b>{n}</b><span>de {total} temas que mais caem</span></p>
            : <p className="pe17-p">Escolha a prova e veja aqui os temas que mais caem nela.</p>}
        </div>
        <h3 id="bq-ft" className="p15-h">{prep.comProgresso ? 'Onde falta mais' : 'Por onde começar'}</h3>
        <ul className="bq-faltas" aria-labelledby="bq-ft" aria-hidden={prova ? undefined : true} ref={(el) => { if (el) { if (prova) el.removeAttribute('inert'); else el.setAttribute('inert', ''); } }}>
          {prep.faltas.map((x) => (
            <li key={x.m} className={`m-${x.m}${luz === x.m ? ' luz' : ''}`} data-id={x.m} onPointerEnter={() => acende(x.m)} onPointerLeave={() => acende(null)} onFocus={() => acende(x.m)} onBlur={() => acende(null)}>
              <p><b className="pz-mat">{nomeMateria(x.m)}</b>
                {prep.comProgresso
                  ? <span>{x.temas - x.treinados === 1 ? 'falta' : 'faltam'} <b>{x.temas - x.treinados}</b> de {x.temas} {x.temas === 1 ? 'tema' : 'temas'}</span>
                  : <span><b>{x.temas}</b> {x.temas === 1 ? 'tema que mais cai' : 'temas que mais caem'}</span>}</p>
              <button type="button" className="pz-tecla pz-tecla-mat bq-tecla" aria-label={`Treinar ${nomeMateria(x.m)}`} onClick={() => vai(`/m/${x.m}/treino`)}>Treinar</button>
            </li>
          ))}
        </ul>
        {!prova && (
          <button type="button" className="pe17-bt" onClick={aoEscolherProva}>
            <svg className="pe19-ic" viewBox="0 0 20 20" aria-hidden="true"><rect x="4" y="9" width="12" height="8.5" rx="2.2" /><path d="M6.8 9V6.6a3.2 3.2 0 0 1 6.4 0V9" /></svg>Escolher a prova
          </button>
        )}
      </div>
    </section>
  );
}
