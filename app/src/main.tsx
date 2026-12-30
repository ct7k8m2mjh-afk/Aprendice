import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './estilo/base.css';
import './estilo/app.css';
import './estilo/telas.css';
import './estilo/sistema.css';
import './estilo/icones-tema.css'; // ícones de tema no círculo (comando 19)
import './estilo/inicio.css'; // aba Início, capa da matéria e arte da matéria (comando 32)
import './estilo/regiao.css'; // filtro de região onde o aluno pratica (pedido do dono, 09/11/2026)
import './estilo/dominio.css'; // agenda pela data da prova e painel de domínio (comando 24, fase 2)
import './estilo/hoje.css'; // tela Hoje e Escudo TRI (comando 24, fase 3)
import './estilo/perfil.css'; // Meu perfil: painel do nome, no topo (dono, 12/12/2026)
import './estilo/tipografia.css'; // guia tipográfico: carregado por último
import './estilo/correcao.css'; // correção em 4 blocos + resolução animada (comando 20)
import './estilo/grade-texto.css'; // texto na grade do caderno (dono, 27/11/2026)
import './estilo/fundo.css'; // fundo de todas as abas: papel, aguada e o "A" grande no canto (dono, 13/12/2026)
import './estilo/flashcard.css'; // cartão do flashcard e aba Flashcards (dono, 16/12/2026)
import './estilo/baralho.css'; // o baralho da matéria (aprovado pelo dono em 30/12/2026)
import './estilo/simulados-mapa.css'; // aba Simulados no mapa (pedido do Aaron, 24/12/2026)
import './estilo/inicio3.css'; // Início da proposta "Cartões" (pedido do Aaron, 24/12/2026); vale só com o Início aberto
import { App } from './App';
import { preparaConteudo } from './dados/conteudo';
import { iniciaConta } from './estado/sessao';
import { iniciaGradeTexto } from './ui/gradeTexto';

// texto direto sobre a folha sentado nas linhas do quadriculado (aprovado pelo dono, 27/11/2026)
iniciaGradeTexto();

// contas de verdade (20/11/2026): abre a sessão guardada e junta o progresso com a nuvem, sem esperar o conteúdo
iniciaConta();

// publicação nova com o site aberto: o arquivo da versão anterior some (404) e a tela ficava em branco
// (auditoria de 07/12/2026). O Vite avisa com vite:preloadError; recarrega uma vez para pegar a versão nova.
window.addEventListener('vite:preloadError', (ev) => {
  try {
    if (sessionStorage.getItem('ap-recarregou') === '1') return;
    sessionStorage.setItem('ap-recarregou', '1');
  } catch { /* sem sessionStorage: recarrega mesmo assim */ }
  ev.preventDefault();
  location.reload();
});
window.addEventListener('load', () => { setTimeout(() => { try { sessionStorage.removeItem('ap-recarregou'); } catch { /* nada */ } }, 10000); });

preparaConteudo().then(() => {
  createRoot(document.getElementById('raiz')!).render(<StrictMode><App /></StrictMode>);
});
