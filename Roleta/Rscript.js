'use strict';
// Página avulsa da Roleta. O desenho e o giro ficam em ../roleta.js (o mesmo do jogo).

let players = [];
const roleta = criarRoleta(document.getElementById('canvas'), { aoTique: somTique });

function setPlayers() {
    const count = parseInt(document.getElementById('playerCount').value, 10);
    if (!(count > 0 && count <= 50)) return;
    const lista = document.getElementById('playersList');
    lista.replaceChildren();
    const titulo = document.createElement('h2');
    titulo.textContent = 'Lista de Jogadores';
    lista.append(titulo);
    for (let i = 0; i < count; i++) {
        const input = document.createElement('input');
        input.type = 'text';
        input.placeholder = 'Nome do Jogador ' + (i + 1);
        input.className = 'nome-jogador';
        lista.append(input, document.createElement('br'));
    }
    const iniciar = document.createElement('button');
    iniciar.textContent = 'Iniciar Jogo';
    iniciar.addEventListener('click', startGame);
    lista.append(iniciar);
    lista.style.display = 'block';
    document.getElementById('playersForm').style.display = 'none';
}

function startGame() {
    players = [...document.querySelectorAll('.nome-jogador')]
        .map((input) => input.value.trim())
        .filter((nome) => nome !== '')
        .map((name) => ({ name, selected: true }));
    if (players.length === 0) {
        alert('Por favor, insira pelo menos um nome de jogador.');
        return;
    }
    document.getElementById('playersList').style.display = 'none';
    reset();
}

function reset() {
    if (roleta.girando) return;
    roleta.definirNomes(players.filter((p) => p.selected).map((p) => p.name));
    renderPlayerButtons();
}

function togglePlayer(index) {
    if (roleta.girando) return; // mudar a roleta no meio do giro troca quem é sorteado
    players[index].selected = !players[index].selected;
    reset();
}

function renderPlayerButtons() {
    const container = document.getElementById('playerButtons');
    container.replaceChildren();
    players.forEach((player, i) => {
        const button = document.createElement('button');
        button.textContent = player.name + ' (' + (player.selected ? 'Selecionado' : 'Não Selecionado') + ')';
        button.addEventListener('click', () => togglePlayer(i));
        container.append(button);
    });
}

function spin() {
    if (roleta.girando) return;
    if (!players.some((p) => p.selected)) {
        alert('Por favor, selecione pelo menos um jogador antes de girar.');
        return;
    }
    roleta.girar();
}
