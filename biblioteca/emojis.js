/* IA en mi aula · Sustitución de ilustraciones por emojis.
   Se usa en todas las entradas y en el formulario de acceso. No modifica textos,
   prompts, registro, consentimientos ni metadatos de vista previa. */
(function () {
  if (window.__iaenmiAulaEmojisInstalled) return;
  window.__iaenmiAulaEmojisInstalled = true;

  var ICONS = {
    ab: "🔤", bandera: "🚩", bombilla: "💡", calendario: "📅",
    carpeta: "📁", chat: "💬", conversacion: "🗣️", copiar: "📋",
    corazon: "💛", dados: "🎲", diana: "🎯", documento: "📄",
    escudo: "🛡️", flechas: "↔️", grupo: "👥", imagen: "🖼️",
    lapiz: "✏️", libro: "📚", lista: "📝", lupa: "🔎",
    movil: "📱", mundo: "🌍", niveles: "📶", paleta: "🎨",
    pasos: "🪜", pegar: "📋", pila: "🗂️", pizarra: "🧾",
    pregunta: "❓", presentacion: "📊", reiniciar: "🔄",
    reloj: "⏱️", revisar: "✔️", tabla: "📊", ticket: "🎟️",
    uno: "1️⃣", sobre: "✉️", casa: "🏠", copa: "🏆"
  };

  var LABELS = {
    ab: "Versiones", bandera: "Inicio o cierre", bombilla: "Idea",
    calendario: "Calendario", carpeta: "Carpeta", chat: "Chat",
    conversacion: "Conversación", copiar: "Copiar", corazon: "Agradecimiento",
    dados: "Actividad", diana: "Objetivo", documento: "Documento",
    escudo: "Protección", flechas: "Opciones", grupo: "Grupo",
    imagen: "Imagen", lapiz: "Edición", libro: "Libro", lista: "Lista",
    lupa: "Búsqueda", movil: "Móvil", mundo: "Contexto", niveles: "Niveles",
    paleta: "Diseño", pasos: "Pasos", pegar: "Pegar", pila: "Organización",
    pizarra: "Pizarra", pregunta: "Pregunta", presentacion: "Presentación",
    reiniciar: "Revisión", reloj: "Tiempo", revisar: "Comprobación",
    tabla: "Tabla", ticket: "Ticket", uno: "Primer paso",
    sobre: "Correo", casa: "Familia", copa: "Reconocimiento"
  };

  function replaceWithEmoji(img, emoji, label, extraClass) {
    var span = document.createElement("span");
    span.className = ((img.getAttribute("class") || "") + " emoji-replacement " + (extraClass || "")).trim();
    span.setAttribute("role", "img");
    span.setAttribute("aria-label", label || img.getAttribute("alt") || "Icono");
    span.textContent = emoji;

    var inlineStyle = img.getAttribute("style");
    if (inlineStyle) span.setAttribute("style", inlineStyle);
    var width = img.getAttribute("width");
    var height = img.getAttribute("height");
    if (width && !/width\s*:/.test(inlineStyle || "")) span.style.width = width + "px";
    if (height && !/height\s*:/.test(inlineStyle || "")) span.style.height = height + "px";

    img.replaceWith(span);
  }

  function removeIllustration(img) {
    var gate = img.closest(".gate-head");
    if (gate) {
      gate.remove();
      return;
    }
    var cover = img.closest(".robi.portada");
    if (cover) {
      cover.remove();
      return;
    }
    img.remove();
  }

  function convertImage(img) {
    if (!img || !img.isConnected) return;
    var src = img.getAttribute("src") || "";
    var filename = src.split("/").pop().split("?")[0];

    if (filename === "vista-previa-robi.png") {
      removeIllustration(img);
      return;
    }

    if (filename === "profe.jpg") return; // Se conserva la fotografía personal, no es una ilustración.

    if (filename === "robi-favicon.png") {
      replaceWithEmoji(img, "🤖", "Robi, asistente de IA", "emoji-mascota");
      return;
    }

    if (filename === "fichadeestilo.png") {
      replaceWithEmoji(img, "🎨", "Guía visual", "emoji-guia");
      return;
    }

    if (/\/img\/blog\//.test(src)) {
      removeIllustration(img);
      return;
    }

    var iconMatch = src.match(/\/img\/iconos\/([a-z0-9-]+)\.svg(?:\?.*)?$/i);
    if (iconMatch) {
      var key = iconMatch[1].toLowerCase();
      replaceWithEmoji(img, ICONS[key] || "✨", LABELS[key] || "Icono", "emoji-icono");
    }
  }

  function convertDrawing(svg) {
    if (!svg || !svg.isConnected) return;
    var label = svg.getAttribute("aria-label") || "";
    if (!svg.hasAttribute("role") || !label) return;
    replaceWithEmoji(svg, "📝", label, "emoji-dibujo");
  }

  function processNode(node) {
    if (!node || node.nodeType !== 1) return;
    if (node.matches && node.matches("img")) convertImage(node);
    if (node.matches && node.matches('svg[role="img"][aria-label]')) convertDrawing(node);
    if (node.querySelectorAll) {
      Array.prototype.forEach.call(node.querySelectorAll("img"), convertImage);
      Array.prototype.forEach.call(node.querySelectorAll('svg[role="img"][aria-label]'), convertDrawing);
    }
    updateHeroLayouts();
  }

  function updateHeroLayouts() {
    document.querySelectorAll(".hero").forEach(function (hero) {
      if (!hero.querySelector("img") && !hero.querySelector(".robi.portada")) {
        hero.classList.add("hero-sin-ilustracion");
      }
    });
  }

  var css = document.createElement("style");
  css.textContent =
    ".emoji-replacement{display:inline-flex;align-items:center;justify-content:center;flex:none;line-height:1;text-align:center;vertical-align:middle;font-family:system-ui,sans-serif}"+
    ".emoji-replacement.ico{width:56px!important;height:56px!important;margin-left:auto;font-size:30px}"+
    ".emoji-replacement.ico-mini{display:flex;width:60px!important;height:60px!important;margin:0 0 8px;font-size:42px}"+
    ".emoji-replacement.emoji-mascota{width:104px!important;height:104px!important;font-size:64px;object-fit:initial}"+
    ".emoji-replacement.emoji-guia{width:132px!important;height:83px!important;font-size:48px}"+
    ".emoji-replacement.emoji-dibujo{width:96px!important;height:96px!important;font-size:54px}"+
    ".compartir-recurso .emoji-replacement{width:48px!important;height:48px!important;margin:0 0 12px;font-size:38px}"+
    ".reglas-comunes__mini .emoji-replacement{width:60px!important;height:60px!important;margin:0 0 8px;font-size:46px}"+
    ".hero.hero-sin-ilustracion{grid-template-columns:1fr!important}"+
    "@media(max-width:760px){.emoji-replacement.ico{width:48px!important;height:48px!important;font-size:27px}.emoji-replacement.emoji-mascota{width:72px!important;height:72px!important;font-size:48px}}";
  document.head.appendChild(css);

  processNode(document.body);

  if (window.MutationObserver && document.body) {
    var observer = new MutationObserver(function (mutations) {
      mutations.forEach(function (mutation) {
        mutation.addedNodes.forEach(processNode);
      });
    });
    observer.observe(document.body, { childList: true, subtree: true });
  }
})();