"use client";

import { useEffect, useId, useRef, useState } from "react";
import { mapaDeVidrio, puedeRefractar } from "@/lib/vidrio";

type Mapa = { url: string; w: number; h: number };

/** Cuánto dobla el canto (px de desplazamiento máximo en la orilla). */
const DOBLA = 18;

/**
 * El material: capa de vidrio líquido que llena a su padre (que debe ser `relative` y con su
 * radio). Refracta lo de atrás en el canto, con una dispersión leve de color (el canal R se dobla
 * más que el B, como en un vidrio de verdad), lo esmerila apenas y lo satura. Encima lleva
 * la luz del canto y el reflejo que sigue al cursor (`--luz`, `--mx`, `--my`, `--brillo`).
 */
export function Vidrio() {
  const capa = useRef<HTMLSpanElement>(null);
  const id = `vidrio-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const [mapa, setMapa] = useState<Mapa | null>(null);

  // El mapa se hace a la medida exacta de la pastilla y se rehace si cambia (p. ej. el total
  // crece un dígito). Un cuadro a la vez, para no rehacerlo varias veces en el mismo.
  useEffect(() => {
    const el = capa.current;
    if (!el || !puedeRefractar()) return;
    let cuadro = 0;
    let ultimo = "";
    const medir = () => {
      cancelAnimationFrame(cuadro);
      cuadro = requestAnimationFrame(() => {
        const w = el.offsetWidth;
        const h = el.offsetHeight;
        const clave = `${w}x${h}`;
        if (!w || !h || clave === ultimo) return;
        ultimo = clave;
        setMapa({ url: mapaDeVidrio(w, h, Math.min(h * 0.42, 22)), w, h });
      });
    };
    const ro = new ResizeObserver(medir);
    ro.observe(el);
    medir();
    return () => {
      ro.disconnect();
      cancelAnimationFrame(cuadro);
    };
  }, []);

  const canal = (r: number, g: number, b: number) => `${r} 0 0 0 0  0 ${g} 0 0 0  0 0 ${b} 0 0  0 0 0 1 0`;

  return (
    <>
      {mapa && (
        <svg aria-hidden width="0" height="0" className="pointer-events-none absolute">
          <filter
            id={id}
            x="0"
            y="0"
            width={mapa.w}
            height={mapa.h}
            filterUnits="userSpaceOnUse"
            primitiveUnits="userSpaceOnUse"
            colorInterpolationFilters="sRGB"
          >
            <feImage href={mapa.url} x="0" y="0" width={mapa.w} height={mapa.h} preserveAspectRatio="none" result="mapa" />
            <feDisplacementMap in="SourceGraphic" in2="mapa" scale={DOBLA * 2} xChannelSelector="R" yChannelSelector="G" result="dr" />
            <feDisplacementMap in="SourceGraphic" in2="mapa" scale={DOBLA * 1.84} xChannelSelector="R" yChannelSelector="G" result="dg" />
            <feDisplacementMap in="SourceGraphic" in2="mapa" scale={DOBLA * 1.68} xChannelSelector="R" yChannelSelector="G" result="db" />
            <feColorMatrix in="dr" type="matrix" values={canal(1, 0, 0)} result="r" />
            <feColorMatrix in="dg" type="matrix" values={canal(0, 1, 0)} result="g" />
            <feColorMatrix in="db" type="matrix" values={canal(0, 0, 1)} result="b" />
            <feComposite in="r" in2="g" operator="arithmetic" k2="1" k3="1" result="rg" />
            <feComposite in="rg" in2="b" operator="arithmetic" k2="1" k3="1" />
          </filter>
        </svg>
      )}
      <span
        ref={capa}
        aria-hidden
        className="vidrio"
        style={mapa ? { backdropFilter: `url(#${id}) blur(1.5px) saturate(185%) brightness(1.06)` } : undefined}
      />
      <span aria-hidden className="vidrio-brillo" />
      <span aria-hidden className="vidrio-borde" />
    </>
  );
}
