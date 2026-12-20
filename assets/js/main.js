/* main.js — config na tela, header, menu mobile, reveal, link ativo,
   trilho do processo, FAQ e pré-seleção de formato. */
(function () {
  "use strict";
  var cfg = window.SITE || {};
  var reduziMovimento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- config: nome/descritor/ano/e-mail/WhatsApp ---------- */
  document.querySelectorAll("[data-site-name]").forEach(function (n) {
    if (cfg.name) n.textContent = cfg.name;
  });
  document.querySelectorAll("[data-site-descriptor]").forEach(function (n) {
    if (cfg.descriptor) n.textContent = cfg.descriptor;
  });
  var ano = document.getElementById("ano-atual");
  if (ano) ano.textContent = String(new Date().getFullYear());

  if (cfg.email) {
    var emailEl = document.getElementById("rodape-email");
    if (emailEl) {
      var a = document.createElement("a");
      a.href = "mailto:" + cfg.email;
      a.textContent = cfg.email;
      emailEl.appendChild(a);
      emailEl.hidden = false;
    }
  }

  var btnWhats = document.getElementById("btn-whatsapp");
  var btnWhatsLabel = document.getElementById("btn-whatsapp-label");
  var contatoNota = document.getElementById("contato-nota");
  if (btnWhats) {
    if (cfg.whatsappNumber) {
      var numero = String(cfg.whatsappNumber).replace(/\D/g, "");
      btnWhats.href = "https://wa.me/" + numero + "?text=" +
        encodeURIComponent("Olá! Quero um orçamento de site para o meu negócio.");
      btnWhats.target = "_blank";
      btnWhats.rel = "noopener";
    } else {
      /* sem número confirmado: nada de número falso nem botão morto —
         o botão leva ao formulário e diz isso com honestidade */
      btnWhats.href = "#formulario-orcamento";
      if (btnWhatsLabel) btnWhatsLabel.textContent = "Preencher o formulário";
      /* revisão cruzada: sem ícone de WhatsApp num botão que não abre WhatsApp,
         e nota voltada ao visitante (sem confissão de placeholder; "ao lado"
         também estava errado no mobile, onde o formulário fica abaixo) */
      var iconeWhats = btnWhats.querySelector(".icone-whatsapp");
      if (iconeWhats) iconeWhats.style.display = "none";
      if (contatoNota) {
        contatoNota.textContent = "preencha o formulário nesta página — ele monta sua mensagem pronta para enviar";
        contatoNota.hidden = false;
      }
    }
  }

  /* ---------- header: borda ao rolar ---------- */
  var header = document.querySelector(".site-header");
  function aoRolarHeader() {
    header.classList.toggle("is-rolado", window.scrollY > 8);
  }
  window.addEventListener("scroll", aoRolarHeader, { passive: true });
  aoRolarHeader();

  /* ---------- menu mobile: foco preso, Esc, retorno de foco ---------- */
  var btnMenu = document.querySelector(".btn-menu");
  var menu = document.getElementById("menu-mobile");
  var btnFechar = menu ? menu.querySelector(".btn-fechar-menu") : null;
  var ultimoFoco = null;

  function focaveisMenu() {
    return Array.prototype.slice.call(
      menu.querySelectorAll("a[href], button:not([disabled])")
    );
  }
  function abrirMenu() {
    ultimoFoco = document.activeElement;
    menu.hidden = false;
    document.body.classList.add("menu-aberto");
    btnMenu.setAttribute("aria-expanded", "true");
    btnMenu.setAttribute("aria-label", "Fechar menu");
    requestAnimationFrame(function () {
      menu.classList.add("is-aberto");
      if (btnFechar) btnFechar.focus();
    });
  }
  function fecharMenu(devolverFoco) {
    menu.classList.remove("is-aberto");
    document.body.classList.remove("menu-aberto");
    btnMenu.setAttribute("aria-expanded", "false");
    btnMenu.setAttribute("aria-label", "Abrir menu");
    var espera = reduziMovimento ? 0 : 240;
    setTimeout(function () { menu.hidden = true; }, espera);
    if (devolverFoco !== false && ultimoFoco) ultimoFoco.focus();
  }
  if (btnMenu && menu) {
    btnMenu.addEventListener("click", function () {
      menu.hidden ? abrirMenu() : fecharMenu();
    });
    if (btnFechar) btnFechar.addEventListener("click", function () { fecharMenu(); });
    menu.querySelectorAll("a[href]").forEach(function (a) {
      a.addEventListener("click", function () { fecharMenu(false); });
    });
    document.addEventListener("keydown", function (e) {
      if (menu.hidden) return;
      if (e.key === "Escape") { fecharMenu(); return; }
      if (e.key !== "Tab") return;
      var f = focaveisMenu();
      if (!f.length) return;
      var primeiro = f[0], ultimo = f[f.length - 1];
      if (e.shiftKey && document.activeElement === primeiro) {
        e.preventDefault(); ultimo.focus();
      } else if (!e.shiftKey && document.activeElement === ultimo) {
        e.preventDefault(); primeiro.focus();
      }
    });
  }

  /* ---------- reveal de seção (1×, threshold 0.2) ---------- */
  var revelaveis = document.querySelectorAll("[data-reveal]");
  if (reduziMovimento || !("IntersectionObserver" in window)) {
    revelaveis.forEach(function (n) { n.classList.add("is-in"); });
  } else {
    var ioReveal = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add("is-in");
          ioReveal.unobserve(en.target);
        }
      });
    }, { threshold: 0.2 });
    revelaveis.forEach(function (n) { ioReveal.observe(n); });
  }

  /* ---------- link ativo da seção visível ---------- */
  var linksNav = {};
  document.querySelectorAll("[data-nav]").forEach(function (a) {
    linksNav[a.getAttribute("data-nav")] = a;
  });
  if ("IntersectionObserver" in window) {
    var ioNav = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (en) {
        if (!en.isIntersecting) return;
        Object.keys(linksNav).forEach(function (k) {
          linksNav[k].classList.toggle("is-ativo", k === en.target.id);
        });
      });
    }, { rootMargin: "-40% 0px -55% 0px" });
    ["servicos", "portfolio", "processo", "solucoes", "faq"].forEach(function (id) {
      var s = document.getElementById(id);
      if (s) ioNav.observe(s);
    });
  }

  /* ---------- trilho do processo: desenha conforme rola ---------- */
  var trilhoWrap = document.getElementById("processo-trilho-wrap");
  var progresso = document.getElementById("processo-progresso");
  if (trilhoWrap && progresso) {
    if (reduziMovimento) {
      progresso.style.transform = "scaleX(1)";
      if (window.innerWidth <= 640) progresso.style.transform = "scaleY(1)";
    } else {
      var ticking = false;
      function desenharTrilho() {
        ticking = false;
        var r = trilhoWrap.getBoundingClientRect();
        var vh = window.innerHeight;
        var k = (vh * 0.8 - r.top) / Math.max(1, r.height);
        k = Math.min(1, Math.max(0, k));
        progresso.style.transform = window.innerWidth <= 640
          ? "scaleY(" + k + ")" : "scaleX(" + k + ")";
      }
      window.addEventListener("scroll", function () {
        if (!ticking) { ticking = true; requestAnimationFrame(desenharTrilho); }
      }, { passive: true });
      window.addEventListener("resize", desenharTrilho);
      desenharTrilho();
    }
  }

  /* ---------- FAQ: uma aberta por vez ---------- */
  var perguntas = document.querySelectorAll(".faq-pergunta");
  perguntas.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var resposta = document.getElementById(btn.getAttribute("aria-controls"));
      var abrir = btn.getAttribute("aria-expanded") !== "true";
      perguntas.forEach(function (outro) {
        var r = document.getElementById(outro.getAttribute("aria-controls"));
        outro.setAttribute("aria-expanded", "false");
        if (r) {
          r.classList.remove("is-aberta");
          if (reduziMovimento) r.hidden = true;
          else setTimeout(function () {
            if (!r.classList.contains("is-aberta")) r.hidden = true;
          }, 240);
        }
      });
      if (abrir && resposta) {
        btn.setAttribute("aria-expanded", "true");
        resposta.hidden = false;
        requestAnimationFrame(function () {
          requestAnimationFrame(function () { resposta.classList.add("is-aberta"); });
        });
      }
    });
  });

  /* ---------- pré-seleção de formato (Serviços/Soluções → formulário) ---------- */
  var selectTipo = document.getElementById("campo-tipo");
  var dicaFormato = document.getElementById("dica-formato");
  document.querySelectorAll("[data-formato]").forEach(function (a) {
    a.addEventListener("click", function () {
      var formato = a.getAttribute("data-formato");
      if (!selectTipo || !formato) return;
      selectTipo.value = formato;
      if (dicaFormato) {
        dicaFormato.textContent = "formato escolhido: " + formato.toLowerCase() + " — dá pra trocar aqui se quiser";
        dicaFormato.hidden = false;
      }
    });
  });
  if (selectTipo && dicaFormato) {
    selectTipo.addEventListener("change", function () { dicaFormato.hidden = true; });
  }
})();
