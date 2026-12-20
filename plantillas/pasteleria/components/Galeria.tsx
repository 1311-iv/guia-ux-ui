"use client";

import { useMemo, useRef, useState } from "react";
import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import type { Diseno } from "@/content/tipos";
import { useSitio } from "./Proveedor";
import { CORTE, Destapar, Foto, PrecioOCotizar, RESORTE, Seccion, TituloSeccion } from "./ui/base";
import { precioDiseno } from "@/lib/pedido";
import { useEscritorio } from "./ui/useMedia";

export function Filtros({
  opciones,
  valor,
  onCambio,
  grupo,
  compacto = false,
}: {
  opciones: { id: string; nombre: string; cuenta?: number }[];
  valor: string;
  onCambio: (id: string) => void;
  grupo: string;
  compacto?: boolean;
}) {
  return (
    <LayoutGroup id={grupo}>
      <div role="radiogroup" aria-label="Filtrar por categoría" className="flex flex-wrap gap-1.5">
        {opciones.map((o) => {
          const on = o.id === valor;
          return (
            <button
              key={o.id}
              role="radio"
              aria-checked={on}
              onClick={() => onCambio(o.id)}
              className={`relative rounded-btn font-medium ${compacto ? "h-8 px-3 text-[0.8rem]" : "h-10 px-4 text-[0.88rem]"} transition-colors duration-300 ${
                on ? "text-bg" : "text-muted hover:text-ink"
              }`}
            >
              {on && <motion.span layoutId="filtro-activo" transition={RESORTE} className="absolute inset-0 rounded-btn bg-ink" />}
              {!on && <span aria-hidden className="absolute inset-0 rounded-btn border border-line" />}
              <span className="relative">
                {o.nombre}
                {o.cuenta != null && <span className={`ml-1.5 font-mono text-[0.72em] ${on ? "opacity-70" : "opacity-60"}`}>{o.cuenta}</span>}
              </span>
            </button>
          );
        })}
      </div>
    </LayoutGroup>
  );
}

/**
 * Tarjeta de diseño. Hover (o mantener presionado con el dedo) corta el pastel
 * y revela la foto por dentro; al soltar, rebobina por el mismo camino.
 */
function Tarjeta({ d, indice, onAbrir, sinPrecio }: { d: Diseno; indice: number; onAbrir: () => void; sinPrecio: boolean }) {
  const { negocio } = useSitio();
  const [dentro, setDentro] = useState(false);
  const timer = useRef<number | null>(null);
  const porPresion = useRef(false);
  const inicio = useRef<{ x: number; y: number } | null>(null);
  const cat = negocio.galeria.categorias.find((c) => c.id === d.categoria)?.nombre;
  const cancelar = () => {
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = null;
  };

  return (
    <article className="group">
      <button
        onClick={(e) => {
          if (porPresion.current) {
            e.preventDefault();
            porPresion.current = false;
            return;
          }
          onAbrir();
        }}
        onPointerEnter={(e) => e.pointerType === "mouse" && d.fotoPorDentro && setDentro(true)}
        onPointerLeave={(e) => {
          if (e.pointerType === "mouse") setDentro(false);
        }}
        onPointerDown={(e) => {
          if (e.pointerType === "mouse" || !d.fotoPorDentro) return;
          inicio.current = { x: e.clientX, y: e.clientY };
          timer.current = window.setTimeout(() => {
            porPresion.current = true;
            setDentro(true);
            try {
              if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.(6);
            } catch {}
          }, 320);
        }}
        onPointerMove={(e) => {
          if (!inicio.current) return;
          if (Math.hypot(e.clientX - inicio.current.x, e.clientY - inicio.current.y) > 10) cancelar();
        }}
        onPointerUp={(e) => {
          if (e.pointerType === "mouse") return;
          cancelar();
          inicio.current = null;
          setDentro(false);
        }}
        onPointerCancel={() => {
          cancelar();
          setDentro(false);
        }}
        onContextMenu={(e) => e.preventDefault()}
        className="block w-full text-left"
        aria-label={`${d.nombre}. Ver a pantalla completa`}
      >
        <motion.div layoutId={`diseno-${d.id}`} transition={RESORTE} className="relative overflow-hidden rounded-lg bg-surface">
          <Destapar retraso={(indice % 3) * 0.08}>
            <Foto
              ruta={d.foto}
              alt={d.nombre}
              fill={false}
              width={1200}
              height={1500}
              sizes="(max-width: 768px) 50vw, 30vw"
              className="aspect-[4/5] w-full"
              imgClassName="h-full w-full object-cover transition-transform duration-[1.4s] ease-premium group-hover:scale-[1.03]"
            />
          </Destapar>
          {d.fotoPorDentro && (
            <div
              aria-hidden
              className="absolute inset-0 transition-[clip-path] duration-700 ease-corte"
              style={{ clipPath: dentro ? "inset(0 0 0 0)" : "inset(100% 0 0 0)" }}
            >
              <Foto ruta={d.fotoPorDentro} alt="" width={1200} height={1500} sizes="(max-width: 768px) 50vw, 30vw" className="h-full w-full" imgClassName="h-full w-full object-cover" />
            </div>
          )}
          {d.fotoPorDentro && (
            <>
              {/* El filo del cuchillo: baja con el corte y desaparece al llegar */}
              <motion.span
                aria-hidden
                initial={false}
                animate={{ top: dentro ? "0%" : "100%", opacity: [0, 1, 1, 0] }}
                transition={{ top: { duration: 0.7, ease: CORTE }, opacity: { duration: 0.7, times: [0, 0.08, 0.86, 1] } }}
                className="pointer-events-none absolute inset-x-0 h-[2px] -translate-y-1/2 bg-bg shadow-[0_0_14px_2px_color-mix(in_oklab,var(--c-bg)_70%,transparent)]"
              />
              <span
                aria-hidden
                className={`etiqueta absolute left-3 top-3 rounded-sm bg-bg px-2 py-1 text-ink transition-all duration-500 ease-premium ${
                  dentro ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-1"
                }`}
              >
                Por dentro
              </span>
            </>
          )}
        </motion.div>
        <div className="mt-3 flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="etiqueta">
              {String(indice + 1).padStart(2, "0")} · {cat}
            </p>
            <h3 className="display mt-1.5 text-[1.45rem] md:text-[1.75rem]">{d.nombre}</h3>
          </div>
        </div>
        <div className="mt-1.5 flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5 text-[0.88rem]">
          {!sinPrecio && <PrecioOCotizar monto={precioDiseno(negocio, d)} compacto desde />}
          {d.porciones && <span className="numeros text-[0.8rem] text-muted">{d.porciones} porciones</span>}
        </div>
      </button>
    </article>
  );
}

