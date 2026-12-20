import manifiesto from "@/generated/fotos.json";

/**
 * Preloader de la primera visita, del lado del servidor: arma el script que va en línea al
 * principio del <head>. Corre antes de que se pinte nada y sin esperar a React:
 *
 *  - Decide si hace falta: si ya se guardó todo en una visita anterior (bandera con la versión
 *    de las fotos + el service worker controlando la página), no hay preloader.
 *  - Si hace falta, marca <html data-precarga="cargando"> (el CSS deja solo el letrero y la
 *    línea de carga) y empieza a bajar todo: las fotos del menú que ya están en la página, las
 *    capas desarmadas de cada platillo, sus miniaturas y las letras. Cada imagen se decodifica,
 *    así al revelar no hay ni un cuadro borroso ni un tirón.
 *  - El avance real va en --carga (0–1): el CSS rotula BULL HOT con él.
 *  - Al terminar (y cuando React ya llegó) avisa con el evento "bh-lista".
 *
 * Va escrito en JS sencillo (sin compilar), igual que el de recuperar scripts del layout.
 */

type Entrada = { explotada: { capas: string; bloques: number }; armada: { variantes: { avif: string; webp: string }[] } };

/** Versión de las fotos: cambia si cambia cualquier foto o capa (el manifiesto trae sus bytes). */
export function versionFotos(): string {
  const s = JSON.stringify(manifiesto);
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
  return (h >>> 0).toString(36);
}

export function scriptPrecarga(): string {
  const productos = Object.values(manifiesto as Record<string, Entrada>).map((e) => {
    const m = e.armada.variantes[0];
    return [e.explotada.capas, e.explotada.bloques, m.avif, m.webp];
  });
  const datos = { v: versionFotos(), prod: process.env.NODE_ENV === "production", p: productos };
  return `(${CUERPO})(${JSON.stringify(datos)});`;
}

const CUERPO = `function (D) {
  var h = document.documentElement;
  h.setAttribute("data-version", D.v);
  var sw = D.prod && "serviceWorker" in navigator && window.isSecureContext;
  if (sw) {
    h.setAttribute("data-sw", "si");
    // Se registra ya: lo que baje de aquí en adelante queda guardado para la siguiente visita.
    navigator.serviceWorker.register("/sw.js?v=" + D.v).catch(function () {});
  }
  var guardado = false;
  try { guardado = localStorage.getItem("bh-precarga") === D.v; } catch (e) {}
  if (guardado && sw && navigator.serviceWorker.controller) { h.setAttribute("data-precarga", "lista"); return; }

  h.setAttribute("data-precarga", "cargando");
  try { performance.setResourceTimingBufferSize(800); } catch (e) {}
  var B = window.__bh = { progreso: 0, lista: false, capas: {}, app: function () {} };
  var total = 0, hechos = 0, visto = 0, cerrado = false, letras = false, domListo = false, guarda = [];

  function pintar() {
    var p = total ? hechos / total : 0;
    // Nunca retrocede (al aparecer más cosas por bajar) y el letrero no se rotula hasta que
    // llegó su letra: si no, se pintaría con otra.
    visto = Math.max(visto, letras ? p : 0);
    B.progreso = visto;
    h.style.setProperty("--carga", visto.toFixed(3));
    var n = document.getElementById("bh-carga-num");
    if (n) n.textContent = Math.round(visto * 100) + "%";
  }
  function uno(peso) {
    var hecho = false;
    total += peso;
    return function () {
      if (hecho) return;
      hecho = true;
      hechos += peso;
      pintar();
      revisar();
    };
  }
  function revisar() { if (!cerrado && domListo && hechos >= total) cerrar(); }
  function cerrar() {
    cerrado = true;
    letras = true;
    visto = 1;
    h.style.setProperty("--carga", "1");
    var n = document.getElementById("bh-carga-num");
    if (n) n.textContent = "100%";
    var t = document.getElementById("bh-carga-texto");
    if (t) t.textContent = "¡Ya quedó!";
    // Deja terminar de rotular el letrero y avisa.
    setTimeout(function () {
      B.lista = true;
      dispatchEvent(new Event("bh-lista"));
      // Si la app nunca llegó (falló su descarga), se muestra la página de todos modos.
      setTimeout(function () { if (!B.tomada) h.setAttribute("data-precarga", "lista"); }, 2500);
    }, 650);
  }
  // Igual que las fotos del sitio: <picture> con AVIF y WebP de respaldo, así el navegador
  // elige el mismo archivo que después pedirá la página y lo reusa al instante.
  function imagen(avif, webp, listo) {
    var pic = document.createElement("picture");
    var s = document.createElement("source");
    s.type = "image/avif";
    s.srcset = avif;
    var i = document.createElement("img");
    i.alt = "";
    i.decoding = "async";
    i.setAttribute("fetchpriority", "low");
    i.onload = function () { if (i.decode) i.decode().then(listo, listo); else listo(); };
    i.onerror = listo;
    pic.appendChild(s);
    pic.appendChild(i);
    i.src = webp;
    guarda.push(pic);
  }
  function esperarImg(img) {
    var listo = uno(1);
    var ya = function () { if (img.decode) img.decode().then(listo, listo); else listo(); };
    if (img.complete && img.naturalWidth) ya();
    else if (img.complete) listo();
    else {
      img.addEventListener("load", ya, { once: true });
      img.addEventListener("error", listo, { once: true });
    }
  }

  // Mismo criterio que tamanoCapas() en src/lib/fotos.ts.
  var tam = Math.min(innerHeight * 0.72, 900) * (devicePixelRatio || 1) > 1000 ? "lg" : "sm";
  var listoApp = uno(10);
  B.app = function () { B.app = function () {}; listoApp(); };
  var listoLetras = uno(3);

  D.p.forEach(function (x) {
    var listoJson = uno(1);
    var bloques = [];
    for (var k = 0; k < x[1]; k++) bloques.push(uno(1));
    var todos = function () { listoJson(); bloques.forEach(function (f) { f(); }); };
    B.capas[x[0]] = fetch(x[0], { priority: "low" })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); });
    B.capas[x[0]].then(function (c) {
      listoJson();
      c.bloques.forEach(function (b, k) { imagen(b.src[tam].avif, b.src[tam].webp, bloques[k] || function () {}); });
      for (var j = c.bloques.length; j < bloques.length; j++) bloques[j]();
    }, todos);
    imagen(x[2], x[3], uno(1));
  });

  document.addEventListener("DOMContentLoaded", function () {
    var imgs = document.querySelectorAll("img");
    for (var k = 0; k < imgs.length; k++) if (imgs[k].loading !== "lazy") esperarImg(imgs[k]);
    // Las letras del sitio (next/font las declara en variables del <html>).
    var cs = getComputedStyle(h);
    var fuente = function (v, peso) { var f = cs.getPropertyValue(v).trim(); return f && document.fonts ? document.fonts.load(peso + " 1em " + f) : Promise.resolve(); };
    var rotulo = fuente("--fuente-rotulo", "400");
    Promise.all([rotulo, fuente("--fuente-texto", "400"), fuente("--fuente-texto", "500"), fuente("--fuente-texto", "700"), fuente("--fuente-remate", "700")])
      .then(listoLetras, listoLetras);
    rotulo.then(function () { letras = true; pintar(); }, function () { letras = true; pintar(); });
    domListo = true;
    pintar();
    revisar();
  });

  // Tope: con muy mala señal no se queda esperando para siempre (lo demás sigue bajando).
  setTimeout(function () { if (!cerrado) cerrar(); }, 30000);
}`;
