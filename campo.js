const tabuleiro = document.getElementById("tabuleiro");
const mensagem = document.getElementById("mensagem");
const cronometro = document.querySelector(".cronometro b");

let tamanho = 8;
let totalMinas = 10;
let celulas = [];
let jogando = false;
let primeiroClique = true;
let abertas = 0;
let segundos = 0;
let relogio;
let modoRivotril = false;

const listaHistorico = document.getElementById("lista-historico");
let nome = localStorage.getItem("nomeJogador") || "Jogador";

document.getElementById("nome-jogador").textContent = "Jogador: " + nome;

function criarTabuleiro() {
    clearInterval(relogio);
    segundos = 0;
    abertas = 0;
    jogando = false;
    primeiroClique = true;
    celulas = [];
    tabuleiro.innerHTML = "";
    cronometro.textContent = "00:00";
    tabuleiro.style.gridTemplateColumns = "repeat(" + tamanho + ", 30px)";

    for (let i = 0; i < tamanho * tamanho; i++) {
        let celula = document.createElement("div");
        celula.classList.add("celula");
        celula.mina = false;
        celula.aberta = false;
        celula.bandeira = false;
        celula.onclick = function () { abrir(i); };
        celula.oncontextmenu = function (e) {
            e.preventDefault();
            colocarBandeira(i);
        };
        tabuleiro.appendChild(celula);
        celulas.push(celula);
        
    }
}

function colocarMinas(primeira) {
    let colocadas = 0;
    while (colocadas < totalMinas) {
        let i = Math.floor(Math.random() * celulas.length);
        if (i != primeira && !celulas[i].mina) {
            celulas[i].mina = true;
            colocadas++;
        }
    }
}

function vizinhos(i) {
    let lista = [];
    let linha = Math.floor(i / tamanho);
    let coluna = i % tamanho;
    for (let l = linha - 1; l <= linha + 1; l++) {
        for (let c = coluna - 1; c <= coluna + 1; c++) {
            if (l >= 0 && l < tamanho && c >= 0 && c < tamanho) {
                lista.push(l * tamanho + c);
            }
        }
    }
    return lista;
}

function abrir(i) {
    let celula = celulas[i];
    if (!jogando || celula.aberta || celula.bandeira) return;

    if (primeiroClique) {
        primeiroClique = false;
        colocarMinas(i);
        if (!modoRivotril) {
            relogio = setInterval(contarTempo, 1000);
        }
    }

    if (celula.mina) {
        celula.classList.add("explodiu");
        terminar("Você perdeu!");
        return;
    }

    revelar(i);

    if (abertas == celulas.length - totalMinas) {
        terminar("Você venceu!");
    }
}

function revelar(i) {
    let celula = celulas[i];
    if (celula.aberta || celula.bandeira || celula.mina) return;

    celula.aberta = true;
    abertas++;
    celula.classList.add("aberta");

    let perto = 0;
    let lista = vizinhos(i);
    for (let v of lista) {
        if (celulas[v].mina) perto++;
    }

    if (perto > 0) {
        celula.textContent = perto;
    } else {
        for (let v of lista) revelar(v);
    }
}

function colocarBandeira(i) {
    let celula = celulas[i];
    if (!jogando || celula.aberta) return;
    celula.bandeira = !celula.bandeira;
    celula.textContent = celula.bandeira ? "🚩" : "";
}

function terminar(texto) {
    jogando = false;
    clearInterval(relogio);
    for (let celula of celulas) {
        if (celula.mina) celula.textContent = "💣";
    }
        mensagem.textContent = texto;

    let item = document.createElement("li");
    item.textContent = nome + " - " + texto + " - " + cronometro.textContent;
    listaHistorico.prepend(item);
}

function contarTempo() {
    segundos++;
    let min = String(Math.floor(segundos / 60)).padStart(2, "0");
    let seg = String(segundos % 60).padStart(2, "0");
    cronometro.textContent = min + ":" + seg;
}

function escolherNivel(t, m, nome) {
    tamanho = t;
    totalMinas = m;
    criarTabuleiro();
    mensagem.textContent = "Nível " + nome + ". Clique em Start!";
}

document.querySelector(".botaofacil").onclick = function () { escolherNivel(8, 10, "Fácil"); };
document.querySelector(".botaomedio").onclick = function () { escolherNivel(12, 25, "Médio"); };
document.querySelector(".botaodificil").onclick = function () { escolherNivel(16, 50, "Difícil"); };

document.querySelector(".botaostart").onclick = function () {
    criarTabuleiro();
    jogando = true;
    mensagem.textContent = "Boa sorte! Botão direito = bandeira";
};

document.querySelector(".reiniciar").onclick = function () {
    criarTabuleiro();
    mensagem.textContent = "Clique em Start!";
};

document.querySelector(".fimdejogo").onclick = function () {
    if (jogando) terminar("Jogo encerrado.");
};

document.querySelector(".botaotrapaca").onclick = function () {
    if (!jogando || primeiroClique) return;

    for (let celula of celulas) {
        if (celula.mina) celula.textContent = "💣";
    }

    setTimeout(function () {
        for (let celula of celulas) {
            if (celula.mina && jogando) {
                celula.textContent = celula.bandeira ? "🚩" : "";
            }
        }
    }, 1000);
};

document.querySelector(".botaorivotril").onclick = function () {
    modoRivotril = !modoRivotril;

    if (modoRivotril) {
        this.classList.add("ativo");
        clearInterval(relogio);
        mensagem.textContent = "Modo Rivotril ligado";
    } else {
        this.classList.remove("ativo");
        if (jogando && !primeiroClique) {
            relogio = setInterval(contarTempo, 1000);
        }
        mensagem.textContent = "Modo Rivotril desligado: o cronômetro voltou!";
    }
};

criarTabuleiro();
