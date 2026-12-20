"use client";

import { AnimatePresence, motion, useAnimate, useDragControls, useReducedMotion } from "motion/react";
import { forwardRef, useEffect, useId, useMemo, useRef } from "react";
import { negocio } from "@/config/menu";
import { buscarProducto } from "@/lib/catalogo";
import { fotoDe } from "@/lib/fotos";
import { useCargaLista } from "@/lib/precarga";
import { azar, semillaDe } from "@/lib/trazo";
import { useCarrito } from "@/lib/carrito";
import { useBloquearScroll, useFocoAtrapado } from "@/lib/dialogo";
import { formatoDinero, precioUnitario, resumenOpciones, totales, type Linea } from "@/lib/precio";
import { construirMensaje, enlaceWhatsApp } from "@/lib/whatsapp";
import { Cantidad } from "./Cantidad";
import { Foto } from "./Foto";
import { Vidrio } from "./Vidrio";
import { IconoBasura, IconoBolsa, IconoCerrar, IconoLapiz, IconoWhatsApp } from "./iconos";

const resorte = { type: "spring", stiffness: 380, damping: 36 } as const;

/* ───────────────────────── botón flotante ───────────────────────── */

/** Resorte casi crítico (ζ ≈ 0.9): llega sin rebote visible. */
const gota = { type: "spring", stiffness: 320, damping: 32 } as const;

type BotonProps = { onAbrir: () => void; golpe: number; oculto: boolean };

/**
 * La pastilla del pedido: vidrio líquido, chica y al centro. Lleva lo que ya pediste (las fotos
 * de los últimos platillos, una encima de otra, como en la charola), el texto y el total.
 *  - Se forma: sale como gota y se estira a pastilla.
 *  - Recibe: cuando un platillo cae en ella (`golpe`), tiembla como líquido y el total rueda.
 *  - Se abre: con el mouse encima (o al apretarla con el dedo) la pila se abre en abanico; la luz
 *    del canto y el reflejo siguen al cursor.
 */
export const CarritoBoton = forwardRef<HTMLSpanElement, BotonProps>(function CarritoBoton({ onAbrir, golpe, oculto }, ref) {
  const lineas = useCarrito((s) => s.lineas);
  const t = useMemo(() => totales(lineas, buscarProducto), [lineas]);
  // Los últimos tres platillos distintos, el más nuevo enfrente.
  const pila = useMemo(() => {
    const vistos: string[] = [];
    for (let i = lineas.length - 1; i >= 0 && vistos.length < 3; i--) {
      if (!vistos.includes(lineas[i].productoId)) vistos.push(lineas[i].productoId);
    }
    return vistos;
  }, [lineas]);
  const total = t.total === null ? "Por confirmar" : formatoDinero(t.total);
  // En la primera visita entra después del preloader, junto con lo demás.
  const lista = useCargaLista();
  const visible = t.piezas > 0 && !oculto && lista;

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 flex justify-center px-4 pb-[max(0.9rem,env(safe-area-inset-bottom))] lg:pb-6">
      <AnimatePresence>
        {visible && (
          <Pastilla key="pastilla" ref={ref} pila={pila} piezas={t.piezas} total={total} golpe={golpe} onAbrir={onAbrir} />
        )}
      </AnimatePresence>
    </div>
  );
});

type PastillaProps = { pila: string[]; piezas: number; total: string; golpe: number; onAbrir: () => void };

