/* form.js — formulário de orçamento com estados honestos (DESIGN-SPEC §9.7).
   Destino conforme config.js:
   - formEndpoint preenchido  → POST JSON; sucesso só se o envio confirmar.
   - whatsappNumber preenchido → abre wa.me com a mensagem montada.
   - ambos vazios (hoje)       → mostra a mensagem pronta + botão copiar.
   Nunca exibe "recebido" sem envio real. */
(function () {
  "use strict";

  /* ---------- funções puras (testáveis em Node) ---------- */
  function soDigitos(s) { return String(s || "").replace(/\D/g, ""); }

  /* WhatsApp BR válido: DDD + 8/9 dígitos, com ou sem DDI 55 */
  function whatsappValido(s) {
    var d = soDigitos(s);
    if (d.length === 12 || d.length === 13) {
      if (d.slice(0, 2) !== "55") return false;
      d = d.slice(2);
    }
    if (d.length !== 10 && d.length !== 11) return false;
    var ddd = parseInt(d.slice(0, 2), 10);
    if (ddd < 11 || ddd > 99) return false;
    if (d.length === 11 && d.charAt(2) !== "9") return false;
    return true;
  }

  /* máscara leve (DDD) 9 XXXX-XXXX — formata sem bloquear digitação */
  function mascararWhatsapp(s) {
    var d = soDigitos(s);
    if ((d.length === 12 || d.length === 13) && d.slice(0, 2) === "55") d = d.slice(2);
    d = d.slice(0, 11);
    if (d.length <= 2) return d.length ? "(" + d : "";
    var resto = d.slice(2);
    var out = "(" + d.slice(0, 2) + ") ";
    if (resto.length <= 4) return out + resto;
    if (resto.length === 9) /* celular: 9 XXXX-XXXX */
      return out + resto.slice(0, 1) + " " + resto.slice(1, 5) + "-" + resto.slice(5);
    /* fixo ou parcial: XXXX-XXXX */
    return out + resto.slice(0, resto.length - 4) + "-" + resto.slice(-4);
  }

  function validar(dados) {
    var erros = {};
    if (!dados.nome || dados.nome.trim().length < 2)
      erros.nome = "Falta seu nome para a gente saber como te chamar.";
    if (!whatsappValido(dados.whatsapp))
      erros.whatsapp = "Confira o WhatsApp com DDD.";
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
    msg += " Meu WhatsApp: " + mascararWhatsapp(dados.whatsapp) + ".";
    return msg;
  }

  function urlWhatsapp(numero, mensagem) {
    return "https://wa.me/" + soDigitos(numero) + "?text=" + encodeURIComponent(mensagem);
  }

  if (typeof module !== "undefined" && module.exports) {
    module.exports = {
      soDigitos: soDigitos, whatsappValido: whatsappValido,
      mascararWhatsapp: mascararWhatsapp, validar: validar,
      montarMensagem: montarMensagem, urlWhatsapp: urlWhatsapp
    };
    return;
  }

  /* ---------- DOM ---------- */
  var form = document.getElementById("formulario-orcamento");
  if (!form) return;
  var cfg = window.SITE || {};
  var campos = {
    nome: document.getElementById("campo-nome"),
    whatsapp: document.getElementById("campo-whatsapp"),
    tipo: document.getElementById("campo-tipo"),
    negocio: document.getElementById("campo-negocio"),
    mensagem: document.getElementById("campo-mensagem")
  };
  var botao = document.getElementById("btn-enviar");
  var resultado = document.getElementById("form-resultado");
  var resultadoTitulo = document.getElementById("form-resultado-titulo");
  var mensagemPronta = document.getElementById("form-mensagem-pronta");
  var btnCopiar = document.getElementById("btn-copiar");
  var rotuloBotao = botao.innerHTML;

  campos.whatsapp.addEventListener("input", function () {
    campos.whatsapp.value = mascararWhatsapp(campos.whatsapp.value);
  });

  function mostrarErro(campo, texto) {
    var erro = document.getElementById("erro-" + campo);
    if (erro) { erro.textContent = texto || ""; erro.hidden = !texto; }
    campos[campo].setAttribute("aria-invalid", texto ? "true" : "false");
  }
  ["nome", "whatsapp", "negocio"].forEach(function (c) {
    campos[c].addEventListener("input", function () { mostrarErro(c, ""); });
  });

  function mostrarResultado(titulo, mensagem) {
    resultadoTitulo.textContent = titulo;
    if (mensagem) {
      mensagemPronta.value = mensagem;
      mensagemPronta.hidden = false;
      btnCopiar.hidden = false;
      btnCopiar.textContent = "Copiar mensagem";
    } else {
      mensagemPronta.hidden = true;
      btnCopiar.hidden = true;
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
      whatsapp: campos.whatsapp.value,
      tipo: campos.tipo.value,
      negocio: campos.negocio.value,
      mensagem: campos.mensagem.value
    };
    var erros = validar(dados);
    ["nome", "whatsapp", "negocio"].forEach(function (c) {
      mostrarErro(c, erros[c] || "");
    });
    var primeiro = ["nome", "whatsapp", "negocio"].find(function (c) { return erros[c]; });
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
        body: JSON.stringify({
          nome: dados.nome.trim(), whatsapp: mascararWhatsapp(dados.whatsapp),
          tipo: dados.tipo, negocio: dados.negocio.trim(),
          mensagem: dados.mensagem.trim(), texto: mensagem
        })
      }).then(function (r) {
        if (!r.ok) throw new Error("HTTP " + r.status);
        mostrarResultado("Recebido! A gente te chama no WhatsApp para continuar a conversa.", null);
        form.reset();
      }).catch(function () {
        mostrarResultado("Não conseguimos enviar agora. Copie a mensagem e mande pelo WhatsApp:", mensagem);
      }).finally(function () {
        botao.disabled = false;
        botao.innerHTML = rotuloBotao;
      });
    } else if (cfg.whatsappNumber) {
      window.open(urlWhatsapp(cfg.whatsappNumber, mensagem), "_blank", "noopener");
      mostrarResultado("Abrimos o WhatsApp com a mensagem pronta — é só apertar enviar por lá. Se não abrir, copie aqui:", mensagem);
    } else {
      /* estado atual: sem endpoint e sem número confirmado — nada de sucesso fingido */
      mostrarResultado("Mensagem pronta — copie e envie pelo WhatsApp para pedir seu orçamento:", mensagem);
    }
  });
})();
