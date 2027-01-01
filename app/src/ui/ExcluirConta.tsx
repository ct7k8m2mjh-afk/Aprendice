import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { excluirConta, useConta } from '../estado/sessao';
import { Icone } from './Icone';

const PALAVRA = 'EXCLUIR';

/** Excluir minha conta (LGPD; decisão do dono, 20/11/2026): duas etapas — abrir o aviso e confirmar escrevendo a palavra.
 *  Fica em Configurações desde 12/12/2026, quando a tela Meu perfil virou o painel do topo (ui/MenuPerfil.tsx). */
export function ExcluirConta() {
  const conta = useConta();
  const nav = useNavigate();
  const local = conta.fase === 'local';
  const [aberto, setAberto] = useState(false);
  const [txt, setTxt] = useState('');
  const [erro, setErro] = useState('');
  const [indo, setIndo] = useState(false);
  const pode = txt.trim().toUpperCase() === PALAVRA && !indo;
  const fecha = () => { setAberto(false); setTxt(''); setErro(''); };
  const exclui = async () => {
    if (!pode) return;
    setIndo(true); setErro('');
    const r = await excluirConta();
    setIndo(false);
    if (r) { setErro(r); return; }
    nav('/boas-vindas', { replace: true });
  };
  return (
    <section className="bloco secao exclui-conta" aria-labelledby="exc-tit">
      <h2 className="sec-tit" id="exc-tit">Excluir minha conta</h2>
      {!aberto ? (
        <>
          <p className="miolo">{local
            ? 'Apaga o perfil e todo o progresso guardados neste aparelho. Não dá para desfazer.'
            : 'Apaga a sua conta e todos os seus dados, na nuvem e neste aparelho: e-mail, perfil de estudo e progresso. Não dá para desfazer.'}</p>
          <div><button className="btn fantasma exc-abre" onClick={() => setAberto(true)}><Icone nome="lixo" /> Excluir minha conta</button></div>
        </>
      ) : (
        <form className="confirma-zera" onSubmit={(ev) => { ev.preventDefault(); void exclui(); }}>
          <p><b>Excluir sua conta?</b> {local
            ? 'O perfil, as provas-alvo, as datas, a meta, todo o progresso e as cópias de segurança deste aparelho serão apagados.'
            : 'A conta, o perfil, as provas-alvo, as datas, a meta e todo o progresso serão apagados da nuvem e deste aparelho. Esta ação não pode ser desfeita: para voltar a estudar, será preciso criar outra conta. Se quiser guardar uma cópia, baixe o progresso acima, em “Meus dados”, antes de continuar.'}</p>
          <div className="campo">
            <label htmlFor="exc-conf">Para confirmar, escreva {PALAVRA}</label>
            <input id="exc-conf" value={txt} onChange={(ev) => setTxt(ev.target.value)} autoComplete="off" autoCapitalize="characters" spellCheck={false} autoFocus />
          </div>
          {erro && <p className="exc-erro" role="alert">{erro}</p>}
          <div className="fc-acoes">
            <button type="button" className="btn sec" onClick={fecha}>Cancelar</button>
            <button type="submit" className="btn perigo" disabled={!pode}>{indo ? 'Excluindo…' : 'Excluir conta'}</button>
          </div>
        </form>
      )}
    </section>
  );
}