const Pastilla = forwardRef<HTMLSpanElement, PastillaProps>(function Pastilla({ pila, piezas, total, golpe, onAbrir }, ref) {
  const [cuerpo, animar] = useAnimate();
  const boton = useRef<HTMLButtonElement>(null);
  const quieta = useReducedMotion();
  // Solo tiembla con golpes nuevos: al volver a aparecer (p. ej. al cerrar el pedido) no.
  const visto = useRef(golpe);

  // Cae un platillo: el vidrio se aplasta y rebota como líquido, y la foto de enfrente brinca.
  useEffect(() => {
    if (golpe === visto.current || !cuerpo.current || quieta) return;
    visto.current = golpe;
    animar(cuerpo.current, { scaleX: [1, 1.07, 0.97, 1.012, 1], scaleY: [1, 0.88, 1.05, 0.994, 1] }, { duration: 0.7, ease: "easeOut" });
    animar("[data-frente]", { scale: [1, 1.28, 0.94, 1], rotate: [0, -10, 4, 0] }, { duration: 0.6, ease: "easeOut" });
  }, [golpe, animar, cuerpo, quieta]);

  // La luz sigue al cursor: el filo del canto apunta hacia él y el reflejo se pone debajo.
  // El ángulo se lleva continuo (siempre por el camino corto), si no la luz daría una vuelta
  // entera al cruzar de 270° a -90°.
  const luz = useRef(125);
  const girarA = (ang: number) => {
    luz.current += ((((ang - luz.current) % 360) + 540) % 360) - 180;
    boton.current?.style.setProperty("--luz", `${luz.current}deg`);
  };
  const mover = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse" || !boton.current) return;
    const r = boton.current.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    const st = boton.current.style;
    st.setProperty("--mx", `${x}px`);
    st.setProperty("--my", `${y}px`);
    st.setProperty("--brillo", "1");
    girarA((Math.atan2(y - r.height / 2, x - r.width / 2) * 180) / Math.PI + 90);
  };
  const salir = () => {
    girarA(125);
    boton.current?.style.setProperty("--brillo", "0");
  };

  const etiqueta = `Ver mi pedido: ${piezas} ${piezas === 1 ? "pieza" : "piezas"}, ${total}`;

  return (
    <motion.button
      ref={boton}
      type="button"
      data-foco-respaldo
      onClick={onAbrir}
      onPointerMove={mover}
      onPointerLeave={salir}
      aria-label={etiqueta}
      initial={{ y: 70, scale: 0.5 }}
      animate={{ y: 0, scale: 1 }}
      exit={{ y: 80, scale: 0.6, transition: { ...gota, delay: 0.12 } }}
      whileHover="abierta"
      whileTap="apretada"
      variants={{ abierta: { y: -3 }, apretada: { scale: 0.95 } }}
      transition={gota}
      className="pastilla pointer-events-auto relative rounded-full"
    >
      <span
        ref={cuerpo}
        className="relative flex h-[3.25rem] items-center rounded-full pr-5 pl-1.5 shadow-[0_16px_32px_-14px_rgba(0,0,0,0.85),0_3px_10px_rgba(0,0,0,0.35)]"
      >
        <Vidrio />
        <Pila ids={pila} piezas={piezas} destino={ref} />
        {/* Se estira: el texto sale de la gota. */}
        <motion.span
          aria-hidden
          initial={quieta ? false : { width: 0, opacity: 0 }}
          animate={{ width: "auto", opacity: 1 }}
          exit={{ width: 0, opacity: 0, transition: { duration: 0.18, ease: [0.65, 0, 0.35, 1] } }}
          transition={{ width: { delay: 0.16, duration: 0.55, ease: [0.22, 1, 0.36, 1] }, opacity: { delay: 0.26, duration: 0.3 } }}
          className="relative flex items-center overflow-hidden whitespace-nowrap"
        >
          <span className="pl-3 text-[0.95rem] font-semibold text-tinta [text-shadow:0_1px_2px_rgb(0_0_0/0.5)]">Ver mi pedido</span>
          <span className="mx-3 h-4 w-px bg-tinta/20" />
          <Rueda texto={total} />
        </motion.span>
      </span>
    </motion.button>
  );
});

