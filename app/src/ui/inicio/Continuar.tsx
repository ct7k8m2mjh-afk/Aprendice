/**
 * A faixa logo abaixo do cartão da prova (Aaron, rodadas 16 a 24 da proposta; no site em 24/12/2026).
 * Aluno que já estudou: "Continue de onde parou", que abre a próxima questão do conteúdo em que ele estava.
 * Aluno novo: as boas-vindas, com o camaleão que sai da camuflagem e acena; "Escolher a matéria" leva ao plano de estudos.
 */
import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import type { MateriaConteudo, MateriaId } from '../../dados/tipos';
import { nomeMateria } from '../../dados/materias';
import { esqueceRespostas } from '../../logica/historico';
import { ligaCamaleao } from './camaleao';
import { medidasObjeto, nomeMateriaDoTema, objetoDe, urlObjeto } from './pecas';

export interface OndeParou { m: MateriaId; sub: string; modulo: string; prox: string; posicao: number; total: number; /** conteúdo todo feito: as questões que vão abrir em branco de novo */ refaz?: string[] }

export function Continuar({ onde, conteudo }: { onde: OndeParou; conteudo: MateriaConteudo | undefined }) {
  const vai = useNavigate();
  const mod = conteudo?.modulos.find((x) => x.id === onde.modulo);
  const sub = mod?.subs.find((x) => x.id === onde.sub);
  const obj = objetoDe(onde.m, onde.modulo), [w, h] = medidasObjeto(obj);
  // "Genética: 1ª lei de Mendel": o tema e o conteúdo; quando o conteúdo já repete o nome do tema, só ele
  const tema = mod && sub ? (sub.nome.toLowerCase().startsWith(mod.nome.toLowerCase()) ? sub.nome : `${mod.nome}: ${sub.nome}`) : mod?.nome || '';
  return (
    <section className={`nv-cont m-${onde.m}`} aria-labelledby="nv-cont-t" data-bloco="continuar">
      <div className="nv-cont-faixa">
        <img src={urlObjeto(obj)} alt="" width={w} height={h} />
        <div className="nv-cont-txt">
          <h2 id="nv-cont-t" className="tt">Continue <span className="t2">de onde parou</span></h2>
          <p className="nv-cont-linha"><span className="pz-mat">{nomeMateriaDoTema(onde.m, nomeMateria(onde.m), onde.modulo)}</span>{tema && <span className="nv-cont-tema">{tema}</span>}</p>
          {onde.total > 0 && onde.posicao > 0 && <p className="nv-cont-onde">Questão <b>{onde.posicao}</b> de {onde.total}</p>}
        </div>
        <button type="button" className="pz-tecla pz-tecla-mat nv-tecla-x" onClick={() => { if (onde.refaz) esqueceRespostas(onde.refaz); vai(`/m/${onde.m}/q/${encodeURIComponent(onde.prox)}?ctx=escada`); }}>Continuar</button>
      </div>
    </section>
  );
}

/** `comBotao`: "Escolher a matéria" some quando o plano já tem tarefa (o passo seguinte passa a ser "Começar"). */
export function BoasVindas({ comBotao, aoEscolher }: { comBotao: boolean; aoEscolher: () => void }) {
  const caixa = useRef<HTMLDivElement>(null);
  useEffect(() => (caixa.current ? ligaCamaleao(caixa.current) : undefined), []);
  return (
    <section className="nv-cont bv17 bv18" aria-labelledby="nv-cont-t" data-bloco="continuar" data-estado17="boas-vindas">
      <div className="nv-cont-faixa">
        <span className="bv18-esp" aria-hidden="true" />
        <div className="cm20" ref={caixa} />
        <div className="nv-cont-txt">
          <h2 id="nv-cont-t" className="tt">Boas-vindas <span className="t2">ao Aprendice</span></h2>
          <p className="bv17-p">Aqui você estuda pelas questões que já caíram nas provas, da mais fácil à mais difícil.</p>
        </div>
        {comBotao && <button type="button" className="pz-tecla bv17-bt bv17-vai" onClick={aoEscolher}>Escolher a matéria</button>}
      </div>
    </section>
  );
}
