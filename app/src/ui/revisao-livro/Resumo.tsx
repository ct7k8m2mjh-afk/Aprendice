import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { urlRevisao } from '../../dados/revisao';
import type { MateriaId } from '../../dados/tipos';
import { escolheImagem, type TopicoGeral } from '../../logica/revisaoGeral';
import { rotaLivro } from '../../logica/revisaoLivro';
import { cap } from '../comum';
import { TextoMat } from '../Formula';
import { IcoCuidado, k, PaginaDupla, Seta, SetaE } from './comum';

/**
 * TÓPICO SEM LIÇÃO ESCRITA: abre no mesmo livro, numa página dupla simples, só com o que já existe na revisão geral
 * (docs/revisao/<m>/geral.json: pontos e pegadinha, desenhados pelo mesmo componente da revisão geral; a imagem do dono,
 * quando há). Sem passos e sem conteúdo novo. "Lido" e "marcado para rever" são os mesmos da revisão geral
 * (EstadoMateria.geral): o que o aluno já marcou continua valendo.
 */
export function Resumo({ m, t, ant, prox, nomeSub, lido, marc, onLido, onMarc }: {
  m: MateriaId; t: TopicoGeral; ant: TopicoGeral | null; prox: TopicoGeral | null; nomeSub: (id: string) => string | undefined;
  lido: boolean; marc: boolean; onLido: () => void; onMarc: () => void;
}) {
  const [falhou, setFalhou] = useState(false);
  useEffect(() => { setFalhou(false); }, [t.imagem.img]);
  const img = escolheImagem(t.imagem, falhou);
  const subs = t.subs.filter((x) => nomeSub(x));
  return (
    <PaginaDupla classe="resumo"
      esq={
        <article className="lv-rs">
          <header className="lv-rs-cab">
            <span className="lv-rt">{t.capitulo}</span>
            <h1>{t.titulo}</h1>
            <p>O resumo deste tópico. A lição em passos ainda está sendo escrita.</p>
          </header>
          <ol className="lv-rs-pontos">
            {t.pontos.map((p, i) => <li key={i}><span className="lv-vp-n" aria-hidden="true">{i + 1}</span><p><TextoMat t={p} /></p></li>)}
          </ol>
        </article>
      }
      dir={
        <div className="lv-rs lv-rs-d">
          {t.pegadinha && <div className="lv-cuidado lv-rs-cuidado"><IcoCuidado /><p><b>Cuidado</b><TextoMat t={t.pegadinha} /></p></div>}
          {img && <figure className="lv-rs-fig"><img src={urlRevisao(m, img)} alt={t.imagem.descricao} loading="lazy" onError={() => setFalhou(true)} /></figure>}
          {subs.length > 0 && (
            <div className="lv-rs-treino">
              <span className="lv-rt">Treine com questões de prova</span>
              {subs.map((x) => <Link key={x} to={`/m/${m}/escada/${x}`}>{cap(nomeSub(x)!)}<Seta /></Link>)}
            </div>
          )}
          <div className="lv-rs-acoes">
            <button type="button" className={lido ? 'lv-bt-2 lv-alto' : 'lv-bt-ir'} aria-pressed={lido} onClick={onLido}>{lido ? 'Lido' : 'Marcar como lido'}</button>
            <button type="button" className={k('bt-2 alto', marc && 'ligado')} aria-pressed={marc} onClick={onMarc}>{marc ? 'Marcado para rever' : 'Marcar para rever'}</button>
          </div>
        </div>
      }
      folioE={<><b>1</b>{ant ? <Link className="lv-volta-mapa" to={rotaLivro(m, ant.id)} title={ant.titulo}><SetaE />{ant.titulo}</Link> : <span>{t.capitulo}</span>}</>}
      folioD={<>{prox ? <Link className="lv-volta-mapa lv-vai" to={rotaLivro(m, prox.id)} title={prox.titulo}>{prox.titulo}<Seta /></Link> : <span>{t.titulo}</span>}<b>2</b></>}
    />
  );
}
