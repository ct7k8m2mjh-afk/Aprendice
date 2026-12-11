# Estado — Designer Matérias

Sessão: session_01Tq253WmRmsGTDc6uKifpz3. Última atualização: 2026-12-09 (Brasília).

## Feito
- 09/12 primeiro turno: leitura do prompt, ambiente preparado (npm ci, converte.py, tsc sem erro), envio testado (`push --dry-run` ok).
- Navegação como aluno no ar: Mat, Por, Bio (1440 claro), Quí, His (1280 escuro), Fís, Ing (390 claro, por dentro). Sem rolagem lateral e sem erro no console em nenhuma tela. `acessibilidade.cjs` no ar (8 rotas das matérias, claro e escuro): nenhum problema.
- Leitura curta mandada à coordenação.

## Página de aprovação
- ArtifactData em https://claude.ai/artifact/YXDSWvB8uX5SJZXvydZaua: "no such artifact or no access" (09/12). Sem acesso nesta conta, como a coordenação avisou.

## Propostas abertas
- 11/12: `mat-2-progresso` refeito só para computador (container só acima de 1100 px; celular fica como está). Os três `proposta.md` não tinham entrado no commit; recriados em design-propostas.
- **mat-1-movimento-reduzido** (urgente) — pacote pronto em `design-propostas/propostas/mat-1-movimento-reduzido/` (commit 8b410c04): imagens, `proposta.md`, `mudanca.patch`. Esperando a coordenação publicar (página sem acesso). O código está só no patch (scratchpad e na pasta da proposta), fora da branch.
- Fila (direção da coordenação, 09/12): depois do 1, `mat-2-progresso` (gráfico vazando em 1280); depois, `mat-3-botoes` (dois botões primários, opções lado a lado). Uma proposta aberta por vez.
- **mat-2-progresso**: pacote pronto em `design-propostas/propostas/mat-2-progresso/` (só `telas.css`, patch fora da branch). No cartão estreito (container `mp` ≤ 320 px: computador 1101–~1300 e 390) os dias ficam de dois em dois, "dom seg ter…", sempre o de hoje. 0 px em 1920/1440/1366/1100/768/520. Revisor independente: sem item. Publicar só depois da resposta do mat-1. Recusado no caminho: iniciais "D S T" (ambíguas, revisão de 20/11).
- Visto pelo revisor, fora desta proposta: colunas do gráfico com larguras desiguais em 1366/1440 (17,7–22 px, `min-width:auto` da `.mp-col`). Possível proposta futura.
- Fila da coordenação (09/12, depois dos 3): **mat-4** — em /m/mat/tema/M01 "ℕ ⊂ ℤ ⊂ ℚ ⊂ ℝ" sai em Familjen (sem os glifos) e não como conta em Caveat; achar por que a notação não reconhece (notacao/gradeTexto) e corrigir na regra comum. **mat-5** — /m/mat/q/P426388e4, 1440 claro: `.q-print` 576 px antes de confirmar e 544 px depois (salto de 32 px); ver se vale para toda questão.
- Não mexer em `.tp-capa h1`/`.tp-h` (título do Tema em Familjen): proposta da coordenação `coord-1-titulo-tema`.

- **mat-3-botoes**: pacote pronto em `design-propostas/propostas/mat-3-botoes/` (commit e40167b0), Sim/Não: "Próxima questão" do cartão em cinza (`sec`, 54 px) no computador com o painel ao lado. Opção B (tirar o botão) caiu no revisor: sem saída nas abas Teoria/Fonte e foco perdido.
- Ordem na página: mat-1 → mat-2 → mat-3 (uma aberta por vez; a coordenação publica).

## Feito sem página (0 pixel)
- 807b70c2 (`sistema.css`, autorizado pela coordenação) e bfea2186 (`correcao.css`): "Passo i de n" da resolução animada agora é lido pelo leitor de tela (antes `display:none` calava o aria-live). 64 comparações, 0 pixel. Esperando publicação pela coordenação.

## Dono dos arquivos
- `ui/ResolucaoAnimada.tsx`, `ui/motorAnima.ts`, `logica/motorConta.ts` passaram a Matérias (coordenação, 09/12).

## Achados (ainda sem proposta)
1. **(virou mat-1-movimento-reduzido)** **Resolução animada com "reduzir movimento" (grave, de estudo):** no painel da correção (modo encaixado), quem usa "reduzir movimento" vê só a última página de passos (ex.: Bio Pa7cb2b41 mostra só o passo 5 "Conclua"); os passos anteriores ficam `hidden` e a barra de passos não aparece. Causa: `ui/ResolucaoAnimada.tsx` linhas 106 e 129 (`atual = n` com `menos`, `ini` = início da última página, `mostraBarra = !menos`). Arquivo do motor, não é meu: vai à coordenação. Muda pixel para quem tem reduzir movimento → é visual pela regra.
2. **Meu progresso, gráfico dos 14 dias vaza do cartão** em 1280 (passa 21px do padding e encosta na borda: "qua" e "últimos 14 dias" no limite) e em 390 (8px). Não vaza em 1440, 1366, 1180, 768. `.mp-graf`/`.mp-cols` em `estilo/telas.css`. Visual → proposta (1280 é computador).
3. Painel da correção com dois botões primários lado a lado ("Próxima questão" no cartão e "Ver a resolução"/"Continuar" no painel), mesma cor e altura: o olho não sabe qual é o próximo passo. Visual → proposta, se a coordenação quiser (mexe no que veio de `mat-correcao`).
4. Detalhes: em Português, os 5 pontinhos do painel ficam a ~3px do botão "Ver a resolução" (1440); no resumo do tema de Mat, conta em Caveat no meio da frase de Familjen ("k × 10ⁿ"), que é regra (conta à mão), só anotar.

## Ideias só de celular (regra de 11/12: nada de celular/tablet por enquanto; não fazer, não conferir 768/390)
- 390: o print da questão fica ilegível sem "Ampliar" (UFPR 2024 em Fís).

## Armadilhas novas
- vitest inteiro trava nesta máquina: rodar por arquivo (`npx vitest run src/testes/<arquivo>`).
- (RESOLVIDO em 807b70c2/bfea2186) Antigo: o anúncio do passo (`.ra-pp`, aria-live) não fala nada no leitor de tela — `.longo` com display:none (sistema.css l.334) e `.curto` aria-hidden. Invisível (4.2) se resolvido com classe de leitor de tela; `sistema.css` não é meu: avisar a coordenação.
- `navega.cjs` (scratchpad) clica a 2ª alternativa: em Mat e Por ela era a certa, então "Por que eu errei" só aparece nas outras.
