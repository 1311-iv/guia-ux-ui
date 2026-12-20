"use client";

import { useRef } from "react";
import type { Producto } from "@/config/tipos";
import { Foto } from "./Foto";
import { IconoMas } from "./iconos";
import { gsap, prefiereMenosMovimiento, punteroFino, registrarGsap, useGSAP } from "@/lib/anim";
import { precargar } from "@/lib/fotos";
import { interlineadoTitulo, palabraMasLarga } from "@/lib/texto";

registrarGsap();

type Props = {
  producto: Producto;
  indice: number;
  onAbrir: (p: Producto, origen: HTMLElement | null) => void;
};

export function ProductoFila({ producto, indice, onAbrir }: Props) {
  const fila = useRef<HTMLElement>(null);
  const marco = useRef<HTMLDivElement>(null);
  const foto = useRef<HTMLSpanElement>(null);
  // Zig-zag como en el menú impreso: en cel alterna cada platillo; en desktop (dos columnas)
  // alterna cada renglón, así las dos fotos de un renglón miran al mismo lado.
  const espejo = indice % 2 === 1;
  const espejoLg = Math.floor(indice / 2) % 2 === 1;

  useGSAP(
    () => {
      if (prefiereMenosMovimiento()) return;
      const lado = () => ((window.matchMedia("(min-width: 1024px)").matches ? espejoLg : espejo) ? 1 : -1);
      // Se forma: la foto entra de su lado con el scroll (atado 1:1, rebobina al regresar).
      gsap.fromTo(
        marco.current,
        { x: () => lado() * 50, rotation: () => lado() * 7, scale: 0.86 },
        {
          x: 0, rotation: 0, scale: 1, ease: "none",
          scrollTrigger: { trigger: fila.current, start: "top bottom", end: "top 55%", scrub: 0.4, invalidateOnRefresh: true },
        },
      );
      gsap.fromTo(
        fila.current!.querySelectorAll("[data-texto]"),
        { y: 26, autoAlpha: 0.15 },
        {
          y: 0, autoAlpha: 1, ease: "none", stagger: 0.08,
          scrollTrigger: { trigger: fila.current, start: "top 92%", end: "top 62%", scrub: 0.4 },
        },
      );

      // Con el cursor la foto se inclina hacia él (solo mouse).
      if (!punteroFino()) return;
      const el = fila.current!;
      gsap.set(foto.current, { transformPerspective: 900 });
      const rx = gsap.quickTo(foto.current, "rotationX", { duration: 0.7, ease: "power3.out" });
      const ry = gsap.quickTo(foto.current, "rotationY", { duration: 0.7, ease: "power3.out" });
      // quickTo no acepta el atajo "scale": se mueven los dos ejes juntos.
      const sx = gsap.quickTo(foto.current, "scaleX", { duration: 0.7, ease: "power3.out" });
      const sy = gsap.quickTo(foto.current, "scaleY", { duration: 0.7, ease: "power3.out" });
      const sc = (v: number) => {
        sx(v);
        sy(v);
      };
      const mover = (e: PointerEvent) => {
        const r = foto.current!.getBoundingClientRect();
        ry(((e.clientX - r.left) / r.width - 0.5) * 18);
        rx(-((e.clientY - r.top) / r.height - 0.5) * 14);
        sc(1.06);
      };
      const salir = () => {
        rx(0);
        ry(0);
        sc(1);
      };
      el.addEventListener("pointermove", mover);
      el.addEventListener("pointerleave", salir);
      return () => {
        el.removeEventListener("pointermove", mover);
        el.removeEventListener("pointerleave", salir);
      };
    },
    { scope: fila },
  );

  const intencion = () => precargar(producto.foto);
  /** Grupo de tamaños (opciones con precio propio), para decir "30 cm o 50 cm." en la lista. */
  const tamanos = producto.opciones?.find((g) => g.opciones.some((o) => o.precio !== undefined));
  const masLarga = palabraMasLarga(producto.nombre);

  // Columnas y orden según el lado de la foto (cel y desktop por separado).
  const cols = espejo ? "grid-cols-[minmax(0,1fr)_minmax(0,1.08fr)]" : "grid-cols-[minmax(0,1.08fr)_minmax(0,1fr)]";
  const lgCols = espejoLg ? "lg:grid-cols-[minmax(0,1fr)_minmax(0,1.08fr)]" : "lg:grid-cols-[minmax(0,1.08fr)_minmax(0,1fr)]";
  const fotoLado = `${espejo ? "order-2 -mr-3" : "-ml-3"} sm:mx-0 ${espejoLg ? "lg:order-2" : "lg:order-none"}`;
  const textoLado = `${espejo ? "items-end text-right" : "items-start text-left"} ${espejoLg ? "lg:items-end lg:text-right" : "lg:items-start lg:text-left"}`;

  return (
    <article
      ref={fila}
      className={`group relative grid items-center gap-3 py-6 sm:gap-7 sm:py-8 ${cols} ${lgCols}`}
      onPointerEnter={intencion}
      onPointerDown={intencion}
    >
      <div ref={marco} className={`relative ${fotoLado}`}>
        <Foto
          ref={foto}
          nombre={producto.foto}
          alt={`${producto.nombre} armada`}
          sizes="(min-width: 1024px) 28vw, (min-width: 640px) 45vw, 56vw"
          prioridad={indice < 2}
          className="w-full drop-shadow-[0_24px_30px_rgba(0,0,0,0.55)]"
        />
      </div>
      <div className={`flex min-w-0 flex-col px-1 [container-type:inline-size] ${textoLado}`}>
        <h3
          data-texto
          className="rotulo w-full"
          style={{
            // La palabra más larga (p. ej. "Xoloitzcuintle") siempre cabe en la columna, sin partirse.
            fontSize: `min(clamp(1.75rem, 8.4vw, 2.9rem), calc(94cqi / ${(masLarga * 0.47).toFixed(2)}))`,
            lineHeight: interlineadoTitulo(producto.nombre),
          }}
        >
          {producto.nombre}
        </h3>
        {/* El -mr/pr deja sitio a los "…": alineado a la derecha, el navegador los pinta después
            del último renglón y el recorte se los comía. El texto no se mueve. */}
        <p data-texto className="mt-2.5 -mr-[1em] line-clamp-3 pr-[1em] text-[0.88rem] leading-snug text-tenue">
          {producto.descripcion ??
            (producto.incluye?.length
              ? `Incluye ${producto.incluye.join(", ")}.`
              : tamanos
                ? `${tamanos.opciones.map((o, i) => (i ? o.nombre.charAt(0).toLowerCase() + o.nombre.slice(1) : o.nombre)).join(" o ")}.`
                : "")}
        </p>
        {/* Sin precio a propósito: se ve al abrir el platillo. El "+" queda del lado del texto
            (sigue el zig-zag). La animación de scroll va en la envoltura y el hover en el botón. */}
        <span data-texto className="mt-4">
          <span
            aria-hidden
            className="grid h-11 w-11 place-items-center rounded-[4px] bg-acento text-fondo transition-transform duration-300 ease-[var(--ease-salida)] group-hover:scale-110 group-hover:rotate-90 group-active:scale-95"
          >
            <IconoMas size={20} />
          </span>
        </span>
      </div>
      {/* Toda la fila se toca: foto, nombre y "+". El botón va directo en la fila y encima de
          todo, porque las animaciones (transform) de la foto y el texto lo tapaban. */}
      <button
        type="button"
        aria-label={producto.nombre}
        onClick={() => onAbrir(producto, foto.current)}
        onFocus={intencion}
        className="absolute inset-0 z-10 cursor-pointer rounded-[4px] focus-visible:outline-none"
      />
      {/* Anillo de foco visible para teclado sobre toda la fila */}
      <span className="pointer-events-none absolute inset-0 rounded-[4px] ring-acento group-has-[button:focus-visible]:ring-2" aria-hidden />
    </article>
  );
}
