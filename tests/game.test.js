const test = require('node:test');
const assert = require('node:assert/strict');
const PACOTE_PADRAO = require('../data.js');
const g = require('../game.js');
const r = require('../roleta.js');

const PACOTE = g.validarPacote(PACOTE_PADRAO).pacote;
// Os testes de jogada respondem por posição (ex.: "a 3 é a certa"); fixa as posições para não depender do conteúdo do data.js.
const CORRETAS_DOS_TESTES = [3,4,2,3,2,1,4,1,2,1,2,3, 3,4,1,2,2,1,1,1,4,4,3,2, 1,2,2,4,1,2,2,4,1,1,3,1, 4,4,3,3,2,4,2,4,2,3,2,2];
PACOTE.perguntas.forEach((q, i) => { q.correta = CORRETAS_DOS_TESTES[i]; });
const SEM_DOBRO = { dobros: [] };
const copia = (x) => JSON.parse(JSON.stringify(x));

// pergunta 0 vale 200 e a resposta certa é a 3
const novoJogo = (n = 3, opcoes = SEM_DOBRO) => {
    const jogo = g.criarJogo(Array.from({ length: n }, (_, i) => `J${i + 1}`), PACOTE, opcoes);
    g.abrirPergunta(jogo, 0);
    return jogo;
};

test('pacote padrão: válido, 48 perguntas e categorias dos 4 quadros', () => {
    const v = g.validarPacote(PACOTE_PADRAO);
    assert.equal(v.ok, true, v.erros?.join(' '));
    assert.equal(PACOTE.perguntas.length, 48);
    assert.deepEqual(PACOTE.categorias[1], ['Geral', 'Filmes', 'Gatos']);
});

test('pacote: recusa formatos errados com mensagem legível', () => {
    assert.equal(g.validarPacote(null).ok, false);
    assert.equal(g.validarPacote({ categorias: [], perguntas: [] }).ok, false);

    const semResposta = copia(PACOTE_PADRAO);
    semResposta.perguntas[4].respostas.pop();
    assert.deepEqual(g.validarPacote(semResposta).erros, ['Pergunta 5: precisa de 4 respostas.']);

    const valorErrado = copia(PACOTE_PADRAO);
    valorErrado.perguntas[3].pontos = 200;
    assert.match(g.validarPacote(valorErrado).erros[0], /Pergunta 4: "pontos" precisa ser 300/);

    const corretaErrada = copia(PACOTE_PADRAO);
    corretaErrada.perguntas[0].correta = '3';
    assert.equal(g.validarPacote(corretaErrada).ok, false);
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
    assert.equal(jogo.resolucao, 'acerto');
});

test('fechar passa a vez; resolvida não reabre; fechada sem resposta reabre', () => {
    const jogo = novoJogo();
    assert.equal(g.abrirPergunta(jogo, 1), false, 'não abre outra com uma aberta');
    g.responder(jogo, 3);
    assert.equal(g.fecharPergunta(jogo), true);
    assert.equal(jogo.vez, 1);
    assert.equal(g.fecharPergunta(jogo), false, 'fechar de novo não passa a vez de novo');
    assert.equal(g.abrirPergunta(jogo, 0), false);
    assert.equal(g.abrirPergunta(jogo, 1), true);
    g.fecharPergunta(jogo);
    assert.equal(g.abrirPergunta(jogo, 1), true);
    g.fecharPergunta(jogo);
    assert.equal(g.abrirPergunta(jogo, 99), false);
});

test('pergunta fechada não aceita resposta, dica nem roubo (atalho de teclado sem querer)', () => {
    const jogo = novoJogo();
    g.fecharPergunta(jogo);
    assert.equal(g.responder(jogo, 3), null);
    assert.equal(g.usarDica(jogo), false);

    const roubo = novoJogo();
    g.responder(roubo, 1);
    g.fecharPergunta(roubo);
    assert.equal(g.escolherLadrao(roubo, 2), false);
    assert.equal(g.acertoApresentador(roubo), false);
    assert.equal(g.desistir(roubo), false);
    assert.deepEqual(roubo.pontos, [0, 0, 0]);
    assert.deepEqual(roubo.dicaGratisUsada, [false, false, false]);
});

