"use client";

import Lenis from "lenis";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { ajustes, notaBebidas } from "@/config/menu";
import type { Producto } from "@/config/tipos";
import { gsap, punteroFino, registrarGsap, ScrollTrigger } from "@/lib/anim";
import { buscarProducto, categoriasVisibles } from "@/lib/catalogo";
import { useCarrito } from "@/lib/carrito";
import { irA, setLenis } from "@/lib/dialogo";
import { precargar } from "@/lib/fotos";
import { cargando, esperarCarga } from "@/lib/precarga";
import type { Linea } from "@/lib/precio";
import { Bebidas } from "./Bebidas";
import { CarritoBoton, CarritoPanel } from "./Carrito";
import { Categorias } from "./Categorias";
import { Detalle, type Pedido } from "./Detalle";
import { Encabezado } from "./Encabezado";
import type { Salida } from "./Escena";
import { Pie } from "./Pie";
import { Seccion } from "./Seccion";
import { VistaPrevia } from "./VistaPrevia";

registrarGsap();

type Abierto = { producto: Producto; categoria: string; origen: HTMLElement | null; linea?: Linea };
type Aviso = { id: number; texto: string; remate?: string; deshacer?: () => void };

const categoriaDe = (id: string) => categoriasVisibles.find((c) => c.productos.some((p) => p.id === id))?.nombre ?? "";

