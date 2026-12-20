type Props = {
  texto: string;
  /** Etiqueta del texto (p. ej. "h2"). La sombra queda fuera de ella, así el encabezado
   *  solo contiene su texto una vez. */
  as?: "span" | "h2" | "h3";
  className?: string;
  id?: string;
  style?: React.CSSProperties;
  ref?: React.Ref<HTMLDivElement>;
  "aria-hidden"?: boolean;
  /** Palabra de la portada: el preloader la rotula con el avance de la carga. */
  portada?: "bull" | "hot";
};

/**
 * Letrero pintado, como el del menú impreso: letra con sombra dura. La sombra es
 * una copia detrás (no un text-shadow) para poder animarla: `[data-pinta]` se descubre de
 * izquierda a derecha y `--sombra` (0 → 1) la hace salir de atrás de la letra.
 *
 * `[data-pinta]` tiene holgura para que el letrero entero quepa dentro de su caja: los acentos
 * (Á, Ñ) suben ~0.24em sobre el renglón apretado, las colas (Q, J, ¿) bajan ~0.1em y la sombra
 * sale 0.05em a la derecha y abajo. Safari en iPhone solo repinta dentro de la caja: lo que se
 * saliera se quedaba pegado en pantalla al despintar con el scroll. El margen negativo compensa
 * la holgura, así que el acomodo no cambia.
 */
const HOLGURA = "pt-[0.28em] pr-[0.08em] pb-[0.18em] pl-[0.06em]";
const COMPENSA = "-mt-[0.28em] -mr-[0.08em] -mb-[0.18em] -ml-[0.06em]";

export function Rotulo({ texto, as: Etiqueta = "span", className = "", ref, id, "aria-hidden": oculto, style, portada }: Props) {
  return (
    <div
      ref={ref}
      data-rotulo
      data-portada={portada}
      aria-hidden={oculto}
      className={`relative flow-root font-[family-name:var(--font-display)] uppercase ${className}`}
      style={style}
    >
      <div data-pinta className={`relative ${HOLGURA} ${COMPENSA}`}>
        <span
          aria-hidden
          data-sombra
          className={`absolute inset-0 ${HOLGURA} text-acento-sombra`}
          style={{ transform: "translate(calc(var(--sombra, 1) * 0.045em), calc(var(--sombra, 1) * 0.05em))" }}
        >
          {texto}
        </span>
        <Etiqueta id={id} className="relative block text-acento">
          {texto}
        </Etiqueta>
      </div>
    </div>
  );
}
