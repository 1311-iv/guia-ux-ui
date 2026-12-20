"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { negocio } from "@/config/menu";
import { useCarrito } from "@/lib/carrito";
import { cargando, esperarCarga, soltarCarga } from "@/lib/precarga";
import { estadoAhora, type Estado } from "@/lib/horario";
import { enlaceWhatsApp } from "@/lib/whatsapp";
import { gsap, PINTA_OCULTA, PINTA_VISTA, prefiereMenosMovimiento, punteroFino, registrarGsap, useGSAP } from "@/lib/anim";
import type { Capas } from "@/lib/fotos";
import { subrayado } from "@/lib/trazo";
import { IconoPin, IconoReloj, IconoWhatsApp } from "./iconos";
import { Rotulo } from "./Rotulo";
import { Trazos } from "./Trazos";
// Las capas de la portada van dentro del sitio (no se piden aparte): así la hamburguesa sale
// desarmada desde el primer cuadro, sin esperar una descarga.
import capasPortada from "../../public/fotos/hambur-gruesa/capas.json";

registrarGsap();

const CAPAS = capasPortada as Capas;
/** Cuánto se juntan las capas al armarse (0 = como en la foto desarmada). */
const ARMADO = 0.36;

/**
 * Portada. El menú impreso escribe "BULL-HOT": aquí la hamburguesa desarmada es el guion.
 * Al bajar, las capas caen en su lugar y las dos palabras se cierran sobre ella: la marca
 * se arma junto con la hamburguesa. Atado al scroll, rebobina al subir.
 */
