/* hero-slider.js — divisor wireframe ↔ site pronto (DESIGN-SPEC §7).
   Arrastar (pointer events), clicar para animar até o ponto e teclado
   (role=slider, setas/Home/End). Varredura única de entrada 20%→62%;
   sem varredura em prefers-reduced-motion. Só clip-path/left via --pos. */
(function () {
  "use strict";

  function clampPos(v) { return Math.min(100, Math.max(0, v)); }
  /* exposto p/ teste em Node */
  if (typeof module !== "undefined" && module.exports) {
    module.exports = { clampPos: clampPos };
    return;
  }

  var palco = document.getElementById("comparador-palco");
  var alca = document.getElementById("comparador-alca");
  if (!palco || !alca) return;

  var POS_INICIAL = 62;
  var pos = POS_INICIAL;
  var animacao = null;
  var arrastando = false;
  var reduziMovimento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function aplicar(v) {
    pos = clampPos(v);
    palco.style.setProperty("--pos", pos + "%");
    alca.setAttribute("aria-valuenow", String(Math.round(pos)));
    alca.setAttribute("aria-valuetext", Math.round(pos) + "% site pronto");
  }

  function pararAnimacao() {
    if (animacao) cancelAnimationFrame(animacao);
    animacao = null;
  }

  /* anima até o alvo com ease-assinatura aproximada (easeOutQuint) */
  function animarAte(alvo, duracao) {
    pararAnimacao();
    if (reduziMovimento || duracao <= 0) { aplicar(alvo); return; }
    var inicio = pos, t0 = null;
    function passo(t) {
      if (!t0) t0 = t;
      var k = Math.min(1, (t - t0) / duracao);
      var e = 1 - Math.pow(1 - k, 5);
      aplicar(inicio + (alvo - inicio) * e);
      animacao = k < 1 ? requestAnimationFrame(passo) : null;
    }
    animacao = requestAnimationFrame(passo);
  }

  function posDoEvento(e) {
    var r = palco.getBoundingClientRect();
    return clampPos(((e.clientX - r.left) / r.width) * 100);
  }

  palco.addEventListener("pointerdown", function (e) {
    pararAnimacao();
    var destino = posDoEvento(e);
    var naAlca = e.target === alca || alca.contains(e.target);
    arrastando = true;
    palco.setPointerCapture(e.pointerId);
    if (naAlca || Math.abs(destino - pos) <= 4) {
      aplicar(destino); /* pegou a alça: arrasta direto */
    } else {
      animarAte(destino, 420); /* clicou longe: anima até o ponto e segue arrastando */
    }
    e.preventDefault();
  });
  palco.addEventListener("pointermove", function (e) {
    if (!arrastando) return;
    pararAnimacao();
    aplicar(posDoEvento(e));
  });
  function soltar() { arrastando = false; }
  palco.addEventListener("pointerup", soltar);
  palco.addEventListener("pointercancel", soltar);

  alca.addEventListener("keydown", function (e) {
    var passo = e.shiftKey ? 10 : 2;
    var novo = null;
    if (e.key === "ArrowLeft" || e.key === "ArrowDown") novo = pos - passo;
    else if (e.key === "ArrowRight" || e.key === "ArrowUp") novo = pos + passo;
    else if (e.key === "Home") novo = 0;
    else if (e.key === "End") novo = 100;
    else if (e.key === "PageDown") novo = pos - 10;
    else if (e.key === "PageUp") novo = pos + 10;
    if (novo === null) return;
    e.preventDefault();
    pararAnimacao();
    aplicar(novo);
  });
  /* clique na alça não deve disparar foco visual estranho nem rolar a página */
  alca.addEventListener("click", function (e) { e.preventDefault(); });

  /* entrada: varredura única 20% → 62% em 900ms */
  if (reduziMovimento) {
    aplicar(POS_INICIAL);
  } else {
    aplicar(20);
    requestAnimationFrame(function () {
      requestAnimationFrame(function () { animarAte(POS_INICIAL, 900); });
    });
  }
})();
