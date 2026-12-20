"use client";
import { useRef } from "react";
import { animate, motion, useMotionValue, useTransform } from "motion/react";
import { formatoHora, DIAS_NOMBRE } from "@/lib/horario";
import { cx } from "@/lib/util";
import { useHorario, useReducido } from "./Proveedores";

/** Péndulo amortiguado: se mece unas veces y se queda quieto. */
const PENDULO = { type: "spring", stiffness: 70, damping: 4.2, mass: 1 } as const;

/**
 * El letrero de la puerta: dice si está abierto con el horario real. En reposo cuelga quieto;
 * si lo jalas, se mece de su clavo y regresa solo (DIRECCION.md · Momentos firma).
 */
export function Letrero({ className }: { className?: string }) {
  const e = useHorario();
  const reducido = useReducido();
  const giro = useMotionValue(0);
  const sombra = useTransform(giro, (g) => `${(-g * 0.25).toFixed(1)}px 10px 18px -12px rgb(var(--sombra) / 0.55)`);
  const clavo = useRef<HTMLSpanElement>(null);
  const arrastre = useRef<{ x: number; y: number; t: number; movio: boolean } | null>(null);

  const angulo = (x: number, y: number) => {
    const c = clavo.current?.getBoundingClientRect();
    if (!c) return 0;
    const dx = x - (c.left + c.width / 2);
    const dy = Math.max(12, y - (c.top + c.height / 2));
    return Math.max(-48, Math.min(48, (-Math.atan2(dx, dy) * 180) / Math.PI));
  };

  const empujar = (velocidad: number) => {
    if (reducido) return;
    animate(giro, 0, { ...PENDULO, velocity: Math.max(-260, Math.min(260, velocidad)) });
  };

  const titulo = !e ? " " : e.abierto ? "Abierto" : "Cerrado";
  // Dos renglones cortos, como se escribe en el letrero: cuándo y a qué hora.
  const [cuando, hora] = !e
    ? [" ", " "]
    : e.abierto
      ? [e.pronto ? "Cierra a las" : "Hasta las", formatoHora(e.cierra)]
      : !e.abre
        ? ["Por ahora", " "]
        : [
            `Abre ${e.abre.enDias === 0 ? "hoy" : e.abre.enDias === 1 ? "mañana" : DIAS_NOMBRE[e.abre.dia]}`,
            formatoHora(e.abre.minutos),
          ];
  const detalle = `${cuando} ${hora}`.trim();

  return (
    <div className={cx("relative flex flex-col items-center select-none", className)} role="status" aria-live="polite">
      <span className="sr-only">{e ? `${titulo}. ${detalle}` : ""}</span>
      {/* Clavo */}
      <span ref={clavo} aria-hidden className="relative z-[1] h-2.5 w-2.5 rounded-full bg-tinta/70 shadow-[inset_0_-1px_0_rgb(0_0_0/0.35)]" />
      <motion.div
        aria-hidden
        style={{ rotate: giro, transformOrigin: "50% 0%" }}
        className="-mt-[5px] flex cursor-grab touch-none flex-col items-center active:cursor-grabbing"
        onPointerDown={(ev) => {
          try {
            (ev.currentTarget as HTMLElement).setPointerCapture(ev.pointerId);
          } catch {}
          giro.stop();
          arrastre.current = { x: ev.clientX, y: ev.clientY, t: performance.now(), movio: false };
        }}
        onPointerMove={(ev) => {
          const a = arrastre.current;
          if (!a || reducido) return;
          if (Math.hypot(ev.clientX - a.x, ev.clientY - a.y) > 4) a.movio = true;
          if (a.movio) giro.set(angulo(ev.clientX, ev.clientY));
        }}
        onPointerUp={(ev) => {
          const a = arrastre.current;
          arrastre.current = null;
          if (!a) return;
          // Un toque lo empuja; un jalón lo suelta desde donde quedó.
          empujar(a.movio ? giro.getVelocity() : ev.clientX < (clavo.current?.getBoundingClientRect().left ?? 0) ? 160 : -160);
        }}
        onPointerCancel={() => {
          arrastre.current = null;
          empujar(0);
        }}
      >
        {/* Cordón en V hasta los dos ojillos */}
        <svg width="76" height="26" viewBox="0 0 76 26" className="text-tinta/55" aria-hidden>
          <path d="M38 1 L10 25 M38 1 L66 25" stroke="currentColor" strokeWidth="1.2" fill="none" strokeLinecap="round" />
        </svg>
        <motion.div
          style={{ boxShadow: sombra }}
          className={cx(
            "relative -mt-1 flex w-[8.5rem] flex-col items-center rounded-r1 border-[1.5px] border-tinta/80 bg-superficie px-3 pt-3 pb-2.5 text-center",
          )}
        >
          <span className="absolute top-1.5 left-[0.95rem] h-1.5 w-1.5 rounded-full border border-tinta/60 bg-fondo" />
          <span className="absolute top-1.5 right-[0.95rem] h-1.5 w-1.5 rounded-full border border-tinta/60 bg-fondo" />
          <span className={cx("display text-[1.6rem] leading-none", e && !e.abierto && "text-tenue")}>{titulo}</span>
          <span className={cx("caja mt-1.5 text-[0.68rem] leading-[1.35] whitespace-nowrap", e?.abierto && e.pronto ? "text-alerta" : "text-tenue")}>
            {cuando}
            <br />
            {hora}
          </span>
        </motion.div>
      </motion.div>
    </div>
  );
}
