# The Eddie's Eddie Show

Bem-vindo ao **The Eddie's Eddie Show**! Um jogo de perguntas e respostas estilo *Jeopardy* feito para rodar direto no navegador, sem instalar nada.

## ✨ Funcionalidades

- **4 quadros de perguntas** (200, 300, 400 e 500 pontos): Geral, Letterboxd, Resident Evil, Spotify, 3 verdades 1 mentira, Steam, Celebridades e o Round B (bônus).
- **De 1 a 15 jogadores**, com placar entre os rounds.
- **Dica**: a primeira de cada jogador é grátis; as seguintes custam metade do valor da pergunta.
- **Roubo**: se o jogador da vez erra, outro pode roubar a pergunta (+50% se acertar, −50% se errar).
- **O FINAL**: placar final revelado do último para o primeiro colocado.
- **Roleta** (`Roleta/index.html`) para sortear quem começa.

## 🚀 Como executar

Abra o `index.html` no navegador. O jogo pergunta quantos jogadores e o nome de cada um.

A tela foi desenhada em 1920×1080 e se ajusta sozinha a qualquer tamanho de janela, sem precisar de zoom. Em telas que não são 16:9, sobram faixas pretas nas bordas. Para apresentar, use tela cheia (F11).

## 🎮 Como jogar (apresentador)

1. Clique num quadrado para abrir a pergunta. O jogador da vez escolhe uma resposta.
2. Se errar, escolha quem vai roubar, ou use **Acerto** (dar os pontos a quem estava na vez) ou **Desistir**.
3. Feche a pergunta no **X**: a vez passa para o próximo jogador.
4. Controles escondidos no canto inferior esquerdo, ao lado do "Round": o botão invisível da direita avança (placar, próximo round, O FINAL e depois revela cada colocado) e o da esquerda volta.

## 📂 Estrutura

- `index.html` / `styles.css`: tela do jogo.
- `data.js`: as perguntas. Cada uma tem `pergunta`, 4 `respostas`, `correta` (1 a 4) e `pontos`, na ordem dos quadrados.
- `game.js`: regras (pontuação, dica, roubo, vez, ranking, rounds), sem mexer na tela.
- `script.js`: liga as regras à tela.
- `imagens/`: imagens, fontes e sons.
- `tests/`: testes das regras e dos dados.

## 🧪 Testes

Precisa do Node 18 ou mais novo:

```bash
node --test
```

---
*Divirta-se com o The Eddie's Eddie Show!*
