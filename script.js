'use strict';
// Parte visual. Toda jogada passa por agir(): guarda o estado anterior (Ctrl+Z), aplica a regra
// de game.js, salva no navegador e redesenha a tela inteira a partir do estado.
// Os onclick do index.html chamam as funções globais daqui (exibe, revelar, vai, passa...).

const $ = (id) => document.getElementById(id);
const CHAVE_SALVO = 'eddie-show-partida';
const MAX_DESFAZER = 100;
const PACOTE_INICIAL = validarPacote(PACOTE_PADRAO).pacote;
const som = { correto: new Audio('imagens/correto.mp3'), errado: new Audio('imagens/errado.mp3') };

let jogo = null;
let historico = [];
let tela = null; // elementos gerados para a partida atual
let suspense = false; // rufar tocando no FINAL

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

function criar(tag, classe, pai, texto) {
    const el = document.createElement(tag);
    if (classe) el.className = classe;
    if (texto !== undefined) el.textContent = texto;
    pai.append(el);
    return el;
}

// ---------- Salvar e desfazer

function lerSalvo() {
    try {
        const texto = localStorage.getItem(CHAVE_SALVO);
        return texto ? restaurar(texto) : null;
    } catch {
        return null; // navegador sem localStorage (modo privado restrito): só não salva
    }
}

function salvar() {
    try { localStorage.setItem(CHAVE_SALVO, serializar(jogo)); } catch { /* sem espaço ou bloqueado: segue sem salvar */ }
}

function agir(acao) {
    if (!jogo || suspense) return null;
    const antes = serializar(jogo);
    const resultado = acao(jogo);
    if (serializar(jogo) !== antes) {
        historico.push(antes);
        if (historico.length > MAX_DESFAZER) historico.shift();
        salvar();
        desenhar();
    }
    return resultado;
}

function desfazer() {
    if (!jogo || suspense || historico.length === 0 || roletaJogo.girando) return;
    const anterior = restaurar(historico.pop());
    if (!anterior) return;
    jogo = anterior;
    fecharRoleta();
    salvar();
    desenhar();
}

// ---------- Montagem da tela para a partida

function criarSlot(classe, display, pai) {
    const div = criar('div', classe, pai);
    div.style.display = display;
    return { div, nome: criar('h1', '', div), pontos: criar('p', '', div) };
}

const slotExistente = (div) => ({ div, nome: div.querySelector('h1'), pontos: div.querySelector('p') });

function montarTela() {
    const { categorias, perguntas } = jogo.pacote;
    categorias.forEach((nomes, q) => {
        const div = $('titulos' + (q + 1));
        div.replaceChildren();
        for (const nome of nomes) {
            const span = criar('span', '', div, nome);
            // a palavra mais longa tem que caber inteira na largura do hibisco (165px, ~0.7em por letra maiúscula)
            const maior = Math.max(...nome.split(/\s+/).map((p) => p.length));
            span.style.fontSize = Math.min(30, Math.floor(165 / (maior * 0.7))) + 'px';
        }
    });

    for (let q = 1; q <= QUADROS; q++) $('grid' + q).replaceChildren();
    const quadrados = perguntas.map((p, i) => {
        const img = criar('img', 'p11', $('grid' + (Math.floor(i / 12) + 1)));
        img.alt = String(p.pontos);
        img.addEventListener('click', () => exibe(i));
        return img;
    });

    const placares = ['score', 'score2'].map((id) => {
        const grade = $(id).querySelector('.score-grid');
        grade.replaceChildren();
        return jogo.nomes.map(() => criarSlot('scpl', 'block', grade));
    });

    // Final: 1º, 2º e 3º têm lugar fixo no HTML; do 4º em diante vão para a grade.
    document.querySelector('.scoref-grid').replaceChildren();
    const finais = jogo.nomes.map((_, i) =>
        i < 3 ? slotExistente($('scf' + i)) : criarSlot('scpf', 'flex', document.querySelector('.scoref-grid')));
    for (let i = 0; i < 3; i++) {
        $('scf' + i).style.opacity = '';
        slotExistente($('scf' + i)).nome.textContent = '';
        slotExistente($('scf' + i)).pontos.textContent = '';
    }

    document.querySelectorAll('#opcoes .btnpl').forEach((b) => b.remove());
    const ladroes = jogo.nomes.map((nome, i) => {
        const b = document.createElement('button');
        b.className = 'btnpl';
        b.textContent = nome;
        b.addEventListener('click', () => test(i));
        $('btn-roleta').before(b);
        return b;
    });

    tela = { quadrados, placares, finais, ladroes };
}

// ---------- Desenho a partir do estado

