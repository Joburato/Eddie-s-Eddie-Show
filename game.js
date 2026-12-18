'use strict';
// Regras do jogo, sem DOM: pontuação, dica, roubo, vez, ranking e rounds.
// Cada ação devolve null/false quando não vale no momento (ex.: clique repetido), e não mexe em nada.

const MAX_JOGADORES = 15;
const ROUND_FINAL = 6;
const PALCO = { largura: 1920, altura: 1080 }; // resolução em que o layout foi desenhado
const TITULOS_ROUND = ['Round 1', 'Round 1', 'Round 2', 'Round 2', 'Round 3', 'Round B', 'O FINAL'];
// Round em que cada painel fica no centro: antes ele espera à direita, depois sai pela esquerda.
const CENTRO_NO_ROUND = {
    grid1: 0, titulos1: 0, score: 1,
    grid2: 2, titulos2: 2, score2: 3,
    grid3: 4, titulos3: 4,
    grid4: 5, titulos4: 5,
    scald: 6,
};

function lerNumJogadores(texto) {
    const n = Number(String(texto ?? '').trim());
    return Number.isInteger(n) && n >= 1 && n <= MAX_JOGADORES ? n : null;
}

function nomeJogador(texto, i) {
    return String(texto ?? '').trim() || `Jogador ${i + 1}`;
}

function criarJogo(nomes, perguntas) {
    return {
        nomes,
        perguntas,
        pontos: nomes.map(() => 0),
        dicaGratisUsada: nomes.map(() => false),
        vez: 0,
        resolvidas: new Set(),
        atual: null,
        // 'pergunta' -> 'roubo' (errou) -> 'resposta-roubo' (ladrão escolhido) -> 'resolvida'
        fase: null,
        ladrao: null,
        dicaNestaPergunta: false,
    };
}

const valor = (jogo) => jogo.perguntas[jogo.atual].pontos;
const correta = (jogo) => jogo.perguntas[jogo.atual].correta;

function resolver(jogo) {
    jogo.fase = 'resolvida';
    jogo.resolvidas.add(jogo.atual);
}

function passarVez(jogo) {
    jogo.vez = (jogo.vez + 1) % jogo.nomes.length;
}

function abrirPergunta(jogo, i) {
    if (!jogo.perguntas[i] || jogo.resolvidas.has(i)) return false;
    Object.assign(jogo, { atual: i, fase: 'pergunta', ladrao: null, dicaNestaPergunta: false });
    return true;
}

function responder(jogo, escolha) {
    if (jogo.fase !== 'pergunta') return null;
    const acertou = escolha === correta(jogo);
    if (acertou) {
        jogo.pontos[jogo.vez] += valor(jogo);
        resolver(jogo);
    } else {
        jogo.fase = 'roubo';
    }
    return acertou;
}

function escolherLadrao(jogo, j) {
    if (jogo.fase !== 'roubo' || j === jogo.vez || !(j in jogo.pontos)) return false;
    jogo.ladrao = j;
    jogo.fase = 'resposta-roubo';
    return true;
}

function responderRoubo(jogo, escolha) {
    if (jogo.fase !== 'resposta-roubo') return null;
    const acertou = escolha === correta(jogo);
    jogo.pontos[jogo.ladrao] += (acertou ? 1 : -1) * valor(jogo) / 2;
    resolver(jogo);
    return acertou;
}

// Botão "Acerto": o apresentador corrige e dá os pontos inteiros a quem estava na vez.
function acertoApresentador(jogo) {
    if (jogo.fase !== 'roubo') return false;
    jogo.pontos[jogo.vez] += valor(jogo);
    resolver(jogo);
    return true;
}

function desistir(jogo) {
    if (jogo.fase !== 'roubo') return false;
    resolver(jogo);
    return true;
}

// Primeira dica de cada jogador é grátis; as seguintes custam metade do valor da pergunta.
function usarDica(jogo) {
    if (jogo.fase !== 'pergunta' || jogo.dicaNestaPergunta) return false;
    jogo.dicaNestaPergunta = true;
    if (jogo.dicaGratisUsada[jogo.vez]) jogo.pontos[jogo.vez] -= valor(jogo) / 2;
    else jogo.dicaGratisUsada[jogo.vez] = true;
    return true;
}

// Índices dos jogadores do maior para o menor placar; empate mantém a ordem de entrada.
function ranking(pontos) {
    return pontos.map((_, i) => i).sort((a, b) => pontos[b] - pontos[a]);
}

// Maior escala em que o palco cabe inteiro na janela, centralizado (sobra vira faixa preta).
function encaixarPalco(largura, altura) {
    const escala = Math.min(largura / PALCO.largura, altura / PALCO.altura);
    return { escala, x: (largura - PALCO.largura * escala) / 2, y: (altura - PALCO.altura * escala) / 2 };
}

function layoutDoRound(round) {
    const lados = {};
    for (const [id, centro] of Object.entries(CENTRO_NO_ROUND)) {
        lados[id] = round < centro ? 'dir' : round === centro ? 'centro' : 'esq';
    }
    return { titulo: TITULOS_ROUND[round], lados };
}

if (typeof module !== 'undefined') {
    module.exports = {
        MAX_JOGADORES, ROUND_FINAL, lerNumJogadores, nomeJogador, criarJogo, passarVez, abrirPergunta,
        responder, escolherLadrao, responderRoubo, acertoApresentador, desistir, usarDica, ranking, layoutDoRound, encaixarPalco,
    };
}
