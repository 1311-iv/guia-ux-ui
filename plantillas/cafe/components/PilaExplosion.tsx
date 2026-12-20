"use client";
import { useRef, useState } from "react";
import { motion, useTransform, type MotionValue } from "motion/react";
import type { Capa } from "@/lib/tipos";
import { cx } from "@/lib/util";
import { Foto } from "./Foto";

/**
 * Vista "exploded" por capas. Todas las capas comparten lienzo: con progreso 0 se ve el
 * platillo armado; con progreso 1 cada capa flota separada con su etiqueta.
 *
 * Registro esperado de las fotos (ver IMAGENES.md): las capas ocupan la franja del 30 % al
 * 70 % del alto del lienzo, la de abajo en el 70 % y la de arriba en el 30 %.
 */

const clamp = (v: number) => Math.min(1, Math.max(0, v));
/** smootherstep: sin velocidad ni aceleración en las costuras */
const suave = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);

export function geometria(i: number, n: number) {
  const st = n > 1 ? Math.min(0.08, 0.4 / (n - 1)) : 0;
  const gap = n > 1 ? Math.min(0.16, 0.7 / (n - 1)) : 0;
  const t = n > 1 ? i / (n - 1) : 0.5;
  const natural = 0.7 - t * 0.4;
  const centro = (n - 1) / 2;
  const local = (p: number) => suave(clamp((p - i * st) / (1 - (n - 1) * st)));
  return { natural, local, dy: (p: number) => -(i - centro) * gap * local(p), signo: i % 2 ? 1 : -1 };
}

type Modo = "derecha" | "alternado" | "ninguna";

export function PilaExplosion({
  capas,
  progreso,
  etiquetas = "alternado",
  className,
  sizes,
  prioridad,
  nombre,
  alCargar,
  claseEtiqueta = "max-w-[9.5rem] text-[0.92rem]",
}: {
  /** Ancho y tamaño del texto de las etiquetas en modo "derecha". */
  claseEtiqueta?: string;
  alCargar?: () => void;
  capas: readonly Capa[];
  progreso: MotionValue<number>;
  etiquetas?: Modo;
  className?: string;
  sizes: string;
  prioridad?: boolean;
  nombre: string;
}) {
  const cargadas = useRef(0);
  // Las capas y sus etiquetas aparecen juntas, cuando ya cargaron todas las fotos
  const [lista, setLista] = useState(false);
  const una = () => {
    cargadas.current += 1;
    if (cargadas.current === capas.length) {
      setLista(true);
      alCargar?.();
    }
  };
  return (
    <div className={cx("relative aspect-square", className)} role="img" aria-label={`${nombre}, por capas: ${capas.map((c) => c.etiqueta).filter(Boolean).join(", ")}`}>
      <div className={cx("absolute inset-0 transition-opacity duration-500", lista ? "opacity-100" : "opacity-0")}>
        {capas.map((c, i) => (
          <CapaVista key={c.src} capa={c} i={i} n={capas.length} progreso={progreso} sizes={sizes} prioridad={prioridad} alCargar={una} />
        ))}
        {etiquetas !== "ninguna" &&
          capas.map((c, i) =>
            c.etiqueta ? (
              <EtiquetaCapa key={c.src + "e"} texto={c.etiqueta} i={i} n={capas.length} progreso={progreso} modo={etiquetas} clase={claseEtiqueta} />
            ) : null,
          )}
      </div>
    </div>
  );
}

function CapaVista({
  capa,
  i,
  n,
  progreso,
  sizes,
  prioridad,
  alCargar,
}: {
  alCargar: () => void;
  capa: Capa;
  i: number;
  n: number;
  progreso: MotionValue<number>;
  sizes: string;
  prioridad?: boolean;
}) {
  const g = geometria(i, n);
  const y = useTransform(progreso, (p) => `${g.dy(p) * 100}%`);
  const x = useTransform(progreso, (p) => `${g.signo * 1.6 * g.local(p)}%`);
  const rotate = useTransform(progreso, (p) => g.signo * 2.4 * g.local(p));
  return (
    <motion.div className="absolute inset-0 will-change-transform" style={{ y, x, rotate, zIndex: i + 1 }}>
      <Foto
        src={capa.src}
        alt=""
        fill
        sizes={sizes}
        priority={prioridad}
        conCarga={false}
        marco="absolute inset-0"
        className="object-contain select-none"
        draggable={false}
        onLoad={alCargar}
        onError={alCargar}
      />
    </motion.div>
  );
}

function EtiquetaCapa({
  texto,
  i,
  n,
  progreso,
  modo,
  clase,
}: {
  clase: string;
  texto: string;
  i: number;
  n: number;
  progreso: MotionValue<number>;
  modo: Modo;
}) {
  const g = geometria(i, n);
  const izquierda = modo === "alternado" && i % 2 === 0;
  const top = useTransform(progreso, (p) => `${(g.natural + g.dy(p)) * 100}%`);
  const opacity = useTransform(progreso, (p) => clamp((g.local(p) - 0.55) / 0.4));
  const x = useTransform(progreso, (p) => (1 - clamp((g.local(p) - 0.55) / 0.4)) * (izquierda ? 10 : -10));

  return (
    <motion.div
      aria-hidden
      className={cx(
        "pointer-events-none absolute flex w-max -translate-y-1/2 items-center gap-2",
        izquierda ? "right-[88%] flex-row-reverse text-right" : modo === "derecha" ? "left-[86%]" : "left-[88%]",
      )}
      style={{ top, opacity, x }}
    >
      <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-marca" />
      <span className={cx("flex items-baseline gap-1.5 text-left font-semibold text-tinta/85", modo === "derecha" ? "font-medium" : "text-xs uppercase tracking-[0.12em]")}>
        <span className="acento text-[1.05rem] normal-case tracking-normal text-marca-texto">{String(i + 1).padStart(2, "0")}</span>
        <span className={modo === "derecha" ? cx("leading-[1.15] text-balance whitespace-normal", clase) : "whitespace-nowrap"}>{texto}</span>
      </span>
    </motion.div>
  );
}
