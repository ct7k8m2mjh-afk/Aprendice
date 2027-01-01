import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useMateria } from '../dados/conteudo';
import { materia as infoMateria } from '../dados/materias';
import type { MateriaId } from '../dados/tipos';
import { useEstado, useMateriaEstado } from '../estado/loja';
import { conteudoMarcada, marcadasPorTema, situacao } from '../logica/marcadas';
import { fonteDaQuestao } from '../logica/numeroProva';
import { agendaDe, filaDe } from '../logica/revisao';
import { Carregando, cap, useTitulo } from '../ui/comum';
import { Icone } from '../ui/Icone';
import { alternaMarcada } from './Questao';

const SITUACAO = { nova: 'Ainda não respondida', certa: 'Acertou na última vez', errada: 'Errou na última vez' };

/**
 * As questões que o aluno marcou em "Revisar depois", na matéria (dono, 07/12/2026: fora da aba Revisão). Separadas por tema; em cada uma, a prova,
 * o conteúdo (só depois de respondida: antes, o nome pode dizer a resposta) e como foi a última vez. O marcador à direita tira a marca ali mesmo; a
 * linha fica até o aluno sair da tela, para ele poder voltar atrás.
 */
export function Marcadas() {
  const m = useParams().m as MateriaId, mc = useMateria(m), s = useMateriaEstado(m), e = useEstado(), info = infoMateria(m);
  useTitulo('Questões marcadas');
  const [inicio, setInicio] = useState<{ m: string; g: ReturnType<typeof marcadasPorTema> } | null>(null);
  if (!info) return <div className="conteudo vazio"><h3>Matéria não encontrada</h3><Link to="/materias" className="btn sec">Ver matérias</Link></div>;
  if (!mc) return <div className="conteudo"><Carregando /></div>;
  if (!inicio || inicio.m !== m) { setInicio({ m, g: marcadasPorTema(mc, s) }); return null; }
  const ag = agendaDe(e), nomeSub = new Map(mc.conteudo.modulos.flatMap((x) => x.subs.map((c) => [c.id, c.nome] as const)));
  return (
    <div className={`conteudo m-${m}`}>
      <nav className="migalhas rm-volta"><Link to={`/m/${m}`}><Icone nome="esquerda" tam={16} />{info.nome}</Link></nav>
      <div className="titulo-pag"><div><h1>Questões marcadas</h1></div></div>
      {!inicio.g.length ? (
        <div className="vazio"><h3>Nenhuma questão marcada</h3><p>Na tela da questão, clique em <Icone nome="marcador" tam={16} /> para guardar aqui as que quiser rever.</p><Link to={`/m/${m}`} className="btn sec">Voltar para {info.nome}</Link></div>
      ) : inicio.g.map((g) => (
        <section key={g.id} className="bloco mc-tema" aria-labelledby={'mc-' + g.id}>
          <h2 id={'mc-' + g.id}>{cap(g.nome)}</h2>
          <ul>
            {g.l.map((q) => {
              const eq = s.q[q.id], sit = situacao(eq), fonte = fonteDaQuestao(q), sub = conteudoMarcada(q, eq, nomeSub.get(q.sub), !!filaDe(eq, ag));
              return (
                <li key={q.id} className={eq?.rev ? undefined : 'mc-fora'}>
                  <Link to={`/m/${m}/q/${q.id}?ctx=marcadas`} className="linha-lista">
                    <span><span className="tit">{fonte}</span><br /><span className="det">{sub && `${sub} · `}<span className={sit === 'errada' ? 'mc-errou' : undefined}>{SITUACAO[sit]}</span></span></span>
                  </Link>
                  <button type="button" className={'q-marca' + (eq?.rev ? ' marcado' : '')} aria-pressed={!!eq?.rev} aria-label={`Revisar depois: ${fonte}`} title={eq?.rev ? 'Tirar a marca' : 'Marcar de novo'} onClick={() => alternaMarcada(m, q.id)}><Icone nome="marcador" /></button>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
