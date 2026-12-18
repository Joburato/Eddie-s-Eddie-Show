const test = require('node:test');
const assert = require('node:assert/strict');
const PERGUNTAS = require('../data.js');
const g = require('../game.js');

// pergunta 0 vale 200 e a resposta certa é a 3
const novoJogo = (n = 3) => {
    const jogo = g.criarJogo(Array.from({ length: n }, (_, i) => `J${i + 1}`), PERGUNTAS);
    g.abrirPergunta(jogo, 0);
    return jogo;
};

test('dados: 48 perguntas, 4 respostas, correta 1-4 e valor batendo com a posição no quadro', () => {
    assert.equal(PERGUNTAS.length, 48);
    PERGUNTAS.forEach((p, i) => {
        assert.ok(p.pergunta.trim(), `pergunta ${i} vazia`);
        assert.equal(p.respostas.length, 4, `pergunta ${i}`);
        assert.ok([1, 2, 3, 4].includes(p.correta), `pergunta ${i}`);
        assert.equal(p.pontos, [200, 300, 400, 500][Math.floor((i % 12) / 3)], `pergunta ${i}`);
    });
});

test('número de jogadores: aceita 1 a 15, recusa o resto', () => {
    assert.equal(g.lerNumJogadores('3'), 3);
    assert.equal(g.lerNumJogadores(' 15 '), 15);
    for (const ruim of ['', 'abc', '0', '16', '2.5', '-1', null]) assert.equal(g.lerNumJogadores(ruim), null, String(ruim));
});

test('nome vazio vira "Jogador N"', () => {
    assert.equal(g.nomeJogador('  Ana ', 0), 'Ana');
    assert.equal(g.nomeJogador('', 1), 'Jogador 2');
    assert.equal(g.nomeJogador(null, 2), 'Jogador 3');
});

test('acerto pontua uma vez só, mesmo com clique repetido', () => {
    const jogo = novoJogo();
    assert.equal(g.responder(jogo, 3), true);
    assert.equal(g.responder(jogo, 3), null);
    assert.deepEqual(jogo.pontos, [200, 0, 0]);
});

test('pergunta resolvida não reabre; fechada sem resposta reabre', () => {
    const jogo = novoJogo();
    g.responder(jogo, 3);
    assert.equal(g.abrirPergunta(jogo, 0), false);
    assert.equal(g.abrirPergunta(jogo, 1), true);
    assert.equal(g.abrirPergunta(jogo, 1), true);
    assert.equal(g.abrirPergunta(jogo, 99), false);
});

test('roubo: +50% se acerta, -50% se erra, e só uma vez', () => {
    const jogo = novoJogo();
    assert.equal(g.responder(jogo, 1), false);
    assert.equal(g.escolherLadrao(jogo, 0), false, 'quem errou não rouba');
    assert.equal(g.escolherLadrao(jogo, 2), true);
    assert.equal(g.responderRoubo(jogo, 3), true);
    assert.equal(g.responderRoubo(jogo, 3), null);
    assert.deepEqual(jogo.pontos, [0, 0, 100]);

    g.abrirPergunta(jogo, 1); // vale 200, correta 4
    g.responder(jogo, 1);
    g.escolherLadrao(jogo, 1);
    assert.equal(g.responderRoubo(jogo, 1), false);
    assert.deepEqual(jogo.pontos, [0, -100, 100]);
});

test('Acerto do apresentador e Desistir só valem depois do erro, uma vez', () => {
    const jogo = novoJogo();
    assert.equal(g.acertoApresentador(jogo), false);
    g.responder(jogo, 1);
    assert.equal(g.acertoApresentador(jogo), true);
    assert.equal(g.acertoApresentador(jogo), false);
    assert.equal(g.desistir(jogo), false);
    assert.deepEqual(jogo.pontos, [200, 0, 0]);
});

test('dica: primeira grátis por jogador, depois custa metade; uma por pergunta', () => {
    const jogo = novoJogo();
    assert.equal(g.usarDica(jogo), true);
    assert.equal(g.usarDica(jogo), false);
    assert.equal(jogo.pontos[0], 0);
    g.abrirPergunta(jogo, 3); // vale 300
    assert.equal(g.usarDica(jogo), true);
    assert.equal(jogo.pontos[0], -150);
    g.passarVez(jogo);
    g.abrirPergunta(jogo, 4);
    g.usarDica(jogo);
    assert.equal(jogo.pontos[1], 0, 'outro jogador ainda tem a grátis');
});

test('vez dá a volta', () => {
    const jogo = novoJogo(2);
    g.passarVez(jogo);
    assert.equal(jogo.vez, 1);
    g.passarVez(jogo);
    assert.equal(jogo.vez, 0);
});

test('ranking do maior para o menor, empate mantém a ordem', () => {
    assert.deepEqual(g.ranking([100, 300, 100, -50, 300]), [1, 4, 0, 2, 3]);
});

test('palco: escala para caber inteiro e centraliza a sobra', () => {
    assert.deepEqual(g.encaixarPalco(1920, 1080), { escala: 1, x: 0, y: 0 });
    assert.deepEqual(g.encaixarPalco(1280, 720), { escala: 2 / 3, x: 0, y: 0 });
    assert.deepEqual(g.encaixarPalco(2560, 1080), { escala: 1, x: 320, y: 0 }); // ultrawide: faixas nas laterais
    assert.deepEqual(g.encaixarPalco(1920, 1200), { escala: 1, x: 0, y: 60 }); // 16:10: faixas em cima e embaixo
});

test('rounds: cada painel entra pela direita, fica no centro um round e sai pela esquerda', () => {
    assert.deepEqual(g.layoutDoRound(0).lados, {
        grid1: 'centro', titulos1: 'centro', score: 'dir', grid2: 'dir', titulos2: 'dir', score2: 'dir',
        grid3: 'dir', titulos3: 'dir', grid4: 'dir', titulos4: 'dir', scald: 'dir',
    });
    const r5 = g.layoutDoRound(5);
    assert.equal(r5.titulo, 'Round B');
    assert.equal(r5.lados.grid3, 'esq');
    assert.equal(r5.lados.grid4, 'centro');
    assert.equal(g.layoutDoRound(g.ROUND_FINAL).titulo, 'O FINAL');
    assert.equal(g.layoutDoRound(g.ROUND_FINAL).lados.scald, 'centro');
});