test('roubo: +50% se acerta, -50% se erra, e só uma vez', () => {
    const jogo = novoJogo();
    assert.equal(g.responder(jogo, 1), false);
    assert.deepEqual(g.candidatosAoRoubo(jogo), [1, 2]);
    assert.equal(g.escolherLadrao(jogo, 0), false, 'quem errou não rouba');
    assert.equal(g.escolherLadrao(jogo, 2), true);
    assert.equal(g.responderRoubo(jogo, 3), true);
    assert.equal(g.responderRoubo(jogo, 3), null);
    assert.deepEqual(jogo.pontos, [0, 0, 100]);
    g.fecharPergunta(jogo);

    g.abrirPergunta(jogo, 1); // vale 200, correta 4
    g.responder(jogo, 1);
    g.escolherLadrao(jogo, 0);
    assert.equal(g.responderRoubo(jogo, 1), false);
    assert.deepEqual(jogo.pontos, [-100, 0, 100]);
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
    jogo.aberta = false;
    g.abrirPergunta(jogo, 3); // vale 300
    assert.equal(g.usarDica(jogo), true);
    assert.equal(jogo.pontos[0], -150);
    g.fecharPergunta(jogo);
    g.abrirPergunta(jogo, 4);
    g.usarDica(jogo);
    assert.equal(jogo.pontos[1], 0, 'outro jogador ainda tem a grátis');
});

test('pergunta em dobro: acerto, roubo e dica usam o valor dobrado', () => {
    const dobros = g.sortearDobros(() => 0.5);
    assert.deepEqual(dobros, [6, 18, 30, 42], 'um por quadro');

    const jogo = novoJogo(3, { dobros: [0] });
    assert.equal(g.ehDobro(jogo, 0), true);
    g.responder(jogo, 3);
    assert.equal(jogo.pontos[0], 400);

    const roubo = novoJogo(3, { dobros: [0] });
    g.responder(roubo, 1);
    g.escolherLadrao(roubo, 1);
    g.responderRoubo(roubo, 3);
    assert.equal(roubo.pontos[1], 200);
});

test('vez dá a volta e pode ser definida pela roleta', () => {
    const jogo = novoJogo(2);
    g.passarVez(jogo);
    assert.equal(jogo.vez, 1);
    g.passarVez(jogo);
    assert.equal(jogo.vez, 0);
    assert.equal(g.definirVez(jogo, 1), true);
    assert.equal(g.definirVez(jogo, 5), false);
    assert.equal(jogo.vez, 1);
});

test('ranking do maior para o menor, empate mantém a ordem', () => {
    assert.deepEqual(g.ranking([100, 300, 100, -50, 300]), [1, 4, 0, 2, 3]);
});

test('rounds: avança até O FINAL, revela um colocado por vez e avisa o campeão', () => {
    const jogo = novoJogo(2);
    for (let i = 0; i < g.ROUND_FINAL; i++) assert.equal(g.avancar(jogo), 'round');
    assert.equal(jogo.round, g.ROUND_FINAL);
    assert.equal(g.avancar(jogo), 'revelou');
    assert.equal(g.avancar(jogo), 'campeao');
    assert.equal(g.avancar(jogo), null);
    assert.equal(g.voltar(jogo), true);
    assert.equal(g.avancar(jogo), 'round');
    assert.equal(jogo.revelados, 0, 'voltar e entrar no FINAL de novo recomeça a revelação');
    jogo.round = 0;
    assert.equal(g.voltar(jogo), false);
});

test('layout: cada painel entra pela direita, fica no centro um round e sai pela esquerda', () => {
    assert.deepEqual(g.layoutDoRound(0).lados, {
        grid1: 'centro', titulos1: 'centro', score: 'dir', grid2: 'dir', titulos2: 'dir', score2: 'dir',
        grid3: 'dir', titulos3: 'dir', grid4: 'dir', titulos4: 'dir', scald: 'dir',
    });
    const r5 = g.layoutDoRound(5);
    assert.equal(r5.titulo, 'Round B');
    assert.equal(r5.lados.grid3, 'esq');
    assert.equal(r5.lados.grid4, 'centro');
    assert.equal(g.layoutDoRound(g.ROUND_FINAL).lados.scald, 'centro');
});

test('salvar e restaurar devolvem a mesma partida', () => {
    const jogo = novoJogo(3, { dobros: [5, 17, 29, 41], segundos: 30 });
    g.responder(jogo, 1);
    g.escolherLadrao(jogo, 2);
    const volta = g.restaurar(g.serializar(jogo));
    assert.deepEqual(volta, jogo);
    assert.ok(volta.resolvidas instanceof Set);
});

test('salvar e restaurar funcionam depois de um roubo em que a vez passa para quem roubou', () => {
    const jogo = novoJogo();
    g.responder(jogo, 1);
    g.escolherLadrao(jogo, 1);
    g.responderRoubo(jogo, 3);
    g.fecharPergunta(jogo); // vez passa para o jogador 1, que foi quem roubou
    assert.equal(jogo.vez, jogo.ladrao);
    assert.deepEqual(g.restaurar(g.serializar(jogo)), jogo);
});

