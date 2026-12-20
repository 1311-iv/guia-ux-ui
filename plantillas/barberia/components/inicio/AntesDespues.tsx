"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, animate, motion, useInView, useMotionValue, useTransform } from "motion/react";
import { negocio } from "@/content/negocio";
import { barberoPorSlug, nombreCorto } from "@/lib/catalogo";
import { rutas } from "@/lib/imagenes";
import { Foto } from "../ui/Foto";
import { EncabezadoSeccion } from "../ui/Titulo";
import { useMovimientoReducido } from "../sistema/Proveedores";

/**
 * Antes y después: se arrastra con el dedo o el mouse, en cualquier punto de la foto.
 * Solo toma el gesto horizontal: el scroll vertical de la página sigue funcionando.
 */
export function AntesDespues() {
  const pares = negocio.antesDespues;
  const [actual, setActual] = useState(0);
  if (!pares.length) return null;
  const par = pares[actual];

  return (
    <section id="cortes" aria-labelledby="t-antes" className="relative py-24 md:py-36">
      <div className="contenedor grid gap-12 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] lg:items-center lg:gap-20">
        <div className="lg:order-2">
          <EncabezadoSeccion
            id="t-antes"
            numero="03"
            ceja="Antes y después"
            titulo="La prueba *está en la nuca.*"
            texto="Arrastra la línea para comparar. Mismo cliente, misma luz, una hora de diferencia."
          />
          {pares.length > 1 && (
            <ul className="mt-10 flex flex-col" role="tablist" aria-label="Elige un corte">
              {pares.map((p, i) => {
                const b = p.barbero ? barberoPorSlug(p.barbero) : undefined;
                const si = i === actual;
                return (
                  <li key={p.id} role="presentation">
                    <button
                      type="button"
                      role="tab"
                      aria-selected={si}
                      onClick={() => setActual(i)}
                      className="group relative flex w-full items-baseline gap-4 border-b border-linea py-4 text-left"
                    >
                      <span className={`cifra font-mono text-[11px] transition-colors ${si ? "text-marca-texto" : "text-tinta-tenue"}`}>
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <span className={`flex-1 text-[17px] transition-colors duration-300 ${si ? "text-tinta" : "text-tinta-suave group-hover:text-tinta"}`}>
                        {p.titulo}
                      </span>
                      {b && <span className="text-[12.5px] text-tinta-tenue">por {nombreCorto(b)}</span>}
                      {si && <motion.span layoutId="ad-activo" className="absolute inset-x-0 -bottom-px h-px bg-marca" />}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
        <Comparador key={par.id} id={par.id} titulo={par.titulo} />
      </div>
    </section>
  );
}

function Comparador({ id, titulo }: { id: string; titulo: string }) {
  const caja = useRef<HTMLDivElement>(null);
  const pos = useMotionValue(50);
  const recorte = useTransform(pos, (v) => `inset(0 0 0 ${v}%)`);
  const izquierda = useTransform(pos, (v) => `${v}%`);
  const opAntes = useTransform(pos, [8, 30], [0, 1]);
  const opDespues = useTransform(pos, [70, 92], [1, 0]);
  const arrastrando = useRef(false);
  const [valor, setValor] = useState(50);
  const visto = useInView(caja, { once: true, amount: 0.6 });
  const reducido = useMovimientoReducido();

  useEffect(() => pos.on("change", (v) => setValor(Math.round(v))), [pos]);

  // Una pista al aparecer: la línea se asoma a los dos lados y regresa.
  useEffect(() => {
    if (!visto || reducido) return;
    const ctl = animate(pos, [50, 32, 68, 50], { duration: 2.2, ease: [0.65, 0, 0.35, 1], delay: 0.3 });
    return () => ctl.stop();
  }, [visto, reducido, pos]);

  const desde = (clientX: number) => {
    const r = caja.current?.getBoundingClientRect();
    if (!r) return;
    pos.stop();
    pos.set(Math.min(100, Math.max(0, ((clientX - r.left) / r.width) * 100)));
  };

  return (
    <motion.figure
      initial={reducido ? false : { clipPath: "polygon(0% 100%, 0% 100%, 0% 100%)" }}
      whileInView={{ clipPath: "polygon(0% 100%, 0% -100%, 200% 100%)" }}
      viewport={{ once: true, margin: "0px 0px -12% 0px" }}
      transition={{ duration: 1, ease: [0.77, 0, 0.18, 1] }}
      className="lg:order-1"
    >
      <div
        ref={caja}
        className="relative aspect-[4/5] cursor-ew-resize touch-pan-y select-none overflow-hidden rounded-[var(--radius-lg)] bg-superficie"
        onPointerDown={(e) => {
          arrastrando.current = true;
          (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
          desde(e.clientX);
        }}
        onPointerMove={(e) => arrastrando.current && desde(e.clientX)}
        onPointerUp={() => (arrastrando.current = false)}
        onPointerCancel={() => (arrastrando.current = false)}
        onContextMenu={(e) => e.preventDefault()}
      >
        <AnimatePresence>
          <motion.div key={id} className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <Foto src={rutas.antes(id)} alt={`Antes: ${titulo}`} fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" contenedor="size-full" draggable={false} />
            <motion.div className="absolute inset-0" style={{ clipPath: recorte }}>
              <Foto src={rutas.despues(id)} alt={`Después: ${titulo}`} fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" contenedor="size-full" draggable={false} />
            </motion.div>
          </motion.div>
        </AnimatePresence>

        <motion.span style={{ opacity: opAntes }} className="pointer-events-none absolute left-4 top-4 rounded-full bg-black/55 px-3 py-1 font-mono text-[10.5px] uppercase tracking-[0.16em] text-white backdrop-blur">
          Antes
        </motion.span>
        <motion.span style={{ opacity: opDespues }} className="pointer-events-none absolute right-4 top-4 rounded-full bg-black/55 px-3 py-1 font-mono text-[10.5px] uppercase tracking-[0.16em] text-white backdrop-blur">
          Después
        </motion.span>

        {/* Línea y agarradera */}
        <motion.div className="pointer-events-none absolute inset-y-0 w-0" style={{ left: izquierda }}>
          <span className="absolute inset-y-0 -left-px w-[2px] bg-white/90 shadow-[0_0_12px_rgb(0_0_0/0.4)]" />
          <span
            role="slider"
            tabIndex={0}
            aria-label="Comparar antes y después"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={valor}
            aria-valuetext={`${valor}% antes`}
            onKeyDown={(e) => {
              const v = pos.get();
              const paso = e.shiftKey ? 15 : 5;
              if (e.key === "ArrowLeft") pos.set(Math.max(0, v - paso));
              else if (e.key === "ArrowRight") pos.set(Math.min(100, v + paso));
              else if (e.key === "Home") pos.set(0);
              else if (e.key === "End") pos.set(100);
              else return;
              e.preventDefault();
            }}
            className="pointer-events-auto absolute left-0 top-1/2 grid size-12 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-white/70 bg-black/40 text-white backdrop-blur-md"
          >
            <svg width="22" height="12" viewBox="0 0 22 12" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M6 1L1 6l5 5M16 1l5 5-5 5" />
            </svg>
          </span>
        </motion.div>
      </div>
    </motion.figure>
  );
}
