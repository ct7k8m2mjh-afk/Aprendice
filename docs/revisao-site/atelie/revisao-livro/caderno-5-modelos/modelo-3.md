# Modelo 3: Caderno Cornell

**Ideia:** a página já vem dividida no método Cornell, usado em faculdades para estudar: perguntas de um lado, anotações do outro, resumo embaixo. O desenho ensina a revisar ("revisar é lembrar, não reler").

- **Papel:** pauta de 30px, linha a 12% da tinta. Em cada página: coluna das perguntas (236px em 1440; 182px até 1399px; do lado de fora), um fio vertical, coluna das anotações, e uma **faixa de resumo** de 4 pautas no pé, separada por fio duplo.
- **Meio:** caderno costurado, páginas planas e encostadas. Um fio fino e os pontos da costura (um traço curto a cada 2 pautas). Sem sombra.
- **Segundo objeto:** nenhum além da costura (o método é o desenho).
- **Coluna das perguntas:** só texto que já existe nos dados (a `pergunta` da parada, o título, as primeiras palavras de cada ponto) ou rótulo de estrutura ("Fórmula", "Exemplo", "Seu palpite"). Nada de conteúdo novo. A pergunta nunca emenda na deixa de baixo: entre elas fica sempre uma pauta vaga. Quando uma deixa de primeiras palavras encheria o bloco e colaria na deixa seguinte, ela fica mais curta, numa linha só (por exemplo, "Nesse triângulo…" no lugar de "Nesse triângulo, cos θ…").
- **Como enche:** as três regiões ocupam a folha inteira por construção.

**Ideias novas**
1. *Esconder as anotações:* um botão cobre a coluna das anotações com tiras de papel; ficam só as perguntas. O aluno tenta lembrar e clica numa pergunta para abrir a resposta dela. "Mostrar tudo" desfaz.
2. *Resumo com as suas palavras:* na faixa do pé o aluno escreve a frase dele; "Comparar" mostra o "Guarde" logo abaixo da frase do aluno, na largura toda (ao lado, as duas frases quebrariam em 3 ou 4 linhas).

**Telas**
- `topico`: perguntas = número e primeiras palavras de cada ponto; anotações = o ponto inteiro, a figura e o "Cuidado"; faixa do pé = "Na prova" (números reais, sem link) e botões de marcar.
- `mapa`: coluna com "Antes", "Depois", "Na prova"; anotações com o caminho das paradas; pé com o resumo do capítulo.
- `abre`: a pergunta na coluna da esquerda, grande; anotações vazias com "Seu palpite" nas linhas; figura na página direita.
- `licao`, `exemplo`: pergunta na coluna; texto, figura e conta nas anotações; "Guarde" na faixa do pé.

**Limite de espaço (registrado em 20/12/2026):** em 1440×900 nada rola. Em 1280×800, com a parada inteira aberta, só a página direita da parada 8 (exemplo) rola: ela pede 20 pautas e a folha tem 17, então rola 4 pautas; no passo 1, enquanto o palpite ocupa 5 pautas, rolam também as paradas 2, 3, 5, 8 e 10 (de 2 a 6 pautas). Em 1366×657 (janela baixa, faixa de 3 pautas) rolam o tópico, o mapa e as paradas mais longas (as que têm exemplo e, no passo 1, também a 5 e a 7). Com a parada inteira aberta, rola também a página esquerda das paradas 2, 5 e 7 (de 2 a 3 pautas): ali a pergunta enche o bloco dela, e a pauta vaga que a separa da deixa de baixo não cabe na folha (atualizado em 20/12/2026). Toda rolagem anda de pauta em pauta, com "continua" na última pauta, e nenhuma conta fica partida na dobra.
