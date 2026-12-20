"use client";

import { useEffect, useState } from "react";

/**
 * Lado de React del preloader (el que arranca es el script del <head>: ver precarga-inicial.ts).
 */
type Bh = { progreso: number; lista: boolean; tomada?: boolean; capas: Record<string, Promise<unknown>>; app: () => void };

const bh = (): Bh | undefined => (typeof window === "undefined" ? undefined : (window as unknown as { __bh?: Bh }).__bh);

/** ¿Está el preloader en pantalla? */
export function cargando(): boolean {
  return typeof document !== "undefined" && document.documentElement.dataset.precarga === "cargando";
}

/**
 * Se resuelve cuando ya bajó todo (de inmediato si no hubo preloader). Llamarla también avisa
 * que la app ya llegó: es lo último que espera el preloader.
 */
export function esperarCarga(): Promise<void> {
  const b = bh();
  if (!b || !cargando()) return Promise.resolve();
  b.app();
  if (b.lista) return Promise.resolve();
  return new Promise((ok) => window.addEventListener("bh-lista", () => ok(), { once: true }));
}

/** Quita el preloader: la página vuelve a hacer scroll y se ve todo lo demás. */
export function soltarCarga() {
  const b = bh();
  if (b) b.tomada = true;
  document.documentElement.dataset.precarga = "lista";
  // Al revelar, se guarda todo lo que bajó para que la siguiente visita no espere nada.
  setTimeout(guardarRecursos, 1200);
}

/** true cuando ya no hay preloader (para lo que debe aparecer después, como la pastilla). */
export function useCargaLista(): boolean {
  const [lista, setLista] = useState(false);
  useEffect(() => {
    let vivo = true;
    esperarCarga().then(() => {
      // Si el preloader sigue (revelando), espera a que se quite.
      const ya = () => vivo && setLista(true);
      if (!cargando()) return ya();
      const obs = new MutationObserver(() => {
        if (!cargando()) {
          obs.disconnect();
          ya();
        }
      });
      obs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-precarga"] });
    });
    return () => {
      vivo = false;
    };
  }, []);
  return lista;
}

/** Las capas desarmadas que el preloader ya bajó (o undefined). */
export function capasPrecargadas(url: string): Promise<unknown> | undefined {
  return bh()?.capas[url];
}

let guardando = false;

/**
 * Pasa al caché del service worker todo lo que usó la página (fotos, código, letras y la página
 * misma). La mayoría ya viene del caché del navegador, así que casi no gasta datos. Al terminar
 * deja la bandera: en la siguiente visita no hay preloader y todo sale de ahí al instante.
 */
export async function guardarRecursos() {
  const h = document.documentElement;
  const v = h.dataset.version;
  if (guardando || !v || h.dataset.sw !== "si" || !("caches" in window)) return;
  try {
    if (localStorage.getItem("bh-precarga") === v) return;
  } catch {
    return;
  }
  guardando = true;
  try {
    const urls = new Set<string>(["/"]);
    for (const e of performance.getEntriesByType("resource")) {
      const u = new URL(e.name);
      if (u.origin !== location.origin) continue;
      if (u.pathname.startsWith("/fotos/")) urls.add(u.pathname);
      else if (u.pathname.startsWith("/_next/static/")) urls.add(u.pathname + u.search);
    }
    const [fotos, app] = await Promise.all([caches.open(`bh-fotos-${v}`), caches.open(`bh-app-${v}`)]);
    const lista = [...urls];
    let i = 0;
    let fallas = 0;
    const trabajar = async () => {
      while (i < lista.length) {
        const u = lista[i++];
        const c = u.startsWith("/fotos/") ? fotos : app;
        if (await c.match(u, { ignoreSearch: c === fotos })) continue;
        await c.add(u).catch(() => {
          fallas++;
        });
      }
    };
    await Promise.all(Array.from({ length: 4 }, trabajar));
    // Si algo no se pudo guardar, la siguiente visita vuelve a intentarlo (con preloader).
    if (!fallas) localStorage.setItem("bh-precarga", v);
  } catch {
    /* sin caché disponible: la siguiente visita vuelve a precargar */
  } finally {
    guardando = false;
  }
}
