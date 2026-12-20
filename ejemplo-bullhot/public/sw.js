/*
 * Service worker de Bull Hot: guarda las fotos y el código del sitio para que, al volver o al
 * recargar, todo salga al instante del teléfono (y el menú abra aunque no haya señal).
 * Lo registra el script del <head> (src/lib/precarga-inicial.ts) con ?v=<versión de las fotos>.
 *
 *  - /fotos/…        primero lo guardado; si no está, de la red y se guarda. Si cambian las
 *                     fotos, cambia la versión y se tira lo viejo.
 *  - /_next/static/… primero lo guardado (llevan hash en el nombre: nunca cambian).
 *  - La página       primero la red (para ver precios y cambios nuevos); si tarda más de 3.5 s
 *                     o no hay señal, la guardada.
 */
const V = new URL(self.location.href).searchParams.get("v") || "0";
const FOTOS = "bh-fotos-" + V;
const APP = "bh-app-" + V;

self.addEventListener("install", () => self.skipWaiting());

self.addEventListener("activate", (e) => {
  e.waitUntil(
    (async () => {
      for (const k of await caches.keys()) {
        if (k.startsWith("bh-") && k !== FOTOS && k !== APP) await caches.delete(k);
      }
      await self.clients.claim();
    })(),
  );
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/fotos/")) e.respondWith(primeroGuardado(req, FOTOS, true));
  else if (url.pathname.startsWith("/_next/static/")) e.respondWith(primeroGuardado(req, APP, false));
  else if (req.mode === "navigate") e.respondWith(primeroRed(e, url));
});

async function primeroGuardado(req, nombre, sinBusqueda) {
  const cache = await caches.open(nombre);
  // Los reintentos de las fotos llevan ?r=1: es la misma foto.
  const guardada = await cache.match(req, { ignoreSearch: sinBusqueda });
  if (guardada) return guardada;
  const res = await fetch(req);
  if (res.status === 200 && res.type === "basic") cache.put(req, res.clone()).catch(() => {});
  return res;
}

async function primeroRed(e, url) {
  const cache = await caches.open(APP);
  // Es la misma página con o sin ?p=…: se guarda una sola.
  const clave = url.origin + url.pathname;
  const red = fetch(e.request).then((res) => {
    if (res.status === 200 && res.type === "basic") cache.put(clave, res.clone()).catch(() => {});
    return res;
  });
  e.waitUntil(red.catch(() => {}));
  const lenta = new Promise((ok) => setTimeout(ok, 3500, null));
  const primero = await Promise.race([red.catch(() => null), lenta]);
  if (primero) return primero;
  return (await cache.match(clave)) || red;
}