/** Las fotos de lo que llevas, encimadas. Cada una tiene su ladeo (semilla: el platillo). */
function Pila({ ids, piezas, destino }: { ids: string[]; piezas: number; destino: React.Ref<HTMLSpanElement> }) {
  return (
    <span aria-hidden className="relative flex h-10 items-center">
      {/* Aquí aterriza la foto cuando agregas algo: el lugar de enfrente. */}
      <span ref={destino} className="pointer-events-none absolute top-1/2 left-0 h-9 w-10 -translate-y-1/2" />
      <AnimatePresence initial={false}>
        {ids.map((id, i) => {
          const p = buscarProducto(id);
          const v = fotoDe(p?.foto)?.armada.variantes[0];
          const rnd = azar(semillaDe(id));
          const ladeo = rnd() * 16 - 8;
          return (
            <motion.span
              key={id}
              layout
              custom={i}
              initial={{ scale: 0.3, opacity: 0 }}
              animate={{ scale: 1, opacity: 1, x: 0, rotate: ladeo }}
              exit={{ scale: 0.3, opacity: 0 }}
              variants={{
                abierta: { x: i * 9, rotate: ladeo * 1.7, y: i % 2 ? 1 : -1 },
                apretada: { x: i * 9, rotate: ladeo * 1.7 },
              }}
              transition={gota}
              className="relative grid h-9 w-10 shrink-0 place-items-center [&+&]:-ml-5"
              style={{ zIndex: 3 - i }}
            >
              {/* Capa aparte para el brinco: así no le quita su ladeo. */}
              <span data-frente={i === 0 ? "" : undefined} className="grid place-items-center">
                {v ? (
                  <picture>
                    <source type="image/avif" srcSet={v.avif} />
                    <img src={v.webp} alt="" draggable={false} className="max-h-9 w-10 object-contain drop-shadow-[0_3px_4px_rgba(0,0,0,0.55)]" />
                  </picture>
                ) : (
                  <IconoBolsa size={18} className="text-acento" />
                )}
              </span>
            </motion.span>
          );
        })}
      </AnimatePresence>
      <motion.span
        key={piezas}
        initial={{ scale: 0.4 }}
        animate={{ scale: 1 }}
        transition={{ type: "spring", stiffness: 600, damping: 22 }}
        className="absolute -top-1 left-[1.85rem] z-10 grid h-[1.15rem] min-w-[1.15rem] place-items-center rounded-full bg-trazo px-1 text-[10.5px] leading-none font-bold text-tinta num"
      >
        {piezas}
      </motion.span>
    </span>
  );
}

