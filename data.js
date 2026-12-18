// Pacote de perguntas padrão. Um pacote .json carregado na tela de abertura usa este mesmo formato:
// 4 quadros com 3 categorias cada; 48 perguntas na ordem dos quadrados (da esquerda para a direita, linha a linha);
// correta = número da resposta certa (1 a 4); pontos = 200, 300, 400 ou 500 conforme a linha.
const PACOTE_PADRAO = {
    nome: "The Eddie's Eddie Show",
    categorias: [
        ["Geral", "Letterboxd", "Resident Evil"],
        ["Geral", "Spotify", "3 verdades, 1 mentira"],
        ["Geral", "Steam", "Celebridades"],
        ["bônus", "bônus", "bônus"],
    ],
    perguntas: [
        // Quadro 1
        { pergunta: "Qual minha marca de chocolate favorito?", respostas: ["Hershey's","Nestlé","Lindt","Milka"], correta: 3, pontos: 200 },
        { pergunta: "Qual desses não está no meu TOP 4?", respostas: ["Karate Kid (2010)","10 Coisas que eu odeio em você","Trem-Bala","Superman (2025)"], correta: 4, pontos: 200 },
        { pergunta: "Qual é o nome do vírus responsável pela infecção em Raccoon City no primeiro jogo da franquia?", respostas: ["G-Virus","T-Virus","Las Plagas","C-Virus"], correta: 2, pontos: 200 },
        { pergunta: "Quantos sets de dados eu tenho?", respostas: ["Cinco","Três","Quatro","Dois"], correta: 3, pontos: 300 },
        { pergunta: "Para qual desses filmes eu dei a menor nota?", respostas: ["Parasita (3.5)","Alien (2.5)","Oldboy (4)","Onde os Fracos Não Têm Vez (3)"], correta: 2, pontos: 300 },
        { pergunta: "Quem foi o criador do T-Vírus através da combinação do Progenitor com DNA de sanguessugas?", respostas: ["James Marcus","Edward Ashford","Ozwell E. Spencer","Alex Wesker"], correta: 1, pontos: 300 },
        { pergunta: "Qual minha forma favorita?", respostas: ["Círculo","Quadrado","Retângulo","Triângulo"], correta: 4, pontos: 400 },
        { pergunta: "Para qual desses eu dei a maior nota?", respostas: ["A Barraca do Beijo 3 (4.5)","Garotas Malvadas 2 (4)","Liga da Justiça (3.5)","Halloween Ends (3)"], correta: 1, pontos: 400 },
        { pergunta: "Qual era o codinome de HUNK, dentro de sua unidade de elite?", respostas: ["Night Hawk","Mr. Death","Silver Fox","Lone Wolf"], correta: 2, pontos: 400 },
        { pergunta: "Qual minha defesa mais usada em xadrez?", respostas: ["Caro-Kann","Siciliana","Francesa","Escandinavia"], correta: 1, pontos: 500 },
        { pergunta: "Qual foi minha review de Tróia?", respostas: ["Sim vamos quebrar a estátua do deus do sol o que poderia dar errado?","Iliad (Redux)","SEAN BEAN O QUE VOCÊ ESTÁ FAZENDO COM ESSE CAVALO?","Pranking the Achaeans (Gone wrong)"], correta: 2, pontos: 500 },
        { pergunta: "Em Resident Evil 1, quem foi o arquiteto responsável pelo design da Mansão Spencer?", respostas: ["Michael Warren","Travis Spencer","George Trevor","Henry Ashford"], correta: 3, pontos: 500 },

        // Quadro 2
        { pergunta: "Qual meu filme de terror favorito?", respostas: ["Sinners","The Thing (1982)","Evil Dead (2013)","Final Destination Bloodlines"], correta: 3, pontos: 200 },
        { pergunta: "Qual meu podcast mais escutado?", respostas: ["Dungeons and Daddies","Vortex","Dead Meat podcast","Nerdcast"], correta: 4, pontos: 200 },
        { pergunta: "3 Verdades, 1 Mentira", respostas: ["Meu pokémon favorito é o Oshawott.","Eu assisti todos os filmes da Marvel.","Eu tenho uma coleção completa no Valorant.","Eu li todos os contos do Edgar Allan Poe."], correta: 1, pontos: 200 },
        { pergunta: "Qual o nome da empresa em que trabalho?", respostas: ["Techcomp","Grupo Ecomp","Gecomp Consultoria","Equipe Ecomp"], correta: 2, pontos: 300 },
        { pergunta: "Qual minha música favorita?", respostas: ["When the Party’s Over – Billie Eilish","Exagerado – Cazuza","Bruises & Scratches – Sophie May","A Grave Mistake – Ice Nine Kills"], correta: 2, pontos: 300 },
        { pergunta: "3 Verdades, 1 Mentira", respostas: ["Meu chocolate favorito é o branco.","Eu Nunca li um quadrinho do Flash Barry Allen.","Eu namoro Vic a 4 anos.","Eu conheço Davi a 18 anos."], correta: 1, pontos: 300 },
        { pergunta: "Qual desses sistemas eu nunca joguei?", respostas: ["Pathfinder","Ordem Paranormal","Relika","Vampiros"], correta: 1, pontos: 400 },
        { pergunta: "Qual meu artista mais ouvido em 2025?", respostas: ["Jorge Rivera-Herans","Ice Nine Kills","Kendrick Lamar","Jão"], correta: 1, pontos: 400 },
        { pergunta: "3 Verdades, 1 Mentira", respostas: ["Eu vou para São Paulo mês que vem.","O personagem no Valorant que tenho mais horas é o Sova.","Eu tenho a faixa laranja em Kung Fu.","Eu não como nenhum fruto do mar."], correta: 4, pontos: 400 },
        { pergunta: "Qual meu sistema operacional favorito?", respostas: ["Windows 11","Arch Linux","Linux Mint","Fedora KDE"], correta: 4, pontos: 500 },
        { pergunta: "Qual a música que mais ouvi em 2025?", respostas: ["Storm - Jorge Rivera-Herans","Exagerado – Cazuza","Super Bowl Halftime Show - Kendrick Lamar","Welcome to Horrorwoord"], correta: 3, pontos: 500 },
        { pergunta: "3 Verdades, 1 Mentira", respostas: ["Paramore é minha banda favorita.","Marco Checcheto é meu quadrinista favorito.","Minha série favorita é cobra Kai.","Eu tenho um 3DS."], correta: 2, pontos: 500 },

        // Quadro 3
        { pergunta: "O que tem escrito no quadro acima da minha mesa?", respostas: ["Keep Gambling","Give up","Fih","Garlic Bread"], correta: 1, pontos: 200 },
        { pergunta: "Qual desses eu não tenho na Steam?", respostas: ["Just Cause","Resident Evil","Superhot","God of war"], correta: 2, pontos: 200 },
        { pergunta: "Qual minha integrante favorita do Katseye?", respostas: ["Daniela","Meghan","Yoonchae","Sophia"], correta: 2, pontos: 200 },
        { pergunta: "Qual meu animal favorito?", respostas: ["Cacatua","Lontra","Tamanduaí","Kakapo"], correta: 4, pontos: 300 },
        { pergunta: "Em qual desses jogos eu tenho mais horas?", respostas: ["Tabletop Simulator","Bloons TD 6","Cyberpunk 2077","Marvel Rivals"], correta: 1, pontos: 300 },
        { pergunta: "Quem é a conexão entre Trem-Bala, Street Fighter, Contra o mundo e Peaky Blinders?", respostas: ["Noah Centineo","Andrew Koji","Bill Skarsgård","Jessica Rothe"], correta: 2, pontos: 300 },
        { pergunta: "Qual foi o destino da minha última viagem?", respostas: ["São Miguel do Gostoso","João Pessoa","Mossoró","São Paulo"], correta: 2, pontos: 400 },
        { pergunta: "Em qual desses eu tenho todas as conquistas?", respostas: ["Cyberpunk 2077","binding of Isaac: Repentance","Resident Evil 2","Marvel Spider-Man"], correta: 4, pontos: 400 },
        { pergunta: "Qual minha patinadora favorita?", respostas: ["Alysa Liu","Amber Glenn","Isabeau Levito","Yuzuru Hanyu"], correta: 1, pontos: 400 },
        { pergunta: "Qual o meu browser?", respostas: ["Zen","Chrome","Firefox","Vivaldi"], correta: 1, pontos: 500 },
        { pergunta: "Qual desses não está na minha lista de desejos?", respostas: ["The Quarry","Star Wars Outlaws","Assassin's Creed Black Flag Resynced","Baldur's Gate 3"], correta: 3, pontos: 500 },
        { pergunta: "Qual meu atleta favorito?", respostas: ["Noah Lyle","Lebron James","Aspas","Richarlison"], correta: 1, pontos: 500 },

        // Quadro 4
        { pergunta: "Qual meu mito grego favorito?", respostas: ["Aquiles","Hades e Persefone","Prometeu","Eros e Psiquê"], correta: 4, pontos: 200 },
        { pergunta: "Qual meu jogo favorito?", respostas: ["Cyberpunk 2077","The binding of Isaac: Repentance+","Sifu","The Walking Dead"], correta: 4, pontos: 200 },
        { pergunta: "Qual meu livro favorito do John Green?", respostas: ["A Culpa é das estrelas","O Antropoceno revisado","Onde está você, Alaska?","Cidades de Papel"], correta: 3, pontos: 200 },
        { pergunta: "Qual meu Shonnen favorito?", respostas: ["Dandadan","One Piece","Gurren Lagann","Chainsaw Man"], correta: 3, pontos: 300 },
        { pergunta: "Qual é meu deus grego favorito?", respostas: ["Posidão","Aidoneus","Júpiter","Menrva"], correta: 2, pontos: 300 },
        { pergunta: "Qual meu telefone?", respostas: ["Iphone 11 Pro","Iphone 11","Iphone 14","Iphone 13"], correta: 4, pontos: 300 },
        { pergunta: "Qual minha classe de RPG favorita?", respostas: ["Ladino","Paladino","Mago","Bardo"], correta: 2, pontos: 400 },
        { pergunta: "Qual desses quadrinhos eu possuo?", respostas: ["Demolidor (2022)","Titãs: Estelar","Lore Olympus 3","Superman e a Autoridade"], correta: 4, pontos: 400 },
        { pergunta: "Qual meu livro favorito de Stephen King?", respostas: ["Misery","It","O Iluminado","Doutor Sono"], correta: 2, pontos: 400 },
        { pergunta: "Em qual desses jogos eu não possuo 100% das conquistas?", respostas: ["Emily is Away","Marvel Spider-Man","Katana Zero","Speed Dating for Ghosts"], correta: 3, pontos: 500 },
        { pergunta: "Qual a IA que eu uso?", respostas: ["ChatGPT","Gemini","Claude","ManusAI"], correta: 2, pontos: 500 },
        { pergunta: "Qual a peça mais recente do meu pc?", respostas: ["SSD","Placa de vídeo","Memória","Monitor"], correta: 2, pontos: 500 },
    ],
};

if (typeof module !== 'undefined') module.exports = PACOTE_PADRAO;
