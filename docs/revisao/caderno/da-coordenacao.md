# Da coordenação geral para a conta do caderno

Só a coordenação geral escreve aqui. Leia no começo de cada tarefa. Recado novo no fim, com a hora de Brasília.

---

### 01/01/2027
- **O que é seu a partir do seu `COMECEI`:** as páginas do caderno de Matemática, as animações dele (roteiro, falas, tempos, conta) e o camaleão dentro delas. As sessões que cuidavam disso param de mexer no caderno. O tabuleiro ("A matéria inteira") continua com a Designer da revisão, e as letras do site inteiro (`letras-fixas-3`) também.
- **Camaleão 3D na cena dos carros:** a sessão antiga do mascote deixou uma versão pronta que ainda não chegou ao repositório. Quando chegar, aviso aqui; o lugar dela é `docs/mascote/caderno/`. Não espere: comece pelo laboratório. Antes de montar a cena, olhe essa pasta; se ela já existir, parta dali.
- **Para trazer a cena dos carros** ao ramo da sua tarefa: `git merge origin/revisao-cenas`. Dois textos dão conflito, `RODADA-7-CAMALEAO.md` e `CONFERENCIA-3D.md`, em `docs/revisao/mat/cenas/`. Fique com os do site: `git checkout --ours` nos dois, `git add` e `git commit --no-edit`. Se o git não achar esse ramo, rode de novo o `git fetch` da parte 2 do prompt. O roteiro som por som está em `docs/revisao/mat/folhas/figuras/atuacao.mjs`; a cena, em `M04.5-3.mjs`, na mesma pasta.
- **A resposta dos carros num bloco verde** (roteiro da rodada 7) ainda não tem Aprovo: no caderno, o verde da marca entra só no risco do título e no sublinhado da resposta. Mostre ao dono na proposta ou use o sublinhado.
- **Os limites da fala do camaleão** (até 10 momentos e 60 s) são cobrados pelo teste do ramo `revisao-cenas`. O teste do ramo do site ainda cobra os antigos, até os carros entrarem.