export function Encabezado({ vistaPrevia, onVerMenu }: { vistaPrevia: boolean; onVerMenu: () => void }) {
  const pista = useRef<HTMLElement>(null);
  const escenario = useRef<HTMLDivElement>(null);
  const bull = useRef<HTMLDivElement>(null);
  const hot = useRef<HTMLDivElement>(null);
  const [estado, setEstado] = useState<Estado | null | undefined>(undefined);
  const conPedido = useCarrito((s) => s.lineas.length > 0);

  useEffect(() => {
    const calc = () => setEstado(estadoAhora(negocio.horario, negocio.zonaHoraria));
    calc();
    const t = setInterval(calc, 60_000);
    return () => clearInterval(t);
  }, []);

  // Cuánto baja (+) o sube (−) cada capa al armarse, en % del escenario.
  const juntar = useMemo(() => {
    const bs = CAPAS.bloques;
    const arriba = Math.min(...bs.map((b) => b.y));
    const abajo = Math.max(...bs.map((b) => b.y + b.h));
    const c = (arriba + abajo) / 2;
    return bs.map((b) => (c - (b.y + b.h / 2)) * ARMADO * 100);
  }, []);

  useGSAP(
    () => {
      const capas = gsap.utils.toArray<HTMLElement>("[data-capa]");
      const caidas = gsap.utils.toArray<HTMLElement>("[data-caida]");
      const sombras = gsap.utils.toArray<HTMLElement>("[data-sombra]");
      const letras = gsap.utils.toArray<HTMLElement>("[data-pinta]");
      // Primera visita: el preloader ya rotuló BULL HOT con el avance de la carga. La entrada
      // sigue desde ahí en cuanto todo bajó: sale la sombra y cae la hamburguesa.
      const conPreloader = cargando();
      if (prefiereMenosMovimiento()) {
        // Quieto y completo: la hamburguesa armada y el letrero pintado.
        capas.forEach((c, i) => gsap.set(c, { yPercent: juntar[i] }));
        if (conPreloader) esperarCarga().then(soltarCarga);
        return;
      }

      /* Entrada: el letrero se pinta (primero la letra, luego su sombra sale de atrás)
         y las capas caen del cielo, la de abajo primero, como cuando se arma. */
      const tl = gsap.timeline({ paused: true });
      const t0 = conPreloader ? 0.3 : 0;
      if (conPreloader) {
        // "¡Ya quedó!" se va hacia arriba y suelta la página.
        tl.to("#bh-carga", { autoAlpha: 0, y: -14, duration: 0.35, ease: "suave" }, 0).call(soltarCarga, [], 0.3);
      } else {
        tl.fromTo(letras, { clipPath: PINTA_OCULTA }, { clipPath: PINTA_VISTA, duration: 0.75, ease: "power2.inOut", stagger: 0.16 }, 0);
      }
      tl.fromTo(sombras, { "--sombra": 0 }, { "--sombra": 1, duration: 0.5, ease: "salida", stagger: 0.16 }, conPreloader ? 0.05 : 0.55)
        .fromTo(
          caidas,
          { yPercent: (i) => -38 - (caidas.length - i) * 7, autoAlpha: 0 },
          { yPercent: 0, autoAlpha: 1, duration: 1.15, ease: "expo.out", stagger: { each: 0.085, from: "end" } },
          t0 + 0.15,
        )
        // fromTo y no from: mientras carga, el CSS los tiene escondidos y from() tomaría eso como final.
        .fromTo("[data-entra]", { y: 18, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.8, stagger: 0.08 }, t0 + 0.7);
      let vivo = true;
      esperarCarga().then(() => {
        if (vivo) gsap.delayedCall(conPreloader ? 0 : 0.1, () => void tl.play());
      });

      /* Scroll: se arma. La pista mide más que la pantalla; mientras la recorres, la
         portada se queda fija y la hamburguesa se cierra. */
      const lado = () => (window.matchMedia("(min-width: 1024px)").matches ? 1 : 0);
      const arma = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: { trigger: pista.current, start: "top top", end: "bottom bottom", scrub: 0.4, invalidateOnRefresh: true },
      });
      capas.forEach((c, i) => arma.to(c, { yPercent: juntar[i], ease: "power1.inOut" }, 0));
      arma
        .to(escenario.current, { scale: () => (lado() ? 1 : 1.1), ease: "power1.inOut" }, 0)
        // En desktop las palabras se cierran sobre la hamburguesa (el guion se aprieta).
        .to(bull.current, { x: () => lado() * window.innerWidth * 0.035, ease: "power1.inOut" }, 0)
        .to(hot.current, { x: () => -lado() * window.innerWidth * 0.035, ease: "power1.inOut" }, 0)
        // fromTo: si el preloader la tiene escondida al crearse, .to() tomaría eso como inicio.
        .fromTo("[data-pista-baja]", { autoAlpha: 1, y: 0 }, { autoAlpha: 0, y: 12, duration: 0.25 }, 0);

      /* Con el mouse, la pila sigue al cursor por capas (las de arriba y abajo se mueven
         más, como si tuviera profundidad). Leve pero se nota. */
      if (!punteroFino() || !escenario.current) return () => {
        vivo = false;
      };
      const mitad = (caidas.length - 1) / 2 || 1;
      const qx = caidas.map((c) => gsap.quickTo(c, "x", { duration: 0.9, ease: "power3.out" }));
      gsap.set(escenario.current, { transformPerspective: 1100 });
      const rx = gsap.quickTo(escenario.current, "rotationX", { duration: 1, ease: "power3.out" });
      const ry = gsap.quickTo(escenario.current, "rotationY", { duration: 1, ease: "power3.out" });
      const mover = (e: PointerEvent) => {
        const nx = (e.clientX / window.innerWidth - 0.5) * 2;
        const ny = (e.clientY / window.innerHeight - 0.5) * 2;
        caidas.forEach((_, i) => qx[i](nx * (4 + Math.abs((i - mitad) / mitad) * 9)));
        ry(nx * 10);
        rx(-ny * 7);
      };
      window.addEventListener("pointermove", mover);
      return () => {
        vivo = false;
        window.removeEventListener("pointermove", mover);
      };
    },
    { scope: pista, dependencies: [juntar] },
  );

  const saludo = enlaceWhatsApp(negocio.whatsapp, `¡Hola, ${negocio.nombre}! 🔥`);
  const trazoEslogan = useMemo(() => subrayado(300, 22, 11, 5.5), []);
  const [bullTxt, hotTxt] = negocio.nombre.toUpperCase().split(" ");

  return (
    <header ref={pista} className="relative z-10 h-[165svh] motion-reduce:h-auto">
      <div className="sticky top-0 flex h-svh min-h-[560px] flex-col motion-reduce:relative">
        {/* Barra de arriba: dónde y si está abierto. */}
        <div className={`mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-4 sm:px-8 max-sm:[&_.t-etiqueta]:!text-[0.66rem] max-sm:[&_.t-etiqueta]:!tracking-[0.04em] ${vistaPrevia ? "pt-14" : "pt-[max(1rem,env(safe-area-inset-top))]"}`}>
          <a href={negocio.mapsUrl} target="_blank" rel="noopener noreferrer" className="t-etiqueta flex items-center gap-1.5 whitespace-nowrap text-tenue transition-colors hover:text-tinta">
            <IconoPin size={14} className="text-acento-2" /> {negocio.ciudad}
          </a>
          {estado ? (
            <span className={`t-etiqueta flex items-center gap-2 text-right ${estado.abierto ? "text-whatsapp" : "text-tenue"}`}>
              <span className={`h-2 w-2 rounded-full ${estado.abierto ? "bg-whatsapp" : "bg-apagado"}`} />
              {estado.texto}
            </span>
          ) : estado === null && vistaPrevia ? (
            <span className="t-etiqueta flex items-center gap-1.5 text-apagado">
              <IconoReloj size={13} /> Horario por confirmar
            </span>
          ) : null}
        </div>

        {/* El letrero y la hamburguesa. Cel: "BULL HOT" arriba y la hamburguesa abajo.
            Desktop: BULL [hamburguesa] HOT, en una línea. */}
        <div className="relative mx-auto grid min-h-0 w-full max-w-[1500px] flex-1 grid-cols-[auto_auto] grid-rows-[auto_minmax(0,1fr)] justify-center gap-x-[0.22em] px-3 pt-3 text-[min(24vw,13svh)] [grid-template-areas:'bull_hot''escena_escena'] lg:grid-cols-[1fr_auto_1fr] lg:grid-rows-[minmax(0,1fr)] lg:items-center lg:gap-x-[0.06em] lg:pt-0 lg:text-[min(14.5vw,27svh)] lg:[grid-template-areas:'bull_escena_hot']">
          <h1 className="sr-only">{negocio.nombre}</h1>
          <Rotulo ref={bull} aria-hidden portada="bull" texto={bullTxt} className="z-20 justify-self-end leading-[0.86] [grid-area:bull]" />
          <Rotulo ref={hot} aria-hidden portada="hot" texto={hotTxt} className="z-20 justify-self-start leading-[0.86] [grid-area:hot]" />

          <div className="relative z-10 flex min-h-0 items-center justify-center [grid-area:escena] lg:h-full lg:max-h-[760px]">
            <div
              ref={escenario}
              className="relative h-[92%] max-h-full lg:h-full"
              style={{ aspectRatio: `${CAPAS.w} / ${CAPAS.h}` }}
              aria-hidden
            >
              {CAPAS.bloques.map((b, i) => {
                // Siempre las grandes: es la foto que se luce y así no cambia de borrosa a nítida
                // al cargar (antes bajaba las chicas y luego las grandes).
                const f = b.src.lg;
                return (
                  <div key={i} data-capa className="absolute inset-0" style={{ zIndex: CAPAS.bloques.length - i }}>
                    <div data-caida className="absolute inset-0">
                      <picture>
                        <source type="image/avif" srcSet={f.avif} />
                        <img
                          src={f.webp}
                          alt=""
                          draggable={false}
                          fetchPriority="high"
                          className="absolute max-w-none drop-shadow-[0_18px_22px_rgba(0,0,0,0.45)]"
                          style={{ left: `${b.x * 100}%`, top: `${b.y * 100}%`, width: `${b.w * 100}%`, height: `${b.h * 100}%` }}
                        />
                      </picture>
                    </div>
                  </div>
                );
              })}
            </div>
            {/* Preloader de la primera visita: solo se ve mientras carga. El script del <head>
                le cambia el número (y el texto al terminar) antes de que React llegue. */}
            <div id="bh-carga" role="status" className="pointer-events-none absolute inset-0 flex-col items-center justify-center gap-2 text-center">
              <span id="bh-carga-texto" suppressHydrationWarning className="t-remate whitespace-nowrap text-[clamp(1.7rem,7vw,2.4rem)] text-tinta">
                Calentando la plancha…
              </span>
              <span id="bh-carga-num" aria-hidden suppressHydrationWarning className="t-etiqueta num text-tenue">
                0%
              </span>
            </div>
            {/* Pista a mano: se va en cuanto empiezas a bajar. */}
            <p data-pista-baja className="t-remate pointer-events-none absolute right-[4%] bottom-[8%] hidden rotate-[-6deg] whitespace-nowrap text-[1.35rem] text-tenue sm:block lg:right-auto lg:bottom-[16%] lg:left-[calc(100%+4vw)] lg:rotate-[-4deg] lg:text-[1.6rem]">
              bájale y se arma ↓
            </p>
          </div>
        </div>

        {/* Eslogan y acciones. */}
        {/* Con algo en el pedido, abajo aparece la pastilla del pedido: se le hace lugar para que
            no tape WhatsApp ni Cómo llegar. */}
        <div
          className={`mx-auto flex w-full max-w-6xl flex-col items-center px-4 pt-2 text-center transition-[padding] duration-500 ease-[var(--ease-salida)] sm:px-8 ${
            conPedido
              ? "pb-[calc(max(0.9rem,env(safe-area-inset-bottom))+4.15rem)] lg:pb-[6.4rem]"
              : "pb-[max(1.1rem,env(safe-area-inset-bottom))] lg:pb-8"
          }`}
        >
          {negocio.eslogan && (
            <p data-entra className="t-remate relative text-[clamp(1.45rem,6.4vw,2.2rem)] text-tinta">
              {negocio.eslogan}
              <Trazos
                trazos={trazoEslogan}
                ancho={300}
                alto={22}
                color="var(--color-trazo)"
                modo={{ tipo: "entrada", retraso: 1.25, duracion: 0.6 }}
                estirar
                className="absolute -bottom-3 left-1/2 -translate-x-1/2"
                style={{ width: "96%", height: "0.6em" }}
              />
            </p>
          )}
          <div data-entra className="mt-6 flex w-full max-w-md flex-wrap justify-center gap-2.5">
            <button type="button" onClick={onVerMenu} className="boton-primario w-full sm:w-auto">
              Ver el menú
            </button>
            <a href={saludo} target="_blank" rel="noopener noreferrer" className="boton-fantasma flex-1 sm:flex-none">
              <IconoWhatsApp size={18} className="text-whatsapp" /> WhatsApp
            </a>
            <a href={negocio.mapsUrl} target="_blank" rel="noopener noreferrer" className="boton-fantasma flex-1 sm:flex-none">
              <IconoPin size={18} className="text-acento-2" /> Cómo llegar
            </a>
          </div>
        </div>
      </div>
    </header>
  );
}
