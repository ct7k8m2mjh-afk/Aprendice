import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useMateria } from '../dados/conteudo';
import { materia as infoMateria } from '../dados/materias';
import type { MateriaId } from '../dados/tipos';
import { useMateriaEstado } from '../estado/loja';
import { conteudoMarcada, esqueceSessao, marcadasPorSituacao } from '../logica/marcadas';
import { fonteDaQuestao } from '../logica/numeroProva';
import { Carregando, useTitulo } from '../ui/comum';
import { Icone } from '../ui/Icone';
import { alternaMarcada } from './Questao';

const SITUACAO = { errada: 'Errou na última vez', nova: 'Ainda não respondidas', certa: 'Acertou na última vez' };

/**
 * As questões que o aluno marcou em "Revisar depois", na matéria (dono, 07/12/2026: fora da aba Revisão). Separadas por como foi a
 * última vez; em cada uma, a prova e o conteúdo (só depois de respondida: antes, o nome pode dizer a resposta). O marcador à direita tira a marca ali mesmo; a
 * linha fica até o aluno sair da tela, para ele poder voltar atrás.
 */
export function Marcadas() {
  const m = useParams().m as MateriaId, mc = useMateria(m), s = useMateriaEstado(m), info = infoMateria(m);
  useTitulo('Questões marcadas');
  useEffect(esqueceSessao, []);
  const [inicio, setInicio] = useState<{ m: string; g: ReturnType<typeof marcadasPorSituacao> } | null>(null);
  if (!info) return <div className="conteudo vazio"><h3>Matéria não encontrada</h3><Link to="/materias" className="btn sec">Ver matérias</Link></div>;
  if (!mc) return <div className="conteudo"><Carregando /></div>;
  if (!inicio || inicio.m !== m) { setInicio({ m, g: marcadasPorSituacao(mc, s) }); return null; }
  const nomeSub = new Map(mc.conteudo.modulos.flatMap((x) => x.subs.map((c) => [c.id, c.nome] as const)));
  return (
    <div className={`conteudo m-${m}`}>
      <nav className="migalhas rm-volta"><Link to={`/m/${m}`}><Icone nome="esquerda" tam={16} />{info.nome}</Link></nav>
      <div className="titulo-pag"><div><h1>Questões marcadas</h1></div></div>
      {!inicio.g.length ? (
        <div className="vazio"><h3>Nenhuma questão marcada</h3><p>Na tela da questão, clique em <Icone nome="marcador" tam={16} /> para guardar aqui as que quiser rever.</p><Link to={`/m/${m}`} className="btn sec">Voltar para {info.nome}</Link></div>
      ) : inicio.g.map((g) => (
        <section key={g.id} className="bloco mc-tema" aria-labelledby={'mc-' + g.id}>
          <h2 id={'mc-' + g.id}>{SITUACAO[g.id]}</h2>
          <ul>
            {g.l.map((q) => {
              const eq = s.q[q.id], fonte = fonteDaQuestao(q), sub = conteudoMarcada(q, eq, nomeSub.get(q.sub));
              return (
                <li key={q.id} className={eq?.rev ? undefined : 'mc-fora'}>
                  <Link to={`/m/${m}/q/${q.id}?ctx=marcadas`} className="linha-lista">
                    <span><span className="tit">{fonte}</span>{sub && <><br /><span className="det">{sub}</span></>}</span>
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
