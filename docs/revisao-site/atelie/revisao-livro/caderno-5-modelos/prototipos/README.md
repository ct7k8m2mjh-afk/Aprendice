# Os 5 modelos de caderno: protótipos

Estes são os protótipos dos 5 modelos de caderno para o livro de revisão de Matemática. Eles estão na página de aprovação desde 21/12/2026, na decisão "5 modelos de caderno". A página também tem uma cópia de cada modelo num arquivo só, com as fontes dentro: `proto/caderno-m1.html` a `proto/caderno-m5.html`.

Os modelos:

| Pasta | Modelo |
|---|---|
| `m1/` | Caderno de espiral |
| `m2/` | Fichário |
| `m3/` | Caderno Cornell |
| `m4/` | Bloco preso em cima |
| `m5/` | Caderno de geometria |

Cada modelo está descrito em `../modelo-1.md` a `../modelo-5.md`, e as regras comuns a todos estão em `../PLANO.md`.

## Como abrir
Abra `mN/index.html` no navegador. Cada tela tem um endereço próprio:

- `?t=topico`
- `?t=mapa`
- `?t=abre`
- `?t=licao`
- `?t=exemplo`

Para o tema escuro, acrescente `&tema=escuro`. Também dá para abrir uma parada direto:

- `?t=parada&p=N&passo=K`: a parada N, no passo K;
- `?t=parada&p=N&tudo=1`: a parada N com a seção inteira aberta.

## O que é comum aos 5
`comum/` tem o que todos os modelos usam e que não muda de um para outro:

- as fontes do site;
- o conteúdo real do capítulo, Ciclo trigonométrico (`conteudo.js`, `dados-reais.js`);
- o motor do ciclo;
- a conferência da pauta.

Para conferir se cada texto senta na linha, rode `node ../comum/confere-pauta.cjs .` de dentro da pasta do modelo, nas larguras 1440x900, 1280x800 e 1366x657. O resultado certo é "Tudo na pauta.".

## O que foi conferido
Cada modelo passou por revisões independentes até não sobrar nenhuma diferença alta nem média. O que sobrou é só acabamento pequeno, de prioridade baixa. Foi conferido:

- texto e rótulos da figura na pauta, com desvio de 0 px;
- nenhuma área vazia maior que 5 pautas;
- nada cortado e sem rolagem lateral;
- contraste mínimo de 4,5:1 nos dois temas;
- teclado e foco visível.

Os relatórios dessas revisões ficaram na sessão de trabalho e não vieram para o repositório. Quando o dono escolher o modelo, ele é montado no livro do site (o código `lv-` em `app/src/estilo/livro.css` e `app/src/telas/RevisaoLivro*`). Antes de publicar, o modelo passa por revisor independente e pela auditoria do Lighthouse.
