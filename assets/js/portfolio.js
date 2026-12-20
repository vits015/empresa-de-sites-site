/* portfolio.js — renderiza os projetos de window.PROJETOS (data.js).
   1 projeto = destaque; 2+ = grade editorial alternando 7/5 e 5/7 (classe .projeto-invertido).
   Adicionar projeto real = adicionar objeto no data.js, sem tocar aqui. */
(function () {
  "use strict";
  var alvo = document.getElementById("portfolio-projetos");
  var projetos = window.PROJETOS || [];
  if (!alvo || !projetos.length) return;

  function el(tag, classe, texto) {
    var n = document.createElement(tag);
    if (classe) n.className = classe;
    if (texto != null) n.textContent = texto;
    return n;
  }

  projetos.forEach(function (p, i) {
    var artigo = el("article", "projeto" + (i % 2 === 1 ? " projeto-invertido" : ""));

    /* visual: moldura de navegador + miniatura mobile */
    var visual = el("div", "projeto-visual");
    var moldura = el("div", "moldura-navegador");
    var barra = el("div", "moldura-barra");
    barra.setAttribute("aria-hidden", "true");
    var pontos = el("span", "comparador-pontos");
    pontos.append(el("i"), el("i"), el("i"));
    barra.append(pontos, el("span", "moldura-url mono", p.urlLabel));
    var img = document.createElement("img");
    img.src = p.imagemDesktop.src;
    if (p.imagemDesktop.srcset) {
      img.srcset = p.imagemDesktop.srcset;
      img.sizes = "(max-width: 1024px) 92vw, 58vw";
    }
    img.width = p.imagemDesktop.width;
    img.height = p.imagemDesktop.height;
    img.alt = p.imagemDesktop.alt;
    img.loading = "lazy";
    img.decoding = "async";
    moldura.append(barra, img);
    visual.appendChild(moldura);

    if (p.imagemMobile) {
      var mob = el("div", "projeto-mobile");
      var imgMob = document.createElement("img");
      imgMob.src = p.imagemMobile.src;
      imgMob.width = p.imagemMobile.width;
      imgMob.height = p.imagemMobile.height;
      imgMob.alt = p.imagemMobile.alt;
      imgMob.loading = "lazy";
      imgMob.decoding = "async";
      mob.appendChild(imgMob);
      visual.appendChild(mob);
    }

    /* info */
    var info = el("div", "projeto-info");
    info.appendChild(el("p", "projeto-segmento mono", p.segmento));
    var titulo = el("h3", "projeto-titulo", p.titulo);
    if (p.subtitulo) titulo.appendChild(el("span", null, " (" + p.subtitulo + ")"));
    info.append(titulo, el("p", "projeto-texto", p.texto));

    var entregas = el("ul", "projeto-entregas");
    p.entregas.forEach(function (e) { entregas.appendChild(el("li", null, e)); });
    info.appendChild(entregas);

    var tags = el("ul", "projeto-tags mono");
    tags.setAttribute("aria-label", "Características do projeto");
    p.tags.forEach(function (t) { tags.appendChild(el("li", null, t)); });
    info.appendChild(tags);

    var acoes = el("div", "projeto-acoes");
    var visitar = el("a", "btn btn-claro", "Visitar o site ↗");
    visitar.href = p.url;
    visitar.target = "_blank";
    visitar.rel = "noopener";
    var pedir = el("a", "link-seta link-claro", "Quero um assim →");
    pedir.href = "#contato";
    acoes.append(visitar, pedir);
    info.appendChild(acoes);

    artigo.append(visual, info);
    alvo.appendChild(artigo);
  });
})();
