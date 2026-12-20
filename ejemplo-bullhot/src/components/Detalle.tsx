"use client";

import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { Producto } from "@/config/tipos";
import { Escena, type EscenaHandle, type Salida } from "./Escena";
import { Opciones } from "./Opciones";
import { Cantidad } from "./Cantidad";
import { IconoAtras } from "./iconos";
import { Rotulo } from "./Rotulo";
import { gsap, prefiereMenosMovimiento, registrarGsap, PINTA_OCULTA, PINTA_VISTA } from "@/lib/anim";
import { useBloquearScroll, useFocoAtrapado } from "@/lib/dialogo";
import { interlineadoTitulo, palabraMasLarga } from "@/lib/texto";
import { formatoDinero, MAX_NOTA, precioUnitario, seleccionInicial, type Linea, type Seleccion } from "@/lib/precio";

registrarGsap();

export type Pedido = { cantidad: number; seleccion: Seleccion; nota: string };

type Props = {
  producto: Producto;
  categoria: string;
  origen: HTMLElement | null;
  linea?: Linea;
  vistaPrevia: boolean;
  salida: Salida | null;
  onCerrar: () => void;
  onCerrado: () => void;
  onConfirmar: (p: Pedido) => void;
};

export function Detalle({ producto, categoria, origen, linea, vistaPrevia, salida, onCerrar, onCerrado, onConfirmar }: Props) {
  const raiz = useRef<HTMLDivElement>(null);
  const fondo = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const info = useRef<HTMLDivElement>(null);
  const titulo = useRef<HTMLDivElement>(null);
  const pie = useRef<HTMLDivElement>(null);
  const boton = useRef<HTMLButtonElement>(null);
  const escena = useRef<EscenaHandle>(null);
  const idBase = useId().replace(/:/g, "");

  const [cantidad, setCantidad] = useState(linea?.cantidad ?? 1);
  const [seleccion, setSeleccion] = useState<Seleccion>(() => linea?.seleccion ?? seleccionInicial(producto));
  const [nota, setNota] = useState(linea?.nota ?? "");
  const [scrollerEl, setScrollerEl] = useState<HTMLElement | null>(null);
  const [columnas, setColumnas] = useState(false);
  const enviando = useRef(false);

  const unitario = precioUnitario(producto, seleccion);
  const total = unitario === null ? null : unitario * cantidad;
  const reducido = useMemo(() => prefiereMenosMovimiento(), []);

  useBloquearScroll(true);
  useFocoAtrapado(raiz, !salida, onCerrar);

  useLayoutEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const ver = () => setColumnas(mq.matches);
    ver();
    mq.addEventListener("change", ver);
    setScrollerEl(scroller.current);
    return () => mq.removeEventListener("change", ver);
  }, []);

  /* entrada del panel */
  useLayoutEffect(() => {
    if (reducido) return;
    const ctx = gsap.context(() => {
      gsap.from(fondo.current, { autoAlpha: 0, duration: 0.45, ease: "suave" });
      gsap.from(pie.current, { yPercent: 130, duration: 0.8, delay: 0.32, ease: "expo.out" });
      gsap.from(info.current!.querySelectorAll("[data-entra]"), {
        y: 28, autoAlpha: 0, duration: 0.8, stagger: 0.06, delay: 0.38, ease: "expo.out",
      });
      if (titulo.current) {
        // El nombre se rotula: primero la letra, de izquierda a derecha; luego sale la sombra.
        gsap.fromTo(
          titulo.current.querySelector("[data-pinta]"),
          { clipPath: PINTA_OCULTA },
          { clipPath: PINTA_VISTA, duration: 0.7, delay: 0.3, ease: "power2.inOut" },
        );
        gsap.fromTo(titulo.current.querySelector("[data-sombra]"), { "--sombra": 0 }, { "--sombra": 1, duration: 0.45, delay: 0.85, ease: "salida" });
      }
    }, raiz);
    return () => ctx.revert();
  }, [reducido]);

  /* salida: el panel se va mientras la escena rebobina */
  useEffect(() => {
    if (!salida) return;
    let vivo = true;
    const panel = reducido
      ? Promise.resolve()
      : new Promise<void>((ok) => {
          const tl = gsap.timeline({ onComplete: () => ok() });
          tl.to(info.current!.querySelectorAll("[data-entra], [data-rotulo]"), { y: 16, autoAlpha: 0, duration: 0.25, stagger: 0.015, ease: "suave" }, 0)
            .to(pie.current, { yPercent: 130, duration: 0.4, ease: "suave" }, 0)
            .to(fondo.current, { autoAlpha: 0, duration: salida.tipo === "carrito" ? 0.45 : 0.6, ease: "suave" }, salida.tipo === "carrito" ? 0.35 : 0.45);
        });
    const esc = escena.current?.salir(salida) ?? Promise.resolve();
    Promise.all([panel, esc]).then(() => vivo && onCerrado());
    return () => {
      vivo = false;
    };
  }, [salida, onCerrado, reducido]);

  const confirmar = () => {
    if (enviando.current || salida) return;
    enviando.current = true;
    const listo = () => onConfirmar({ cantidad, seleccion, nota });
    if (reducido || !boton.current) return listo();
    // "kick": se hunde, rebota y truena; pausa breve para que se vea el golpe.
    const b = boton.current;
    estallido(b);
    gsap.timeline({ onComplete: listo })
      .to(b, { scale: 0.93, duration: 0.08, ease: "power2.out" })
      .to(b, { scale: 1.04, duration: 0.16, ease: "back.out(3)" })
      .to(b, { scale: 1, duration: 0.12, ease: "suave" })
      .to({}, { duration: 0.08 });
  };

  const editando = Boolean(linea);
  const descripcion = producto.descripcion;

  return (
    <div
      ref={raiz}
      role="dialog"
      aria-modal="true"
      aria-labelledby={`${idBase}-titulo`}
      className="fixed inset-0 z-50"
    >
      <div ref={fondo} className="absolute inset-0 bg-fondo">
        <div className="pizarron absolute inset-0" />
      </div>

      <div ref={scroller} className="scroll-fino absolute inset-0 overflow-y-auto overflow-x-hidden">
        <div className="pointer-events-none sticky top-0 z-20 flex items-center justify-between px-3 pt-[max(0.75rem,env(safe-area-inset-top))] lg:px-6">
          <button
            type="button"
            onClick={onCerrar}
            className="boton-fantasma pointer-events-auto !pl-3"
            data-autofoco
          >
            <IconoAtras size={18} />
            <span>Volver al menú</span>
          </button>
          {vistaPrevia && (
            <span className="t-etiqueta pointer-events-auto rounded-[4px] bg-fondo/70 px-3 py-1.5 text-acento backdrop-blur">
              Vista previa
            </span>
          )}
        </div>

        <div className={columnas ? "-mt-16 grid min-h-svh grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]" : "-mt-14"}>
          <section
            className={columnas ? "sticky top-0 h-svh pt-20 pb-8" : "h-[70svh] min-h-[440px] pt-14"}
            aria-label="Vista desarmada"
          >
            <Escena
              ref={escena}
              producto={producto}
              origen={origen}
              scroller={columnas ? null : scrollerEl}
              vistaPrevia={vistaPrevia}
            />
          </section>

          <div ref={info} className={columnas ? "flex flex-col justify-center py-[16svh] pr-12 pl-4" : "relative px-5 pt-2 pb-40"}>
            <div className="mx-auto w-full max-w-[520px] [container-type:inline-size]">
              <p data-entra className="t-etiqueta mb-3 text-acento-2">{categoria}</p>
              <Rotulo
                as="h2"
                ref={titulo}
                id={`${idBase}-titulo`}
                texto={producto.nombre}
                className="leading-[0.88]"
                style={{
                  // La palabra más larga cabe en una línea; los nombres con guion pueden bajar después del guion.
                  fontSize: `min(6.5rem, 11svh, calc(94cqi / ${(palabraMasLarga(producto.nombre) * 0.47).toFixed(2)}))`,
                  lineHeight: interlineadoTitulo(producto.nombre),
                }}
              />
              <p data-entra className="mt-5 font-[family-name:var(--font-display)] text-[2.6rem] leading-none tracking-[0.01em] text-tinta num">
                {/* Con tamaños, el precio cambia según el que esté elegido. */}
                {unitario === null ? (
                  <span className="font-sans text-xl font-semibold tracking-normal text-tenue">Precio por confirmar</span>
                ) : (
                  formatoDinero(unitario)
                )}
              </p>

              <div data-entra className="mt-5 space-y-2 text-[1.02rem] leading-relaxed text-tenue">
                {descripcion ? (
                  <p>{descripcion}</p>
                ) : vistaPrevia ? (
                  <p className="rounded-[4px] border border-dashed border-linea px-3.5 py-2.5 text-sm text-apagado">
                    Aquí va la descripción tal cual viene en el menú impreso (pendiente).
                  </p>
                ) : null}
                {producto.incluye?.length ? (
                  <p>
                    <span className="text-tinta">Incluye {producto.incluye.join(", ")}.</span>{" "}
                    <span className="t-remate text-[1.12rem] text-tenue">
                      En la foto desarmada no salen, pero sí vienen.
                    </span>
                  </p>
                ) : null}
              </div>

              {producto.opciones?.length ? (
                <div data-entra className="mt-9">
                  <Opciones
                    grupos={producto.opciones}
                    seleccion={seleccion}
                    onCambio={setSeleccion}
                    vistaPrevia={vistaPrevia}
                    idBase={idBase}
                  />
                </div>
              ) : null}

              <div data-entra className="mt-8">
                <label htmlFor={`${idBase}-nota`} className="mb-3 flex items-baseline justify-between">
                  <span className="t-etiqueta text-tenue">¿Algo especial?</span>
                  <span className="text-xs text-apagado num">{nota.length}/{MAX_NOTA}</span>
                </label>
                <textarea
                  id={`${idBase}-nota`}
                  value={nota}
                  maxLength={MAX_NOTA}
                  rows={2}
                  onChange={(e) => setNota(e.target.value)}
                  placeholder="Lo que quieras quitar o cambiar…"
                  className="campo resize-none"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div
        ref={pie}
        className="absolute inset-x-0 bottom-0 z-30 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-6 lg:right-0 lg:left-auto lg:w-[min(46vw,640px)] lg:px-10 lg:pb-8"
        style={{ background: "linear-gradient(to top, var(--color-fondo) 62%, transparent)" }}
      >
        {/* En cel el contador se angosta: "Agregar al pedido" y su total deben caber enteros. */}
        <div className="mx-auto flex max-w-[520px] items-center gap-2 max-sm:[&_[role=group]_button]:w-10 sm:gap-3">
          <Cantidad valor={cantidad} onCambio={setCantidad} etiqueta={`Cantidad de ${producto.nombre}`} />
          <button
            ref={boton}
            type="button"
            onClick={confirmar}
            className={`boton-primario relative flex-1 !gap-2 !px-3 text-[0.94rem] tracking-normal whitespace-nowrap sm:!px-5 sm:text-[1.02rem] ${total === null ? "" : "justify-between"}`}
          >
            <span>{editando ? "Guardar cambios" : "Agregar al pedido"}</span>
            {total !== null && <span>{formatoDinero(total)}</span>}
          </button>
        </div>
      </div>
    </div>
  );
}

