// Pacote de perguntas padrão. Um pacote .json carregado na tela de abertura usa este mesmo formato:
// 3 quadros com 3 categorias cada; 36 perguntas na ordem dos quadrados (da esquerda para a direita, linha a linha);
// correta = número da resposta certa (1 a 4); pontos = 200, 300, 400 ou 500 conforme a linha.
// Pergunta de escrever: troque respostas/correta por resposta: "texto" (confere sem ligar para maiúsculas e acentos).
// imagem (opcional) = caminho de uma foto mostrada acima das respostas.
const PACOTE_PADRAO = {
    nome: "Icky Vicky Live",
    categorias: [
        ["Geral", "One Direction", "BTS"],
        ["Geral", "Filmes", "Gatos"],
        ["Geral", "Olivia Rodrigo", "Jogos Vorazes"],
    ],
    perguntas: [
        // Quadro 1
        { pergunta: "Qual meu hobby favorito?", respostas: ["Pintura", "Crochê", "Bordado", "Leitura"], correta: 2, pontos: 200 },
        { pergunta: "Qual é o nome do primeiro single da banda?", respostas: ["Live While We're Young", "One Thing", "Gotta Be You", "What Makes You Beautiful"], correta: 4, pontos: 200 },
        { pergunta: "Qual é o meu bias?", respostas: ["V", "Jimin", "Jungkook", "Suga"], correta: 1, pontos: 200 },
        { pergunta: "Qual meu app favorito?", respostas: ["Instagram", "TikTok", "Pinterest", "Spotify"], correta: 3, pontos: 300 },
        { pergunta: "Em qual ano o Zayn saiu da banda?", respostas: ["2014", "2016", "2015", "2013"], correta: 3, pontos: 300 },
        { pergunta: "Qual empresa gerencia o grupo?", respostas: ["HYBE", "SM Entertainment", "JYP Entertainment", "YG Entertainment"], correta: 1, pontos: 300 },
        { pergunta: "Qual meu álbum favorito do Harry Styles?", respostas: ["Fine Line", "Harry's House", "Kiss All The Time Disco Occasionally", "Harry Styles (1º álbum)"], correta: 4, pontos: 400 },
        { pergunta: "Quais integrantes brigaram durante as gravações de uma minissérie para a Netflix que provavelmente seria lançada este ano?", respostas: ["Harry e Louis", "Zayn e Louis", "Niall e Liam", "Zayn e Liam"], correta: 2, pontos: 400 },
        { pergunta: "Qual o nome dos integrantes?", respostas: ["RM, Jin, Suga, J-Hope, Jimin, V e Jungkook", "RM, Jin, Suga, J-Hope, Jimin, V e Jackson", "RM, Jin, Suga, J-Hope, Taemin, V e Jungkook", "RM, Jin, Suga, Hoshi, Jimin, V e Jungkook"], correta: 1, pontos: 400 },
        { pergunta: "Qual minha marca de produto de cabelo favorita?", respostas: ["Lola Cosmetics", "Salon Line", "Widi Care", "Seda"], correta: 3, pontos: 500 },
        { pergunta: "Qual foi o último álbum de estúdio da banda antes do hiato?", respostas: ["Four", "Made in the A.M.", "Midnight Memories", "Take Me Home"], correta: 2, pontos: 500 },
        { pergunta: "Em que ano o BTS estreou?", respostas: ["2011", "2015", "2017", "2013"], correta: 4, pontos: 500 },

        // Quadro 2
        { pergunta: "Quem é a dona da música “Pretty Ugly”?", respostas: ["Tove Lo", "Zara Larsson", "Dua Lipa", "Sabrina Carpenter"], correta: 2, pontos: 200 },
        { pergunta: "Qual desses filmes é meu favorito?", respostas: ["Simplesmente Acontece", "Sinners", "Sobrenatural", "Crazy Stupid Love"], correta: 4, pontos: 200 },
        { pergunta: "Verdadeiro ou falso: o focinho dos gatos é tipo a digital deles.", resposta: "Verdadeiro", pontos: 200 },
        { pergunta: "Quem é essa pessoa?", imagem: "imagens/phoebe.jpg", resposta: "Phoebe Bridgers", pontos: 300 },
        { pergunta: "Qual franquia de filmes de terror eu não assisto de jeito nenhum?", respostas: ["Sobrenatural", "Invocação do Mal", "Pânico", "Premonição"], correta: 1, pontos: 300 },
        { pergunta: "Verdadeiro ou falso: gatos de pelagem toda branca e olhos azuis geralmente são surdos.", resposta: "Verdadeiro", pontos: 300 },
        { pergunta: "Qual dessas eu não suporto?", respostas: ["Dua Lipa", "Sabrina Carpenter", "Gracie Abrams", "Mckenna Grace"], correta: 3, pontos: 400 },
        { pergunta: "Qual o último filme que eu assisti?", respostas: ["Violent Night", "Jogos Vorazes: Em Chamas", "Jogos Vorazes", "Jogos Vorazes: A Esperança – Parte 2"], correta: 3, pontos: 400 },
        { pergunta: "Verdadeiro ou falso: gatos foram domesticados no antigo Egito.", resposta: "Falso", pontos: 400 },
        { pergunta: "Quem dessas é minha favorita?", respostas: ["Olivia Rodrigo", "Zara Larsson", "Chappell Roan", "Hayley Williams"], correta: 1, pontos: 500 },
        { pergunta: "Qual desses não está no meu top 4 do Letterboxd?", respostas: ["Challengers", "Hamnet", "About Time", "Sinners"], correta: 4, pontos: 500 },
        { pergunta: "Verdadeiro ou falso: gatos não sentem o gosto doce.", resposta: "Verdadeiro", pontos: 500 },

        // Quadro 3
        { pergunta: "Com quantos anos eu vim pra Natal?", respostas: ["11", "12", "13", "14"], correta: 2, pontos: 200 },
        { pergunta: "Qual o nome do álbum de estreia da Olivia Rodrigo?", respostas: ["SOUR", "GUTS", "drivers license", "Happier"], correta: 1, pontos: 200 },
        { pergunta: "Em qual edição dos Jogos Vorazes o Haymitch foi vitorioso?", respostas: ["74ª", "25ª", "50ª", "65ª"], correta: 3, pontos: 200 },
        { pergunta: "Com quantos anos eu fiz a minha primeira cirurgia?", respostas: ["20", "25", "22", "24"], correta: 2, pontos: 300 },
        { pergunta: "Qual meu álbum favorito da Olivia?", respostas: ["SOUR", "GUTS", "GUTS (spilled)", "you seen pretty sad for a girl so in love"], correta: 4, pontos: 300 },
        { pergunta: "Qual o nome do gato da Prim?", respostas: ["Whiskers", "Buttercup", "Pumpkin", "Snowball"], correta: 2, pontos: 300 },
        { pergunta: "Com quantos anos eu parei de morar com meus pais?", respostas: ["20", "17", "21", "18"], correta: 4, pontos: 400 },
        { pergunta: "Qual o nome do último single lançado?", respostas: ["cigarette smoke (ao vivo)", "obsessed", "can't catch me now", "vampire"], correta: 1, pontos: 400 },
        { pergunta: "Para o Snow, qual é a única coisa mais forte que o medo?", respostas: ["Amor", "Coragem", "Esperança", "Ódio"], correta: 3, pontos: 400 },
        { pergunta: "Com quantos anos eu fiz a minha primeira tatuagem?", respostas: ["16", "19", "18", "21"], correta: 3, pontos: 500 },
        { pergunta: "Qual o nome do festival criado pela Olivia?", respostas: ["Daisy Chain Fields", "SOUR Fest", "GUTS Fest", "Butterfly Fields"], correta: 1, pontos: 500 },
        { pergunta: "Soletre o nome completo do vilão da saga.", resposta: "Coriolanus Snow", pontos: 500 },
    ],
};

if (typeof module !== 'undefined') module.exports = PACOTE_PADRAO;
