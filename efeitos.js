'use strict';
// Sons sintetizados (sem arquivos) e confete. Tudo é enfeite: se o navegador não deixar tocar, o jogo segue.

let audioCtx = null;
function contextoAudio() {
    try {
        audioCtx ??= new (window.AudioContext || window.webkitAudioContext)();
        if (audioCtx.state === 'suspended') audioCtx.resume();
        return audioCtx;
    } catch {
        return null;
    }
}

// Rajada curta de ruído filtrado: base do tique, da caixa e do prato.
function ruido(ac, inicio, duracao, volume, frequencia, tipo = 'bandpass') {
    const buffer = ac.createBuffer(1, Math.ceil(ac.sampleRate * duracao), ac.sampleRate);
    const dados = buffer.getChannelData(0);
    for (let i = 0; i < dados.length; i++) dados[i] = Math.random() * 2 - 1;
    const fonte = ac.createBufferSource();
    fonte.buffer = buffer;
    const filtro = ac.createBiquadFilter();
    filtro.type = tipo;
    filtro.frequency.value = frequencia;
    const ganho = ac.createGain();
    ganho.gain.setValueAtTime(volume, inicio);
    ganho.gain.exponentialRampToValueAtTime(0.001, inicio + duracao);
    fonte.connect(filtro).connect(ganho).connect(ac.destination);
    fonte.start(inicio);
}

function somTique() {
    const ac = contextoAudio();
    if (ac) ruido(ac, ac.currentTime, 0.03, 0.5, 3000);
}

// Rufar de caixa acelerando por `segundos`, fechando com um prato.
function somRufar(segundos = 1.5) {
    const ac = contextoAudio();
    if (!ac) return;
    const t0 = ac.currentTime;
    for (let t = 0, passo = 0.07; t < segundos; t += passo, passo = Math.max(0.025, passo * 0.96)) {
        ruido(ac, t0 + t, 0.06, 0.15 + 0.35 * (t / segundos), 1800);
    }
    ruido(ac, t0 + segundos, 1.2, 0.6, 6000, 'highpass');
}

function somTempoEsgotado() {
    const ac = contextoAudio();
    if (!ac) return;
    const osc = ac.createOscillator();
    const ganho = ac.createGain();
    osc.type = 'square';
    osc.frequency.value = 220;
    ganho.gain.setValueAtTime(0.15, ac.currentTime);
    ganho.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + 0.8);
    osc.connect(ganho).connect(ac.destination);
    osc.start();
    osc.stop(ac.currentTime + 0.8);
}

// Confete caindo sobre o palco por alguns segundos, nas cores neon dos placares.
function soltarConfete(canvas, segundos = 5) {
    const ctx = canvas.getContext('2d');
    const cores = ['#8a3ffc', '#c9a2ff', '#ffffff', '#d4d4de', '#6fe3d6', '#ffd84d'];
    const pedacos = Array.from({ length: 220 }, () => ({
        x: Math.random() * canvas.width,
        y: -Math.random() * canvas.height * 0.6,
        vx: (Math.random() - 0.5) * 4,
        vy: 2 + Math.random() * 5,
        giro: Math.random() * Math.PI,
        vg: (Math.random() - 0.5) * 0.3,
        tam: 8 + Math.random() * 10,
        cor: cores[Math.floor(Math.random() * cores.length)],
    }));
    const fim = performance.now() + segundos * 1000;
    canvas.style.display = 'block';
    (function quadro(agora) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        if (agora > fim) {
            canvas.style.display = 'none';
            return;
        }
        for (const p of pedacos) {
            p.x += p.vx;
            p.y += p.vy;
            p.vy += 0.05;
            p.giro += p.vg;
            ctx.save();
            ctx.translate(p.x, p.y);
            ctx.rotate(p.giro);
            ctx.fillStyle = p.cor;
            ctx.fillRect(-p.tam / 2, -p.tam / 4, p.tam, p.tam / 2);
            ctx.restore();
        }
        requestAnimationFrame(quadro);
    })(performance.now());
}
