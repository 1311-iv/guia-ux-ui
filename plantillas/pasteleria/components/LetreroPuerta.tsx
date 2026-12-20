"use client";

import { useRef, useState } from "react";
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from "motion/react";
import { useSitio } from "./Proveedor";
import { DIAS, NOMBRE_DIA, estadoAbierto, formatoHora } from "@/lib/tiempo";

/**
 * El letrero de la puerta: cuelga de un clavo. Se jala y se columpia como
 * péndulo (física real: resorte poco amortiguado que vuelve al reposo, sin
 * vaivén eterno). Al tocarlo se voltea y atrás trae el horario.
 */
export function LetreroPuerta({ className = "" }: { className?: string }) {
  const { negocio, ahora } = useSitio();
  const quieto = useReducedMotion();
  const e = ahora ? estadoAbierto(negocio, ahora) : null;
  const [volteado, setVolteado] = useState(false);
  const angulo = useMotionValue(0);
  // La sombra se corre al lado contrario del columpio: el letrero se despega de la puerta.
  const sombra = useTransform(angulo, [-30, 0, 30], [14, 0, -14]);
  const sombraCss = useTransform(sombra, (x) => `${x}px 18px 36px -20px color-mix(in oklab, var(--c-scrim) 55%, transparent)`);
  const raiz = useRef<HTMLDivElement>(null);
  const toque = useRef<{ x: number; y: number; movio: boolean; t: number; a: number } | null>(null);

  const clavo = () => {
    const r = raiz.current!.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top };
  };
  const columpiar = (velocidad: number) => {
    if (quieto) return;
    animate(angulo, 0, { type: "spring", stiffness: 90, damping: 5, mass: 1, velocity: velocidad, restDelta: 0.05 });
  };

  const orden = [...DIAS.slice(1), DIAS[0]];
  const corto = (d: (typeof DIAS)[number]) => NOMBRE_DIA[d].slice(0, 3);
  const estado = e ? e.texto.split(" · ") : null;

  return (
    <div ref={raiz} className={`${/\babsolute\b/.test(className) ? "" : "relative"} select-none ${className}`} style={{ perspective: 900 }}>
      {/* Clavo */}
      <span aria-hidden className="absolute left-1/2 top-0 z-10 size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-ink shadow-1" />
      <motion.div
        style={{ rotate: angulo, transformOrigin: "50% 0%" }}
        className="touch-pan-y"
        onPointerEnter={(ev) => {
          // Rozarlo con el mouse lo empuja un poco, según hacia dónde vas.
          if (ev.pointerType !== "mouse" || toque.current) return;
          columpiar(Math.max(-60, Math.min(60, ev.movementX * 6)));
        }}
        onPointerDown={(ev) => {
          (ev.currentTarget as HTMLElement).setPointerCapture(ev.pointerId);
          angulo.stop();
          toque.current = { x: ev.clientX, y: ev.clientY, movio: false, t: performance.now(), a: angulo.get() };
        }}
        onPointerMove={(ev) => {
          const t = toque.current;
          if (!t) return;
          if (Math.abs(ev.clientX - t.x) > 4) t.movio = true;
          if (!t.movio || quieto) return;
          const c = clavo();
          const a = (Math.atan2(c.x - ev.clientX, Math.max(40, ev.clientY - c.y)) * 180) / Math.PI;
          const nuevo = Math.max(-38, Math.min(38, a));
          const ahoraT = performance.now();
          t.a = (nuevo - angulo.get()) / Math.max(1, ahoraT - t.t) * 1000;
          t.t = ahoraT;
          angulo.set(nuevo);
        }}
        onPointerUp={() => {
          const t = toque.current;
          toque.current = null;
          if (!t) return;
          if (!t.movio) {
            setVolteado((v) => !v);
            columpiar(volteado ? -40 : 40);
          } else columpiar(Math.max(-400, Math.min(400, t.a)));
        }}
        onPointerCancel={() => {
          toque.current = null;
          columpiar(0);
        }}
      >
        {/* Cordón */}
        <svg aria-hidden viewBox="0 0 100 34" className="mx-auto block h-[34px] w-[62%]" preserveAspectRatio="none">
          <path d="M50 1 L4 33 M50 1 L96 33" stroke="var(--c-ink)" strokeWidth="1.2" fill="none" vectorEffect="non-scaling-stroke" />
        </svg>
        <motion.button
          type="button"
          aria-label={`Letrero: ${e ? e.texto : "horario"} — tócalo para ${volteado ? "ver si está abierto" : "ver el horario"}.`}
          animate={{ rotateY: volteado ? 180 : 0 }}
          transition={quieto ? { duration: 0 } : { type: "spring", stiffness: 140, damping: 18 }}
          style={{ transformStyle: "preserve-3d", boxShadow: sombraCss }}
          onClick={(ev) => {
            // Teclado (Enter/Espacio): también se voltea.
            if (ev.detail === 0) setVolteado((v) => !v);
          }}
          className="relative -mt-1 block aspect-[4/3] w-full cursor-grab rounded-sm active:cursor-grabbing"
        >
          {/* Frente: abierto / cerrado */}
          <span className="absolute inset-0 flex flex-col items-center justify-center rounded-sm border border-line bg-bg p-3 [backface-visibility:hidden]">
            <span aria-hidden className="absolute inset-1.5 rounded-[inherit] border border-brand-ink/40" />
            <span className="display text-[clamp(1.6rem,5vw,2.2rem)] leading-none text-brand-ink">{!e ? "…" : e.abierto ? "Abierto" : "Cerrado"}</span>
            {estado?.[1] && <span className="etiqueta mt-2 text-center text-[0.6rem] leading-snug text-ink">{estado[1]}</span>}
          </span>
          {/* Atrás: el horario, como en los letreros de verdad */}
          <span className="absolute inset-0 flex flex-col justify-center rounded-sm border border-line bg-bg px-3.5 py-3 [backface-visibility:hidden] [transform:rotateY(180deg)]">
            <span className="etiqueta mb-1 text-center text-ink">Horario</span>
            {orden.map((d) => {
              const r = negocio.horario[d];
              return (
                <span key={d} className="numeros flex justify-between font-mono text-[0.62rem] leading-[1.45] text-ink">
                  <span>{corto(d)}</span>
                  <span className={r.length ? "" : "text-muted"}>{r.length ? `${formatoHora(r[0][0], false)}–${formatoHora(r[r.length - 1][1])}` : "cerrado"}</span>
                </span>
              );
            })}
          </span>
        </motion.button>
      </motion.div>
    </div>
  );
}
