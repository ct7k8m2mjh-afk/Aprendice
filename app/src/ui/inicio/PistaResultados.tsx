/**
 * Meus resultados no Início (Aaron, rodadas 13 a 24 da proposta; no site em 24/12/2026): a pista de corrida, com uma
 * bandeira para cada um dos últimos simulados que o aluno entregou. Cada bandeira leva à correção daquele simulado;
 * "Ver todos" leva à lista completa, na aba Simulados. Sem simulado feito, a pista fica sem bandeiras e chama para o primeiro.
 */
import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import type { Estado } from '../../estado/tipos';
import { resultadosDaPista } from '../../logica/inicio';
import { semRodadas } from '../../logica/refazer';
import { IcSeta } from './pecas';
import { montaPista } from './pista';

export function PistaResultados({ e, prova }: { e: Estado; prova: string | null }) {
  const vai = useNavigate();
  const { bandeiras, dif, total } = resultadosDaPista(semRodadas(e.simuladosFeitos || []));
  const janela = useRef<HTMLDivElement>(null), palco = useRef<HTMLDivElement>(null);
  // a pista só é remontada quando os resultados (ou a prova da chegada) mudam
  const chave = JSON.stringify([bandeiras, prova]);
  useEffect(() => {
    if (!janela.current || !palco.current) return;
    return montaPista(janela.current, palco.current, bandeiras, prova || 'Sua prova');
  }, [chave]); // eslint-disable-line react-hooks/exhaustive-deps
  const frase = total === 0 ? 'Cada simulado que você fizer vira uma bandeira nesta pista.'
    : total === 1 ? 'Cada simulado que você faz vira uma bandeira.'
    : dif > 0 ? <>A nota subiu <b>{dif} {dif === 1 ? 'ponto' : 'pontos'}</b> desde o primeiro.</>
    : dif < 0 ? <>A nota caiu <b>{-dif} {dif === -1 ? 'ponto' : 'pontos'}</b> desde o primeiro.</>
    : 'A nota está igual à do primeiro.';
  const chegada = prova ? `a prova ${prova}` : 'a sua prova';
  const rotulo = bandeiras.length
    ? `Pista de corrida com os seus resultados, do mais antigo ao mais novo: ${bandeiras.map((b) => `${b.nome}, ${b.n}%${b.melhor ? ', a sua melhor nota' : ''}`).join('; ')}. A chegada é ${chegada}.`
    : `Pista de corrida ainda sem bandeiras. A chegada é ${chegada}.`;
  return (
    <section className="op-sec pv" aria-labelledby="pv-t" data-bloco="pista">
      <div className="pv-cartao">
        <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true" focusable="false">
          <defs>
            <pattern id="pv-xz" width="16" height="16" patternUnits="userSpaceOnUse"><rect width="16" height="16" fill="#FCFAF5" /><rect width="8" height="8" fill="#2B2722" /><rect x="8" y="8" width="8" height="8" fill="#2B2722" /></pattern>
            <linearGradient id="pv-g-creme" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFFEFA" /><stop offset=".6" stopColor="#F6F0E2" /><stop offset="1" stopColor="#E4DAC4" /></linearGradient>
            <linearGradient id="pv-g-lima" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#DCFE31" /><stop offset=".6" stopColor="var(--marca-lima)" /><stop offset="1" stopColor="#ACC800" /></linearGradient>
            <linearGradient id="pv-mad" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#C99A62" /><stop offset=".55" stopColor="#A9794A" /><stop offset="1" stopColor="#7E5632" /></linearGradient>
          </defs>
        </svg>
        <header className="pv-cab">
          <h2 className="tt" id="pv-t">Meus <span className="t2">resultados</span></h2>
          <p>{frase}</p>
          {total > 0
            ? <button type="button" className="pv-todos" onClick={() => vai('/simulados#meus-resultados')}>Ver todos<IcSeta /></button>
            : prova ? <button type="button" className="pv17-bt" onClick={() => vai('/simulados')}>Fazer o primeiro simulado</button> : null}
        </header>
        {/* com bandeiras que são links, a pista é um grupo com nome (uma imagem não pode ter links dentro) */}
        <div className="pv-janela pv-3d" role={bandeiras.length ? 'group' : 'img'} aria-label={rotulo} ref={janela}>
          <div className="pv-palco" ref={palco} />
        </div>
      </div>
    </section>
  );
}