/** Chispas que salen del botón al presionarlo. */
function estallido(boton: HTMLElement) {
  const r = boton.getBoundingClientRect();
  const capa = document.createElement("div");
  capa.style.cssText = `position:fixed;left:${r.left + r.width / 2}px;top:${r.top + r.height / 2}px;z-index:80;pointer-events:none`;
  document.body.appendChild(capa);
  const colores = ["var(--color-acento)", "var(--color-acento-2)", "var(--color-trazo)", "var(--color-tinta)"];
  const n = 14;
  for (let i = 0; i < n; i++) {
    const p = document.createElement("span");
    const t = 4 + Math.random() * 5;
    p.style.cssText = `position:absolute;width:${t}px;height:${t}px;border-radius:2px;background:${colores[i % 4]};left:0;top:0`;
    capa.appendChild(p);
    const ang = (i / n) * Math.PI * 2 + Math.random() * 0.4;
    const dist = r.width * 0.32 + Math.random() * 60;
    gsap.fromTo(
      p,
      { x: 0, y: 0, scale: 1, rotation: 0 },
      {
        x: Math.cos(ang) * dist,
        y: Math.sin(ang) * dist * 0.6 - 20,
        rotation: Math.random() * 300,
        scale: 0,
        duration: 0.6 + Math.random() * 0.3,
        ease: "expo.out",
      },
    );
  }
  setTimeout(() => capa.remove(), 1000);
}
