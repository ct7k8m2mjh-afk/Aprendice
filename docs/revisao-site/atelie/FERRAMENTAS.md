# Ferramentas de conferência visual (todas as sessões)

Instaladas a pedido do dono (07/12/2026) para melhorar a revisão e a crítica do design. Servem só para conferir; nada disso vai para o site.

| Ferramenta | Para quê | Como usar (na pasta `app/`, com o site local no ar em http://127.0.0.1:5173) |
|---|---|---|
| **axe-core** (`@axe-core/playwright`) | Acessibilidade e contraste automáticos: texto com pouco contraste, botão sem nome, estrutura errada para leitor de tela | `node scripts/confere/acessibilidade.cjs` confere as abas principais no claro e no escuro. Para rotas escolhidas: `node scripts/confere/acessibilidade.cjs /simulados /m/bio` |
| **pixelmatch** (com `pngjs`) | Comparar antes e depois pixel a pixel: acha mudança que não devia acontecer | Tire os dois prints com a mesma janela e rode `node scripts/confere/compara.cjs antes.png depois.png diferenca.png`; as diferenças saem em vermelho |
| **Tesseract** (leitor de texto em imagem, com português) | Ler o texto dentro dos prints das provas (número da questão, cabeçalho) | `tesseract arquivo.webp - -l por --psm 6`. Não fica salvo no projeto: se não existir na máquina, `apt-get install -y tesseract-ocr tesseract-ocr-por` |

axe-core e pixelmatch estão em `app/package.json` (dependências de desenvolvimento): toda sessão que instala o projeto já tem.

Regra prática: rodar `acessibilidade.cjs` nas abas mexidas antes de declarar pronto (princípio 9) e `compara.cjs` quando a mudança é num estilo comum, para ver se outra tela mudou sem querer.
