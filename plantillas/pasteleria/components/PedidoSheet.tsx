"use client";

import { useState } from "react";
import { AnimatePresence, motion, useDragControls } from "motion/react";
import { usePedido, useSitio } from "./Proveedor";
import { Checkout, useMensaje } from "./Checkout";
import { Contador } from "./Vitrina";
import { Dialogo } from "./ui/Dialogo";
import { EASE, Foto, PrecioOCotizar } from "./ui/base";
import { useEscritorio } from "./ui/useMedia";
import { useCuentaPedido } from "./Navegacion";
import { IcoAtras, IcoBasura, IcoBolsa, IcoCerrar, IcoFlecha, IcoLapiz, IcoPastel } from "./ui/Iconos";
import { PASOS, dinero, precioPastel, resolverPastel } from "@/lib/pedido";

export function PedidoSheet() {
  const overlay = usePedido((s) => s.overlay);
  return <AnimatePresence>{overlay?.tipo === "pedido" && <Hoja key="hoja" />}</AnimatePresence>;
}

function Hoja() {
  const { negocio, store, reducido } = useSitio();
  const escritorio = useEscritorio();
  const s = usePedido((x) => x);
  const [vista, setVista] = useState<"lista" | "datos">("lista");
  const { lineas, total } = useMensaje();
  const arrastre = useDragControls();
  const cerrar = () => store.getState().cerrar();
  const vacio = !s.pastelEnPedido && lineas.length === 0;
  const r = resolverPastel(negocio, s.pastel);
  const pastelAMedias = !s.pastelEnPedido && s.pasoMax > 0;
  const piezas = useCuentaPedido();

  const abrirPastel = (paso: number) => {
    store.getState().irAPaso(paso);
    store.getState().abrir({ tipo: "pastel" });
  };

  const desde = escritorio ? { x: "100%" } : { y: "100%" };
  const hacia = escritorio ? { x: 0 } : { y: 0 };

  return (
    <Dialogo etiqueta="Tu pedido" onCerrar={cerrar} className="fixed inset-0 z-50">
      <motion.button
        aria-label="Cerrar pedido"
        tabIndex={-1}
        onClick={cerrar}
        className="absolute inset-0 cursor-default bg-scrim/50 backdrop-blur-[2px]"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.4 }}
      />
      <motion.div
        initial={reducido ? false : desde}
        animate={hacia}
        exit={desde}
        transition={{ duration: 0.6, ease: EASE }}
        drag={escritorio ? false : "y"}
        dragListener={false}
        dragControls={arrastre}
        dragConstraints={{ top: 0, bottom: 0 }}
        dragElastic={{ top: 0, bottom: 0.6 }}
        onDragEnd={(_, i) => {
          if (i.offset.y > 120 || i.velocity.y > 600) cerrar();
        }}
        className="perforado absolute inset-x-0 bottom-0 flex h-[92svh] flex-col overflow-hidden bg-bg shadow-2 md:inset-y-0 md:left-auto md:right-0 md:h-full md:w-[480px] md:[-webkit-mask:none] md:[mask:none]"
      >
        {/* Asa para arrastrar (móvil) */}
        <div onPointerDown={(e) => arrastre.start(e)} className="flex shrink-0 cursor-grab touch-none justify-center pb-1 pt-4 md:hidden">
          <span className="h-1.5 w-11 rounded-full bg-line" />
        </div>

        <header className="flex shrink-0 items-center gap-2 px-4 pb-3 md:px-6 md:pt-5">
          {vista === "datos" ? (
            <button onClick={() => setVista("lista")} aria-label="Volver al pedido" className="grid size-11 place-items-center rounded-btn hover:bg-surface transition-colors">
              <IcoAtras size={19} />
            </button>
          ) : (
            <span className="grid size-11 place-items-center">
              <IcoBolsa size={21} />
            </span>
          )}
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={vista} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.25 }} className="flex-1">
              <h2 className="display text-[1.75rem]">{vista === "lista" ? "Tu pedido" : "Datos y envío"}</h2>
              <p className="etiqueta mt-1">
                Nota de pedido{piezas > 0 && ` · ${piezas} ${piezas === 1 ? "pieza" : "piezas"}`}
              </p>
            </motion.div>
          </AnimatePresence>
          <button onClick={cerrar} aria-label="Cerrar" className="grid size-11 place-items-center rounded-btn hover:bg-surface transition-colors">
            <IcoCerrar size={20} />
          </button>
        </header>

        <div data-lenis-prevent className="relative min-h-0 flex-1 overflow-y-auto overscroll-contain">
          <AnimatePresence mode="wait" initial={false}>
            {vista === "lista" ? (
              <motion.div key="lista" initial={{ opacity: 0, x: -24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.35, ease: EASE }} className="px-5 pb-6 md:px-8">
                {s.ultimoFolio && !vacio && (
                  <div className="mb-4 flex items-center gap-3 rounded-md bg-surface p-3 text-[0.82rem]">
                    <span className="flex-1">
                      Ya enviaste este pedido (folio <strong className="numeros">{s.ultimoFolio}</strong>).
                    </span>
                    <button onClick={() => store.getState().vaciar()} className="font-semibold text-brand-ink underline-offset-4 hover:underline">
                      Empezar otro
                    </button>
                  </div>
                )}

                {vacio ? (
                  <div className="flex flex-col items-center py-12 text-center">
                    <span aria-hidden className="perforado grid h-28 w-24 rotate-[-3deg] place-items-center bg-surface shadow-1">
                      <span className="etiqueta">Nº —</span>
                    </span>
                    <p className="display mt-7 text-[1.9rem]">La nota está en blanco.</p>
                    <p className="mt-2 max-w-[18rem] text-[0.95rem] text-muted">Arma un pastel a tu gusto o agrega algo de la vitrina.</p>
                    {pastelAMedias && (
                      <button onClick={() => abrirPastel(s.paso)} className="mt-6 inline-flex h-12 items-center gap-2 rounded-btn bg-brand px-6 font-semibold text-on-brand">
                        Terminar mi pastel <span className="text-[0.8em] opacity-80">(paso {Math.min(s.paso + 1, PASOS.length)} de {PASOS.length})</span>
                      </button>
                    )}
                    <div className="mt-3 flex gap-2">
                      {!pastelAMedias && (
                        <button onClick={() => abrirPastel(0)} className="inline-flex h-12 items-center rounded-btn bg-brand px-6 font-semibold text-on-brand">
                          Arma tu pastel
                        </button>
                      )}
                      <button
                        onClick={() => {
                          cerrar();
                          window.setTimeout(() => document.getElementById("vitrina")?.scrollIntoView({ behavior: "smooth" }), 400);
                        }}
                        className="inline-flex h-12 items-center rounded-btn border border-line px-6 font-semibold hover:bg-surface transition-colors"
                      >
                        Ver vitrina
                      </button>
                    </div>
                  </div>
                ) : (
                  <ul className="divide-y divide-line">
                    {s.pastelEnPedido && (
                      <li className="py-4">
                        <div className="flex gap-4">
                          <span className="grid size-14 shrink-0 place-items-center rounded-md bg-brand-soft text-brand-ink">
                            <IcoPastel size={26} />
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="flex items-baseline gap-2">
                              <span className="font-semibold">Pastel por encargo</span>
                              <span aria-hidden className="guia" />
                              <PrecioOCotizar monto={precioPastel(negocio, s.pastel)} compacto className="shrink-0 font-semibold" />
                            </p>
                            <p className="mt-0.5 text-[0.82rem] leading-snug text-muted">
                              {[r.tamano && `${r.tamano.porciones} porciones`, r.pisos?.nombre, r.pan?.nombre, r.relleno?.nombre, r.cobertura?.nombre, r.disenoGaleria?.nombre ?? (s.pastel.diseno?.tipo === "propio" ? "Diseño propio" : undefined)]
                                .filter(Boolean)
                                .join(" · ")}
                            </p>
                            {!s.pastel.sinTexto && s.pastel.texto && <p className="mt-1 remate text-[0.95rem]">“{s.pastel.texto}”</p>}
                            <div className="mt-2.5 flex items-center gap-4">
                              <button onClick={() => abrirPastel(0)} className="inline-flex items-center gap-1.5 text-[0.82rem] font-semibold text-brand-ink">
                                <IcoLapiz size={15} /> Editar
                              </button>
                              <button onClick={() => store.getState().incluirPastel(false)} className="inline-flex items-center gap-1.5 text-[0.82rem] font-semibold text-muted hover:text-ink">
                                <IcoBasura size={15} /> Quitar
                              </button>
                            </div>
                          </div>
                        </div>
                      </li>
                    )}
                    {pastelAMedias && (
                      <li className="py-4">
                        <button onClick={() => abrirPastel(s.paso)} className="flex w-full items-center gap-3 rounded-md border border-dashed border-line p-3 text-left text-[0.85rem] hover:bg-surface transition-colors">
                          <IcoPastel size={20} className="text-brand-ink" />
                          <span className="flex-1">
                            Tienes un pastel a medias. <strong>Terminarlo</strong>
                          </span>
                          <IcoFlecha size={16} />
                        </button>
                      </li>
                    )}
                    <AnimatePresence initial={false}>
                      {lineas.map((l) => (
                        <motion.li
                          key={l.key}
                          layout
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.35, ease: EASE }}
                          className="overflow-hidden"
                        >
                          <div className="flex gap-4 py-4">
                            <Foto ruta={l.producto.foto} alt="" fill sizes="64px" className="relative size-14 shrink-0 rounded-md bg-surface" imgClassName="object-contain p-1" />
                            <div className="min-w-0 flex-1">
                              <p className="flex items-baseline gap-2">
                                <span className="min-w-0 truncate font-semibold">{l.producto.nombre}</span>
                                <span aria-hidden className="guia" />
                                <PrecioOCotizar
                                  monto={l.unitario != null ? { tipo: "precio", valor: l.unitario * l.cantidad, parcial: false } : { tipo: "cotizar" }}
                                  compacto
                                  className="shrink-0 font-semibold"
                                />
                              </p>
                              <div className="mt-2 flex items-center justify-between gap-3">
                                <p className="etiqueta">
                                  {l.presentacion?.nombre ?? l.producto.unidad}
                                  {l.unitario != null && <span className="numeros"> · {dinero(l.unitario)} c/u</span>}
                                </p>
                                <Contador
                                  nombre={l.producto.nombre}
                                  cantidad={l.cantidad}
                                  onSumar={() => store.getState().sumarVitrina(l.key, 1)}
                                  onRestar={() => store.getState().sumarVitrina(l.key, -1)}
                                />
                              </div>
                            </div>
                          </div>
                        </motion.li>
                      ))}
                    </AnimatePresence>
                  </ul>
                )}
              </motion.div>
            ) : (
              <motion.div key="datos" initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 24 }} transition={{ duration: 0.35, ease: EASE }} className="px-5 pt-2 md:px-8">
                <Checkout onEditar={s.pastelEnPedido ? abrirPastel : undefined} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {vista === "lista" && !vacio && (
          <footer className="shrink-0 px-5 pb-[max(16px,env(safe-area-inset-bottom))] md:px-8">
            <div className="mb-4 flex items-baseline justify-between border-t-[3px] border-double border-line pt-4">
              <span className="etiqueta">{total.tipo === "precio" ? "Subtotal estimado" : "Total"}</span>
              <PrecioOCotizar monto={total} className="text-[1.6rem] font-semibold tracking-tight" />
            </div>
            <button
              onClick={() => setVista("datos")}
              className="group inline-flex h-14 w-full items-center justify-center gap-2.5 rounded-btn bg-ink font-semibold text-bg transition-transform duration-300 ease-premium active:scale-[0.98]"
            >
              Continuar
              <IcoFlecha size={18} className="transition-transform duration-500 ease-premium group-hover:translate-x-1" />
            </button>
          </footer>
        )}
      </motion.div>
    </Dialogo>
  );
}
