/* Portadas automáticas para la revista digital IA en mi aula.
   Si una tarjeta no tiene una portada explícita, toma la primera fotografía
   útil del contenido de la publicación enlazada. Las portadas manuales se respetan. */
(function () {
  'use strict';

  var grid = document.getElementById('magazine-grid');
  if (!grid) return;

  function esMarcador(src) {
    return !src || /(?:placeholder|pendiente|sin[-_]?portada|default[-_]?cover)/i.test(src);
  }

  function imagenesDeContenido(doc) {
    var main = doc.querySelector('main') || doc.body;
    var imgs = Array.prototype.slice.call(main.querySelectorAll('img'));
    return imgs.filter(function (img) {
      var src = img.getAttribute('src') || '';
      var srcset = img.getAttribute('srcset') || '';
      var clases = typeof img.className === 'string' ? img.className : '';
      if (!src && !srcset) return false;
      if (/\b(?:ico|ico-mini|icon|icono|logo|qr)\b/i.test(clases)) return false;
      if (img.closest('header, footer, nav, .cierre-editorial-recurso, #lecturas-relacionadas, .compartir-recurso')) return false;
      var candidato = src || srcset.split(',')[0].trim().split(/\s+/)[0];
      try {
        var url = new URL(candidato, doc.baseURI);
        if (!/^https?:$/.test(url.protocol)) return false;
        if (/\/img\/iconos\//i.test(url.pathname)) return false;
        if (/\.svg(?:$|\?)/i.test(url.pathname)) return false;
      } catch (e) {
        return false;
      }
      var w = parseInt(img.getAttribute('width') || '0', 10);
      var h = parseInt(img.getAttribute('height') || '0', 10);
      if (w && h && w <= 100 && h <= 100 && !img.getAttribute('alt')) return false;
      return true;
    });
  }

  function obtenerImagen(doc, articleUrl) {
    var imgs = imagenesDeContenido(doc);
    if (imgs.length) {
      var first = imgs[0];
      var src = first.getAttribute('src') || (first.getAttribute('srcset') || '').split(',')[0].trim().split(/\s+/)[0];
      return {
        src: new URL(src, articleUrl).href,
        alt: first.getAttribute('alt') || ''
      };
    }
    var og = doc.querySelector('meta[property="og:image"], meta[name="twitter:image"]');
    if (og && og.content) {
      try { return { src: new URL(og.content, articleUrl).href, alt: '' }; } catch (e) {}
    }
    return null;
  }

  function prepararMarco(card, link) {
    var marco = card.querySelector('.story__image-wrap');
    if (!marco) {
      marco = document.createElement('div');
      marco.className = 'story__image-wrap';
      var body = card.querySelector('.story__body');
      if (body) link.insertBefore(marco, body);
      else link.insertBefore(marco, link.firstChild);
    }
    return marco;
  }

  function asignarPortada(card) {
    var link = card.querySelector('a.story__link[href]');
    if (!link) return;
    var current = card.querySelector('.story__image-wrap img.story__image');
    var srcActual = current ? (current.getAttribute('src') || '') : '';
    var autoSolicitado = card.getAttribute('data-cover') === 'auto' ||
      (current && current.getAttribute('data-cover') === 'auto');

    // Una imagen real ya indicada en la tarjeta es una portada explícita.
    if (current && !autoSolicitado && !esMarcador(srcActual)) return;

    var url;
    try { url = new URL(link.getAttribute('href'), window.location.href); } catch (e) { return; }
    if (url.origin !== window.location.origin || !/^\/r\/[a-z0-9]{8}\/?$/i.test(url.pathname)) return;

    fetch(url.href, { credentials: 'same-origin' })
      .then(function (response) {
        if (!response.ok) throw new Error('No se pudo leer la publicación');
        return response.text();
      })
      .then(function (html) {
        var doc = new DOMParser().parseFromString(html, 'text/html');
        var foto = obtenerImagen(doc, url.href);
        if (!foto) return;

        var marco = prepararMarco(card, link);
        var img = document.createElement('img');
        img.className = 'story__image';
        img.src = foto.src;
        img.alt = foto.alt || ((card.querySelector('.story__title') || {}).textContent || 'Imagen de la publicación').trim();
        img.loading = 'lazy';
        img.decoding = 'async';
        img.setAttribute('data-cover-auto', 'true');
        marco.replaceChildren(img);
      })
      .catch(function (error) {
        // Si no hay una foto utilizable, se conserva el diseño de la tarjeta.
        if (window.console && console.debug) console.debug('Portada automática:', error.message);
      });
  }

  Array.prototype.forEach.call(grid.querySelectorAll('.story'), asignarPortada);
})();