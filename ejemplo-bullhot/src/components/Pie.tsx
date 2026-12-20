"use client";

import { useRef } from "react";
import { negocio } from "@/config/menu";
import { filasHorario } from "@/lib/horario";
import { enlaceWhatsApp } from "@/lib/whatsapp";
import { gsap, pintarRotulo, prefiereMenosMovimiento, registrarGsap, useGSAP } from "@/lib/anim";
import { IconoPin, IconoWhatsApp } from "./iconos";
import { Rotulo } from "./Rotulo";

registrarGsap();

/** El número como se dicta: 3 + 3 + 4 dígitos. */
const telefono = negocio.whatsapp.replace(/^52/, "").replace(/(\d{3})(\d{3})(\d{4})/, "$1 $2 $3");

/**
 * Pie: dónde, cuándo y por dónde seguirlos. Cierra con el letrero en grande, que se rotula
 * al llegar, como la portada: la carta empieza y acaba con la marca.
 */
export function Pie({ vistaPrevia }: { vistaPrevia: boolean }) {
  const firma = useRef<HTMLDivElement>(null);
  const redes = negocio.redes.filter((r) => r.url);
  const horario = filasHorario(negocio.horario);
  const sinHorario = horario.every((h) => h.texto === "Por confirmar");

  useGSAP(
    () => {
      if (prefiereMenosMovimiento()) return;
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        // Termina cuando la firma ya se ve completa: el final de la página no deja subirla más.
        scrollTrigger: { trigger: firma.current, start: "top bottom", end: "bottom bottom", scrub: 0.45 },
      });
      pintarRotulo(tl, firma.current);
      tl.fromTo("[data-nota]", { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.4, ease: "power2.out" }, 0.6);
    },
    { scope: firma },
  );

  return (
    <footer className="relative z-10 mx-auto mt-28 max-w-6xl px-4 pb-36 sm:mt-36 sm:px-8">
      <div className="grid gap-x-14 gap-y-10 md:grid-cols-[1.25fr_1fr_1fr]">
        <div>
          <h2 className="t-etiqueta text-acento-2">Dónde estamos</h2>
          <p className="mt-3 max-w-[22ch] text-[1.3rem] leading-snug font-semibold text-tinta">{negocio.direccion}</p>
          <div className="mt-5 flex flex-wrap gap-2">
            <a href={negocio.mapsUrl} target="_blank" rel="noopener noreferrer" className="boton-fantasma">
              <IconoPin size={18} className="text-acento-2" /> Cómo llegar
            </a>
            <a href={enlaceWhatsApp(negocio.whatsapp)} target="_blank" rel="noopener noreferrer" className="boton-fantasma num">
              <IconoWhatsApp size={18} className="text-whatsapp" /> {telefono}
            </a>
          </div>
        </div>

        {sinHorario ? (
          vistaPrevia && (
            <div>
              <h2 className="t-etiqueta text-acento-2">Horario</h2>
              <p className="mt-3 text-tenue">Por confirmar.</p>
            </div>
          )
        ) : (
          <div>
            <h2 className="t-etiqueta text-acento-2">Horario</h2>
            <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-6 gap-y-1.5 text-[0.95rem]">
              {horario.map((h) => (
                <div key={h.dia} className="contents">
                  <dt className="text-tenue">{h.dia}</dt>
                  <dd className={h.texto === "Por confirmar" ? "text-apagado" : "text-tinta num"}>{h.texto}</dd>
                </div>
              ))}
            </dl>
          </div>
        )}

        {redes.length ? (
          <div>
            <h2 className="t-etiqueta text-acento-2">Síguenos</h2>
            <ul className="mt-3 flex flex-wrap gap-2">
              {redes.map((r) => (
                <li key={r.nombre}>
                  <a href={r.url!} target="_blank" rel="noopener noreferrer" className="boton-fantasma">
                    {r.nombre}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ) : vistaPrevia ? (
          <div>
            <h2 className="t-etiqueta text-acento-2">Síguenos</h2>
            <p className="mt-3 text-tenue">Redes por confirmar.</p>
          </div>
        ) : null}
      </div>

      {/* La firma: el letrero de la portada, en grande, para cerrar. */}
      <div ref={firma} className="mt-20 flex flex-col items-center text-center [container-type:inline-size] sm:mt-28">
        <Rotulo aria-hidden texto={negocio.nombre} className="text-[min(27cqi,16rem)] leading-[0.86]" />
        {negocio.eslogan && (
          <p data-nota className="t-remate mt-3 text-[clamp(1.35rem,5.6vw,2rem)] text-tenue">
            {negocio.eslogan}
          </p>
        )}
      </div>
    </footer>
  );
}
