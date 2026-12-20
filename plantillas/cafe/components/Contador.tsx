"use client";
import { motion } from "motion/react";
import { cx } from "@/lib/util";
import { useReducido } from "./Proveedores";

/**
 * Cifras de caja: cada dígito es un rodillo que gira hasta su número, como el contador de una
 * caja registradora. Se alinea desde la derecha, así las unidades nunca brincan de lugar.
 */
export function Contador({ texto, className }: { texto: string; className?: string }) {
  const reducido = useReducido();
  const chars = [...texto];
  return (
    <span className={cx("caja inline-flex overflow-hidden leading-none", className)} aria-label={texto} role="img">
      {chars.map((c, i) => {
        const desdeDerecha = chars.length - i;
        if (!/\d/.test(c))
          return (
            <span key={`s${desdeDerecha}-${c}`} aria-hidden>
              {c}
            </span>
          );
        const d = Number(c);
        return (
          <span key={`d${desdeDerecha}`} aria-hidden className="relative inline-block h-[1em] w-[1ch] overflow-hidden">
            <motion.span
              className="absolute inset-x-0 top-0 flex flex-col"
              initial={false}
              animate={{ y: `${-d}em` }}
              transition={reducido ? { duration: 0 } : { type: "spring", stiffness: 260, damping: 30, mass: 0.8 }}
            >
              {Array.from({ length: 10 }, (_, k) => (
                <span key={k} className="block h-[1em] leading-none">
                  {k}
                </span>
              ))}
            </motion.span>
          </span>
        );
      })}
    </span>
  );
}
