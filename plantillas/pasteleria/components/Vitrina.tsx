"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import type { Producto } from "@/content/tipos";
import { usePedido, useSitio } from "./Proveedor";
import { Filtros } from "./Galeria";
import { volarAlPedido } from "./Navegacion";
import { EASE, Foto, RESORTE, Seccion, TituloSeccion, useFoto } from "./ui/base";
import { IcoMas, IcoMenos } from "./ui/Iconos";
import { dinero, precioUnitario } from "@/lib/pedido";

/** Inclinación de cada letrero: puestos a mano, nunca derechos (pero siempre los mismos). */
const CHUECO = [-1.8, 1.2, -0.7, 1.6, -1.3, 0.8, -1.1, 1.4];

/** Botón "+" que se transforma en contador al agregar (mismo elemento, no un reemplazo). */
export function Contador({
  cantidad,
  onSumar,
  onRestar,
  nombre,
  deshabilitado,
}: {
  cantidad: number;
  onSumar: (el: HTMLElement) => void;
  onRestar: () => void;
  nombre: string;
  deshabilitado?: boolean;
}) {
  const ref = useRef<HTMLButtonElement>(null);
  return (
    <motion.div
      layout
      transition={RESORTE}
      className={`flex h-11 items-center overflow-hidden rounded-btn ${cantidad > 0 ? "bg-ink text-bg" : "bg-brand text-on-brand"} ${deshabilitado ? "opacity-40" : ""}`}
    >
      <AnimatePresence initial={false} mode="popLayout">
        {cantidad > 0 && (
          <motion.button
            key="menos"
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.6 }}
            transition={RESORTE}
            onClick={onRestar}
            aria-label={`Quitar uno de ${nombre}`}
            className="grid size-11 place-items-center active:scale-90 transition-transform"
          >
            <IcoMenos size={18} />
          </motion.button>
        )}
        {cantidad > 0 && (
          <motion.span
            key={`n-${cantidad}`}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25, ease: EASE }}
            className="numeros min-w-5 text-center text-[0.95rem] font-bold"
            aria-live="polite"
          >
            {cantidad}
          </motion.span>
        )}
      </AnimatePresence>
      <motion.button
        layout="position"
        ref={ref}
        disabled={deshabilitado}
        onClick={() => ref.current && onSumar(ref.current)}
        aria-label={`Agregar ${nombre}`}
        className="grid size-11 place-items-center active:scale-90 transition-transform"
      >
        <IcoMas size={19} />
      </motion.button>
    </motion.div>
  );
}

