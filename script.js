'use strict';
// Parte visual: monta o quadro e os placares, chama as regras de game.js e redesenha.
// Os onclick do index.html chamam as funções globais daqui (exibe, revelar, vai, passa...).

const $ = (id) => document.getElementById(id);
const som = { correto: new Audio('imagens/correto.mp3'), errado: new Audio('imagens/errado.mp3') };

function tocar(audio) {
    audio.currentTime = 0;
    audio.play().catch(() => {}); // navegador pode bloquear o som; o jogo segue
}

function ajustarPalco() {
    const { escala, x, y } = encaixarPalco(innerWidth, innerHeight);
    $('palco').style.transform = `translate(${x}px, ${y}px) scale(${escala})`;
}
addEventListener('resize', ajustarPalco);
ajustarPalco();

function perguntarNumJogadores() {
    for (;;) {
        const texto = prompt(`Quantos Jogadores? (1 a ${MAX_JOGADORES})`);
        if (texto === null) return 1; // cancelou (ou o navegador bloqueou o prompt): não trava a página
        const n = lerNumJogadores(texto);
        if (n) return n;
    }
}

const numJogadores = perguntarNumJogadores();
const nomes = Array.from({ length: numJogadores }, (_, i) => nomeJogador(prompt(`insira o nome do ${i + 1}° jogador.`), i));
const jogo = criarJogo(nomes, PERGUNTAS);

function criar(tag, classe, pai) {
    const el = document.createElement(tag);
    el.className = classe;
    pai.append(el);
    return el;
}

function criarSlot(classe, display, pai) {
    const div = criar('div', classe, pai);
    div.style.display = display;
    return { div, nome: criar('h1', '', div), pontos: criar('p', '', div) };
}

const slotExistente = (div) => ({ div, nome: div.querySelector('h1'), pontos: div.querySelector('p') });

// Quadro: um quadrado por pergunta, 12 por grid, com a imagem do valor.
const quadrados = PERGUNTAS.map((p, i) => {
    const img = criar('img', 'p11', $('grid' + (Math.floor(i / 12) + 1)));
    img.src = `imagens/${p.pontos}.png`;
    img.alt = String(p.pontos);
    img.addEventListener('click', () => exibe(i));
    return img;
});

const placares = ['score', 'score2'].map((id) =>
    nomes.map(() => criarSlot('scpl', 'block', $(id).querySelector('.score-grid'))));

// Final: 1º, 2º e 3º têm lugar fixo no HTML; do 4º em diante vão para a grade.
const finais = nomes.map((_, i) =>
    i < 3 ? slotExistente($('scf' + i)) : criarSlot('scpf', 'flex', document.querySelector('.scoref-grid')));

const botoesLadrao = nomes.map((nome, i) => {
    const b = document.createElement('button');
    b.className = 'btnpl';
    b.textContent = nome;
    b.addEventListener('click', () => test(i));
    $('passar').before(b);
    return b;
});

const botao = (k) => $('botaoresposta' + k);
const botaoRoubo = (k) => $('botaoresposta1' + k);
const mostrar = (id, display) => { $(id).style.display = display; };

function atualizarPlacar() {
    $('player').textContent = jogo.nomes[jogo.vez];
    $('pontos').textContent = jogo.pontos[jogo.vez];
    for (const slots of placares) {
        slots.forEach((s, i) => {
            s.nome.textContent = jogo.nomes[i];
            s.pontos.textContent = jogo.pontos[i];
        });
    }
}

function mostrarCorreta() {
    mostrar('options', 'grid');
    mostrar('opcoes', 'none');
    botao(jogo.perguntas[jogo.atual].correta).style.backgroundColor = 'green';
}

function passar() {
    passarVez(jogo);
    atualizarPlacar();
}

function exibe(i) {
    if (!abrirPergunta(jogo, i)) return;
    const p = PERGUNTAS[i];
    quadrados[i].src = `imagens/${p.pontos}c.png`;
    $('pergunta').textContent = p.pergunta;
    p.respostas.forEach((texto, k) => {
        for (const b of [botao(k + 1), botaoRoubo(k + 1)]) {
            b.textContent = texto;
            b.style.backgroundColor = 'transparent';
        }
    });
    mostrar('options', 'grid');
    mostrar('options1', 'none');
    mostrar('opcoes', 'none');
    mostrar('btn-dica', 'block');
    $('perguntas').style.top = '20px';
}

function fecha() {
    passar();
    $('perguntas').style.top = '200%';
    mostrar('options', 'grid');
    mostrar('options1', 'none');
    mostrar('opcoes', 'none');
}

function revelar(k) {
    const acertou = responder(jogo, k);
    if (acertou === null) return;
    mostrar('btn-dica', 'none');
    if (acertou) {
        tocar(som.correto);
        botao(k).style.backgroundColor = 'green';
    } else {
        tocar(som.errado);
        botaoRoubo(k).style.backgroundColor = 'red';
        mostrar('options', 'none');
        mostrar('opcoes', 'grid');
        botoesLadrao.forEach((b, i) => { b.style.display = i === jogo.vez ? 'none' : 'block'; });
    }
    atualizarPlacar();
}

function test(j) {
    if (!escolherLadrao(jogo, j)) return;
    mostrar('options1', 'grid');
    mostrar('opcoes', 'none');
}

function revelar1(k) {
    const acertou = responderRoubo(jogo, k);
    if (acertou === null) return;
    tocar(acertou ? som.correto : som.errado);
    botaoRoubo(k).style.backgroundColor = acertou ? 'green' : 'red';
    if (!acertou) botaoRoubo(jogo.perguntas[jogo.atual].correta).style.backgroundColor = 'green';
    atualizarPlacar();
}

function certo() {
    if (!acertoApresentador(jogo)) return;
    tocar(som.correto);
    mostrarCorreta();
    atualizarPlacar();
}

function desisti() {
    if (!desistir(jogo)) return;
    tocar(som.errado);
    mostrarCorreta();
}

function dica() {
    if (!usarDica(jogo)) return;
    mostrar('btn-dica', 'none');
    atualizarPlacar();
}

// Rounds: botões invisíveis .vai (avança) e .passa (volta).
const POSICOES = {
    grid: { dir: '132.15%', centro: '32.15%', esq: '-132.15%' },
    titulos: { dir: '132.15%', centro: '32%', esq: '-132.15%' },
    score: { dir: '2010px', centro: '760px', esq: '-1010px' },
    scald: { dir: '2010px', centro: '618px' },
};
let round = 0;
let proximoRevelado = nomes.length - 1; // o final revela do último colocado para o primeiro

function mostrarRound() {
    const { titulo, lados } = layoutDoRound(round);
    for (const [id, lado] of Object.entries(lados)) {
        $(id).style.left = POSICOES[id.replace(/\d+$/, '')][lado];
    }
    $('round').textContent = titulo;
}

// Entrar no FINAL de novo (após voltar com .passa) esconde tudo e recomeça a revelação.
function preencherFinal() {
    ranking(jogo.pontos).forEach((j, pos) => {
        finais[pos].nome.textContent = jogo.nomes[j];
        finais[pos].pontos.textContent = jogo.pontos[j];
        finais[pos].div.style.opacity = '';
    });
    proximoRevelado = nomes.length - 1;
}

function vai() {
    if (round < ROUND_FINAL) {
        round++;
        if (round === ROUND_FINAL) preencherFinal();
        mostrarRound();
    } else if (proximoRevelado >= 0) {
        finais[proximoRevelado--].div.style.opacity = '1';
    }
}

function passa() {
    if (round === 0) return;
    round--;
    mostrarRound();
}

atualizarPlacar();