export function Galeria() {
  const { negocio, store } = useSitio();
  const { galeria } = negocio;
  const [filtro, setFiltro] = useState("todos");
  const cols = useEscritorio() ? 3 : 2;
  const lista = useMemo(
    () => (filtro === "todos" ? galeria.disenos : galeria.disenos.filter((d) => d.categoria === filtro)),
    [filtro, galeria.disenos],
  );
  const opciones = [
    { id: "todos", nombre: "Todos", cuenta: galeria.disenos.length },
    ...galeria.categorias
      .map((c) => ({ ...c, cuenta: galeria.disenos.filter((d) => d.categoria === c.id).length }))
      .filter((c) => c.cuenta > 0),
  ];

  // Columnas escalonadas (no una cuadrícula plana): 2 en móvil, 3 en escritorio.
  const columnas = (n: number) => {
    const cols: { d: Diseno; i: number }[][] = Array.from({ length: n }, () => []);
    lista.forEach((d, i) => cols[i % n].push({ d, i }));
    return cols;
  };
  const abrir = (id: string) => store.getState().abrir({ tipo: "visor", id, lista: lista.map((d) => d.id) });
  // Si ningún diseño tiene precio, repetir "A cotizar" en cada tarjeta es ruido: se dice una vez.
  const sinPrecio = galeria.disenos.every((d) => precioDiseno(negocio, d).tipo === "cotizar");
  const conCorte = galeria.disenos.some((d) => d.fotoPorDentro);

  return (
    <Seccion id="galeria" etiqueta="Galería de pasteles" className="px-5 pb-[var(--s-seccion)] pt-20 md:px-10 md:pt-28">
      <div className="mx-auto max-w-[1440px]">
        <TituloSeccion
          etiqueta={galeria.titulo}
          dato={`${galeria.disenos.length} diseños · ${opciones.length - 1} ocasiones`}
          titulo={negocio.secciones.galeria}
          bajada={galeria.descripcion}
        />
        <div className="mt-8 flex flex-col gap-3 md:flex-row md:items-center md:justify-between md:gap-8">
          <Filtros grupo="galeria" opciones={opciones} valor={filtro} onCambio={setFiltro} />
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[0.8rem] text-muted md:shrink-0 md:justify-end">
            {sinPrecio && <PrecioOCotizar monto={{ tipo: "cotizar" }} />}
            {conCorte && (
              <p>
                <span className="md:hidden">Mantén presionado un pastel para verlo por dentro.</span>
                <span className="hidden md:inline">Pasa el cursor para verlo por dentro.</span>
              </p>
            )}
          </div>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={filtro}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.2 } }}
            transition={{ duration: 0.3 }}
            className="mt-10"
          >
            {lista.length === 0 ? (
              <p className="py-16 text-center text-muted">Todavía no hay diseños en esta categoría.</p>
            ) : (
              <div className={`grid ${cols === 3 ? "grid-cols-3 gap-x-8" : "grid-cols-2 gap-x-3"}`}>
                {columnas(cols).map((col, c) => (
                  <div
                    key={c}
                    className={`flex flex-col ${cols === 3 ? "gap-14" : "gap-8"} ${c === 1 ? (cols === 3 ? "pt-24" : "pt-14") : c === 2 ? "pt-10" : ""}`}
                  >
                    {col.map(({ d, i }) => (
                      <Tarjeta key={d.id} d={d} indice={i} onAbrir={() => abrir(d.id)} sinPrecio={sinPrecio} />
                    ))}
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </Seccion>
  );
}
