import { HashRouter, Navigate, Route, Routes, useLocation, useParams } from 'react-router-dom';
import { Casca } from './ui/Casca';
import { EstiloMaterias } from './ui/comum';
import { useEstado } from './estado/loja';
import { materiaAtual } from './dados/tipos';
import { BoasVindas } from './telas/BoasVindas';
import { Inicio, RevisarHoje } from './telas/Inicio';
import { ListaMaterias, Materia } from './telas/Materia';
import { Tema } from './telas/Tema';
import { Escada } from './telas/Escada';
import { QuestaoTela } from './telas/Questao';
import { Marcadas } from './telas/Marcadas';
import { Treino } from './telas/Treino';
import { TreinoMisto } from './telas/TreinoMisto';
import { FlashcardsGeral } from './telas/FlashcardsGeral';
import { linkFlash } from './logica/sessaoFlash';
import { Simulados } from './telas/Simulados';
import { SimuladoExec, SimuladoNovo, SimuladoConteudo, SimuladoRefazer } from './telas/SimuladoExec';
import { SimuladoResultado } from './telas/SimuladoResultado';
import { NumeroDaProva } from './logica/numeroProva';
import { Revisao } from './telas/Revisao';
import { RevisaoSlides } from './telas/RevisaoSlides';
import { EssencialMateria, RevisaoEssencial } from './telas/RevisaoEssencial';
import { RevisaoGeralRota } from './telas/RevisaoLivro';
import { SessaoHojeTela } from './telas/Hoje';
import { Provas, ProvaDetalhe } from './telas/Provas';
import { Config } from './telas/Config';
import { Abertura } from './ui/Abertura';
import { defineTelaCheia, useTelaCheia } from './ui/telaCheia';
import { useEffect } from 'react';
import { useConta } from './estado/sessao';
import { useTrazSimulados } from './estado/trazSimulados';
import { Privacidade } from './telas/Privacidade';
import { NaoEncontrada } from './telas/NaoEncontrada';
import { MateriaDoTexto } from './ui/Fracao';

