import { Link, Navigate, useSearchParams } from 'react-router-dom';
import { useTodasMaterias } from '../dados/conteudo';
import { MATERIAS_ATIVAS, nomeMateria } from '../dados/materias';
import type { MateriaId } from '../dados/tipos';
import { useEstado } from '../estado/loja';
import { feita } from '../logica/respostas';
import { agendaDe, filaDe, emDias } from '../logica/revisao';
import { Carregando, useTitulo } from '../ui/comum';
import { Icone, type NomeIcone } from '../ui/Icone';
import { areasDe, rotaMateria } from '../logica/materiaInteira';
import { estadoMateriaVazio } from '../estado/tipos';
import { revisoesVencidas } from '../logica/cicloRevisao';
import { fonteDaQuestao } from '../logica/numeroProva';
import { conceitoMarcada } from '../logica/escada';
import '../estilo/revisao.css';

type Aba = 'conteudos' | 'marcadas';
const TITULOS: Record<Aba, string> = { conteudos: 'Conteúdos para rever', marcadas: 'Questões marcadas' };
const APOIO: Partial<Record<Aba, string>> = {
  conteudos: 'Cada conteúdo revisado em slides volta na data marcada ao fim da revisão.',
};
/** Partes que saíram: a Revisão tem só teoria e a entrada dos flashcards (dono, 07/12/2026). O endereço antigo leva ao
 *  lugar novo: as questões que voltam e os próximos dias ficam no Início. */
const SAIU: Record<string, string> = { questoes: '/', agenda: '/', dominio: '/', flash: '/flashcards' };
const abaDe = (q: string | null): Aba | null => (q && Object.prototype.hasOwnProperty.call(TITULOS, q) ? (q as Aba) : null);

/** Cartazes da tela inicial da Revisão, na ordem do site: os 4 primeiros na fileira de cima (grandes), os outros 5 na de
 *  baixo. Peças: public/conteudo/revisao/<matéria>-<peça>.webp (scripts/capas.py, PECAS_REVISAO); a posição de cada uma
 *  (classes o1, o2, o3) está em estilo/revisao.css. Papel, tinta e fita: src/assets/revisao/ (scripts/arte_revisao.cjs). */
const CARTAZES: { id: MateriaId; pecas: string[] }[] = [
  { id: 'mat', pecas: ['compasso', 'piramide', 'esfera'] },
  { id: 'por', pecas: ['maquina-de-escrever', 'porta-tinta', 'caneta'] },
  { id: 'qui', pecas: ['frasco', 'cristal', 'molecula'] },
  { id: 'bio', pecas: ['microscopio', 'borboleta', 'planta'] },
  { id: 'fis', pecas: ['pendulo', 'lampada'] },
  { id: 'his', pecas: ['coluna-antiga', 'ampulheta'] },
  { id: 'geo', pecas: ['globo-terra', 'bussola'] },
  { id: 'ing', pecas: ['balao-vermelho', 'balao-rose'] },
  { id: 'fs', pecas: ['coruja', 'balanca'] },
];
const PECAS = import.meta.env.BASE_URL + 'conteudo/revisao/';

function Cartaz({ c }: { c: (typeof CARTAZES)[number] }) {
  const nome = nomeMateria(c.id);
  return (
    <article className={`rm-cz rm-${c.id} m-${c.id}`}>
      <i className="rm-arte" aria-hidden />
      <div className="rm-cena" aria-hidden>
        {c.id === 'qui' && (
          <svg className="rm-bolhas" viewBox="0 0 100 150" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
            <g fill="currentColor" fillOpacity=".13"><circle cx="22" cy="130" r="8" /><circle cx="50" cy="98" r="13" /><circle cx="30" cy="62" r="7" /><circle cx="66" cy="40" r="19" /><circle cx="36" cy="14" r="5" /></g>
            <path d="M17.5 127.5a5.5 5.5 0 0 1 4-3.5M42 94a9 9 0 0 1 7-6M54 35a13.5 13.5 0 0 1 10-9" />
          </svg>
        )}
        {c.pecas.map((p, i) => <img key={p} className={`rm-obj o${i + 1}`} src={`${PECAS}${c.id}-${p}.webp`} alt="" draggable={false} />)}
      </div>
      <div className="rm-cz-pe">
        <h2 className="rm-nome">{c.id === 'fs' ? <>Filosofia<br />e Sociologia</> : nome}</h2>
        <Link className="rm-btn" to={areasDe(c.id) ? rotaMateria(c.id) : `/m/${c.id}/geral`} aria-label={`Revisar ${nome}`}>Revisar</Link>
      </div>
    </article>
  );
}

export function Revisao() {
  useTitulo('Revisão');
  const [qs] = useSearchParams();
  const q = qs.get('aba');
  const aba = abaDe(q);
  // a tela padrão (cartazes) não usa os bancos: aparece na hora, sem baixar as 9 matérias (auditoria de 07/12/2026:
  // ~4,2 MB e 380 ms travados no celular); os bancos só vêm quando o aluno abre uma parte que precisa deles
  // endereço antigo da sessão do dia (/revisao?seguir=): as questões abrem pelo Início (dono, 07/12/2026)
  if (qs.get('seguir') != null) return <Navigate replace to={`/inicio/revisar?${qs.toString()}`} />;
  if (q && Object.prototype.hasOwnProperty.call(SAIU, q)) return <Navigate replace to={SAIU[q]} />;
  if (!aba) return <CartazesRevisao />;
  return <RevisaoComDados aba={aba} />;
}