function ProductoFila({ p, indice }: { p: Producto; indice: number }) {
  const { negocio, store } = useSitio();
  const foto = useFoto();
  const [pres, setPres] = useState(p.presentaciones?.[0]?.id ?? "");
  const key = `${p.id}::${pres}`;
  const cantidad = usePedido((s) => s.vitrina[key] ?? 0);
  const imgRef = useRef<HTMLDivElement>(null);
  const unitario = precioUnitario(negocio, p, pres);
  const unidad = p.presentaciones?.length ? undefined : p.unidad;
  const quieto = useReducedMotion();
  const retraso = (indice % 2) * 0.08;

  return (
    <li className="group flex gap-4 border-b border-line py-5 md:flex-col md:gap-0 md:py-10">
      {/* En escritorio el producto es protagonista: recorte grande sobre su sombra */}
      {/* El producto sube a la charola */}
      <motion.div
        ref={imgRef}
        initial={quieto ? false : { opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-8% 0px" }}
        transition={{ duration: 1, ease: EASE, delay: retraso }}
        className="relative size-28 shrink-0 md:aspect-square md:size-auto md:w-full"
      >
        <div aria-hidden className="absolute inset-x-3 bottom-1 h-3 rounded-[50%] bg-ink/15 blur-md transition-transform duration-700 ease-premium group-hover:scale-x-90 md:inset-x-[24%] md:bottom-[7%] md:h-6 md:blur-lg" />
        <Foto
          ruta={p.foto}
          alt={p.nombre}
          fill
          sizes="(max-width: 768px) 112px, 380px"
          className={`absolute inset-0 transition-transform duration-700 ease-premium group-hover:-translate-y-1.5 ${p.agotado ? "grayscale opacity-60" : ""}`}
          imgClassName="object-contain"
        />
      </motion.div>
      <motion.div
        initial={quieto ? false : { opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true, margin: "-8% 0px" }}
        transition={{ duration: 0.7, ease: EASE, delay: retraso + 0.2 }}
        className="flex min-w-0 flex-1 flex-col md:mt-6"
      >
        <div className="flex items-start justify-between gap-3">
          <h3 className="display text-[1.45rem] md:text-[1.8rem]">{p.nombre}</h3>
          {p.agotado && <span className="etiqueta mt-1 shrink-0 rounded-sm border border-line px-1.5 py-0.5">Se acabó hoy</span>}
        </div>
        <p className="mt-1 text-[0.85rem] leading-snug text-muted line-clamp-2">{p.descripcion}</p>

        {p.presentaciones && p.presentaciones.length > 1 && (
          <div role="radiogroup" aria-label={`Presentación de ${p.nombre}`} className="mt-2.5 flex w-fit rounded-btn bg-surface p-0.5">
            {p.presentaciones.map((x) => (
              <button key={x.id} role="radio" aria-checked={pres === x.id} onClick={() => setPres(x.id)} className="relative h-8 rounded-btn px-3 text-[0.75rem] font-semibold">
                {pres === x.id && <motion.span layoutId={`pres-${p.id}`} transition={RESORTE} className="absolute inset-0 rounded-btn bg-ink" />}
                <span className={`relative transition-colors duration-300 ${pres === x.id ? "text-bg" : "text-muted"}`}>{x.nombre}</span>
              </button>
            ))}
          </div>
        )}

        <div className="mt-auto flex items-end justify-between gap-3 pt-3">
          {/* Letrero ranurado de vitrina: un poco chueco; se endereza al pasar el mouse */}
          <span
            style={{ ["--chueco" as string]: `${CHUECO[indice % CHUECO.length]}deg` }}
            className="letrero origin-top rotate-[var(--chueco)] text-[1.05rem] md:text-[1.15rem] transition-transform duration-300 ease-premium group-hover:rotate-0"
          >
            {unitario != null ? <span className="numeros">{dinero(unitario)}</span> : "Se cotiza"}
            {unidad && <span className="text-[0.62rem] font-semibold opacity-70">{unitario != null ? `c/${unidad}` : `por ${unidad}`}</span>}
          </span>
          <Contador
            nombre={p.nombre}
            cantidad={cantidad}
            deshabilitado={p.agotado}
            onRestar={() => store.getState().sumarVitrina(key, -1)}
            onSumar={() => {
              store.getState().sumarVitrina(key, 1);
              const r = imgRef.current?.getBoundingClientRect();
              const src = foto(p.foto);
              if (r && src) volarAlPedido(src, r);
            }}
          />
        </div>
      </motion.div>
    </li>
  );
}

export function Vitrina() {
  const { negocio } = useSitio();
  const { vitrina } = negocio;
  const [cat, setCat] = useState("todo");
  const lista = cat === "todo" ? vitrina.productos : vitrina.productos.filter((p) => p.categoria === cat);
  const opciones = [
    { id: "todo", nombre: "Todo" },
    ...vitrina.categorias.filter((c) => vitrina.productos.some((p) => p.categoria === c.id)),
  ];

  return (
    <Seccion id="vitrina" etiqueta="Vitrina" className="px-5 py-[var(--s-seccion)] md:px-10">
      <div className="mx-auto max-w-[1440px]">
        <div className="grid gap-10 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-16">
          <div className="md:sticky md:top-28 md:self-start">
            <TituloSeccion
              etiqueta={vitrina.titulo}
              dato={`Hoy · ${vitrina.productos.filter((p) => !p.agotado).length} de ${vitrina.productos.length}`}
              titulo={negocio.secciones.vitrina}
              bajada={vitrina.descripcion}
            />
            <div className="mt-7">
              <Filtros grupo="vitrina" opciones={opciones} valor={cat} onCambio={setCat} />
            </div>
          </div>
          <AnimatePresence mode="wait">
            <motion.ul
              key={cat}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, transition: { duration: 0.18 } }}
              className="border-t border-line md:grid md:grid-cols-2 md:gap-x-10"
            >
              {lista.map((p, i) => (
                <ProductoFila key={p.id} p={p} indice={i} />
              ))}
              {lista.length === 0 && <li className="py-14 text-center text-muted">Hoy no hay nada en esta categoría. Vuelve mañana.</li>}
            </motion.ul>
          </AnimatePresence>
        </div>
      </div>
    </Seccion>
  );
}
