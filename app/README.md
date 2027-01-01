# APRENDICE: o site

Um site (navegador no computador, no celular e no tablet; por enquanto, só no computador — decisão do dono, 13/12/2026). Publicado em https://aprendice.vercel.app. As contas de verdade e o progresso na nuvem (Supabase) estão prontos no código, mas no ar só ligam com `VITE_CONTAS_REAIS=1`, que o dono autoriza (`docs/contas.md`, na raiz do repositório); sem isso, o login é o de demonstração e o progresso fica salvo no aparelho. A correção por IA é simulada.

## Tecnologia (em uma frase cada)
- **React + TypeScript**: o site é feito de peças (telas e componentes), e o TypeScript aponta erros antes de o aluno vê-los.
- **Vite**: monta o site e abre a versão de desenvolvimento.
- **Capacitor**: permitiria empacotar o site como aplicativo de loja, mas isso está fora do plano (decisão do dono, 05/11/2026).

## Como rodar no seu computador
É preciso ter o **Node.js** (versão 20 ou mais nova) e o **Python 3** com as bibliotecas Pillow, numpy e scipy (`python3 -m pip install pillow numpy scipy`).

```bash
cd app
```

```bash
npm install
```

```bash
npm run conteudo
```

Esse passo monta o conteúdo do site a partir do `app-atual/` e de `docs/` (ícones, capas e revisão), que ficam na raiz do repositório, e de `conteudo-fonte/` (provas e matérias novas). Leva alguns minutos (cerca de 4) e gera `public/conteudo/`, que fica fora do git.

```bash
npm run dev
```

Depois abra http://localhost:5173 no navegador.

## Prévia de arquivo único
O comando abaixo gera `dist-previa/index.html`, que abre com dois cliques, sem instalar nada, e a pasta `dist-previa/provas/`, com as provas completas, lidas sob demanda quando a prévia é servida por um endereço.

```bash
npm run previa
```

Ele traz todas as matérias e todas as telas. Os prints originais ficam só em alguns conteúdos por matéria, para o arquivo caber em cerca de 14 MB. Nos demais, a questão aparece em texto, com um aviso.

## Testes

```bash
npm test
```

São mais de 1.600 testes (contagem de 21/12/2026). Eles conferem, entre outras coisas:
- integridade do conteúdo: mesmas questões e mesmos ids do protótipo, gabarito, fonte, print e resolução;
- correção local;
- revisão espaçada;
- níveis de dificuldade e feedback por nível;
- migração do progresso.

Antes de entregar ou publicar, rode a conferência por programa, da raiz do repositório (a pasta acima de `app/`). Ela não substitui ver as telas (`CLAUDE.md`, princípio 9):

```bash
ferramentas/coordenacao/confere.sh
```

Ele converte o conteúdo (só se a fonte mudou), confere os tipos, roda todos os testes e monta o site. No fim aparece "CONFERE: OK", ou "CONFERE: FALHOU" com a etapa e onde ler os erros.

```bash
node scripts/fluxo.cjs
```

Com o `npm run dev` rodando, esse script percorre no navegador os fluxos principais, como um aluno, em 1440 px no tema claro e em 1280 px no escuro (só computador, por enquanto). Para conferir outro endereço (um site montado, por exemplo), passe-o no fim: `node scripts/fluxo.cjs http://127.0.0.1:4830/` (ele e o `prints.cjs` precisam do Playwright, que não vem no `npm install`: `npm i -g playwright@1.63.0 && npx playwright install --with-deps chromium`; se o script não achar o módulo, rode com `NODE_PATH=$(npm root -g)`):
1. login de demonstração e boas-vindas;
2. responder uma questão;
3. recarregar e conferir que o progresso ficou;
4. revisão;
5. flashcard;
6. treino geral;
7. simulado de prova inteira;
8. importação do progresso do protótipo;
9. troca de tema e busca.

```bash
DEMO=1 node scripts/prints.cjs pasta-de-saida
```

Tira os prints das telas do site nos temas claro e escuro, em 1280 e 1440 px (só computador, por enquanto). Depois da pasta, aceita um filtro (parte do nome da tela ou da vista, como `questao` ou `1440-escuro`) e o endereço do site: `node scripts/prints.cjs pasta-de-saida questao http://127.0.0.1:4830/`. Com `DEMO=1`, usa progresso de demonstração (lido de `public/conteudo/`).

## Onde está cada coisa
| Pasta | O que tem |
|---|---|
| `scripts/converte.py` | conversor do protótipo; os ids nunca mudam |
| `scripts/palavras-de-verdade.ts` | gera a lista de palavras escritas certo que a busca não corrige; rodar de novo quando entrar muito conteúdo |
| `conteudo-fonte/catalogo-vestibulares.json` | catálogo nacional de 75 vestibulares, com fonte |
| `src/dados/` | tipos do conteúdo, carregamento, matérias (cores) e provas |
| `src/estado/` | progresso do aluno: loja, formato salvo e migração do protótipo |
| `src/logica/` | correção local, revisão espaçada, estatísticas, simulados e IA simulada |
| `src/telas/` | uma tela por arquivo |
| `src/ui/` | peças comuns: casca, ícones, questão, resolução e cartões |
| `src/estilo/` | visual herdado do protótipo: tokens, componentes e telas |

## Trocar o "simulado" pelo real, depois
- **Login**: as contas reais (Supabase Auth) já estão no código (`src/nuvem/cliente.ts`, `src/estado/sessao.ts`) e ligam com `VITE_CONTAS_REAIS=1`. Sem isso, vale o login de demonstração (`perfil` no `src/estado/loja.ts`). Detalhes: `docs/contas.md`.
- **Progresso**: o aparelho continua sendo a cópia de trabalho (`src/estado/loja.ts`, função `salvaJa`); com as contas ligadas, `src/estado/sessao.ts` e `src/estado/mescla.ts` enviam e juntam o progresso com a nuvem.
- **IA**: `src/logica/ia.ts` tem a mesma interface que a correção real terá.