export function App() {
  const vistaPrevia = ajustes.vistaPrevia;
  const [abierto, setAbierto] = useState<Abierto | null>(null);
  const [salida, setSalida] = useState<Salida | null>(null);
  const [carrito, setCarrito] = useState(false);
  const [golpe, setGolpe] = useState(0);
  const [aviso, setAviso] = useState<Aviso | null>(null);
  const destino = useRef<HTMLSpanElement>(null);
  const salidaPedida = useRef<Salida | null>(null);
  const abiertoRef = useRef(abierto);
  abiertoRef.current = abierto;
  const salidaRef = useRef(salida);
  salidaRef.current = salida;
  const reabrirCarrito = useRef(false);
  const { agregar, reemplazar, restaurar } = useCarrito();

  /* carrito guardado + scroll suave en desktop */
  useEffect(() => {
    useCarrito.persist.rehydrate();
    if (!punteroFino() || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({ lerp: 0.11, wheelMultiplier: 0.95 });
    setLenis(lenis);
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (t: number) => lenis.raf(t * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    // Mientras está el preloader no se baja: Lenis movería la página aunque esté bloqueada.
    let obs: MutationObserver | null = null;
    if (cargando()) {
      lenis.stop();
      obs = new MutationObserver(() => {
        if (cargando()) return;
        obs?.disconnect();
        lenis.start();
      });
      obs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-precarga"] });
    }
    return () => {
      obs?.disconnect();
      gsap.ticker.remove(tick);
      lenis.destroy();
      setLenis(null);
    };
  }, []);

  /* abrir / cerrar producto con historial (el botón "atrás" del teléfono cierra).
     Siempre se conserva el estado que Next guarda en el historial (__NA): sin él,
     al regresar Next recarga la página completa y se pierde lo que había en memoria. */
  const abrir = useCallback((p: Producto, origen: HTMLElement | null, linea?: Linea) => {
    precargar(p.foto);
    salidaPedida.current = null;
    setSalida(null);
    setAbierto({ producto: p, categoria: categoriaDe(p.id), origen, linea });
    history.pushState({ ...history.state, bh: "producto", id: p.id }, "", `?p=${p.id}`);
  }, []);

  const cerrar = useCallback((s: Salida = { tipo: "origen" }) => {
    salidaPedida.current = s;
    if (history.state?.bh === "producto") history.back();
    else setSalida(s);
  }, []);

  useEffect(() => {
    const alRegresar = () => {
      if (abiertoRef.current && !salidaRef.current) setSalida(salidaPedida.current ?? { tipo: "origen" });
      salidaPedida.current = null;
    };
    window.addEventListener("popstate", alRegresar);
    return () => window.removeEventListener("popstate", alRegresar);
  }, []);

  // Enlace directo: ?p=kilahuea abre el producto.
  useEffect(() => {
    const id = new URLSearchParams(location.search).get("p");
    if (!id) return;
    const p = buscarProducto(id);
    // Debajo del producto queda el menú, para que "atrás" lo cierre sin salir del sitio.
    history.replaceState({ ...history.state, bh: "base" }, "", location.pathname);
    // En la primera visita se abre cuando el preloader termina, no encima de él.
    if (p) esperarCarga().then(() => abrir(p, null));
  }, [abrir]);

  // Si regresan de WhatsApp después de mandar, se les pregunta si ya lo enviaron.
  useEffect(() => {
    const volver = () => {
      const { enviadoEn, lineas } = useCarrito.getState();
      if (document.visibilityState === "visible" && enviadoEn && lineas.length && Date.now() - enviadoEn < 45 * 60_000) {
        setCarrito(true);
      }
    };
    document.addEventListener("visibilitychange", volver);
    return () => document.removeEventListener("visibilitychange", volver);
  }, []);

  const alCerrado = useCallback(() => {
    if (salidaRef.current?.tipo === "carrito") setGolpe((g) => g + 1);
    setSalida(null);
    setAbierto(null);
    if (reabrirCarrito.current) {
      reabrirCarrito.current = false;
      setCarrito(true);
    }
  }, []);

  const confirmar = useCallback(
    (pedido: Pedido) => {
      if (!abierto) return;
      if (abierto.linea) {
        reemplazar(abierto.linea.id, pedido);
        reabrirCarrito.current = true;
        cerrar({ tipo: "origen" });
        return;
      }
      agregar({ productoId: abierto.producto.id, ...pedido });
      setAviso({ id: Date.now(), texto: `${pedido.cantidad} × ${abierto.producto.nombre} al pedido` });
      // Espera a que aparezca el botón del carrito para volar hacia él.
      requestAnimationFrame(() =>
        requestAnimationFrame(() => cerrar({ tipo: "carrito", destino: destino.current })),
      );
    },
    [abierto, agregar, reemplazar, cerrar],
  );

  const quitar = useCallback(
    (l: Linea, indice: number) => {
      const p = buscarProducto(l.productoId);
      setAviso({
        id: Date.now(),
        texto: `Quitaste ${p?.nombre ?? "un producto"}`,
        remate: "Se lo echamos al perro.",
        deshacer: () => restaurar(l, indice),
      });
    },
    [restaurar],
  );

  useEffect(() => {
    if (!aviso) return;
    const t = setTimeout(() => setAviso(null), aviso.deshacer ? 5000 : 2600);
    return () => clearTimeout(t);
  }, [aviso]);

  const verMenu = () => {
    const el = document.getElementById(categoriasVisibles[0]?.id ?? "");
    if (el) irA(el);
  };

  return (
    <MotionConfig reducedMotion="user">
      {vistaPrevia && <VistaPrevia sinPastilla={Boolean(abierto)} />}
      {/* overflow-x: clip aquí y no en <body>: el del body se pasa a la ventana y en el cel no
          evita que la página se aleje (zoom out) para que quepa lo que se sale de lado, como las
          fotos que entran desde fuera. clip no crea contenedor de scroll: los sticky siguen. */}
      <main className="relative overflow-x-clip" inert={Boolean(abierto) || carrito}>
        <Encabezado vistaPrevia={vistaPrevia} onVerMenu={verMenu} />
        <Categorias categorias={categoriasVisibles} vistaPrevia={vistaPrevia} />
        {categoriasVisibles.map((c) => (
          <Seccion key={c.id} categoria={c} vistaPrevia={vistaPrevia} onAbrir={(p, o) => abrir(p, o)} />
        ))}
        {notaBebidas && <Bebidas nota={notaBebidas} />}
        <Pie vistaPrevia={vistaPrevia} />
      </main>

      <div inert={Boolean(abierto)}>
        <CarritoBoton ref={destino} onAbrir={() => setCarrito(true)} golpe={golpe} oculto={carrito} />
      </div>

      <CarritoPanel
        abierto={carrito}
        vistaPrevia={vistaPrevia}
        onCerrar={() => setCarrito(false)}
        onSeguir={() => {
          setCarrito(false);
          setTimeout(verMenu, 250);
        }}
        onEditar={(l, origen) => {
          const p = buscarProducto(l.productoId);
          if (!p) return;
          setCarrito(false);
          abrir(p, origen, l);
        }}
        onQuitar={quitar}
      />

      {abierto && (
        <Detalle
          key={abierto.producto.id + (abierto.linea?.id ?? "")}
          producto={abierto.producto}
          categoria={abierto.categoria}
          origen={abierto.origen}
          linea={abierto.linea}
          vistaPrevia={vistaPrevia}
          salida={salida}
          onCerrar={() => cerrar({ tipo: "origen" })}
          onCerrado={alCerrado}
          onConfirmar={confirmar}
        />
      )}

      <div
        // Con el carrito abierto el aviso va arriba, sobre el panel: abajo tapaba su contenido.
        className={`pointer-events-none fixed inset-x-0 z-[65] flex justify-center px-4 ${carrito ? "top-[calc(env(safe-area-inset-top)+4.25rem)]" : "bottom-24"}`}
        aria-live="polite"
      >
        <AnimatePresence>
          {aviso && (
            <motion.div
              key={aviso.id}
              initial={{ y: 24, opacity: 0, scale: 0.96 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ y: 12, opacity: 0 }}
              transition={{ type: "spring", stiffness: 420, damping: 34 }}
              className="pointer-events-auto flex items-center gap-4 rounded-[4px] border border-linea bg-fondo-3/95 py-2.5 pr-2.5 pl-5 text-sm text-tinta shadow-xl backdrop-blur"
            >
              <span className="flex flex-col">
                {aviso.texto}
                {aviso.remate && <span className="t-remate text-[1.15rem] leading-tight text-acento">{aviso.remate}</span>}
              </span>
              {aviso.deshacer ? (
                <button
                  type="button"
                  onClick={() => {
                    aviso.deshacer?.();
                    setAviso(null);
                  }}
                  className="rounded-[3px] bg-acento px-3.5 py-2 font-bold whitespace-nowrap text-fondo"
                >
                  ¡Siempre sí!<span className="sr-only"> (deshacer)</span>
                </button>
              ) : (
                <span className="pr-2.5 text-acento">✓</span>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
