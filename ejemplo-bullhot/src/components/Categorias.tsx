"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import type { Categoria } from "@/config/tipos";
import { registrarGsap, ScrollTrigger } from "@/lib/anim";
import { irA } from "@/lib/dialogo";

registrarGsap();

/** Alto que ocupa la pastilla de "Vista previa" arriba; la barra se pega debajo. */
const TOPE_VISTA_PREVIA = 44;

/**
 * Barra de categorías: se pega arriba al bajar, marca con el acento la sección en la que vas
 * y al tocar una te lleva ahí. La pastilla del acento se desliza de una a otra.
 */
export function Categorias({ categorias, vistaPrevia }: { categorias: Categoria[]; vistaPrevia: boolean }) {
  const [activa, setActiva] = useState(categorias[0]?.id ?? "");
  const [pegada, setPegada] = useState(false);
  const fila = useRef<HTMLDivElement>(null);
  const centinela = useRef<HTMLDivElement>(null);
  const tope = vistaPrevia ? TOPE_VISTA_PREVIA : 0;

  // La activa es la última sección que ya cruzó la mitad de la pantalla. Se calcula con la
  // posición (no con entradas/salidas), así queda bien aunque el scroll brinque.
  useEffect(() => {
    const secciones = categorias.map((c) => document.getElementById(c.id)).filter((el): el is HTMLElement => Boolean(el));
    const calcular = () => {
      // ¿Ya se pegó arriba? (para darle fondo solo entonces). Con la posición y no con un
      // IntersectionObserver: un brinco de scroll de abajo a arriba no lo dispararía.
      const c = centinela.current;
      if (c) setPegada(c.getBoundingClientRect().top < tope + 1);
      const linea = window.innerHeight * 0.45;
      let id = categorias[0]?.id ?? "";
      for (const el of secciones) if (el.getBoundingClientRect().top <= linea) id = el.id;
      setActiva(id);
    };
    const st = ScrollTrigger.create({ start: 0, end: "max", onUpdate: calcular, onRefresh: calcular });
    calcular();
    return () => st.kill();
  }, [categorias, tope]);

  // La categoría activa siempre queda a la vista dentro de la barra (en pantallas angostas).
  useEffect(() => {
    const cont = fila.current;
    const chip = cont?.querySelector<HTMLElement>(`[data-cat="${activa}"]`);
    if (!cont || !chip) return;
    cont.scrollTo({ left: chip.offsetLeft - (cont.clientWidth - chip.offsetWidth) / 2, behavior: "smooth" });
  }, [activa]);

  if (categorias.length < 2) return null;

  return (
    <>
      <div ref={centinela} aria-hidden className="-mb-px h-px" />
      <nav
        aria-label="Categorías del menú"
        className={`sticky z-30 transition-[background-color,border-color] duration-300 ${
          pegada ? "border-b border-linea/70 bg-fondo/85 backdrop-blur-md" : "border-b border-transparent"
        }`}
        style={{ top: tope }}
      >
        {/* Con vista previa, el fondo sube detrás de la pastilla para que no se vea el menú pasar ahí. */}
        {vistaPrevia && (
          <div
            aria-hidden
            className={`pointer-events-none absolute inset-x-0 bottom-full bg-fondo/85 backdrop-blur-md transition-opacity duration-300 ${
              pegada ? "opacity-100" : "opacity-0"
            }`}
            style={{ height: tope }}
          />
        )}
        <div
          ref={fila}
          className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-3 py-2.5 sm:gap-1.5 [mask-image:linear-gradient(to_right,transparent,black_14px,black_calc(100%-14px),transparent)] [scrollbar-width:none] sm:px-7 [&::-webkit-scrollbar]:hidden"
        >
          {categorias.map((c) => {
            const es = activa === c.id;
            return (
              <button
                key={c.id}
                type="button"
                data-cat={c.id}
                aria-current={es ? "true" : undefined}
                onClick={() => {
                  const el = document.getElementById(c.id);
                  if (el) irA(el);
                  setActiva(c.id);
                }}
                className={`relative isolate min-h-10 shrink-0 grow rounded-[4px] px-3 text-[0.9rem] font-bold transition-colors duration-200 sm:grow-0 sm:px-4 ${
                  es ? "text-fondo" : "text-tinta/75 hover:text-tinta"
                }`}
              >
                {es && (
                  <motion.span
                    layoutId="categoria-activa"
                    className="absolute inset-0 -z-10 rounded-[4px] bg-acento"
                    transition={{ type: "spring", stiffness: 420, damping: 36 }}
                  />
                )}
                {c.nombre}
                <span className={`ml-1.5 hidden text-[0.78rem] num sm:inline ${es ? "text-fondo/60" : "text-apagado"}`}>
                  {c.productos.length}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
