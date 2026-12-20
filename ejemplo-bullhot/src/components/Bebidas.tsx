"use client";

import { useRef } from "react";
import { negocio } from "@/config/menu";
import { enlaceWhatsApp } from "@/lib/whatsapp";
import { gsap, pintarRotulo, prefiereMenosMovimiento, registrarGsap, useGSAP } from "@/lib/anim";
import { IconoWhatsApp } from "./iconos";
import { Rotulo } from "./Rotulo";

registrarGsap();

/**
 * Las bebidas no tienen lista: el menú impreso solo dice que preguntes. Aquí va igual, como
 * nota del pizarrón al final de la carta, con el atajo para preguntar por WhatsApp.
 */
export function Bebidas({ nota }: { nota: string }) {
  const raiz = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (prefiereMenosMovimiento()) return;
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: { trigger: raiz.current, start: "top 88%", end: "top 45%", scrub: 0.45 },
      });
      pintarRotulo(tl, raiz.current);
      tl.fromTo("[data-nota]", { autoAlpha: 0, y: 14, rotation: 2 }, { autoAlpha: 1, y: 0, rotation: -3, duration: 0.45, ease: "power2.out" }, 0.5);
    },
    { scope: raiz },
  );

  return (
    <aside
      ref={raiz}
      aria-labelledby="bebidas-titulo"
      className="relative z-10 mx-auto mt-24 flex max-w-6xl flex-col items-center px-4 text-center [container-type:inline-size] sm:mt-32 sm:px-8"
    >
      <Rotulo as="h2" id="bebidas-titulo" texto="¿Y de tomar?" className="text-[min(17cqi,7.5rem)] leading-[0.9]" />
      <p data-nota className="t-remate mt-4 max-w-[16ch] text-[clamp(1.7rem,7.4vw,2.6rem)] text-tinta sm:max-w-none">
        {nota}
      </p>
      <a
        href={enlaceWhatsApp(negocio.whatsapp, `¡Hola, ${negocio.nombre}! ¿Qué bebidas tienen?`)}
        target="_blank"
        rel="noopener noreferrer"
        className="boton-fantasma mt-7"
      >
        <IconoWhatsApp size={18} className="text-whatsapp" /> Preguntar por WhatsApp
      </a>
    </aside>
  );
}
