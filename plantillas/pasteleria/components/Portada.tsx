"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useSitio } from "./Proveedor";
import { Foto, useFoto } from "./ui/base";
import { IcoFlecha } from "./ui/Iconos";

/**
 * Portada: el pastel firma se ABRE capa por capa con el scroll (1:1, rebobina
 * al subir). Cada capa es un PNG transparente en el mismo lienzo cuadrado;
 * los datos dicen dónde está su centro y cuánto se separa.
 */
export function Portada() {
  const { negocio, reducido, store, irA } = useSitio();
  const { portada } = negocio;
  const capas = portada.firma.capas;
  const foto = useFoto();
  const track = useRef<HTMLElement>(null);
  const [cargadas, setCargadas] = useState(0);
  const [agotado, setAgotado] = useState(false);
  // Espera a que las capas carguen (máx. 1.6 s) antes de "formar" el pastel.
  const listo = agotado || cargadas >= capas.length;
  useEffect(() => {
    const t = window.setTimeout(() => setAgotado(true), 1600);
    return () => window.clearTimeout(t);
  }, []);

  // Entrada del texto: de inmediato, sin esperar fotos (nunca una pantalla en blanco).
  useEffect(() => {
    const raiz = track.current;
    if (!raiz) return;
    const ctx = gsap.context(() => {
      if (reducido) {
        gsap.set("[data-intro]", { opacity: 1 });
        gsap.set("[data-palabra]", { y: 0, yPercent: 0 });
        return;
      }
      // El titular sube palabra por palabra por su máscara; lo demás solo aparece.
      gsap.fromTo("[data-palabra]", { y: 0, yPercent: 108 }, { yPercent: 0, duration: 1.05, stagger: 0.07, ease: "expo.out", delay: 0.15 });
      gsap.fromTo("[data-intro]", { opacity: 0 }, { opacity: 1, duration: 0.9, stagger: 0.08, ease: "power2.out", delay: 0.55 });
    }, raiz);
    return () => ctx.revert();
  }, [reducido]);

  // Entrada del pastel: se forma de la base hacia arriba en cuanto cargan las capas.
  useEffect(() => {
    const raiz = track.current;
    if (!raiz || !listo || reducido) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        [...raiz.querySelectorAll("[data-capa-intro]")].reverse(),
        { y: -70, opacity: 0 },
        { y: 0, opacity: 1, duration: 1.3, stagger: 0.09, ease: "expo.out" },
      );
    }, raiz);
    return () => ctx.revert();
  }, [listo, reducido]);

  // Scroll: el pastel se abre. Atado 1:1 al scroll (scrub: true); Lenis da el suavizado.
  useEffect(() => {
    const raiz = track.current;
    if (!raiz || reducido) return;
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add({ movil: "(max-width: 767px)", escritorio: "(min-width: 768px)" }, (c) => {
        const movil = !!c.conditions?.movil;
        // Encuadre del pastel abierto: se mide el espacio real (entre el texto final
        // de arriba y la barra de abajo) y se ajusta escala y posición para que
        // ninguna capa ni rótulo choque con nada, sean cuales sean los datos.
        const encuadre = () => {
          const escena = raiz.querySelector<HTMLElement>("[data-escena]")!;
          const etapa = escena.parentElement!;
          const final = raiz.querySelector<HTMLElement>("[data-final]")!;
          const vh = raiz.querySelector<HTMLElement>("[data-sticky]")!.offsetHeight;
          const vw = window.innerWidth;
          const H = escena.offsetHeight;
          const W = escena.offsetWidth;
          const posiciones = capas.map((cp) => cp.centro + cp.separacion);
          const fMin = Math.min(...posiciones) - 0.07;
          const fMax = Math.max(...posiciones) + 0.07;
          const arriba = final.offsetTop + final.offsetHeight + 14;
          const abajo = vh - (movil ? 112 : 28);
          const cy = etapa.offsetTop + etapa.offsetHeight / 2;
          let s = Math.min(movil ? 0.92 : 1, (abajo - arriba) / ((fMax - fMin) * H));
          let x = 0;
          if (movil) {
            // Rótulos a la derecha: deja espacio para ellos sin cortar el pastel.
            const rotulo = 6 + 16 + 7.6 * 16;
            s = Math.min(s, (vw - 16) / (0.58 * W + rotulo));
            x = Math.min(0, vw - 10 - vw / 2 - 0.28 * W * s - rotulo * s);
          }
          const y = (arriba + abajo) / 2 - cy - ((fMin + fMax) / 2 - 0.5) * H * s;
          return { s, x, y };
        };
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: { trigger: raiz, start: "top top", end: "bottom bottom", scrub: true, invalidateOnRefresh: true },
        });
        const lado = movil ? 90 : Math.min(320, window.innerWidth * 0.2);
        tl.to("[data-pista]", { opacity: 0, y: 10, duration: 0.1 }, 0)
          .to("[data-l1]", { x: -lado, opacity: 0, duration: 0.34, ease: "power1.in" }, 0)
          .to("[data-l2]", { x: lado, opacity: 0, duration: 0.34, ease: "power1.in" }, 0)
          .to("[data-arriba]", { opacity: 0, duration: 0.18 }, 0)
          .to("[data-cta]", { y: 40, opacity: 0, duration: 0.26, ease: "power1.in" }, 0)
          .to("[data-fondo]", { scale: 1.0, yPercent: -4, duration: 1 }, 0)
          .to(
            "[data-escena]",
            { x: () => encuadre().x, y: () => encuadre().y, scale: () => encuadre().s, duration: 0.6, ease: "power2.inOut" },
            0.08,
          );
        capas.forEach((cp, i) => {
          tl.to(`[data-capa="${i}"]`, { yPercent: cp.separacion * 100, duration: 0.6, ease: "power2.inOut" }, 0.1);
          tl.fromTo(`[data-linea="${i}"]`, { scaleX: 0 }, { scaleX: 1, duration: 0.14, ease: "power2.out" }, 0.48 + i * 0.045);
          tl.fromTo(`[data-rotulo="${i}"]`, { opacity: 0, x: movil ? 8 : 0 }, { opacity: 1, x: 0, duration: 0.14, ease: "power2.out" }, 0.53 + i * 0.045);
        });
        tl.fromTo("[data-final]", { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.16, ease: "power2.out" }, 0.3);
      });
      return () => mm.revert();
    }, raiz);
    // Recalcula al cargar imágenes/fuentes.
    const r = () => ScrollTrigger.refresh();
    window.addEventListener("load", r);
    return () => {
      window.removeEventListener("load", r);
      ctx.revert();
    };
  }, [reducido, capas]);

  const estatico = reducido;
  // "Hecho a mano, *capa por capa.*" → dos líneas: lo de antes y el remate.
  const titular = (() => {
    const m = portada.titulo.match(/^(.*?)\*([^*]+)\*(.*)$/);
    return m ? [m[1].trim(), (m[2] + m[3]).trim()] : [portada.titulo.replace(/\*/g, "")];
  })();

  return (
    <section
      id="inicio"
      ref={track}
      aria-label="Portada"
      className={`relative ${estatico ? "" : "h-[270svh]"}`}
    >
      <div data-sticky className={`${estatico ? "relative" : "sticky top-0"} h-[100svh] min-h-[560px] overflow-hidden grano`}>
        {portada.fondo && (
          <div data-fondo className="absolute inset-0 scale-110 will-change-transform">
            <Foto ruta={portada.fondo} alt="" fill preload sizes="100vw" quality={75} className="absolute inset-0" imgClassName="object-cover opacity-50" />
          </div>
        )}
        <div aria-hidden className="absolute inset-0 bg-[radial-gradient(120%_70%_at_50%_45%,transparent_0%,var(--c-bg)_88%)]" />
        <div aria-hidden className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-bg" />

        <div className="relative mx-auto flex h-full max-w-[1440px] flex-col items-center px-5 pt-[78px] pb-[104px] md:px-10 md:pt-[84px] md:pb-10">
          {/* Línea de arriba: como el encabezado impreso de una caja */}
          <div data-arriba className="relative z-20 flex w-full items-baseline justify-between gap-4">
            <p data-intro className="etiqueta text-ink">
              {negocio.giro} · {negocio.ubicacion.ciudad}
            </p>
            <p data-intro className="etiqueta hidden text-right sm:block">
              Por encargo · {negocio.pastel.anticipacionDias} {negocio.pastel.anticipacionDias === 1 ? "día" : "días"} antes
            </p>
          </div>

          {/* Titular: en escritorio va DETRÁS del pastel, como portada de revista */}
          <h1
            data-titulo
            aria-label={titular.join(" ")}
            className="display pointer-events-none relative z-0 mt-5 w-full text-[clamp(2.9rem,13.2vw,4.6rem)] md:absolute md:inset-x-10 md:top-[118px] md:bottom-[132px] md:mt-0 md:flex md:w-auto md:flex-col md:justify-between md:text-[clamp(4.6rem,10.4vw,10.6rem)]"
          >
            {titular.map((linea, n) => (
              <span
                key={n}
                aria-hidden
                data-l1={n === 0 ? "" : undefined}
                data-l2={n === 1 ? "" : undefined}
                className={`block ${n === 1 ? "remate text-right text-brand-ink" : ""}`}
              >
                {linea.split(/(\s+)/).map((w, i) =>
                  /^\s+$/.test(w) || !w ? (
                    w
                  ) : (
                    <span key={i} className="-mx-[0.05em] -mb-[0.16em] inline-block overflow-hidden px-[0.05em] pb-[0.16em] align-bottom">
                      <span data-palabra className="inline-block will-change-transform">
                        {w}
                      </span>
                    </span>
                  ),
                )}
              </span>
            ))}
          </h1>

          {/* Pastel por capas */}
          <div className="relative z-10 flex w-full flex-1 min-h-0 items-center justify-center">
            <div
              data-escena
              className="relative aspect-square shrink-0 will-change-transform"
              style={{ height: estatico ? "min(100%, 96vw)" : "min(128%, 100vw)" }}
            >
              {capas.map((c, i) => (
                <div
                  key={c.foto}
                  data-capa={i}
                  className="absolute inset-0 will-change-transform"
                  style={estatico ? { transform: `translateY(${c.separacion * 100}%)` } : undefined}
                >
                  <div data-capa-intro className={`absolute inset-0 ${estatico ? "" : "opacity-0"}`}>
                    <Image
                      src={foto(c.foto)!}
                      alt={i === 0 ? `${portada.firma.nombre} abierto por capas` : ""}
                      fill
                      sizes="(max-width: 768px) 100vw, 60vw"
                      preload={i < 2}
                      loading="eager"
                      quality={85}
                      className="object-contain select-none"
                      draggable={false}
                      onLoad={() => setCargadas((n) => n + 1)}
                      onError={() => setCargadas((n) => n + 1)}
                    />
                  </div>
                </div>
              ))}

              {/* Rótulos de cada capa (se dibujan al abrir) */}
              {capas.map((c, i) => {
                const izquierda = i % 2 === 1;
                return (
                  <div
                    key={`r-${c.foto}`}
                    className={`absolute flex -translate-y-1/2 items-center gap-1.5 md:gap-2 left-[78%] md:left-[80%] ${
                      izquierda ? "md:left-auto md:right-[80%] md:flex-row-reverse md:text-right" : ""
                    }`}
                    style={{ top: `${(c.centro + c.separacion) * 100}%` }}
                  >
                    <span
                      data-linea={i}
                      aria-hidden
                      className={`block h-px w-4 md:w-14 bg-brand-ink origin-left ${izquierda ? "md:origin-right" : ""}`}
                      style={estatico ? undefined : { transform: "scaleX(0)" }}
                    />
                    <span data-rotulo={i} className="block w-[7.6rem] md:w-[12rem]" style={estatico ? undefined : { opacity: 0 }}>
                      <span className="block text-[0.8rem] md:text-[0.95rem] font-semibold leading-tight">{c.nombre}</span>
                      {c.detalle && <span className="block text-[0.7rem] md:text-[0.8rem] text-muted leading-tight mt-0.5">{c.detalle}</span>}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Abajo: la invitación a la izquierda, una sola acción a la derecha */}
          <div data-cta className="relative z-20 flex w-full flex-col gap-4 md:flex-row md:items-end md:justify-between md:gap-10 md:pr-20">
            <p data-intro className="max-w-[34ch] text-[0.98rem] leading-snug text-muted md:max-w-[30ch] md:text-[1.05rem]">
              {portada.subtitulo}
            </p>
            <div data-intro className="flex items-center gap-5">
              <button
                onClick={() => store.getState().abrir({ tipo: "pastel" })}
                className="group inline-flex h-14 flex-1 items-center justify-center gap-3 rounded-btn bg-brand px-7 font-semibold text-on-brand shadow-1 transition-transform duration-300 ease-premium hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98] md:flex-none"
              >
                Arma tu pastel
                <IcoFlecha size={18} className="transition-transform duration-500 ease-premium group-hover:translate-x-1" />
              </button>
              <button
                onClick={() => irA("galeria")}
                className="shrink-0 text-[0.95rem] font-semibold underline decoration-line decoration-1 underline-offset-[6px] transition-[text-decoration-color] duration-300 hover:decoration-current"
              >
                o mira la galería
              </button>
            </div>
          </div>

          {!estatico && (
            <p data-pista className="etiqueta absolute bottom-[88px] md:bottom-5 left-1/2 hidden -translate-x-1/2 items-center gap-2 lg:flex">
              <span aria-hidden className="h-6 w-px bg-line" /> Desliza para verlo por dentro
            </p>
          )}

          <div
            data-final
            className="pointer-events-none absolute inset-x-5 top-[78px] text-center md:top-[96px]"
            style={estatico ? { position: "relative", inset: "auto", marginTop: 16 } : { opacity: 0 }}
          >
            <p className="etiqueta">Por dentro</p>
            <p className="display mt-2 text-[2rem] md:text-6xl">{portada.firma.nombre}</p>
            <p className="mx-auto mt-2 max-w-[38ch] text-sm text-muted md:text-base">{portada.firma.descripcion}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
