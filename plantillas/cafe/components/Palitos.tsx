"use client";
import { motion } from "motion/react";
import { cx } from "@/lib/util";
import { useReducido } from "./Proveedores";

/**
 * Palitos de mesero: cómo se cuenta en una comanda. Cuatro rayas y la quinta las cruza.
 * Cada raya nueva se dibuja a pluma; las que ya estaban no se mueven.
 */
export function Palitos({ n, className }: { n: number; className?: string }) {
  const reducido = useReducido();
  const visibles = Math.min(n, 10);
  const grupos = Math.ceil(visibles / 5);
  const ancho = grupos * 24 - 4;
  // Un poco de mano: cada raya con su propia inclinación, siempre la misma para el mismo índice.
  const jitter = (i: number) => ((i * 37) % 7) / 7 - 0.5;

  if (n <= 0) return null;
  return (
    <span className={cx("inline-flex items-center gap-1 text-marca-texto", className)} aria-label={`${n} en tu pedido`} role="img">
      <svg width={ancho} height="16" viewBox={`0 0 ${ancho} 16`} fill="none" aria-hidden className="overflow-visible">
        {Array.from({ length: visibles }, (_, i) => {
          const g = Math.floor(i / 5);
          const k = i % 5;
          const x0 = g * 24;
          const d =
            k < 4
              ? `M${x0 + 2 + k * 4.5 + jitter(i)} ${2 + jitter(i + 3)} L${x0 + 2 + k * 4.5 - jitter(i)} ${14 + jitter(i + 1)}`
              : `M${x0 - 1} ${12.5} L${x0 + 18} ${3}`;
          return (
            <motion.path
              key={i}
              d={d}
              stroke="currentColor"
              strokeWidth={1.7}
              strokeLinecap="round"
              initial={reducido ? false : { pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: k === 4 ? 0.32 : 0.22, ease: [0.65, 0, 0.35, 1] }}
            />
          );
        })}
      </svg>
      {n > 10 && <span className="caja text-[0.72rem]">+{n - 10}</span>}
    </span>
  );
}
