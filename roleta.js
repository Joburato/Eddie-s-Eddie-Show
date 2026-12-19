'use strict';
// Roleta em canvas, usada no jogo (roubo e sorteio de quem começa) e na página Roleta/.

// Paleta do tema Zara Larsson, alternando as cores fatia a fatia.
function corDaFatia(i, n) {
    const cores = ['#8a3ffc', '#2e0f5e', '#b77cf0', '#5a17b8', '#1fa89a', '#6b2fd6'];
    // quando sobra 1 fatia no ciclo, a última encostaria na primeira com a mesma cor
    return cores[(i === n - 1 && n % cores.length === 1 && n > 1) ? 2 : i % cores.length];
}

// Índice da fatia sob o ponteiro (no topo do círculo) com a roleta girada `angulo` radianos.
function indiceNoPonteiro(angulo, n) {
    const volta = Math.PI * 2;
    const relativo = (((Math.PI * 1.5 - angulo) % volta) + volta) % volta;
    return Math.floor(relativo / (volta / n)) % n;
}

// Desacelera do giro inicial até parar (mesma curva da Roleta original).
function desaceleracao(t, total) {
    const p = t / total;
    return p * p * p - 3 * p * p + 3 * p;
}

function criarRoleta(canvas, { aoTique = () => {} } = {}) {
    const ctx = canvas.getContext('2d');
    const centro = canvas.width / 2;
    const raio = centro - 50;
    let angulo = 0;
    let nomes = [];
    let girando = false;

    function textoVencedor(nome) {
        ctx.save();
        ctx.font = '700 40px Fredoka, Arial';
        const largura = ctx.measureText(nome).width;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
        ctx.fillRect(centro - largura / 2 - 20, centro - 30, largura + 40, 50);
        ctx.fillStyle = 'black';
        ctx.fillText(nome, centro - largura / 2, centro + 7);
        ctx.restore();
    }

    function desenhar(vencedor = null) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        const arco = (Math.PI * 2) / nomes.length;
        nomes.forEach((nome, i) => {
            const a = angulo + i * arco;
            ctx.fillStyle = corDaFatia(i, nomes.length);
            ctx.beginPath();
            ctx.moveTo(centro, centro);
            ctx.arc(centro, centro, raio, a, a + arco, false);
            ctx.closePath();
            ctx.stroke();
            ctx.fill();
            ctx.save();
            ctx.fillStyle = 'white';
            ctx.font = '700 30px Fredoka, Arial';
            ctx.lineWidth = 6;
            ctx.lineJoin = 'round';
            ctx.strokeStyle = '#1c0838';
            ctx.translate(centro + Math.cos(a + arco / 2) * (raio - 45), centro + Math.sin(a + arco / 2) * (raio - 45));
            ctx.rotate(a + arco / 2 + Math.PI / 2);
            ctx.strokeText(nome, -ctx.measureText(nome).width / 2, 0);
            ctx.fillText(nome, -ctx.measureText(nome).width / 2, 0);
            ctx.restore();
        });
        // ponteiro vermelho no topo
        ctx.beginPath();
        ctx.moveTo(centro, 60);
        ctx.lineTo(centro - 10, 40);
        ctx.lineTo(centro + 10, 40);
        ctx.closePath();
        ctx.fillStyle = '#ffffff';
        ctx.fill();
        if (vencedor !== null) textoVencedor(nomes[vencedor]);
    }

    // Gira e resolve com o índice (em `nomes`) do sorteado, depois de piscar o nome 3 vezes.
    function girar() {
        if (girando || nomes.length === 0) return Promise.resolve(null);
        girando = true;
        const impulso = Math.random() * 10 + 25;
        const total = Math.random() * 4000 + 5000;
        let t = 0;
        let ultima = indiceNoPonteiro(angulo, nomes.length);
        return new Promise((resolve) => {
            (function passo() {
                t += 30;
                if (t < total) {
                    angulo += ((impulso - desaceleracao(t, total) * impulso) * Math.PI) / 180;
                    desenhar();
                    const agora = indiceNoPonteiro(angulo, nomes.length);
                    if (agora !== ultima) { ultima = agora; aoTique(); }
                    setTimeout(passo, 30);
                    return;
                }
                const vencedor = indiceNoPonteiro(angulo, nomes.length);
                let piscadas = 0;
                const pisca = setInterval(() => {
                    desenhar(piscadas % 2 === 0 ? vencedor : null);
                    if (++piscadas > 5) {
                        clearInterval(pisca);
                        girando = false;
                        desenhar(vencedor);
                        resolve(vencedor);
                    }
                }, 300);
            })();
        });
    }

    return {
        definirNomes(novos) {
            if (girando) return false;
            nomes = [...novos];
            desenhar();
            return true;
        },
        girar,
        get girando() { return girando; },
    };
}

if (typeof module !== 'undefined') module.exports = { corDaFatia, indiceNoPonteiro, desaceleracao };
