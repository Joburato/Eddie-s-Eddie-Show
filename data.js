// Pacote de perguntas padrão. Um pacote .json carregado na tela de abertura usa este mesmo formato:
// 4 quadros com 3 categorias cada; 48 perguntas na ordem dos quadrados (da esquerda para a direita, linha a linha);
// correta = número da resposta certa (1 a 4); pontos = 200, 300, 400 ou 500 conforme a linha.
// Pergunta de escrever: troque respostas/correta por resposta: "texto" (confere sem ligar para maiúsculas e acentos).
// imagem (opcional) = caminho de uma foto mostrada acima das respostas.
const PACOTE_PADRAO = {
    nome: "Icky Vicky Live",
    categorias: [
        ["Geral", "One Direction", "BTS"],
        ["Geral", "Filmes", "Gatos"],
        ["Geral", "Olivia Rodrigo", "Jogos Vorazes"],
        ["Bônus", "Bônus", "Bônus"],
    ],
    perguntas: [
        // Quadro 1
        { pergunta: "Qual meu hobby favorito?", respostas: ["Pintura","Crochê","Bordado","Leitura"], correta: 2, pontos: 200 },
        { pergunta: "Qual é o nome do primeiro single da banda?", respostas: ["Live While We're Young","One Thing","What Makes You Beautiful","Story of My Life"], correta: 3, pontos: 200 },
        { pergunta: "Qual é o meu bias?", respostas: ["V","Jimin","Jungkook","Suga"], correta: 1, pontos: 200 },
        { pergunta: "Qual meu app favorito?", respostas: ["Instagram","TikTok","Spotify","Pinterest"], correta: 4, pontos: 300 },
        { pergunta: "Em qual ano o Zayn saiu da banda?", respostas: ["2014","2015","2016","2013"], correta: 2, pontos: 300 },
        { pergunta: "Qual empresa gerencia o grupo?", respostas: ["SM Entertainment","JYP Entertainment","HYBE","YG Entertainment"], correta: 3, pontos: 300 },
        { pergunta: "Qual minha marca de produto de cabelo favorita?", respostas: ["Widi Care","Lola Cosmetics","Salon Line","Seda"], correta: 1, pontos: 400 },
        { pergunta: "Quais integrantes brigaram durante as gravações de uma minissérie para a Netflix que provavelmente seria lançada este ano?", respostas: ["Harry e Louis","Niall e Liam","Zayn e Liam","Zayn e Louis"], correta: 4, pontos: 400 },
        { pergunta: "Qual o nome dos integrantes?", respostas: ["Kim Nam-joon, Kim Seok-jin, Min Yoon-gi, Jung Ho-seok, Park Ji-sung, Kim Tae-hyung e Jeon Jung-kook","Kim Nam-joon, Kim Seok-jin, Min Yoon-gi, Jung Ho-seok, Park Ji-min, Kim Tae-hyung e Jeon Jung-kook","Kim Nam-gil, Kim Seok-jin, Min Yoon-gi, Jung Ho-seok, Park Ji-min, Kim Tae-hyung e Jeon Jung-kook","Kim Nam-joon, Kim Seok-jin, Min Yoon-ho, Jung Ho-seok, Park Ji-min, Kim Tae-hyung e Jeon Jung-woo"], correta: 2, pontos: 400 },
        { pergunta: "Em que ano o Pinterest foi lançado?", respostas: ["2006","2012","2010","2014"], correta: 3, pontos: 500 },
        { pergunta: "Qual foi o último álbum de estúdio da banda antes do hiato?", respostas: ["Four","Made in the A.M.","Midnight Memories","Take Me Home"], correta: 2, pontos: 500 },
        { pergunta: "Em que ano o BTS estreou?", respostas: ["2015","2011","2017","2013"], correta: 4, pontos: 500 },

        // Quadro 2
        { pergunta: "Quem é a dona da música “Pretty Ugly”?", respostas: ["Tove Lo","Zara Larsson","Dua Lipa","Sabrina Carpenter"], correta: 2, pontos: 200 },
        { pergunta: "Qual desses filmes não é meu favorito?", respostas: ["Crepúsculo","Jogos Vorazes","Simplesmente Acontece","As Vantagens de Ser Invisível"], correta: 3, pontos: 200 },
        { pergunta: "Verdadeiro ou falso: o focinho dos gatos é tipo a digital deles.", resposta: "Verdadeiro", pontos: 200 },
        { pergunta: "Quem é essa pessoa?", imagem: "imagens/phoebe.jpg", resposta: "Phoebe Bridgers", pontos: 300 },
        { pergunta: "Qual franquia de filmes de terror eu não assisto de jeito nenhum?", respostas: ["Invocação do Mal","Sobrenatural","Pânico","Premonição"], correta: 2, pontos: 300 },
        { pergunta: "Verdadeiro ou falso: gatos de pelagem toda branca e olhos azuis geralmente são surdos.", resposta: "Verdadeiro", pontos: 300 },
        { pergunta: "Qual dessas é a impostora?", respostas: ["Olivia Rodrigo","Phoebe Bridgers","Zara Larsson","Gracie Abrams"], correta: 4, pontos: 400 },
        { pergunta: "Qual o último filme que eu assisti?", respostas: ["Jogos Vorazes","Crepúsculo","Wicked","Barbie"], correta: 1, pontos: 400 },
        { pergunta: "Verdadeiro ou falso: gatos foram domesticados no antigo Egito.", resposta: "Falso", pontos: 400 },
        { pergunta: "Qual o nome do trio formado por Phoebe Bridgers, Julien Baker e Lucy Dacus?", respostas: ["boygenius","HAIM","The Staves","Muna"], correta: 1, pontos: 500 },
        { pergunta: "Quem interpreta a Rosie em “Simplesmente Acontece”?", respostas: ["Emma Stone","Anne Hathaway","Lily Collins","Kristen Stewart"], correta: 3, pontos: 500 },
        { pergunta: "Gatos não sentem o gosto doce.", respostas: ["Falso","Só os filhotes sentem","Falso, é o sabor que mais gostam","Verdadeiro"], correta: 4, pontos: 500 },

        // Quadro 3
        { pergunta: "Com quantos anos eu vim pra Natal?", respostas: ["10","12","14","8"], correta: 2, pontos: 200 },
        { pergunta: "Qual meu álbum favorito da Olivia?", respostas: ["SOUR","GUTS","you seen pretty sad for a girl so in love","GUTS (spilled)"], correta: 3, pontos: 200 },
        { pergunta: "Qual o nome do gato da Prim?", respostas: ["Buttercup","Whiskers","Pumpkin","Snowball"], correta: 1, pontos: 200 },
        { pergunta: "Com quantos anos eu fiz a minha primeira cirurgia?", respostas: ["22","19","25","27"], correta: 3, pontos: 300 },
        { pergunta: "Qual o nome do último single lançado?", respostas: ["obsessed","cigarette smoke (ao vivo)","can't catch me now","vampire"], correta: 2, pontos: 300 },
        { pergunta: "Para o Snow, qual é a única coisa mais forte que o medo?", respostas: ["Amor","Coragem","Ódio","Esperança"], correta: 4, pontos: 300 },
        { pergunta: "Com quantos anos eu parei de morar com meus pais?", respostas: ["18","20","17","22"], correta: 1, pontos: 400 },
        { pergunta: "Qual o nome do festival criado pela Olivia?", respostas: ["SOUR Fest","GUTS Fest","Butterfly Fields","Daisy Chain Fields"], correta: 4, pontos: 400 },
        { pergunta: "Soletre o nome completo do vilão da saga.", resposta: "Coriolanus Snow", pontos: 400 },
        { pergunta: "Natal é a capital de qual estado?", respostas: ["Paraíba","Pernambuco","Rio Grande do Norte","Ceará"], correta: 3, pontos: 500 },
        { pergunta: "Qual o nome do álbum de estreia da Olivia Rodrigo?", respostas: ["SOUR","GUTS","drivers license","Happier"], correta: 1, pontos: 500 },
        { pergunta: "Em qual edição dos Jogos Vorazes o Haymitch foi vitorioso?", respostas: ["74ª","25ª","65ª","50ª"], correta: 4, pontos: 500 },

        // Quadro 4 (bônus): cada coluna é um bloco de bônus da cola
        { pergunta: "Qual meu álbum favorito do Harry Styles?", respostas: ["Fine Line","Harry Styles (o 1º álbum)","Harry's House","Take Me Home"], correta: 2, pontos: 200 },
        { pergunta: "Eu sou Time Edward ou Time Jacob?", respostas: ["Time Jacob","Nenhum dos dois","Time Edward","Time Bella"], correta: 3, pontos: 200 },
        { pergunta: "Qual música do Paramore está na trilha sonora do filme Crepúsculo?", respostas: ["Decode","Misery Business","The Only Exception","Ain't It Fun"], correta: 1, pontos: 200 },
        { pergunta: "Qual foi o primeiro filme de animação indicado ao Oscar de Melhor Filme?", respostas: ["Toy Story","O Rei Leão","Up: Altas Aventuras","A Bela e a Fera"], correta: 4, pontos: 300 },
        { pergunta: "A Zara Larsson é de qual país da Europa?", respostas: ["Noruega","Suécia","Dinamarca","Finlândia"], correta: 2, pontos: 300 },
        { pergunta: "Qual banda canta “Supermassive Black Hole”, da trilha de Crepúsculo?", respostas: ["Paramore","Linkin Park","Muse","Evanescence"], correta: 3, pontos: 300 },
        { pergunta: "Qual música do Paramore ganhou um Grammy?", respostas: ["Misery Business","Ain't It Fun","Still Into You","Decode"], correta: 2, pontos: 400 },
        { pergunta: "Qual foi meu Top 3 artistas mais escutados em 2026?", respostas: ["Olivia Rodrigo, Zara Larsson e Phoebe Bridgers","Gracie Abrams, Florence Road e Phoebe Bridgers","Olivia Rodrigo, Florence Road e Harry Styles","Olivia Rodrigo, Florence Road e Phoebe Bridgers"], correta: 4, pontos: 400 },
        { pergunta: "Qual desses não está no meu top 4 do Letterboxd?", respostas: ["Crepúsculo","Sinners","Jogos Vorazes","As Vantagens de Ser Invisível"], correta: 2, pontos: 400 },
        { pergunta: "Qual música do Harry Styles ganhou o Grammy de Melhor Performance Pop Solo?", respostas: ["Watermelon Sugar","As It Was","Adore You","Sign of the Times"], correta: 1, pontos: 500 },
        { pergunta: "Em qual cidade se passa Crepúsculo?", respostas: ["Seattle","Port Angeles","La Push","Forks"], correta: 4, pontos: 500 },
        { pergunta: "Qual o nome da vocalista do Paramore?", respostas: ["Avril Lavigne","Hayley Williams","Amy Lee","Lzzy Hale"], correta: 2, pontos: 500 },
    ],
};

if (typeof module !== 'undefined') module.exports = PACOTE_PADRAO;
