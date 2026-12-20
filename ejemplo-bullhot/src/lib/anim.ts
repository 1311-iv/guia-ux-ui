"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { CustomEase } from "gsap/CustomEase";
import { useGSAP } from "@gsap/react";

let listo = false;

export function registrarGsap() {
  if (listo || typeof window === "undefined") return gsap;
  gsap.registerPlugin(ScrollTrigger, SplitText, CustomEase, useGSAP);
  // Curvas sin brincos en las costuras (salida tipo cubic-bezier(.22,1,.36,1)).
  CustomEase.create("salida", "0.22,1,0.36,1");
  CustomEase.create("suave", "0.65,0,0.35,1");
  // Resorte casi crítico (ζ≈0.85): llega, apenas se pasa y se asienta.
  CustomEase.create(
    "resorte",
    "M0,0 C0.12,0.62 0.2,1.04 0.36,1.045 0.52,1.05 0.66,0.998 1,1",
  );
  gsap.defaults({ ease: "salida", duration: 0.6 });
  listo = true;
  return gsap;
}

export function prefiereMenosMovimiento(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function punteroFino(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(hover: hover) and (pointer: fine)").matches;
}

export { gsap, ScrollTrigger, SplitText, useGSAP };

/** Recorte del letrero sin pintar y pintado. Va dentro de la caja de `[data-pinta]` (que ya
 *  tiene holgura para todo el letrero): un recorte que se sale de la caja deja restos en Safari. */
export const PINTA_OCULTA = "inset(0% 100% 0% 0%)";
export const PINTA_VISTA = "inset(0% 0% 0% 0%)";

/**
 * Rotula un letrero (ver Rotulo.tsx) dentro de `tl`, en `en`: la letra se descubre de
 * izquierda a derecha y después la sombra sale de atrás. Dura 1 (escálalo con el tl).
 * Ya despintado del todo, el letrero se oculta: así el navegador lo repinta completo y no
 * queda ningún resto al regresar con el scroll.
 */
export function pintarRotulo(tl: gsap.core.Timeline, raiz: Element | null, en = 0) {
  if (!raiz) return tl;
  const pinta = raiz.querySelectorAll("[data-pinta]");
  const sombra = raiz.querySelectorAll("[data-sombra]");
  return tl
    .fromTo(pinta, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.02 }, en)
    .fromTo(pinta, { clipPath: PINTA_OCULTA }, { clipPath: PINTA_VISTA, duration: 1, ease: "power1.inOut" }, en)
    .fromTo(sombra, { "--sombra": 0 }, { "--sombra": 1, duration: 0.4, ease: "none" }, en + 0.62);
}
