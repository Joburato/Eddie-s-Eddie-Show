'use strict';
// Regras do jogo, sem DOM. O estado da partida (jogo) guarda tudo o que a tela mostra,
// então dá para salvar, desfazer e redesenhar a tela só a partir dele.
// Cada ação devolve null/false quando não vale no momento (ex.: clique repetido), e não mexe em nada.

const MAX_JOGADORES = 15;
const ROUND_FINAL = 5;
const VERSAO_SALVO = 2; // 2: tabuleiro de 3 quadros (sem o Round B)
const PALCO = { largura: 1536, altura: 864 }; // layout original: tela 1920x1080 com zoom de 125% do Windows
const QUADROS = 3;
const POR_QUADRO = 12;
const VALORES = [200, 300, 400, 500]; // uma linha de 3 quadrados para cada valor
const TITULOS_ROUND = ['Round 1', 'Round 1', 'Round 2', 'Round 2', 'Round 3', 'O FINAL'];
// Round em que cada painel fica no centro: antes ele espera à direita, depois sai pela esquerda.
const CENTRO_NO_ROUND = {
    grid1: 0, titulos1: 0, score: 1,
    grid2: 2, titulos2: 2, score2: 3,
    grid3: 4, titulos3: 4,
    scald: 5,
};

const valorDaPosicao = (i) => VALORES[Math.floor((i % POR_QUADRO) / 3)];

function nomeJogador(texto, i) {
    return String(texto ?? '').trim() || `Jogador ${i + 1}`;
}

const textoValido = (t) => typeof t === 'string' && t.trim() !== '';

// Confere um pacote de perguntas (o padrão ou um .json carregado). Devolve { ok, pacote } ou { ok: false, erros }.
function validarPacote(p) {
    const erros = [];
    if (!p || typeof p !== 'object') return { ok: false, erros: ['O arquivo não é um pacote de perguntas.'] };
    if (!Array.isArray(p.categorias) || p.categorias.length !== QUADROS ||
        !p.categorias.every((c) => Array.isArray(c) && c.length === 3 && c.every(textoValido))) {
        erros.push(`"categorias" precisa ter ${QUADROS} quadros com 3 nomes cada.`);
    }
    if (!Array.isArray(p.perguntas) || p.perguntas.length !== QUADROS * POR_QUADRO) {
        erros.push(`"perguntas" precisa ter ${QUADROS * POR_QUADRO} perguntas.`);
    } else {
        p.perguntas.forEach((q, i) => {
            const n = `Pergunta ${i + 1}`;
            if (!q || !textoValido(q.pergunta)) erros.push(`${n}: falta o texto da pergunta.`);
            else if ('resposta' in q) { if (!textoValido(q.resposta)) erros.push(`${n}: "resposta" (pergunta de escrever) não pode ficar vazia.`); }
            else if (!Array.isArray(q.respostas) || q.respostas.length !== 4 || !q.respostas.every(textoValido)) erros.push(`${n}: precisa de 4 respostas.`);
            else if (![1, 2, 3, 4].includes(q.correta)) erros.push(`${n}: "correta" precisa ser 1, 2, 3 ou 4.`);
            if (q && textoValido(q.pergunta) && q.pontos !== valorDaPosicao(i)) erros.push(`${n}: "pontos" precisa ser ${valorDaPosicao(i)} (linha do quadro).`);
        });
    }
    if (erros.length) return { ok: false, erros: erros.slice(0, 5) };
    const pacote = {
        nome: textoValido(p.nome) ? p.nome.trim() : 'Pacote sem nome',
        categorias: p.categorias.map((c) => c.map(String)),
        // imagem é opcional: caminho ou URL de uma foto mostrada acima das respostas
        perguntas: p.perguntas.map(({ pergunta, respostas, correta, resposta, pontos, imagem }) => ({
            pergunta,
            ...(resposta !== undefined ? { resposta: resposta.trim() } : { respostas: [...respostas], correta }),
            pontos,
            ...(textoValido(imagem) && { imagem: imagem.trim() }),
        })),
    };
    return { ok: true, pacote };
}

// Um quadrado secreto por quadro vale o dobro.
function sortearDobros(rng = Math.random) {
    return Array.from({ length: QUADROS }, (_, q) => q * POR_QUADRO + Math.floor(rng() * POR_QUADRO));
}