const POSICOES = {
    grid: { dir: '132.15%', centro: '32.15%', esq: '-132.15%' },
    titulos: { dir: '132.15%', centro: '32%', esq: '-132.15%' },
    score: { dir: '1608px', centro: '608px', esq: '-808px' },
    scald: { dir: '1608px', centro: '495px' },
};
const botao = (k) => $('botaoresposta' + k);
const botaoRoubo = (k) => $('botaoresposta1' + k);
const mostrar = (id, visivel, display = 'block') => { $(id).style.display = visivel ? display : 'none'; };

function desenhar() {
    const { nomes, pontos, vez, pacote } = jogo;
    $('player').textContent = nomes[vez];
    $('pontos').textContent = pontos[vez];
    for (const slots of tela.placares) {
        slots.forEach((s, i) => {
            s.nome.textContent = nomes[i];
            s.pontos.textContent = pontos[i];
        });
    }

    tela.quadrados.forEach((img, i) => {
        const src = `imagens/${pacote.perguntas[i].pontos}${jogo.resolvidas.has(i) ? 'c' : ''}.png`;
        if (img.getAttribute('src') !== src) img.src = src;
    });

    $('perguntas').style.top = jogo.aberta ? '20px' : '200%';
    if (jogo.atual !== null) desenharPergunta();

    const { titulo, lados } = layoutDoRound(jogo.round);
    for (const [id, lado] of Object.entries(lados)) $(id).style.left = POSICOES[id.replace(/\d+$/, '')][lado];
    $('round').textContent = titulo;

    // FINAL: revela do último colocado para o primeiro.
    ranking(pontos).forEach((j, pos) => {
        const slot = tela.finais[pos];
        slot.nome.textContent = nomes[j];
        slot.pontos.textContent = pontos[j];
        slot.div.style.opacity = jogo.round === ROUND_FINAL && pos >= nomes.length - jogo.revelados ? '1' : '';
    });

    sincronizarCronometro();
}

function desenharPergunta() {
    const p = jogo.pacote.perguntas[jogo.atual];
    const { fase, resolucao, escolha, escolhaRoubo } = jogo;
    const corPrincipal = [];
    const corRoubo = [];
    if (resolucao === 'acerto') corPrincipal[escolha] = 'green';
    if (resolucao === 'apresentador' || resolucao === 'desistiu') corPrincipal[p.correta] = 'green';
    if (escolha !== null && resolucao !== 'acerto') corRoubo[escolha] = 'red';
    if (resolucao === 'roubo') {
        corRoubo[escolhaRoubo] = escolhaRoubo === p.correta ? 'green' : 'red';
        corRoubo[p.correta] = 'green';
    }

    $('pergunta').textContent = p.pergunta;
    const foto = $('pergunta-imagem');
    foto.hidden = !p.imagem;
    if (p.imagem && foto.getAttribute('src') !== p.imagem) foto.src = p.imagem;
    $('perguntas').classList.toggle('com-imagem', Boolean(p.imagem));
    const escrita = ehEscrita(p);
    const digitando = escrita && (fase === 'pergunta' || fase === 'resposta-roubo');
    $('escrita').hidden = !escrita;
    $('escrita-campo').hidden = !digitando;
    $('escrita-quem').textContent = fase === 'resposta-roubo' ? `Roubo: ${jogo.nomes[jogo.ladrao]} responde` : '';
    $('escrita-resultado').textContent = !escrita || digitando ? ''
        : fase === 'roubo' ? `Resposta dada: ${escolha}`
        : `Resposta certa: ${p.resposta}`;
    if (!digitando) $('escrita-texto').value = '';
    (p.respostas || []).forEach((texto, i) => {
        const k = i + 1;
        botao(k).textContent = texto;
        botaoRoubo(k).textContent = texto;
        botao(k).style.backgroundColor = corPrincipal[k] || 'transparent';
        botaoRoubo(k).style.backgroundColor = corRoubo[k] || 'transparent';
    });

    const telaDoRoubo = fase === 'resposta-roubo' || resolucao === 'roubo';
    mostrar('options', !escrita && fase !== 'roubo' && !telaDoRoubo, 'grid');
    mostrar('options1', !escrita && telaDoRoubo, 'grid');
    mostrar('opcoes', fase === 'roubo', 'grid');
    tela.ladroes.forEach((b, i) => { b.style.display = i === jogo.vez ? 'none' : 'block'; });
    mostrar('btn-roleta', candidatosAoRoubo(jogo).length >= 2);
    mostrar('btn-dica', fase === 'pergunta' && !jogo.dicaNestaPergunta);
    $('dobro').hidden = !ehDobro(jogo, jogo.atual);
}

// ---------- Cronômetro (opcional, só avisa: quem decide é o apresentador)

const cronometro = { pergunta: null, fim: 0, id: null };

