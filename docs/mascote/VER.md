# Ver o camaleão do Aprendice

> **No caderno, o cenário e os objetos são 2D. O camaleão é 3D.**
> Ele tem volume, textura de escama e luz. **Nunca vira desenho chapado.** O boneco 2D que aparece hoje só marca o lugar.
>
> O dono, em 31/12/2026: "O camaleao no caderno precisa ser 3D igual o modelo original. Ele esta em 2D apenas para voce conseguir identificar onde ele entra no caderno e assim você o aprimora. Movimentos, traços, 2D para 3D, falas, posicoes, comportamento etc..."

Antes de mexer nele ou numa cena, **abra e olhe as folhas abaixo, uma a uma**. Da 02 à 07 são fotos do motor de verdade; a 01 usa as imagens aprovadas, a 08 é outro modelo e a 09 mostra o caderno. Depois leia `README.md` (o que o dono decidiu) e `docs/revisao/mat/cenas/RODADA-7-CAMALEAO.md` (como ele atua na cena dos carros). Na seção 2 daquele roteiro, "redesenhado em 2D chapado" fala do boneco que só marca o lugar: dali valem para ele a atuação, as cores, as medidas e as expressões, nunca o traço.

## As folhas

### 01. Quem ele é
Olhe as nove partes que nunca mudam e a lista do que é proibido. Compare tudo o que você fizer com o retrato desta folha.
![Quem ele é](ver/01-quem-ele-e.webp)

### 02. Expressões
São 13 rostos de base. Olhe o que muda de um para o outro: boca, pálpebra de baixo, pupila e sobrancelha.
![Expressões](ver/02-expressoes.webp)

### 03. Gestos
São 46, em sete folhas, cada um numa tira de seis quadros. No fim ele volta ao rosto de base; só o `aninhar` fica na pose, até outro gesto ou `m.paraGesto()`. Olhe a ordem: o olho sai primeiro, a cabeça depois, o braço e a cauda por último. Para ver um deles maior, use o `fotografa.cjs` (mais abaixo).
![Gestos, folha 1](ver/03-gestos-1.webp)
![Gestos, folha 2](ver/03-gestos-2.webp)
![Gestos, folha 3](ver/03-gestos-3.webp)
![Gestos, folha 4](ver/03-gestos-4.webp)
![Gestos, folha 5](ver/03-gestos-5.webp)
![Gestos, folha 6](ver/03-gestos-6.webp)
![Gestos, folha 7](ver/03-gestos-7.webp)

### 04. A boca falando
Em cima, o que ele faz hoje. No meio, as bocas que dá para pedir. Embaixo, o que falta para ele dizer cada palavra, como o dono pediu.
![A boca falando](ver/04-boca-falando.webp)

### 05. Andar
Olhe a pinça: abre, passa à frente e fecha no chão.
![Andar](ver/05-andar.webp)

### 06. A língua
Olhe os tempos e a cópia do número, que vem enquanto o original fica no desenho.
![A língua](ver/06-lingua.webp)

### 07. Cores
As três cores da cena dos carros, o meio a meio, a troca a partir do olho e as nove matérias.
![Cores](ver/07-cores.webp)

### 08. O outro camaleão, com esqueleto
**Não é o aprovado para o caderno.** É o da pista de "Meus resultados" (`docs/coordenacao-design/propostas/tutorial-camaleao/`). Serve para entender o volume do corpo de qualquer ângulo.
![O modelo com esqueleto](ver/08-modelo-com-esqueleto.webp)

### 09. No caderno
Onde ele entra, o que continua 2D e o que está no site hoje. A imagem com o 3D dentro da estrada é uma montagem para mostrar a ideia, não uma proposta.
![No caderno](ver/09-no-caderno.webp)

## Abrir o laboratório e mexer
Na raiz do projeto (o servidor prende o terminal: pare com Ctrl+C; uma sessão o deixa em segundo plano e para no fim):

```bash
python3 -m http.server 8000 -d docs/mascote
```

- `http://localhost:8000/laboratorio/` tem 13 cenas. As que mais ajudam aqui: `#gestos`, `#rosto`, `#conversa` e `#bancada`. No alto há câmera lenta.
- `http://localhost:8000/ver/palco.html` é ele sozinho, grande, no papel creme. No console do navegador, `m` é o camaleão: os exemplos abaixo rodam ali.

Abrir o arquivo solto, sem servidor, não funciona: o navegador não deixa ler o vídeo.

## Fotografar um gesto
Uma sessão lê foto e não vê vídeo. Este programa faz a tira (precisa só do Playwright com o Chromium). Rode na raiz do projeto:

