"use client";

import { motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";
import { partesConItalica } from "@/lib/formato";

/*
 * Lenguaje de entrada (ver DIRECCION.md):
 *  - Las imágenes se CORTAN en diagonal a 45°, como un pase de navaja. Nunca fade-up.
 *  - Los títulos suben palabra por palabra detrás de una máscara.
 *  - Las reglas se dibujan de izquierda a derecha.
 * Con prefers-reduced-motion todo aparece en su lugar.
 */

export const CORTE = [0.77, 0, 0.18, 1] as const;
export const SALIDA = [0.22, 1, 0.36, 1] as const;
const VISTA = { once: true, margin: "0px 0px -12% 0px" } as const;

/** Revela una imagen (o cualquier bloque) con un corte diagonal desde la esquina inferior izquierda. */
export function Corte({
  children,
  className = "",
  retraso = 0,
  duracion = 0.95,
  escala = true,
}: {
  children: ReactNode;
  className?: string;
  retraso?: number;
  duracion?: number;
  escala?: boolean;
}) {
  const quieto = useReducedMotion();
  if (quieto) return <div className={className}>{children}</div>;
  return (
    <motion.div
      className={className}
      initial={{ clipPath: "polygon(0% 100%, 0% 100%, 0% 100%)" }}
      whileInView={{ clipPath: "polygon(0% 100%, 0% -100%, 200% 100%)" }}
      viewport={VISTA}
      transition={{ duration: duracion, ease: CORTE, delay: retraso }}
    >
      {escala ? (
        <motion.div
          className="size-full"
          initial={{ scale: 1.14 }}
          whileInView={{ scale: 1 }}
          viewport={VISTA}
          transition={{ duration: duracion + 0.5, ease: SALIDA, delay: retraso }}
        >
          {children}
        </motion.div>
      ) : (
        children
      )}
    </motion.div>
  );
}

/** Título que sube palabra por palabra detrás de una máscara. Respeta los *remates en itálica*. */
export function TituloRevelado({ texto, claseItalica = "text-marca-texto", retraso = 0 }: { texto: string; claseItalica?: string; retraso?: number }) {
  const quieto = useReducedMotion();
  const palabras = partesConItalica(texto).flatMap((p) =>
    p.texto
      .split(/(\s+)/)
      .filter(Boolean)
      .map((t) => ({ t, italica: p.italica })),
  );
  let n = 0;
  return (
    <>
      {palabras.map((w, i) => {
        if (/^\s+$/.test(w.t)) return <span key={i}> </span>;
        const k = n++;
        const clase = w.italica ? `italica ${claseItalica}` : "";
        if (quieto) return <span key={i} className={clase}>{w.t}</span>;
        return (
          // La máscara deja aire abajo y a la derecha para descendentes y la caída de la itálica.
          <span key={i} className="-mb-[0.14em] -mr-[0.08em] inline-block overflow-hidden pb-[0.14em] pr-[0.08em] align-top">
            <motion.span
              className={`inline-block ${clase}`}
              initial={{ y: "108%" }}
              whileInView={{ y: "0%" }}
              viewport={VISTA}
              transition={{ duration: 0.85, ease: CORTE, delay: retraso + k * 0.06 }}
            >
              {w.t}
            </motion.span>
          </span>
        );
      })}
    </>
  );
}

/** Regla que se dibuja de izquierda a derecha. */
export function Regla({ className = "", retraso = 0 }: { className?: string; retraso?: number }) {
  return (
    <motion.span
      aria-hidden
      className={`block origin-left ${className}`}
      initial={{ scaleX: 0 }}
      whileInView={{ scaleX: 1 }}
      viewport={VISTA}
      transition={{ duration: 0.7, ease: CORTE, delay: retraso }}
    />
  );
}

/** Texto que aparece después del título: un fade corto, sin desplazamiento. */
export function Despues({ children, className = "", retraso = 0.35 }: { children: ReactNode; className?: string; retraso?: number }) {
  return (
    <motion.div className={className} initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={VISTA} transition={{ duration: 0.6, ease: SALIDA, delay: retraso }}>
      {children}
    </motion.div>
  );
}