/** El total rueda como contador: sube si aumenta, baja si disminuye. */
function Rueda({ texto }: { texto: string }) {
  const valor = Number(texto.replace(/[^\d.]/g, "")) || 0;
  const previo = useRef(valor);
  const dir = valor >= previo.current ? 1 : -1;
  useEffect(() => {
    previo.current = valor;
  }, [valor]);
  return (
    <span className="relative inline-flex overflow-hidden py-1 font-[family-name:var(--font-display)] text-[1.2rem] leading-none tracking-[0.01em] text-acento num [text-shadow:0_1px_2px_rgb(0_0_0/0.55),0_0_10px_rgb(0_0_0/0.35)]">
      <AnimatePresence mode="popLayout" initial={false} custom={dir}>
        <motion.span
          key={texto}
          custom={dir}
          variants={{
            entra: (d: number) => ({ y: `${d * 90}%`, opacity: 0, filter: "blur(3px)" }),
            quieta: { y: "0%", opacity: 1, filter: "blur(0px)" },
            sale: (d: number) => ({ y: `${d * -90}%`, opacity: 0, filter: "blur(3px)" }),
          }}
          initial="entra"
          animate="quieta"
          exit="sale"
          transition={{ type: "spring", stiffness: 420, damping: 38 }}
          className="inline-block"
        >
          {texto}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

/* ───────────────────────── panel ───────────────────────── */

type PanelProps = {
  abierto: boolean;
  vistaPrevia: boolean;
  onCerrar: () => void;
  onEditar: (l: Linea, origen: HTMLElement | null) => void;
  onQuitar: (l: Linea, indice: number) => void;
  onSeguir: () => void;
};

export function CarritoPanel(props: PanelProps) {
  return <AnimatePresence>{props.abierto && <Panel key="panel" {...props} />}</AnimatePresence>;
}

function Panel({ vistaPrevia, onCerrar, onEditar, onQuitar, onSeguir }: PanelProps) {
  const raiz = useRef<HTMLDivElement>(null);
  const titulo = useId();
  const arrastre = useDragControls();
  const { lineas, nombre, comentarios, enviadoEn, setNombre, setComentarios, cambiarCantidad, quitar, vaciar, marcarEnviado } =
    useCarrito();
  const t = useMemo(() => totales(lineas, buscarProducto), [lineas]);
  const mensaje = useMemo(
    () => construirMensaje({ negocio: negocio.nombre, lineas, buscar: buscarProducto, nombre, comentarios, vistaPrevia }),
    [lineas, nombre, comentarios, vistaPrevia],
  );
  const enlace = enlaceWhatsApp(negocio.whatsapp, mensaje);
  const fotos = useRef(new Map<string, HTMLElement | null>());

  useBloquearScroll(true);
  useFocoAtrapado(raiz, true, onCerrar);

  return (
    <div ref={raiz} className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-labelledby={titulo}>
      <motion.div
        className="absolute inset-0 bg-black/60 backdrop-blur-[3px]"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.3 }}
        onClick={onCerrar}
      />
      <motion.section
        className="absolute inset-x-0 bottom-0 flex max-h-[92svh] flex-col rounded-t-[12px] border border-linea bg-fondo-2 shadow-2xl md:inset-y-3 md:right-3 md:left-auto md:max-h-none md:w-[440px] md:rounded-[12px]"
        initial={{ y: "100%" }}
        animate={{ y: 0 }}
        exit={{ y: "100%" }}
        transition={resorte}
        drag="y"
        dragListener={false}
        dragControls={arrastre}
        dragConstraints={{ top: 0, bottom: 0 }}
        dragElastic={{ top: 0, bottom: 0.7 }}
        onDragEnd={(_, i) => {
          if (i.offset.y > 120 || i.velocity.y > 650) onCerrar();
        }}
      >
        <div
          className="flex cursor-grab touch-none justify-center pt-3 pb-1 active:cursor-grabbing md:hidden"
          onPointerDown={(e) => arrastre.start(e)}
          aria-hidden
        >
          <span className="h-1.5 w-11 rounded-full bg-linea" />
        </div>
        <header className="flex items-center justify-between px-5 pt-2 pb-3 md:pt-5">
          <h2 id={titulo} className="t-display text-[2.4rem] text-tinta">
            Tu pedido
          </h2>
          <button type="button" onClick={onCerrar} aria-label="Cerrar pedido" className="grid h-11 w-11 place-items-center rounded-[4px] border border-linea text-tinta hover:border-tenue" data-autofoco>
            <IconoCerrar size={18} />
          </button>
        </header>

        <div className="scroll-fino min-h-0 flex-1 overflow-y-auto px-5 pb-4">
          <AnimatePresence initial={false}>
            {enviadoEn && lineas.length > 0 && (
              <motion.div
                key="enviado"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden"
              >
                <div className="mb-4 rounded-[4px] border border-whatsapp/40 bg-whatsapp/10 p-4">
                  <p className="font-semibold text-tinta">¿Ya mandaste tu pedido por WhatsApp?</p>
                  <p className="mt-1 text-sm text-tenue">Si ya le diste enviar, vaciamos el carrito para el siguiente antojo.</p>
                  <div className="mt-3 flex gap-2">
                    <button type="button" onClick={() => { vaciar(); onCerrar(); }} className="boton-primario !min-h-11 !bg-whatsapp !px-4 text-sm">
                      Sí, ya lo mandé
                    </button>
                    <button type="button" onClick={() => marcarEnviado(null)} className="boton-fantasma !min-h-11 text-sm">
                      Todavía no
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {lineas.length === 0 ? (
            <div className="grid place-items-center py-14 text-center">
              <p className="t-display text-3xl text-tinta">Está vacío</p>
              <p className="t-remate mt-2 text-xl text-tenue">y el bulldog sigue esperando.</p>
              <button type="button" onClick={onSeguir} className="boton-primario mt-6">
                Ver el menú
              </button>
            </div>
          ) : (
            <ul className="flex flex-col">
              <AnimatePresence initial={false}>
                {lineas.map((l, indice) => {
                  const p = buscarProducto(l.productoId);
                  if (!p) return null;
                  const u = precioUnitario(p, l.seleccion);
                  return (
                    <motion.li
                      key={l.id}
                      layout
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0, transition: { duration: 0.28 } }}
                      transition={resorte}
                      className="overflow-hidden"
                    >
                      <div className="flex gap-3 border-b border-linea/70 py-4">
                        <Foto
                          ref={(el) => {
                            fotos.current.set(l.id, el);
                          }}
                          nombre={p.foto}
                          alt=""
                          sizes="96px"
                          className="w-[88px] shrink-0 self-start"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-2">
                            <h3 className="t-display text-[1.45rem] leading-none text-tinta">{p.nombre}</h3>
                            <span className="shrink-0 font-bold text-acento">
                              {u === null ? <span className="text-xs font-semibold text-apagado">Por confirmar</span> : formatoDinero(u * l.cantidad)}
                            </span>
                          </div>
                          <ul className="mt-1.5 space-y-0.5 text-[0.84rem] text-tenue">
                            {resumenOpciones(p, l.seleccion).map((o) => (
                              <li key={o}>{o}</li>
                            ))}
                            {l.nota && <li className="t-remate text-[0.98rem] text-tinta/90">“{l.nota}”</li>}
                          </ul>
                          <div className="mt-3 flex items-center gap-1.5">
                            <Cantidad chico valor={l.cantidad} onCambio={(n) => cambiarCantidad(l.id, n)} etiqueta={`Cantidad de ${p.nombre}`} />
                            <button
                              type="button"
                              onClick={() => onEditar(l, fotos.current.get(l.id) ?? null)}
                              className="ml-auto grid h-10 w-10 place-items-center rounded-[4px] text-tenue hover:bg-fondo-3 hover:text-tinta"
                              aria-label={`Editar ${p.nombre}`}
                            >
                              <IconoLapiz size={17} />
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                const r = quitar(l.id);
                                if (r) onQuitar(r.linea, r.indice);
                              }}
                              className="grid h-10 w-10 place-items-center rounded-[4px] text-tenue hover:bg-fondo-3 hover:text-trazo"
                              aria-label={`Quitar ${p.nombre}`}
                            >
                              <IconoBasura size={17} />
                            </button>
                          </div>
                        </div>
                      </div>
                    </motion.li>
                  );
                })}
              </AnimatePresence>
            </ul>
          )}

          {lineas.length > 0 && (
            <div className="mt-5 space-y-4">
              <div>
                <label htmlFor="bh-nombre" className="t-etiqueta mb-2 block text-tenue">¿A nombre de quién?</label>
                <input
                  id="bh-nombre"
                  className="campo"
                  value={nombre}
                  autoComplete="given-name"
                  onChange={(e) => setNombre(e.target.value)}
                  placeholder="Tu nombre (opcional)"
                />
              </div>
              <div>
                <label htmlFor="bh-comentarios" className="t-etiqueta mb-2 block text-tenue">Comentarios</label>
                <textarea
                  id="bh-comentarios"
                  className="campo resize-none"
                  rows={3}
                  value={comentarios}
                  onChange={(e) => setComentarios(e.target.value)}
                  placeholder="¿Y de tomar? Pregunta por las bebidas disponibles, o lo que quieras decirle a Bull Hot (opcional)"
                />
              </div>
              <details className="group rounded-[4px] border border-linea px-4 py-3 text-sm">
                <summary className="cursor-pointer list-none font-semibold text-tenue marker:hidden group-open:text-tinta">
                  Ver cómo llega el mensaje
                </summary>
                <pre className="mt-3 font-sans text-[0.84rem] leading-relaxed whitespace-pre-wrap text-tenue">{mensaje}</pre>
              </details>
            </div>
          )}
        </div>

        {lineas.length > 0 && (
          <footer className="border-t border-linea px-5 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
            <div className="mb-3 flex items-baseline justify-between">
              <span className="text-tenue">
                Total · <span className="num">{t.piezas}</span> {t.piezas === 1 ? "pieza" : "piezas"}
              </span>
              <span className="text-2xl font-bold text-acento">
                {t.total === null ? <span className="text-base text-tenue">Por confirmar</span> : formatoDinero(t.total)}
              </span>
            </div>
            <a
              href={enlace}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => marcarEnviado(Date.now())}
              className="boton-primario w-full !bg-whatsapp !text-fondo"
            >
              <IconoWhatsApp size={22} />
              Mandar pedido por WhatsApp
            </a>
            <p className="mt-2 text-center text-xs text-apagado">Se abre WhatsApp con tu pedido escrito. Solo dale enviar.</p>
          </footer>
        )}
      </motion.section>
    </div>
  );
}
