/* form.js — formulário de orçamento inbound (#2421).
   CTA principal "Enviar pedido de orçamento": monta um mailto para
   prumostudi015@gmail.com com assunto "Pedido de orçamento — site
   Prumo Studio" e corpo a partir dos campos (Nome/E-mail/Negócio/
   Formato/O que imagino) + condição aprovada da página única.
   O botão abre o aplicativo de e-mail do visitante já preenchido;
   o envio acontece quando ele toca em enviar lá. Sem copiar-colar,
   sem endpoint e sem promessa de captura automática.
   Secundário (HTML): direct @prumostudi0 via ig.me. Sem WhatsApp. */
(function () {
  "use strict";

  var DESTINO = "prumostudi015@gmail.com";
  var ASSUNTO = "Pedido de orçamento — site Prumo Studio";
  var CONDICAO = "Página única parecida com a prévia: R$ 250,00, prazo de 3 dias úteis, uma rodada de ajuste, pagamento por Pix. Outros formatos: orçamento personalizado.";

  /* ---------- funções puras (testáveis em Node) ---------- */
  function emailValido(s) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(s || "").trim());
  }

  function validar(dados) {
    var erros = {};
    if (!dados.nome || dados.nome.trim().length < 2)
      erros.nome = "Falta seu nome para a gente saber como te chamar.";
    if (!emailValido(dados.email))
      erros.email = "Confira o e-mail — é por ele que a gente responde.";
    if (!dados.negocio || dados.negocio.trim().length < 2)
      erros.negocio = "Conta pra gente qual é o seu negócio.";
    return erros;
  }

  function montarMensagem(dados) {
    var linhas = [
      "Nome: " + dados.nome.trim(),
      "E-mail: " + dados.email.trim(),
      "Negócio: " + dados.negocio.trim(),
      "Formato: " + (dados.tipo || "Ainda não sei"),
      "O que imagino: " + ((dados.mensagem || "").trim() || "—"),
      "",
      CONDICAO
    ];
    return linhas.join("\n");
  }

  function montarMailto(destino, mensagem) {
    if (!emailValido(destino) || !mensagem) return "";
    return "mailto:" + destino.trim() +
      "?subject=" + encodeURIComponent(ASSUNTO) +
      "&body=" + encodeURIComponent(mensagem);
  }

  if (typeof module !== "undefined" && module.exports) {
    module.exports = {
      emailValido: emailValido, validar: validar,
      montarMensagem: montarMensagem, montarMailto: montarMailto,
      DESTINO: DESTINO, ASSUNTO: ASSUNTO, CONDICAO: CONDICAO
    };
    return;
  }

  /* ---------- DOM ---------- */
  var form = document.getElementById("formulario-orcamento");
  if (!form) return;
  var cfg = window.SITE || {};
  var campos = {
    nome: document.getElementById("campo-nome"),
    email: document.getElementById("campo-email"),
    tipo: document.getElementById("campo-tipo"),
    negocio: document.getElementById("campo-negocio"),
    mensagem: document.getElementById("campo-mensagem")
  };
  var resultado = document.getElementById("form-resultado");
  var resultadoTitulo = document.getElementById("form-resultado-titulo");
  var btnEmail = document.getElementById("btn-email-resultado");

  function mostrarErro(campo, texto) {
    var erro = document.getElementById("erro-" + campo);
    if (erro) { erro.textContent = texto || ""; erro.hidden = !texto; }
    campos[campo].setAttribute("aria-invalid", texto ? "true" : "false");
  }
  ["nome", "email", "negocio"].forEach(function (c) {
    campos[c].addEventListener("input", function () { mostrarErro(c, ""); });
  });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var dados = {
      nome: campos.nome.value,
      email: campos.email.value,
      tipo: campos.tipo.value,
      negocio: campos.negocio.value,
      mensagem: campos.mensagem.value
    };
    var erros = validar(dados);
    ["nome", "email", "negocio"].forEach(function (c) {
      mostrarErro(c, erros[c] || "");
    });
    var primeiro = ["nome", "email", "negocio"].find(function (c) { return erros[c]; });
    if (primeiro) {
      resultado.hidden = true;
      campos[primeiro].focus();
      return;
    }

    var destino = emailValido(cfg.email) ? cfg.email : DESTINO;
    var mailto = montarMailto(destino, montarMensagem(dados));

    /* Fallback visível caso o aplicativo de e-mail não abra sozinho. */
    if (btnEmail) {
      btnEmail.href = mailto;
      btnEmail.hidden = false;
    }
    resultadoTitulo.textContent =
      "Seu e-mail deve abrir com o pedido já preenchido — é só tocar em enviar lá. Se não abrir, toque no botão abaixo.";
    resultado.hidden = false;
    resultado.scrollIntoView({ block: "nearest", behavior: "smooth" });

    window.location.href = mailto;
  });
})();
