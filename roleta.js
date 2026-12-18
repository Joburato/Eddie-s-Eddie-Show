'use strict';
// Roleta em canvas, usada no jogo (roubo e sorteio de quem começa) e na página Roleta/.

// Paleta arco-íris original: cada fatia recebe uma cor espaçada no círculo de cores.
function corDaFatia(i, n) {
    const f = (Math.PI * 2) / n;
    const canal = (desvio) => Math.round(Math.sin(f * i + desvio) * 127 + 128).toString(16).padStart(2, '0');
    return '#' + canal(2) + canal(0) + canal(4);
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
        ctx.font = 'bold 40px Arial';
        const largura = ctx.measureText(nome).width;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
        ctx.fillRect(centro - largura / 2 - 20, centro - 30, largura + 40, 50);
        ctx.fillStyle = 'black';
        ctx.fillText(nome, centro - largura / 2, centro + 7);
        ctx.restore();
    }

    function desenhar(vencedor = null) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.strokeStyle = 'black';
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
            ctx.font = 'bold 15px Arial';
            ctx.translate(centro + Math.cos(a + arco / 2) * (raio - 40), centro + Math.sin(a + arco / 2) * (raio - 40));
            ctx.rotate(a + arco / 2 + Math.PI / 2);
            ctx.fillText(nome, -ctx.measureText(nome).width / 2, 0);
            ctx.restore();
        });
        // ponteiro vermelho no topo
        ctx.beginPath();
        ctx.moveTo(centro, 60);
        ctx.lineTo(centro - 10, 40);
        ctx.lineTo(centro + 10, 40);
        ctx.closePath();
        ctx.fillStyle = 'red';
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