function criarJogo(nomes, pacote, { segundos = 0, dobros = sortearDobros() } = {}) {
    return {
        versao: VERSAO_SALVO,
        nomes,
        pacote,
        dobros,
        segundos,
        pontos: nomes.map(() => 0),
        dicaGratisUsada: nomes.map(() => false),
        vez: 0,
        resolvidas: new Set(),
        atual: null,
        aberta: false,
        // 'pergunta' -> 'roubo' (errou) -> 'resposta-roubo' (ladrão escolhido) -> 'resolvida'
        fase: null,
        escolha: null, // resposta de quem estava na vez
        ladrao: null,
        escolhaRoubo: null,
        resolucao: null, // 'acerto' | 'roubo' | 'apresentador' | 'desistiu'
        dicaNestaPergunta: false,
        round: 0,
        revelados: 0, // no FINAL, quantos colocados já apareceram (do último para o primeiro)
    };
}

const perguntaAtual = (jogo) => jogo.pacote.perguntas[jogo.atual];
const ehEscrita = (q) => q.resposta !== undefined;
// Pergunta de escrever: ignora maiúsculas, acentos e espaços sobrando. Alternativa: compara o número da opção.
const normalizar = (t) => String(t).normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().replace(/\s+/g, ' ').trim();
const confere = (q, escolha) => (ehEscrita(q) ? normalizar(escolha) === normalizar(q.resposta) : escolha === q.correta);
// Só vale mexer na pergunta enquanto ela está aberta na tela (atalho de teclado não age em pergunta fechada).
const naFase = (jogo, fase) => jogo.aberta && jogo.fase === fase;
const ehDobro = (jogo, i) => jogo.dobros.includes(i);
const valor = (jogo) => perguntaAtual(jogo).pontos * (ehDobro(jogo, jogo.atual) ? 2 : 1);

function resolver(jogo, resolucao) {
    jogo.fase = 'resolvida';
    jogo.resolucao = resolucao;
    jogo.resolvidas.add(jogo.atual);
}

function passarVez(jogo) {
    jogo.vez = (jogo.vez + 1) % jogo.nomes.length;
}

function definirVez(jogo, j) {
    if (!(j in jogo.pontos)) return false;
    jogo.vez = j;
    return true;
}

function abrirPergunta(jogo, i) {
    if (jogo.aberta || !jogo.pacote.perguntas[i] || jogo.resolvidas.has(i)) return false;
    Object.assign(jogo, {
        atual: i, aberta: true, fase: 'pergunta', escolha: null, ladrao: null,
        escolhaRoubo: null, resolucao: null, dicaNestaPergunta: false,
    });
    return true;
}

// Fechar a pergunta sempre passa a vez (regra da casa), respondida ou não.
function fecharPergunta(jogo) {
    if (!jogo.aberta) return false;
    jogo.aberta = false;
    passarVez(jogo);
    return true;
}

function responder(jogo, escolha) {
    if (!naFase(jogo, 'pergunta')) return null;
    jogo.escolha = escolha;
    const acertou = confere(perguntaAtual(jogo), escolha);
    if (acertou) {
        jogo.pontos[jogo.vez] += valor(jogo);
        resolver(jogo, 'acerto');
    } else {
        jogo.fase = 'roubo';
    }
    return acertou;
}

const candidatosAoRoubo = (jogo) => jogo.nomes.map((_, i) => i).filter((i) => i !== jogo.vez);

function escolherLadrao(jogo, j) {
    if (!naFase(jogo, 'roubo') || !candidatosAoRoubo(jogo).includes(j)) return false;
    jogo.ladrao = j;
    jogo.fase = 'resposta-roubo';
    return true;
}

function responderRoubo(jogo, escolha) {
    if (!naFase(jogo, 'resposta-roubo')) return null;
    jogo.escolhaRoubo = escolha;
    const acertou = confere(perguntaAtual(jogo), escolha);
    jogo.pontos[jogo.ladrao] += (acertou ? 1 : -1) * valor(jogo) / 2;
    resolver(jogo, 'roubo');
    return acertou;
}

// Botão "Acerto": o apresentador corrige e dá os pontos inteiros a quem estava na vez.
function acertoApresentador(jogo) {
    if (!naFase(jogo, 'roubo')) return false;
    jogo.pontos[jogo.vez] += valor(jogo);
    resolver(jogo, 'apresentador');
    return true;
}

function desistir(jogo) {
    if (!naFase(jogo, 'roubo')) return false;
    resolver(jogo, 'desistiu');
    return true;
}