```bash
node docs/mascote/ver/fotografa.cjs lista                          # os nomes dos gestos e das expressões
node docs/mascote/ver/fotografa.cjs oi /tmp/oi.jpg                 # 8 quadros, corpo inteiro
node docs/mascote/ver/fotografa.cjs pensar /tmp/pensar.jpg --quadros 6 --perto --expressao explicando --cor "#4078C0" --faixa "#2A5594"
```

Com `--cor` sem `--faixa`, o motor inventa a cor das faixas, e no azul elas saem roxas.

Para fotografar qualquer outra coisa, use o mesmo palco num programa seu, na raiz do projeto:

```js node
const { abre } = require('./docs/mascote/ver/fotografa.cjs');
(async () => {
  const c = await abre();                                    // o relógio fica parado: a mesma ordem dá sempre a mesma foto
  await c.p.evaluate(() => { m.expressao('atento'); m.olhaLado(1, 0.4); });
  await c.anda(600);                                         // passa 600 milésimos de segundo
  await c.p.screenshot({ path: '/tmp/cara.png' });
  await c.fecha();
})();
```

Nesse palco a respiração está parada. Para a boca andar com ele parado, antes da fala faça `m.piscaSozinho = true; m.redesenha();`. Mudou o motor? Refaça as folhas: `node docs/mascote/ver/folhas.cjs` (a 09 pede o site servido; o começo do arquivo explica).

## Pedir coisas ao motor
Rodam no console de `ver/palco.html`. Os gestos, a fala e a expressão **se somam**: peça o rosto primeiro, depois o resto. Em "Rosto e olhar" e em "Cor", rode uma linha de cada vez: cada uma toma o lugar da anterior.

**Rosto e olhar**
```js
m.expressao('explicando');                                   // fica até você trocar
m.expressao({ ...EXPRESSOES.explicando, sobrancelha: 3 });   // o mesmo, com um controle mudado
m.olhaFrente();                                              // olha para o aluno
m.olhaPara(700, 90);                                         // olha para um ponto do palco, em px
m.olhaLado(-0.25, -1);                                       // vira o olho: 1º número, -1 para trás e 1 para a frente; 2º, -1 para cima e 1 para baixo
```

**Gesto**
```js
await m.gesto('apontar');
await m.gesto('eureca', { forca: 0.7 });                     // o mesmo, menor
```

**Fala, com balão e aceno na palavra do número**
```js
m.expressao('explicando'); m.olhaFrente();
m.diz('Em 1 hora, o azul andou 60 km.', { calado: true, onde: 'cima', fica: 4000 });   // o balão, com algarismos
await m.fala('Em uma hora, o azul andou sessenta quilômetros.', {                     // a boca, por extenso
  aCadaPalavra: i => { if (i === 6) m.gesto('sim'); },                                 // acena em "sessenta"
});
```

**Boca por som** (o caminho para cada palavra ter a sua boca; faltam as formas de o, u, f e l)
```js
const BOCA = { M: 0.08, S: 0.24, I: 0.42, E: 0.8, A: 1.4 };
for (const [som, ms] of [['M', 90], ['A', 150], ['I', 110], ['S', 90]]) {              // "mais"
  m.voz.boca = BOCA[som] - m.rosto.boca; m.redesenha(); await m.espera(ms);
}
m.cala();
```

**Língua que traz uma cópia do número**
```js
const numero = () => { const n = document.createElement('b'); n.textContent = '60'; n.style.cssText = 'position:absolute;left:734px;top:250px;font:700 46px sans-serif;color:#1F3FA6;transform:translate(-50%,-50%)'; return document.getElementById('palco').appendChild(n); };
const original = numero(), copia = numero(); copia.style.opacity = 0;                  // o original não sai do lugar
let grudou = false;
const segue = () => { if (!grudou) return; copia.style.left = (+m.pontaLingua.getAttribute('cx') + 34) + 'px'; copia.style.top = m.pontaLingua.getAttribute('cy') + 'px'; requestAnimationFrame(segue); };
await m.lingua(700, 250, { aoTocar: () => { grudou = true; copia.style.opacity = 1; segue(); } });
grudou = false;                                              // a cópia ficou na boca: daqui a cena a leva até a conta
// para limpar o palco: original.remove(); copia.remove();
```

**Cor**
```js
const AZUL = { cor: '#4078C0', tons: { faixa: '#2A5594' } }, LARANJA = { cor: '#DE6E2E', tons: { faixa: '#A8431F' } };
await m.visual(AZUL, { onda: 'olho', ms: 300 });
m.visualNaLinha(LARANJA, m.x, { sentido: 1, borda: 6, ruido: 0, frente: 0 });          // meio a meio, com ele parado
await m.visual({}, { onda: 'olho', ms: 300 });                                         // volta ao verde dele
```