function CartazesRevisao() {
  const ativos = CARTAZES.filter((c) => MATERIAS_ATIVAS.some((m) => m.id === c.id));
  return (
    <div className="conteudo rm">
      <div className="rm-in">
        <header className="rm-tp"><h1>Escolha uma matéria e revise.</h1></header>
        <section className="rm-fila rm-cima" aria-label="Matemática, Português, Química e Biologia">
          {ativos.slice(0, 4).map((c) => <Cartaz key={c.id} c={c} />)}
        </section>
        <section className="rm-fila rm-baixo" aria-label="Física, História, Geografia, Inglês, Filosofia e Sociologia">
          {ativos.slice(4).map((c) => <Cartaz key={c.id} c={c} />)}
        </section>
      </div>
    </div>
  );
}

/** As outras partes (?aba=...): precisam dos bancos das matérias. */
function RevisaoComDados({ aba }: { aba: Aba }) {
  const todas = useTodasMaterias();
  const e = useEstado();
  if (!todas) return <div className="conteudo"><Carregando /></div>;
  const agora = Date.now();
  const ag = agendaDe(e, agora);

  const porMat = todas.map((mc) => {
    const s = e.materias[mc.id] || estadoMateriaVazio();
    const marcadas = mc.banco.filter((q) => s.q[q.id]?.rev);
    // revisão em slides (ciclo de 5 tempos): conteúdos que voltam hoje e os que ficaram no meio
    const nomeSub = (sub: string) => mc.conteudo.modulos.flatMap((x) => x.subs).find((x) => x.id === sub)?.nome || sub;
    const conteudos = [...new Set([...revisoesVencidas(s, agora), ...Object.entries(s.revs || {}).filter(([, r]) => r.and).map(([sub]) => sub)])]
      .map((sub) => ({ sub, nome: nomeSub(sub), andamento: !!s.revs?.[sub]?.and }));
    return { mc, s, marcadas, conteudos };
  });
  const totMarc = porMat.reduce((a, x) => a + x.marcadas.length, 0);
  const totCont = porMat.reduce((a, x) => a + x.conteudos.length, 0);

  return (
    <div className="conteudo">
      <nav className="migalhas rm-volta"><Link to="/revisao"><Icone nome="esquerda" tam={16} />Voltar às matérias</Link></nav>
      <div className="titulo-pag"><div><h1>{TITULOS[aba]}</h1>{APOIO[aba] && <p className="sub">{APOIO[aba]}</p>}</div></div>

      {aba === 'conteudos' && (totCont === 0 ? (
        <div className="vazio"><h3>Nenhum conteúdo para rever hoje</h3><p>Ao fim da revisão em slides de um conteúdo (na tela do tema), o site marca a data em que ele volta. Nesse dia, ele aparece aqui.</p></div>
      ) : (
        <div className="bloco">
          {porMat.flatMap(({ mc, conteudos }) => conteudos.map((c) => (
            <Link key={mc.id + c.sub} to={`/m/${mc.id}/revisao/${c.sub}?de=revisao`} className={`linha-lista rv-linha-cont m-${mc.id}`}>
              <span className="mini"><Icone nome={`m_${mc.id}` as NomeIcone} /></span>
              <span><span className="tit">{c.nome.charAt(0).toUpperCase() + c.nome.slice(1)}</span><br /><span className="det">{nomeMateria(mc.id)} · revisão em slides · <b className={c.andamento ? 'rv-cont-and' : 'rv-cont-hoje'}>{c.andamento ? 'continuar' : 'para hoje'}</b></span></span>
              <Icone nome="direita" />
            </Link>
          )))}
        </div>
      ))}

      {aba === 'marcadas' && (totMarc === 0 ? (
        <div className="vazio"><h3>Nenhuma questão marcada</h3><p>Use o marcador na tela da questão para guardar as que quiser rever.</p></div>
      ) : (
        <div className="bloco">
          {porMat.flatMap(({ mc, marcadas, s }) => marcadas.map((q) => {
            const f = filaDe(s.q[q.id], ag);
            return (
              <Link key={q.id} to={`/m/${mc.id}/q/${q.id}?ctx=escada`} className={`linha-lista m-${mc.id}`}>
                <span className="mini"><Icone nome="marcador" /></span>
                <span><span className="tit" style={{ fontSize: 15 }}>{fonteDaQuestao(q)}</span><br /><span className="det">{[nomeMateria(mc.id), conceitoMarcada(q, feita(s.q[q.id]), !!f), f ? `volta ${emDias(f.vence)}` : ''].filter(Boolean).join(' · ')}</span></span>
                <Icone nome="direita" />
              </Link>
            );
          }))}
        </div>
      ))}
    </div>
  );
}