function sincronizarCronometro() {
    const el = $('cronometro');
    const ativo = jogo.segundos > 0 && jogo.aberta && jogo.fase === 'pergunta';
    if (!ativo) {
        clearInterval(cronometro.id);
        cronometro.pergunta = null;
        el.hidden = true;
        return;
    }
    if (cronometro.pergunta === jogo.atual) return; // já está correndo (ou esgotou) nesta pergunta
    clearInterval(cronometro.id);
    cronometro.pergunta = jogo.atual;
    cronometro.fim = Date.now() + jogo.segundos * 1000;
    el.hidden = false;
    el.classList.remove('esgotado');
    const tique = () => {
        const resta = Math.ceil((cronometro.fim - Date.now()) / 1000);
        if (resta > 0) {
            el.textContent = resta;
            return;
        }
        el.textContent = 'TEMPO!';
        el.classList.add('esgotado');
        clearInterval(cronometro.id);
        somTempoEsgotado();
    };
    tique();
    cronometro.id = setInterval(tique, 250);
}

// ---------- Jogadas (onclick e atalhos)

function exibe(i) { agir((j) => abrirPergunta(j, i)); }
function fecha() { agir(fecharPergunta); }
function passar() { agir(passarVez); }
function test(ladrao) { agir((j) => escolherLadrao(j, ladrao)); }
function dica() { agir(usarDica); }

function revelar(k) {
    const acertou = agir((j) => responder(j, k));
    if (acertou !== null) tocar(acertou ? som.correto : som.errado);
}

function revelar1(k) {
    const acertou = agir((j) => responderRoubo(j, k));
    if (acertou !== null) tocar(acertou ? som.correto : som.errado);
}

// Pergunta de escrever: o mesmo caminho das alternativas, mas com o texto digitado.
function responderEscrita() {
    const texto = $('escrita-texto').value.trim();
    if (!texto || !jogo) return;
    if (jogo.fase === 'pergunta') revelar(texto);
    else if (jogo.fase === 'resposta-roubo') revelar1(texto);
}

function certo() { if (agir(acertoApresentador)) tocar(som.correto); }
function desisti() { if (agir(desistir)) tocar(som.errado); }

const RUFAR_SEGUNDOS = 1.5;

function vai() {
    if (!jogo || suspense) return;
    if (jogo.round === ROUND_FINAL && jogo.revelados < jogo.nomes.length) {
        suspense = true;
        somRufar(RUFAR_SEGUNDOS);
        setTimeout(() => {
            suspense = false;
            if (agir(avancar) === 'campeao') soltarConfete($('confete'));
        }, RUFAR_SEGUNDOS * 1000);
        return;
    }
    agir(avancar);
}

function passa() { agir(voltar); }

// ---------- Roleta dentro do jogo (roubo e sorteio de quem começa)

const roletaJogo = criarRoleta($('roleta-canvas'), { aoTique: somTique });
const roleta = { modo: null, candidatos: [], fora: new Set() };

const ativosNaRoleta = () => roleta.candidatos.filter((i) => !roleta.fora.has(i));

function abrirRoleta(modo) {
    if (!jogo || suspense) return;
    if (modo === 'roubo' && !(jogo.aberta && jogo.fase === 'roubo')) return;
    roleta.modo = modo;
    roleta.candidatos = modo === 'roubo' ? candidatosAoRoubo(jogo) : jogo.nomes.map((_, i) => i);
    roleta.fora = new Set();
    $('roleta-titulo').textContent = modo === 'roubo' ? 'Quem vai roubar?' : 'Quem começa?';
    const lista = $('roleta-nomes');
    lista.replaceChildren();
    for (const i of roleta.candidatos) {
        const b = criar('button', 'btnpl1', lista, jogo.nomes[i]);
        b.dataset.jogador = i;
        b.addEventListener('click', () => alternarNaRoleta(i));
    }
    $('roleta-jogo').hidden = false;
    atualizarRoleta();
}

function atualizarRoleta() {
    roletaJogo.definirNomes(ativosNaRoleta().map((i) => jogo.nomes[i]));
    for (const b of $('roleta-nomes').children) b.classList.toggle('fora', roleta.fora.has(Number(b.dataset.jogador)));
    $('roleta-girar').disabled = ativosNaRoleta().length === 0;
}

function alternarNaRoleta(i) {
    if (roletaJogo.girando) return;
    if (roleta.fora.has(i)) roleta.fora.delete(i);
    else roleta.fora.add(i);
    atualizarRoleta();
}

async function girarRoletaDoJogo() {
    const ativos = ativosNaRoleta();
    if (ativos.length === 0 || roletaJogo.girando) return;
    $('roleta-cancelar').disabled = true;
    const sorteado = ativos.length === 1 ? 0 : await roletaJogo.girar(); // um só: vai direto
    $('roleta-cancelar').disabled = false;
    const modo = roleta.modo;
    fecharRoleta();
    if (sorteado === null) return;
    if (modo === 'roubo') agir((j) => escolherLadrao(j, ativos[sorteado]));
    else agir((j) => definirVez(j, ativos[sorteado]));
}

