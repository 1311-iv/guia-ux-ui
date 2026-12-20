"use client";

import { useMemo, useRef } from "react";
import type { Categoria, Producto } from "@/config/tipos";
import { ProductoFila } from "./ProductoFila";
import { Rotulo } from "./Rotulo";
import { Trazos } from "./Trazos";
import { gsap, pintarRotulo, prefiereMenosMovimiento, registrarGsap, useGSAP } from "@/lib/anim";
import { semillaDe, subrayado } from "@/lib/trazo";

registrarGsap();

type Props = {
  categoria: Categoria;
  vistaPrevia: boolean;
  onAbrir: (p: Producto, origen: HTMLElement | null) => void;
};

/**
 * Sección del menú. El nombre se rotula como en el pizarrón: se pinta al llegar a él (y se
 * despinta si regresas) y la nota de la casa queda escrita a gis al lado, subrayada a mano.
 */
export function Seccion({ categoria, vistaPrevia, onAbrir }: Props) {
  const raiz = useRef<HTMLElement>(null);
  const cabeza = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (prefiereMenosMovimiento()) return;
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: { trigger: cabeza.current, start: "top 90%", end: "top 48%", scrub: 0.45 },
      });
      pintarRotulo(tl, cabeza.current);
      tl.fromTo("[data-nota]", { autoAlpha: 0, y: 14, rotation: -10 }, { autoAlpha: 1, y: 0, rotation: -5, duration: 0.45, ease: "power2.out" }, 0.55);
    },
    { scope: cabeza },
  );

  const trazoNota = useMemo(() => subrayado(240, 18, semillaDe(categoria.id), 4.5), [categoria.id]);

  return (
    <section
      ref={raiz}
      id={categoria.id}
      aria-labelledby={`${categoria.id}-titulo`}
      className={`relative z-10 pt-16 sm:pt-24 ${vistaPrevia ? "scroll-mt-24" : "scroll-mt-12"}`}
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-8">
        {/* El nombre más largo ("Complementos", ~6.1 em con la sombra) llena el ancho en cel. */}
        <div ref={cabeza} className="flex flex-wrap items-end gap-x-8 gap-y-1 [container-type:inline-size]">
          <Rotulo
            as="h2"
            id={`${categoria.id}-titulo`}
            texto={categoria.nombre}
            className="text-[min(16.2cqi,9rem)] leading-[0.9] tracking-[0.005em]"
          />
          {categoria.nota && (
            <p data-nota className="t-remate relative mr-1 mb-[0.35em] ml-auto -rotate-[5deg] text-[clamp(1.6rem,6.6vw,2.3rem)] text-tinta sm:ml-0">
              {categoria.nota}
              <Trazos
                trazos={trazoNota}
                ancho={240}
                alto={18}
                color="var(--color-trazo)"
                estirar
                modo={{ tipo: "scroll", disparador: () => cabeza.current, inicio: "top 70%", fin: "top 42%" }}
                className="absolute -bottom-2.5 left-[-3%]"
                style={{ width: "106%", height: "0.5em" }}
              />
            </p>
          )}
        </div>
        <div className="mt-6 grid grid-cols-1 gap-x-12 sm:mt-10 lg:grid-cols-2">
          {categoria.productos.map((p, i) => (
            <ProductoFila key={p.id} producto={p} indice={i} onAbrir={onAbrir} />
          ))}
        </div>
      </div>
    </section>
  );
}
