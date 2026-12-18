/* Verificador das páginas (não faz parte do site; roda no painel do navegador).
   Uso: await fetch('/tests/verificar.js').then(r=>r.text()).then(eval);
        verificarPagina({ pagina: "home" })  ->  { ok, falhas: [...] }        */
(function (g) {
  "use strict";
  var IDS = {
    home: ["stage", "scene", "stageFallback", "journey", "metaPct", "metaStage", "scrollBar",
      "destaques", "destaquesGrid", "contactForm", "nome", "email", "fone", "tipo", "msg",
      "formNote", "nav", "navToggle", "navLinks", "year", "preloader", "preBar", "projetos", "rail", "captions"],
    imoveis: ["nav", "navToggle", "navLinks", "year", "filtros", "fBusca", "fTipo", "fEmp",
      "fQuartos", "fPreco", "fStatus", "fOrdem", "fLimpar", "resultadoInfo", "lista"],
    imovel: ["nav", "navToggle", "navLinks", "year", "conteudo"],
    admin: []
  };
  var PROIBIDOS = ["Substitua as artes", "Residencial Aurora", "Casa Ventura", "Centro Logístico KN"];

  g.verificarPagina = function (op) {
    var pagina = (op && op.pagina) || "home";
    var falhas = [];
    var d = document, de = d.documentElement;

    (IDS[pagina] || []).forEach(function (id) {
      if (!d.getElementById(id)) falhas.push("falta #" + id);
    });

    if (de.scrollWidth !== de.clientWidth)
      falhas.push("rolagem lateral: scrollWidth " + de.scrollWidth + " > clientWidth " + de.clientWidth);

    Array.prototype.forEach.call(d.images, function (img) {
      if (!img.hasAttribute("alt") && !img.closest("[aria-hidden=true]"))
        falhas.push("img sem alt: " + img.getAttribute("src"));
    });

    if (pagina === "home") {
      var nCap = d.querySelectorAll(".caption[data-step]").length;
      var nRail = d.querySelectorAll("#rail li[data-step]").length;
      if (nCap !== 8) falhas.push("captions = " + nCap + " (esperado 8)");
      if (nRail !== 8) falhas.push("etapas do trilho = " + nRail + " (esperado 8)");
      var j = d.getElementById("journey");
      if (j && j.querySelector(".hero")) falhas.push("#journey contém .hero");
      var txt = d.body.innerText;
      if (txt.indexOf("conforto para toda a vida.") < 0) falhas.push("frase principal ausente");
      PROIBIDOS.forEach(function (t) { if (txt.indexOf(t) >= 0) falhas.push("texto proibido: " + t); });
      d.querySelectorAll('img[src*="assets/ambientes/"]').forEach(function (img) {
        var fig = img.closest("figure");
        var cap = fig && fig.querySelector("figcaption, .ilustrativa");
        if (!cap || cap.textContent.indexOf("Imagem ilustrativa") < 0)
          falhas.push("imagem de IA sem 'Imagem ilustrativa': " + img.getAttribute("src"));
      });
    }

    if (g.matchMedia && g.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      d.querySelectorAll(".reveal").forEach(function (el) {
        if (getComputedStyle(el).opacity !== "1") falhas.push("reveal invisível com movimento reduzido");
      });
    }

    if (pagina === "admin" && getComputedStyle(d.body).backgroundColor !== "rgb(8, 13, 27)")
      falhas.push("admin mudou de cor: " + getComputedStyle(d.body).backgroundColor);

    return { ok: falhas.length === 0, falhas: falhas };
  };

  /* Checagem do 3D sob demanda (Task 5). Assíncrona: rola até o capítulo. */
  g.verificar3D = function () {
    var falhas = [];
    var espera = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
    var antes = typeof g.THREE === "undefined" && !document.querySelector('script[src*="three"]');
    if (!antes) falhas.push("Three.js carregado antes de chegar no capítulo");
    var obra = document.getElementById("obra");
    var topo = function () { return obra.getBoundingClientRect().top + g.pageYOffset; };
    obra.scrollIntoView();
    return espera(3000).then(function () {
      var fb = document.getElementById("stageFallback");
      if (typeof g.THREE === "undefined" && (!fb || fb.hidden)) falhas.push("3D não carregou nem mostrou o fallback");
      g.scrollTo(0, topo() + 2);
      return espera(400);
    }).then(function () {
      var s = document.getElementById("metaStage").textContent;
      if (s !== "Terreno") falhas.push("topo do capítulo mostra '" + s + "' (esperado Terreno)");
      g.scrollTo(0, topo() + obra.offsetHeight - g.innerHeight - 2);
      return espera(400);
    }).then(function () {
      var s = document.getElementById("metaStage").textContent;
      if (s !== "Entrega") falhas.push("fim do capítulo mostra '" + s + "' (esperado Entrega)");
      g.scrollTo(0, 0);
      return { ok: falhas.length === 0, falhas: falhas };
    });
  };
})(window);
