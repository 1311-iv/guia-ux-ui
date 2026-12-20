"use client";

import { forwardRef, useLayoutEffect, useRef, useState } from "react";
import { fotoDe, srcSet } from "@/lib/fotos";

type Props = {
  nombre: string | null;
  alt: string;
  sizes: string;
  className?: string;
  prioridad?: boolean;
  style?: React.CSSProperties;
};

/**
 * Foto del platillo armado (_1) en AVIF/WebP con placeholder borroso.
 * Todas se piden de una vez (no lazy): el preloader las espera y las decodifica, así al bajar
 * ya están listas. Si ya estaba bajada al montarse, aparece tal cual, sin pasar por el borroso.
 */
export const Foto = forwardRef<HTMLSpanElement, Props>(function Foto(
  { nombre, alt, sizes, className = "", prioridad = false, style },
  ref,
) {
  const e = fotoDe(nombre);
  const [cargada, setCargada] = useState(false);
  const [alInstante, setAlInstante] = useState(false);
  // Si la descarga falla (datos malos), se reintenta hasta 3 veces con más espera cada vez.
  const [intento, setIntento] = useState(0);
  const img = useRef<HTMLImageElement>(null);

  // Antes de pintar: si ya llegó, sin transición.
  useLayoutEffect(() => {
    if (img.current?.complete && img.current.naturalWidth > 0) {
      setAlInstante(true);
      setCargada(true);
    }
  }, []);

  const reintentar = () => {
    if (intento >= 3) return;
    setTimeout(() => setIntento((n) => n + 1), 1200 * (intento + 1));
  };
  // El ?r= obliga al navegador a pedirla de nuevo en vez de dar por perdida la anterior.
  const r = (url: string) => (intento ? `${url}?r=${intento}` : url);
  const conIntento = (set: string) =>
    intento ? set.split(", ").map((p) => p.replace(/^(\S+)/, (u) => r(u))).join(", ") : set;

  if (!e) {
    return (
      <span ref={ref} className={`foto grid place-items-center text-apagado ${className}`} style={style}>
        <span className="t-etiqueta">Foto pendiente</span>
      </span>
    );
  }
  const a = e.armada;
  const media = a.variantes[Math.min(2, a.variantes.length - 1)];
  return (
    <span
      ref={ref}
      className={`foto ${className}`}
      data-cargada={cargada}
      data-al-instante={alInstante}
      style={{ aspectRatio: `${a.w} / ${a.h}`, ["--lqip" as string]: `url("${a.lqip}")`, ...style }}
    >
      <picture key={intento}>
        <source type="image/avif" srcSet={conIntento(srcSet(a.variantes, "avif"))} sizes={sizes} />
        <source type="image/webp" srcSet={conIntento(srcSet(a.variantes, "webp"))} sizes={sizes} />
        <img
          ref={img}
          src={r(media.webp)}
          width={a.w}
          height={a.h}
          alt={alt}
          loading="eager"
          fetchPriority={prioridad ? "high" : "auto"}
          decoding="async"
          draggable={false}
          onLoad={() => setCargada(true)}
          onError={reintentar}
        />
      </picture>
    </span>
  );
});