function fecharRoleta() {
    if (roletaJogo.girando) return;
    $('roleta-jogo').hidden = true;
    roleta.modo = null;
}

// ---------- Tela de abertura

let pacoteEscolhido = PACOTE_INICIAL;
let confirmandoNova = false;

function adicionarCampoJogador() {
    const lista = $('lista-jogadores');
    const input = criar('input', 'campo-jogador', lista);
    input.type = 'text';
    input.maxLength = 30;
    input.placeholder = `Jogador ${lista.children.length}`;
}

function mudarJogadores(delta) {
    const lista = $('lista-jogadores');
    if (delta > 0 && lista.children.length < MAX_JOGADORES) adicionarCampoJogador();
    if (delta < 0 && lista.children.length > 1) lista.lastElementChild.remove();
}

function mostrarPacote() {
    $('pacote-nome').textContent = pacoteEscolhido.nome;
}

function usarPacotePadrao() {
    pacoteEscolhido = PACOTE_INICIAL;
    mostrarPacote();
    $('abertura-erro').textContent = '';
}

$('arquivo-pacote').addEventListener('change', (e) => {
    const arquivo = e.target.files[0];
    e.target.value = ''; // permite carregar o mesmo arquivo de novo depois de corrigir
    if (!arquivo) return;
    if (arquivo.size > 1_000_000) {
        $('abertura-erro').textContent = 'Arquivo grande demais para um pacote de perguntas.';
        return;
    }
    arquivo.text().then((texto) => {
        let dados;
        try { dados = JSON.parse(texto); } catch {
            $('abertura-erro').textContent = 'O arquivo não é um JSON válido.';
            return;
        }
        const r = validarPacote(dados);
        if (!r.ok) {
            $('abertura-erro').textContent = r.erros.join(' ');
            return;
        }
        pacoteEscolhido = r.pacote;
        mostrarPacote();
        $('abertura-erro').textContent = '';
    }).catch(() => {
        $('abertura-erro').textContent = 'Não consegui ler o arquivo.';
    });
});

function baixarPacote() {
    const blob = new Blob([JSON.stringify(pacoteEscolhido, null, 2)], { type: 'application/json' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'perguntas.json';
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

function iniciarTela() {
    historico = [];
    montarTela();
    desenhar();
    $('abertura').hidden = true;
}

function continuarPartida() {
    const salvo = lerSalvo();
    if (!salvo) return;
    jogo = salvo;
    iniciarTela();
}

function comecarPartida() {
    const segundos = Number($('segundos').value || 0);
    if (!Number.isInteger(segundos) || segundos < 0 || segundos > 600) {
        $('abertura-erro').textContent = 'O cronômetro precisa ser um número inteiro de 0 a 600 segundos.';
        return;
    }
    // Não apaga uma partida salva com um clique só.
    if (lerSalvo() && !confirmandoNova) {
        confirmandoNova = true;
        $('btn-comecar').textContent = 'Apagar a partida salva e começar?';
        return;
    }
    const nomes = [...$('lista-jogadores').children].map((input, i) => nomeJogador(input.value, i));
    jogo = criarJogo(nomes, pacoteEscolhido, { segundos });
    salvar();
    iniciarTela();
    if ($('sortear-inicio').checked && nomes.length > 1) abrirRoleta('inicio');
}

function mostrarAbertura() {
    const salvo = lerSalvo();
    $('continuar-box').hidden = !salvo;
    if (salvo) {
        $('continuar-info').textContent = `${layoutDoRound(salvo.round).titulo}: ${salvo.nomes.join(', ')}`;
    }
    for (let i = 0; i < 3; i++) adicionarCampoJogador();
    mostrarPacote();
}

// ---------- Atalhos do apresentador

addEventListener('keydown', (e) => {
    if (!jogo || !$('abertura').hidden || e.target.closest('input')) return;
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        desfazer();
        return;
    }
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (!$('roleta-jogo').hidden) {
        if (e.key === 'Escape') fecharRoleta();
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); girarRoletaDoJogo(); }
        return;
    }
    const k = Number(e.key);
    if (k >= 1 && k <= 4 && jogo.aberta && !ehEscrita(jogo.pacote.perguntas[jogo.atual])) {
        if (jogo.fase === 'pergunta') revelar(k);
        else if (jogo.fase === 'resposta-roubo') revelar1(k);
        return;
    }
    const atalhos = {
        ArrowRight: vai, ArrowLeft: passa, Escape: fecha,
        d: dica, D: dica, r: () => abrirRoleta('roubo'), R: () => abrirRoleta('roubo'),
    };
    if (atalhos[e.key]) {
        e.preventDefault();
        atalhos[e.key]();
    }
});

mostrarAbertura();
