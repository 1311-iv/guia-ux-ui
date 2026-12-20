"use client";

import { useId, useRef } from "react";
import { gsap, prefiereMenosMovimiento, registrarGsap, useGSAP } from "@/lib/anim";
import type { Trazo } from "@/lib/trazo";

registrarGsap();

type Modo =
  /** Se dibuja con el scroll (1:1, rebobina al regresar). */
  | { tipo: "scroll"; disparador: () => HTMLElement | null; inicio: string; fin: string }
  /** Se dibuja solo, una vez, después de `retraso` segundos. */
  | { tipo: "entrada"; retraso?: number; duracion?: number };

type Props = {
  trazos: Trazo[];
  ancho: number;
  alto: number;
  modo: Modo;
  className?: string;
  style?: React.CSSProperties;
  color?: string;
  /** Se estira al tamaño de su caja (para subrayados que miden lo que mide el texto). */
  estirar?: boolean;
};

/**
 * Pinta trazos a mano. Cada pieza (el cuerpo de la flecha, luego cada lado de la punta) se
 * revela con una máscara que recorre su línea central, así se ve el pincel avanzar de
 * principio a fin, en orden. Con "reducir movimiento" se ven ya dibujados.
 */
export function Trazos({ trazos, ancho, alto, modo, className = "", style, color = "var(--color-acento)", estirar = false }: Props) {
  const svg = useRef<SVGSVGElement>(null);
  const id = useId().replace(/:/g, "");

  useGSAP(
    () => {
      const mascaras = Array.from(svg.current?.querySelectorAll<SVGPathElement>("[data-mascara]") ?? []);
      if (!mascaras.length) return;
      if (prefiereMenosMovimiento()) {
        gsap.set(mascaras, { strokeDashoffset: 0 });
        return;
      }
      const el = modo.tipo === "scroll" ? modo.disparador() : null;
      if (modo.tipo === "scroll" && !el) return;
      gsap.set(mascaras, { strokeDashoffset: 1 });
      const tl = gsap.timeline(
        modo.tipo === "scroll"
          ? { scrollTrigger: { trigger: el, start: modo.inicio, end: modo.fin, scrub: 0.5 } }
          : { delay: modo.retraso ?? 0 },
      );
      // Cada pieza dura según su peso: el cuerpo es lo largo, las alas son un golpe corto
      // que empieza poquito antes de que el cuerpo termine (la mano ya va hacia la punta).
      let t = 0;
      mascaras.forEach((m, i) => {
        const peso = i === 0 ? 1 : 0.22;
        tl.to(m, { strokeDashoffset: 0, duration: peso, ease: i === 0 ? "power1.inOut" : "power2.out" }, t);
        t += peso * (i === 0 ? 0.92 : 0.7);
      });
      if (modo.tipo === "entrada") tl.timeScale(tl.duration() / (modo.duracion ?? 0.75));
    },
    { scope: svg, dependencies: [trazos.map((t) => t.relleno).join("|")] },
  );

  return (
    <svg
      ref={svg}
      aria-hidden
      width={ancho}
      height={alto}
      viewBox={`0 0 ${ancho} ${alto}`}
      preserveAspectRatio={estirar ? "none" : undefined}
      className={`pointer-events-none overflow-visible ${className}`}
      style={style}
    >
      <defs>
        {trazos.map((t, i) => (
          <mask key={i} id={`${id}-${i}`} maskUnits="userSpaceOnUse" x={-40} y={-40} width={ancho + 80} height={alto + 80}>
            <path
              data-mascara
              d={t.centro}
              fill="none"
              stroke="#fff"
              strokeWidth={t.grosor * 2.4}
              strokeLinecap="butt"
              strokeLinejoin="round"
              pathLength={1}
              strokeDasharray="1 1"
              strokeDashoffset={1}
            />
          </mask>
        ))}
      </defs>
      {trazos.map((t, i) => (
        <path key={i} d={t.relleno} style={{ fill: color }} mask={`url(#${id}-${i})`} />
      ))}
    </svg>
  );
}
