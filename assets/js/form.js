/* form.js — formulário de orçamento com estados honestos (DESIGN-SPEC §9.7).
   Destino conforme config.js:
   - formEndpoint preenchido (FormSubmit AJAX, #1218) → POST JSON; sucesso
     SÓ se o JSON responder success=true/"true". HTTP 200 sozinho NÃO é
     sucesso: sem ativação do e-mail, o FormSubmit responde 200 com
     success=false e nada é entregue — nesse caso cai no fallback honesto
     (mensagem pronta + mailto/copiar), nunca "recebido" fingido.
     Retorno ao visitante é por e-mail (campo-email/_replyto) ou direct
     @prumostudi0. WhatsApp NÃO é canal de retorno (#477) — sem wa.me aqui.
   - formEndpoint vazio → mensagem pronta + copiar/mailto. */
(function () {
  "use strict";

  /* ---------- funções puras (testáveis em Node) ---------- */
  function emailValido(s) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(s || "").trim());
  }

  function validar(dados) {
    var erros = {};
    if (!dados.nome || dados.nome.trim().length < 2)
      erros.nome = "Falta seu nome para a gente saber como te chamar.";
    if (!emailValido(dados.email))
      erros.email = "Confira o e-mail — ele entra na mensagem montada para você copiar.";
    if (!dados.negocio || dados.negocio.trim().length < 2)
      erros.negocio = "Conta pra gente qual é o seu negócio.";
    return erros;
  }

  function montarMensagem(dados) {
    var tipo = dados.tipo && dados.tipo !== "Ainda não sei"
      ? dados.tipo.toLowerCase()
      : "um site (ainda não sei o formato)";
    var msg = "Olá! Sou " + dados.nome.trim() +
      ". Tenho " + dados.negocio.trim() +
      " e quero um orçamento de " + tipo + ".";
    if (dados.mensagem && dados.mensagem.trim())
      msg += " " + dados.mensagem.trim();
    msg += " Meu e-mail: " + dados.email.trim() + ".";
    return msg;
  }

  function montarPayload(dados, mensagem) {
    return {
      nome: dados.nome.trim(), email: dados.email.trim(),
      tipo: dados.tipo, negocio: dados.negocio.trim(),
      mensagem: (dados.mensagem || "").trim(), texto: mensagem,
      _subject: "Pedido de orçamento — site PRUMO",
      _replyto: dados.email.trim()
    };
  }

  function envioConfirmado(resposta) {
    return !!resposta &&
      (resposta.success === true || resposta.success === "true");
  }

  function montarMailto(destino, mensagem) {
    if (!emailValido(destino) || !mensagem) return "";
    return "mailto:" + destino.trim() +
      "?subject=" + encodeURIComponent("Pedido de orçamento — site PRUMO") +
      "&body=" + encodeURIComponent(mensagem);
  }

  if (typeof module !== "undefined" && module.exports) {
    module.exports = {
      emailValido: emailValido, validar: validar,
      montarMensagem: montarMensagem, montarMailto: montarMailto,
      montarPayload: montarPayload, envioConfirmado: envioConfirmado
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
  var botao = document.getElementById("btn-enviar");
  var resultado = document.getElementById("form-resultado");
  var resultadoTitulo = document.getElementById("form-resultado-titulo");
  var mensagemPronta = document.getElementById("form-mensagem-pronta");
  var btnCopiar = document.getElementById("btn-copiar");
  var btnEmail = document.getElementById("btn-email");
  var rotuloBotao = botao.innerHTML;

  function mostrarErro(campo, texto) {
    var erro = document.getElementById("erro-" + campo);
    if (erro) { erro.textContent = texto || ""; erro.hidden = !texto; }
    campos[campo].setAttribute("aria-invalid", texto ? "true" : "false");
  }
  ["nome", "email", "negocio"].forEach(function (c) {
    campos[c].addEventListener("input", function () { mostrarErro(c, ""); });
  });

  function mostrarResultado(titulo, mensagem) {
    resultadoTitulo.textContent = titulo;
    if (mensagem) {
      mensagemPronta.value = mensagem;
      mensagemPronta.hidden = false;
      btnCopiar.hidden = false;
      btnCopiar.textContent = "Copiar mensagem";
      var mailto = montarMailto(cfg.email, mensagem);
      if (btnEmail && mailto) {
        btnEmail.href = mailto;
        btnEmail.hidden = false;
      } else if (btnEmail) {
        btnEmail.hidden = true;
      }
    } else {
      mensagemPronta.hidden = true;
      btnCopiar.hidden = true;
      if (btnEmail) btnEmail.hidden = true;
    }
    resultado.hidden = false;
    resultado.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }

  btnCopiar.addEventListener("click", function () {
    function ok() { btnCopiar.textContent = "Mensagem copiada ✓"; }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(mensagemPronta.value).then(ok, function () {
        mensagemPronta.select();
        document.execCommand("copy");
        ok();
      });
    } else {
      mensagemPronta.select();
      document.execCommand("copy");
      ok();
    }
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

    var mensagem = montarMensagem(dados);

    if (cfg.formEndpoint) {
      botao.disabled = true;
      botao.textContent = "Enviando…";
      fetch(cfg.formEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Accept": "application/json" },
        body: JSON.stringify(montarPayload(dados, mensagem))
      }).then(function (r) {
        if (!r.ok) throw new Error("HTTP " + r.status);
        return r.json();
      }).then(function (resposta) {
        if (!envioConfirmado(resposta)) throw new Error("envio não confirmado");
        mostrarResultado("Recebido! A gente responde no seu e-mail para continuar a conversa.", null);
        form.reset();
      }).catch(function () {
        mostrarResultado("Não conseguimos confirmar o envio agora e nada foi capturado. Toque em \u201cEnviar por e-mail\u201d, copie a mensagem abaixo ou chame no direct @prumostudi0:", mensagem);
      }).finally(function () {
        botao.disabled = false;
        botao.innerHTML = rotuloBotao;
      });
    } else {
      /* sem endpoint confirmado (decisão do Vitor pendente) — nada de sucesso fingido */
      mostrarResultado("Mensagem pronta — toque em \u201cEnviar por e-mail\u201d para abrir seu e-mail com a mensagem pronta (você confirma o envio), ou copie a mensagem abaixo. Este formulário ainda não envia nem captura seus dados: nada foi enviado ainda.", mensagem);
    }
  });
})();