test('restaurar recusa partida corrompida ou de outra versão', () => {
    const jogo = novoJogo();
    const salvo = JSON.parse(g.serializar(jogo));
    assert.equal(g.restaurar('não é json'), null);
    assert.equal(g.restaurar(JSON.stringify({ ...salvo, versao: 99 })), null);
    assert.equal(g.restaurar(JSON.stringify({ ...salvo, pontos: [0] })), null);
    assert.equal(g.restaurar(JSON.stringify({ ...salvo, vez: 7 })), null);
    assert.equal(g.restaurar(JSON.stringify({ ...salvo, pacote: { perguntas: [] } })), null);
    assert.equal(g.restaurar(JSON.stringify({ ...salvo, atual: 'length' })), null);
    assert.equal(g.restaurar(JSON.stringify({ ...salvo, ladrao: 99 })), null);
    assert.equal(g.restaurar(JSON.stringify({ ...salvo, fase: 'inventada' })), null);
    assert.equal(g.restaurar(JSON.stringify({ ...salvo, resolvidas: [999] })), null);
});

test('palco: escala para caber inteiro e centraliza a sobra', () => {
    assert.deepEqual(g.encaixarPalco(1536, 864), { escala: 1, x: 0, y: 0 });
    assert.deepEqual(g.encaixarPalco(1920, 1080), { escala: 1.25, x: 0, y: 0 });
    assert.deepEqual(g.encaixarPalco(2560, 1080), { escala: 1.25, x: 320, y: 0 }); // ultrawide: faixas nas laterais
    assert.deepEqual(g.encaixarPalco(1920, 1200), { escala: 1.25, x: 0, y: 60 }); // 16:10: faixas em cima e embaixo
});

test('roleta: o sorteado é a fatia que está sob o ponteiro', () => {
    // Fatia i ocupa [angulo + i*arco, angulo + (i+1)*arco]; o ponteiro fica no topo (270°).
    const n = 5;
    const arco = (Math.PI * 2) / n;
    for (let alvo = 0; alvo < n; alvo++) {
        for (const giro of [0, 7, -3]) { // voltas inteiras não mudam a fatia
            const angulo = Math.PI * 1.5 - (alvo + 0.5) * arco + giro * Math.PI * 2;
            assert.equal(r.indiceNoPonteiro(angulo, n), alvo, `alvo ${alvo}, giro ${giro}`);
        }
    }
    assert.equal(r.indiceNoPonteiro(-3, 1), 0);
});

test('roleta: desaceleração vai de 0 a 1 e cores são hex válidos', () => {
    assert.equal(r.desaceleracao(0, 100), 0);
    assert.equal(r.desaceleracao(100, 100), 1);
    for (let i = 0; i < 15; i++) assert.match(r.corDaFatia(i, 15), /^#[0-9a-f]{6}$/);
});

test('pacote: imagem opcional é mantida e imagem vazia é descartada', () => {
    const comFoto = structuredClone(PACOTE_PADRAO);
    comFoto.perguntas[0].imagem = ' imagens/foto.jpg ';
    comFoto.perguntas[1].imagem = '';
    const v = g.validarPacote(comFoto);
    assert.equal(v.ok, true);
    assert.equal(v.pacote.perguntas[0].imagem, 'imagens/foto.jpg');
    assert.equal('imagem' in v.pacote.perguntas[1], false);
});

test('pergunta de escrever: confere sem maiúsculas/acentos, roubo por texto e partida salva', () => {
    const p = structuredClone(PACOTE_PADRAO);
    p.perguntas[0] = { pergunta: 'Soletre o vilão', resposta: 'Coriolanus Snow', pontos: 200 };
    p.perguntas[1] = { pergunta: 'Verdadeiro ou falso?', resposta: 'Falso', pontos: 200 };
    const v = g.validarPacote(p);
    assert.equal(v.ok, true, v.erros?.join(' '));
    assert.equal(g.ehEscrita(v.pacote.perguntas[0]), true);
    assert.equal(g.ehEscrita(v.pacote.perguntas[2]), false);

    const jogo = g.criarJogo(['A', 'B'], v.pacote, { dobros: [47, 47, 47, 47] });
    g.abrirPergunta(jogo, 0);
    assert.equal(g.responder(jogo, '  coriolanus   SNÓW '), true);
    assert.equal(jogo.pontos[0], 200);

    g.fecharPergunta(jogo); // vez passa para B
    g.abrirPergunta(jogo, 1);
    assert.equal(g.responder(jogo, 'verdadeiro'), false);
    g.escolherLadrao(jogo, 0);
    assert.equal(g.responderRoubo(jogo, 'FALSO'), true);
    assert.equal(jogo.pontos[0], 300);
    assert.ok(g.restaurar(g.serializar(jogo)), 'partida com resposta escrita volta do salvo');

    const vazia = structuredClone(p);
    vazia.perguntas[0].resposta = '  ';
    assert.match(g.validarPacote(vazia).erros[0], /Pergunta 1: "resposta"/);
});
