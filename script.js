const formulario = document.getElementById("formulario-jogador");
const campoNome = document.getElementById("nome-jogador");
const erro = document.getElementById("mensagem-erro");

formulario.onsubmit = function (evento) {
    evento.preventDefault();
    let nome = campoNome.value.trim();
    if (nome == "") {
        erro.textContent = "Digite seu nome!";
        return;
    }
    localStorage.setItem("nomeJogador", nome);
    window.location.href = "campo.html";
};