function Rotas() {
  const e = useEstado();
  const loc = useLocation();
  useTrazSimulados(e.simuladosFeitos);
  // sistema do protótipo: o menu continua visível no estudo e no simulado em andamento; some só na "Tela cheia" escolhida pelo aluno
  const telaCheia = useTelaCheia();
  const estudo = /^\/m\/\w+\/(q|treino|revisao|essencial\/)/.test(loc.pathname) || loc.pathname === '/flashcards' || loc.pathname.startsWith('/simulado/agora') || loc.pathname === '/hoje/sessao';
  useEffect(() => { if (!estudo) defineTelaCheia(false); }, [estudo]);
  // contas de verdade (20/11/2026): a privacidade abre sem conta; sem sessão (ou sem perfil de estudo), as boas-vindas
  const conta = useConta();
  // no modo de demonstração (fase 'local') quem já tem perfil está dentro: a privacidade abre na casca (revisão de 21/11, casca N1)
  if (loc.pathname === '/privacidade' && ((conta.fase !== 'dentro' && conta.fase !== 'local') || !e.perfil)) return <Privacidade />;
  if (conta.fase === 'carregando') return null;
  if (conta.fase === 'fora' || conta.fase === 'nova-senha') return loc.pathname === '/boas-vindas' ? <BoasVindas /> : <Navigate to="/boas-vindas" replace />;
  // com perfil aberto, as boas-vindas não reabrem (no modo local um novo cadastro apagava o perfil de quem estava dentro; revisão 02/12)
  if (e.perfil && loc.pathname === '/boas-vindas' && (conta.fase === 'dentro' || conta.fase === 'local')) return <Navigate to="/" replace />;
  if (!e.perfil && loc.pathname !== '/boas-vindas') return <Navigate to="/boas-vindas" replace />;
  const foco = estudo && telaCheia;
  if (loc.pathname === '/boas-vindas') return <BoasVindas />;
  // endereços antigos de Filosofia (/m/fil) e de Sociologia (/m/soc) levam à matéria unida, com o resto do caminho
  const antiga = loc.pathname.match(/^\/m\/(fil|soc)(\/.*)?$/);
  if (antiga) return <Navigate to={'/m/' + materiaAtual(antiga[1]) + (antiga[2] || '') + loc.search} replace />;
  return (
    <Casca foco={foco}>
      {/* a matéria da tela decide o que é fração no texto (revisão de 21/11/2026, dados R1) */}
      <MateriaDoTexto.Provider value={/^\/m\/(\w+)/.exec(loc.pathname)?.[1]}>
      <Routes>
        <Route path="/" element={<Inicio />} />
        <Route path="/inicio/revisar" element={<RevisarHoje />} />
        <Route path="/materias" element={<ListaMaterias />} />
        <Route path="/m/:m" element={<Materia />} />
        <Route path="/m/:m/tema/:mod" element={<Tema />} />
        <Route path="/m/:m/escada/:sub" element={<Escada />} />
        <Route path="/m/:m/q/:id" element={<QuestaoTela />} />
        <Route path="/m/:m/marcadas" element={<Marcadas />} />
        <Route path="/m/:m/treino" element={<Treino />} />
        <Route path="/treino-geral" element={<TreinoMisto />} />
        <Route path="/m/:m/revisao/:sub" element={<RevisaoSlides />} />
        <Route path="/m/:m/essencial" element={<EssencialMateria />} />
        <Route path="/m/:m/essencial/:tema" element={<RevisaoEssencial />} />
        {/* Matemática abre no livro de revisão (dono, 13/12/2026); as outras matérias continuam na tela de tópicos */}
        <Route path="/m/:m/geral" element={<RevisaoGeralRota />} />
        <Route path="/m/:m/geral/:parte" element={<RevisaoGeralRota />} />
        {/* flashcard se estuda só na aba Flashcards (dono, 30/12/2026): os endereços de dentro da matéria levam para lá */}
        <Route path="/m/:m/flashcards" element={<FlashNaAba />} />
        <Route path="/m/:m/flashcards/sessao" element={<FlashNaAba />} />
        <Route path="/simulados" element={<Simulados />} />
        <Route path="/simulados/prova/:chave" element={<SimuladoNovo />} />
        <Route path="/simulados/conteudo" element={<SimuladoConteudo />} />
        <Route path="/simulados/refazer/:ts" element={<SimuladoRefazer />} />
        {/* número da questão da prova só no simulado (decisão d03 do dono, 02/12/2026; logica/numeroProva.ts) */}
        <Route path="/simulado/agora" element={<NumeroDaProva.Provider value={true}><SimuladoExec /></NumeroDaProva.Provider>} />
        <Route path="/simulado/resultado/:ts" element={<NumeroDaProva.Provider value={true}><SimuladoResultado /></NumeroDaProva.Provider>} />
        {/* aba Hoje arquivada (dono, 29/11/2026: "esta aba é desnecessária"); o código fica em telas/Hoje.tsx e
            uma sessão já aberta ainda pode ser terminada em /hoje/sessao */}
        <Route path="/hoje" element={<Navigate to="/" replace />} />
        <Route path="/hoje/sessao" element={<SessaoHojeTela />} />
        <Route path="/revisao" element={<Revisao />} />
        {/* aba Flashcards: todas as matérias (ou as escolhidas), direto no cartão (dono, 16/12/2026) */}
        <Route path="/flashcards" element={<FlashcardsGeral />} />
        {/* a aba Desempenho saiu do site (dono, 02/12/2026): o desempenho fica no Início */}
        <Route path="/desempenho" element={<Navigate to="/" replace />} />
        <Route path="/provas" element={<Provas />} />
        <Route path="/provas/:id" element={<ProvaDetalhe />} />
        {/* a tela Meu perfil saiu (dono, 12/12/2026): virou o painel do nome, no topo (ui/MenuPerfil.tsx) */}
        <Route path="/perfil" element={<Navigate to="/" replace />} />
        <Route path="/config" element={<Config />} />
        <Route path="/privacidade" element={<Privacidade />} />
        <Route path="*" element={<NaoEncontrada />} />
      </Routes>
      </MateriaDoTexto.Provider>
    </Casca>
  );
}

/** Os endereços antigos de flashcards de uma matéria abrem a aba já nela (e no cartão pedido, ?c=); com replace, o Voltar do
 *  navegador volta para onde o aluno estava. */
function FlashNaAba() {
  const { m } = useParams();
  const c = new URLSearchParams(useLocation().search).get('c');
  return <Navigate to={linkFlash(m || '', c)} replace />;
}

export function App() {
  return (
    <HashRouter>
      <EstiloMaterias />
      <Rotas />
      <Abertura />
    </HashRouter>
  );
}
