# The Eddie's Eddie Show

Bem-vindo ao **The Eddie's Eddie Show**! Um jogo de perguntas e respostas estilo *Jeopardy* feito para rodar direto no navegador, sem instalar nada.

## ✨ Funcionalidades

- **4 quadros de perguntas** (200, 300, 400 e 500 pontos): Geral, Letterboxd, Resident Evil, Spotify, 3 verdades 1 mentira, Steam, Celebridades e o Round B (bônus).
- **De 1 a 15 jogadores**, com placar entre os rounds.
- **Dica**: a primeira de cada jogador é grátis; as seguintes custam metade do valor da pergunta.
- **Roubo**: se o jogador da vez erra, outro pode roubar a pergunta (+50% se acertar, −50% se errar). Se mais de um quiser, a **Roleta** sorteia quem rouba.
- **Pergunta em dobro**: um quadrado secreto por quadro vale o dobro (acerto, roubo e dica).
- **Cronômetro opcional** por pergunta. Ele só avisa quando o tempo acaba; quem decide é o apresentador.
- **O FINAL**: rufar de tambores antes de cada colocado, do último para o primeiro, e confete para o campeão.
- **A partida é salva sozinha** no navegador: um F5 ou o navegador fechando não perde os pontos.
- **Desfazer** a última jogada com Ctrl+Z.
- **Pacotes de perguntas**: carregue um `.json` com outras perguntas e categorias.
- **Roleta avulsa** em `Roleta/index.html`.

## 🆕 Novidades da 2.0

**Mais robusto**
- O jogo abre em qualquer sistema. Antes, o nome `Script.js` só funcionava no Windows e no macOS.
- Cliques repetidos não somam pontos duas vezes, e pergunta já respondida não reabre.
- Nomes com caracteres especiais não quebram mais a tela.
- A partida é salva a cada jogada, e o Ctrl+Z desfaz o último clique errado.
- A tela se ajusta a qualquer monitor ou projetor, sem zoom manual.
- A Roleta voltou a funcionar.

**Mais show**
- Roleta dentro do jogo para decidir quem rouba, e também quem começa.
- Pergunta em dobro, cronômetro opcional, rufar de tambores e confete no FINAL.
- Tela de abertura no lugar das caixas de `prompt()`.
- Atalhos de teclado para o apresentador.
- As fontes originais (Rotunda e Soloist) agora carregam de verdade.

**Mais fácil de manter**
- As perguntas ficam em `data.js`, e é possível carregar outros pacotes `.json`.
- Regras (`game.js`) separadas da parte visual (`script.js`), com testes automáticos.

## 🚀 Como executar

Abra o `index.html` no navegador. Na tela de abertura:

- digite os nomes dos jogadores (+/− para mudar a quantidade);
- escolha o pacote de perguntas, o cronômetro (0 = sem) e, se quiser, sorteie na roleta quem começa;
- se houver uma partida salva, aparece o botão **Continuar partida**.

A tela foi desenhada em 1536×864 (um monitor 1920×1080 com zoom de 125%) e se ajusta sozinha a qualquer tamanho de janela, sem precisar de zoom. Em telas que não são 16:9, sobram faixas pretas nas bordas. Para apresentar, use tela cheia (F11).

## 🎮 Como jogar (apresentador)

1. Clique num quadrado para abrir a pergunta. O jogador da vez escolhe uma resposta.
2. Se errar, escolha quem vai roubar, use a **Roleta**, dê **Acerto** (pontos a quem estava na vez) ou **Desistir**.
3. Feche a pergunta no **X**: a vez passa para o próximo jogador.
4. Controles escondidos no canto inferior esquerdo, ao lado do "Round": o botão invisível da direita avança (placar, próximo round, O FINAL e depois revela cada colocado) e o da esquerda volta.

### ⌨️ Atalhos

| Tecla | O que faz |
|---|---|
| → / ← | Avança / volta (mesmo que os botões invisíveis) |
| 1 a 4 | Escolhe a resposta (do jogador da vez ou de quem está roubando) |
| D | Dica |
| R | Abre a roleta do roubo |
| Esc | Fecha a pergunta (ou a roleta) |
| Enter / Espaço | Gira a roleta aberta |
| Ctrl+Z | Desfaz a última jogada |

## 📦 Pacotes de perguntas

Na tela de abertura, **Baixar este pacote** salva as perguntas atuais como `perguntas.json`. Edite e carregue com **Carregar .json**. O formato:

```json
{
  "nome": "Show da Ana",
  "categorias": [["Geral", "Filmes", "Música"], ["...", "...", "..."], ["...", "...", "..."], ["...", "...", "..."]],
  "perguntas": [
    { "pergunta": "Qual minha cor favorita?", "respostas": ["Azul", "Verde", "Roxo", "Preto"], "correta": 3, "pontos": 200 }
  ]
}
```

- 4 quadros, com 3 categorias cada.
- 48 perguntas, na ordem dos quadrados: da esquerda para a direita, linha a linha, quadro por quadro.
- `correta` é o número da resposta certa (1 a 4).
- `pontos` segue a linha do quadro: 200, 300, 400 e 500.

Se algo estiver errado, a tela de abertura diz qual pergunta corrigir.

## 📂 Estrutura

- `index.html` / `styles.css`: tela do jogo.
- `data.js`: o pacote de perguntas padrão.
- `game.js`: regras (pontuação, dica, roubo, dobro, vez, ranking, rounds, salvar), sem mexer na tela.
- `script.js`: liga as regras à tela, tela de abertura, roleta do roubo e atalhos.
- `roleta.js`: a roleta, usada no jogo e na página `Roleta/`.
- `efeitos.js`: sons sintetizados (tique da roleta, rufar, tempo esgotado) e confete.
- `imagens/`: imagens, fontes e sons.
- `tests/`: testes das regras, dos dados e da roleta.

## 🧪 Testes

Precisa do Node 18 ou mais novo:

```bash
node --test
```

Os testes também rodam sozinhos no GitHub a cada push.

## 🌐 Publicar no GitHub Pages

No repositório: **Settings → Pages → Build and deployment → Deploy from a branch**, escolha a branch e a pasta `/ (root)`. O jogo fica em `https://<usuário>.github.io/Eddie-s-Eddie-Show/`.

---
*Divirta-se com o The Eddie's Eddie Show!*
