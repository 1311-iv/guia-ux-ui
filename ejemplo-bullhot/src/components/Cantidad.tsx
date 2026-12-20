"use client";

import { AnimatePresence, motion } from "motion/react";
import { useRef } from "react";
import { IconoMas, IconoMenos } from "./iconos";
import { MAX_CANTIDAD } from "@/lib/precio";

type Props = {
  valor: number;
  onCambio: (n: number) => void;
  min?: number;
  chico?: boolean;
  etiqueta: string;
};

/** − 2 + con el número que entra desde el lado hacia donde se movió. */
export function Cantidad({ valor, onCambio, min = 1, chico = false, etiqueta }: Props) {
  const dir = useRef(1);
  const tam = chico ? "h-10 w-10" : "h-12 w-12";
  const cambiar = (d: number) => {
    const n = Math.max(min, Math.min(MAX_CANTIDAD, valor + d));
    if (n === valor) return;
    dir.current = d;
    onCambio(n);
  };
  return (
    <div
      role="group"
      aria-label={etiqueta}
      className={`flex items-center rounded-[4px] border border-linea bg-fondo-2 ${chico ? "p-0.5" : "p-1"}`}
    >
      <button
        type="button"
        onClick={() => cambiar(-1)}
        disabled={valor <= min}
        aria-label="Quitar uno"
        className={`${tam} grid place-items-center rounded-[3px] text-tinta transition-colors hover:bg-fondo-3 disabled:text-apagado/50`}
      >
        <IconoMenos size={chico ? 16 : 18} />
      </button>
      <span className={`relative grid ${chico ? "w-6" : "w-8"} place-items-center overflow-hidden font-bold num`} aria-live="polite">
        <AnimatePresence mode="popLayout" initial={false} custom={dir.current}>
          <motion.span
            key={valor}
            custom={dir.current}
            variants={{
              entra: (d: number) => ({ y: d > 0 ? "100%" : "-100%", opacity: 0 }),
              queda: { y: "0%", opacity: 1 },
              sale: (d: number) => ({ y: d > 0 ? "-100%" : "100%", opacity: 0 }),
            }}
            initial="entra"
            animate="queda"
            exit="sale"
            transition={{ type: "spring", stiffness: 520, damping: 38 }}
            className="block"
          >
            {valor}
          </motion.span>
        </AnimatePresence>
      </span>
      <button
        type="button"
        onClick={() => cambiar(1)}
        disabled={valor >= MAX_CANTIDAD}
        aria-label="Agregar uno"
        className={`${tam} grid place-items-center rounded-[3px] text-tinta transition-colors hover:bg-fondo-3 disabled:text-apagado/50`}
      >
        <IconoMas size={chico ? 16 : 18} />
      </button>
    </div>
  );
}
