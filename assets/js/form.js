/* form.js — formulário de orçamento com estados honestos (DESIGN-SPEC §9.7).
   Destino conforme config.js:
   - formEndpoint preenchido (FormSubmit AJAX, #1218) → POST JSON; sucesso
     SÓ se o JSON responder success=true/"true". HTTP 200 sozinho NÃO é
     sucesso: sem ativação do e-mail, o FormSubmit responde 200 com
     success=false e nada é entregue — nesse caso cai no fallback honesto
     (mensagem pronta + mailto/copiar), nunca "recebido" fingido.
     Retorno ao visitante é por e-mail (campo-email/_replyto) ou direct
     @prumostudi0. WhatsApp NÃO é canal de retorno (#477) — sem wa.me aqui.
   - formEndpoint vazio (#1898, estado atual: FormSubmit não ativado)
     → monta a mensagem, copia p/ colar no direct @prumostudi0, com
     confirmação visível; se a cópia falhar, mostra a mensagem montada
     p/ copiar manualmente. Nenhum envio a servidor/e-mail. */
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
  var btnDirect = document.getElementById("btn-direct-resultado");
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
      if (btnDirect) btnDirect.hidden = false;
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
      if (btnDirect) btnDirect.hidden = true;
      if (btnEmail) btnEmail.hidden = true;
    }
    resultado.hidden = false;
    resultado.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }

  function copiarMensagem() {
    function fallback() {
      mensagemPronta.hidden = false;
      mensagemPronta.focus();
      mensagemPronta.select();
      try { return document.execCommand("copy") === true; }
      catch (e) { return false; }
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(mensagemPronta.value)
        .then(function () { return true; }, function () { return fallback(); });
    }
    return Promise.resolve(fallback());
  }

  btnCopiar.addEventListener("click", function () {
    copiarMensagem().then(function (copiou) {
      btnCopiar.textContent = copiou
        ? "Mensagem copiada ✓"
        : "Selecione o texto acima e copie manualmente";
      if (copiou) {
        resultadoTitulo.textContent = "Mensagem copiada \u2713 Cole no direct @prumostudi0 para enviar. Nada foi enviado ainda \u2014 o envio acontece quando você cola no direct.";
      }
    });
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
        mostrarResultado("Não conseguimos confirmar o envio agora e nada foi capturado. Copie a mensagem abaixo e cole no direct @prumostudi0:", mensagem);
      }).finally(function () {
        botao.disabled = false;
        botao.innerHTML = rotuloBotao;
      });
    } else {
      /* #1898 modo honesto: sem endpoint ativado, nada é enviado/capturado.
         Monta, tenta copiar e confirma visivelmente; fallback = mensagem
         montada visível p/ copiar manualmente e colar no direct. */
      mostrarResultado("Montando sua mensagem\u2026", mensagem);
      copiarMensagem().then(function (copiou) {
        if (copiou) {
          btnCopiar.textContent = "Mensagem copiada \u2713";
          resultadoTitulo.textContent = "Mensagem copiada \u2713 Cole no direct @prumostudi0 para enviar. Nada foi enviado ainda \u2014 o envio acontece quando você cola no direct.";
        } else {
          btnCopiar.textContent = "Copiar mensagem";
          resultadoTitulo.textContent = "Mensagem pronta abaixo \u2014 copie manualmente e cole no direct @prumostudi0. Nada foi enviado nem capturado por este formulário.";
          mensagemPronta.focus();
          mensagemPronta.select();
        }
      });
    }
  });
})();
