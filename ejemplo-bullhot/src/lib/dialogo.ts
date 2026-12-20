"use client";

import { useEffect, useRef, type RefObject } from "react";
import type Lenis from "lenis";

/* ───────── Lenis compartido (scroll suave en desktop) ───────── */
let lenis: Lenis | null = null;
export const setLenis = (l: Lenis | null) => {
  lenis = l;
};

/** Lleva la página a un elemento respetando su scroll-margin-top (con Lenis si está activo). */
export function irA(el: HTMLElement) {
  const suave = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const margen = parseFloat(getComputedStyle(el).scrollMarginTop) || 0;
  if (lenis) lenis.scrollTo(el, { offset: -margen, immediate: !suave });
  else el.scrollIntoView({ behavior: suave ? "smooth" : "auto", block: "start" });
}

let bloqueos = 0;
/** Congela el scroll de la página mientras haya un panel abierto. */
export function useBloquearScroll(activo: boolean) {
  useEffect(() => {
    if (!activo) return;
    bloqueos += 1;
    const html = document.documentElement;
    const ancho = window.innerWidth - html.clientWidth;
    html.style.overflow = "hidden";
    if (ancho > 0) html.style.paddingRight = `${ancho}px`;
    lenis?.stop();
    return () => {
      bloqueos -= 1;
      if (bloqueos === 0) {
        html.style.overflow = "";
        html.style.paddingRight = "";
        lenis?.start();
      }
    };
  }, [activo]);
}

const ENFOCABLES =
  'a[href],button:not([disabled]),textarea:not([disabled]),input:not([disabled]),select,[tabindex]:not([tabindex="-1"])';

/** Foco dentro del diálogo, Esc para cerrar y el foco regresa a donde estaba. */
export function useFocoAtrapado(ref: RefObject<HTMLElement | null>, activo: boolean, onEsc: () => void) {
  const esc = useRef(onEsc);
  esc.current = onEsc;
  useEffect(() => {
    if (!activo) return;
    const previo = document.activeElement as HTMLElement | null;
    const el = ref.current;
    if (!el) return;
    const raf = requestAnimationFrame(() => {
      const objetivo = el.querySelector<HTMLElement>("[data-autofoco]") ?? el.querySelector<HTMLElement>(ENFOCABLES);
      objetivo?.focus({ preventScroll: true });
    });
    const tecla = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        esc.current();
        return;
      }
      if (e.key !== "Tab") return;
      const f = Array.from(el.querySelectorAll<HTMLElement>(ENFOCABLES)).filter(
        (x) => x.getClientRects().length > 0,
      );
      if (!f.length) return;
      const primero = f[0];
      const ultimo = f[f.length - 1];
      if (e.shiftKey && document.activeElement === primero) {
        e.preventDefault();
        ultimo.focus();
      } else if (!e.shiftKey && document.activeElement === ultimo) {
        e.preventDefault();
        primero.focus();
      }
    };
    document.addEventListener("keydown", tecla);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("keydown", tecla);
      // Si lo que abrió el diálogo ya no existe, el foco cae en el botón del pedido (o en el menú).
      const destino =
        previo && document.contains(previo)
          ? previo
          : document.querySelector<HTMLElement>("[data-foco-respaldo]");
      // Se espera un cuadro para que el `inert` del fondo ya se haya quitado.
      requestAnimationFrame(() => destino?.focus({ preventScroll: true }));
    };
  }, [activo, ref]);
}