// Primeira dica de cada jogador é grátis; as seguintes custam metade do valor da pergunta.
function usarDica(jogo) {
    if (!naFase(jogo, 'pergunta') || jogo.dicaNestaPergunta) return false;
    jogo.dicaNestaPergunta = true;
    if (jogo.dicaGratisUsada[jogo.vez]) jogo.pontos[jogo.vez] -= valor(jogo) / 2;
    else jogo.dicaGratisUsada[jogo.vez] = true;
    return true;
}

// Índices dos jogadores do maior para o menor placar; empate mantém a ordem de entrada.
function ranking(pontos) {
    return pontos.map((_, i) => i).sort((a, b) => pontos[b] - pontos[a]);
}

// Botão .vai: próximo round; já no FINAL, revela o próximo colocado. Devolve o que aconteceu.
function avancar(jogo) {
    if (jogo.round < ROUND_FINAL) {
        jogo.round++;
        jogo.revelados = 0;
        return 'round';
    }
    if (jogo.revelados < jogo.nomes.length) {
        jogo.revelados++;
        return jogo.revelados === jogo.nomes.length ? 'campeao' : 'revelou';
    }
    return null;
}

function voltar(jogo) {
    if (jogo.round === 0) return false;
    jogo.round--;
    return true;
}

function layoutDoRound(round) {
    const lados = {};
    for (const [id, centro] of Object.entries(CENTRO_NO_ROUND)) {
        lados[id] = round < centro ? 'dir' : round === centro ? 'centro' : 'esq';
    }
    return { titulo: TITULOS_ROUND[round], lados };
}

// Maior escala em que o palco cabe inteiro na janela, centralizado (sobra vira faixa preta).
function encaixarPalco(largura, altura) {
    const escala = Math.min(largura / PALCO.largura, altura / PALCO.altura);
    return { escala, x: (largura - PALCO.largura * escala) / 2, y: (altura - PALCO.altura * escala) / 2 };
}

function serializar(jogo) {
    return JSON.stringify({ ...jogo, resolvidas: [...jogo.resolvidas] });
}

// Lê uma partida salva. Qualquer coisa estranha (versão antiga, arquivo mexido) devolve null.
function restaurar(texto) {
    let d;
    try { d = JSON.parse(texto); } catch { return null; }
    if (!d || d.versao !== VERSAO_SALVO || !validarPacote(d.pacote).ok) return null;
    const n = Array.isArray(d.nomes) ? d.nomes.length : 0;
    const total = QUADROS * POR_QUADRO;
    const inteiro = (x, min, max) => Number.isInteger(x) && x >= min && x <= max;
    const ehLista = (x, ok) => Array.isArray(x) && x.every(ok);
    const resposta = (x) => x === null || inteiro(x, 1, 4) || typeof x === 'string'; // texto: pergunta de escrever
    const ok = n >= 1 && n <= MAX_JOGADORES && ehLista(d.nomes, (x) => typeof x === 'string')
        && ehLista(d.pontos, Number.isFinite) && d.pontos.length === n
        && ehLista(d.dicaGratisUsada, (x) => typeof x === 'boolean') && d.dicaGratisUsada.length === n
        && ehLista(d.resolvidas, (x) => inteiro(x, 0, total - 1))
        && ehLista(d.dobros, (x) => inteiro(x, 0, total - 1))
        && inteiro(d.vez, 0, n - 1)
        && inteiro(d.round, 0, ROUND_FINAL)
        && inteiro(d.revelados, 0, n)
        && inteiro(d.segundos, 0, 600)
        && typeof d.aberta === 'boolean' && typeof d.dicaNestaPergunta === 'boolean'
        && [null, 'pergunta', 'roubo', 'resposta-roubo', 'resolvida'].includes(d.fase)
        && [null, 'acerto', 'roubo', 'apresentador', 'desistiu'].includes(d.resolucao)
        && resposta(d.escolha) && resposta(d.escolhaRoubo)
        && (d.atual === null ? !d.aberta : inteiro(d.atual, 0, total - 1))
        && (d.ladrao === null || inteiro(d.ladrao, 0, n - 1));
    return ok ? { ...d, resolvidas: new Set(d.resolvidas) } : null;
}

if (typeof module !== 'undefined') {
    module.exports = {
        MAX_JOGADORES, ROUND_FINAL, nomeJogador, validarPacote, sortearDobros, criarJogo,
        ehDobro, ehEscrita, passarVez, definirVez, abrirPergunta, fecharPergunta, responder, candidatosAoRoubo, escolherLadrao,
        responderRoubo, acertoApresentador, desistir, usarDica, ranking, avancar, voltar, layoutDoRound,
        encaixarPalco, serializar, restaurar,
    };
}