**Andar**
```js
m.tamanho(220); m.poe(150, 420);
m.olhaLado(1, 0.1); await m.espera(250);                     // o olho vai antes
await m.anda(1);                                             // um ciclo: avança 34% da largura dele
```

Os tempos, as molas e os porquês de cada gesto estão em `direcao-de-movimento.md`.

## O que é padrão e o que é estudo
| Arquivo | Vale? |
|---|---|
| `imagens/adulto-retrato.png` | **Padrão do rosto.** O dono: "Vamos continuar com esse. Eu amei os detalhes a textura." |
| `imagens/adulto-chao.png` e o motor em `laboratorio/` | **Padrão do corpo no chão**, sem lápis. É o que as folhas mostram. |
| `imagens/adulto-andando.png` | O mesmo corpo, quando ele ainda andava no lápis. Vale o bicho, não o lápis, que saiu em 17/12/2026. |
| `imagens/adulto-vista-*`, `adulto-andar-*`, `adulto-bote-*`, pranchas 5 e 6 | Estudo de forma e de movimento, ainda com o lápis. O rosto deles não é o padrão. |
| `imagens/adulto-exp-*`, `adulto-corpo.png` | Estudo mais antigo: olho sem raios, e numa delas há dentes. Não copie. |
| `ver/08-...`, o modelo com esqueleto | Outro boneco. Como está, não entra no caderno: só se ficar igual ao aprovado, lado a lado com o retrato. |
| O boneco 2D das cenas | Só marca o lugar. |

Os `adulto-*.png` têm fundo transparente. Se ao abrir um deles aparecer um fundo riscado ou preto, não é defeito: é a cor guardada atrás da transparência. Ponha sobre papel creme (`#F6F1E4`).

**Regras do laboratório que não valem no caderno.** O laboratório, a `FICHA.md` e a `direcao-de-movimento.md` são de 12 a 31/12/2026 e foram feitos para o site inteiro. Eles mandam ele ficar longe da resolução, virar imagem parada ao lado de conteúdo e olhar pouco para o aluno, e o plano deles punha um desenho 2D no caderno. No caderno valem as palavras do dono de 30 e 31/12/2026: ele explica tudo, mexe mais, olha mais para o aluno, fala cada palavra e é o 3D.

## Os limites do motor, com franqueza
O motor é um vídeo com partes que se mexem por programa. Parece 3D e tem a textura certa, mas:
- **Não gira o corpo.** Só existe esta vista. `m.viraPara(-1)` espelha o desenho.
- **Só o olho de cá gira e pisca.** O de lá fica parado.
- **A cabeça inclina até 9 graus, avança e sobe um pouco.** Não vira de perfil nem de frente.
- **A boca só abre e fecha**, sorteada, uma vez por sílaba (folha 04). Não faz o, u, f nem l, e não fecha entre as palavras.
- **Só uma pata gesticula.** Ela não desce até o chão, e as outras não se mexem fora do andar.
- **O andar** tem um passo só, em ciclos inteiros, e uma pata de trás desliza um pouco.
- **A língua** ainda é um traço chapado, com começo quadrado. É o ponto menos 3D dele.
- **Os raios do olho** mudam de cor junto com a pele.
- **Braço no alto com a cabeça subindo** (`eureca`) solta um fiapo do papo por um instante; de boca bem fechada sobram uns pontinhos na frente do queixo.
- **Anda pelo relógio:** não há como pedir "o quadro do segundo 12", e a cena do caderno precisa disso (`docs/revisao/mat/cenas/CONFERENCIA-3D.md`).
- Conferido só no Chromium, no computador.

## O que está aberto
- **O pacote do camaleão 3D dentro do caderno** (cena dos carros, M04.5, página 3) está quase pronto na sessão do mascote. **Ainda não foi enviado ao repositório.** Quando chegar, entra em `docs/mascote/caderno/`, com `LEIA.md`, `caderno-3d.patch` e `aplica.sh`. Se a pasta já existir, comece por ela: pode ser que parte dos limites acima já esteja resolvida lá.
- **O roteiro som por som** (`atuacao.mjs`, com os números por extenso) está no ramo `revisao-cenas`, ainda fora do site.
- **O nome dele:** a escolha é do dono.

## De onde veio
Cópia do ramo `claude/compassionate-galileo-r6foxn` (pasta `docs/mascote/`, commit `0125b76565`). Ficaram só lá, por peso: `originais/`, `estudos/`, `ferramentas/`, `plano/`, as imagens do filhote, as pranchas 1 a 4 e os outros vídeos. Aqui, as pranchas 5 e 6 estão em WebP, e `animacao/parado-60.webm` e `andar-60.webm` foram comprimidos de novo, para pesar menos; os de `laboratorio/midia/` são os originais.
