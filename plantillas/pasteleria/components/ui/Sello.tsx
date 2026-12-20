import { useId, type ReactNode } from "react";

/**
 * Sello de goma de la casa: texto alrededor de un aro doble y algo al centro.
 * La tinta no es perfecta (un desplazamiento leve con ruido), como un sello real.
 * Se dibuja en `currentColor`, así hereda la tinta de la marca.
 */
export function Sello({
  alrededor,
  centro,
  abajo,
  className = "",
}: {
  alrededor: string;
  centro: ReactNode;
  abajo?: string;
  className?: string;
}) {
  const id = useId().replace(/:/g, "");
  // Repite el texto hasta llenar el aro, separado por puntos medios.
  const base = alrededor.toUpperCase().trim();
  const vueltas = Math.max(1, Math.floor(44 / (base.length + 3)));
  const texto = Array.from({ length: vueltas }, () => base).join(" · ") + " · ";
  return (
    <svg viewBox="0 0 200 200" className={className} role="img" aria-label={`${base}${abajo ? `, ${abajo}` : ""}`}>
      <defs>
        <path id={`aro-${id}`} d="M100,100 m-74,0 a74,74 0 1,1 148,0 a74,74 0 1,1 -148,0" />
        <filter id={`tinta-${id}`} x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="7" result="ruido" />
          <feDisplacementMap in="SourceGraphic" in2="ruido" scale="2.2" xChannelSelector="R" yChannelSelector="G" result="movido" />
          <feTurbulence type="fractalNoise" baseFrequency="1.6" numOctaves="1" seed="3" result="poros" />
          <feColorMatrix in="poros" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.5 1.55" result="mascara" />
          <feComposite in="movido" in2="mascara" operator="in" />
        </filter>
      </defs>
      <g filter={`url(#tinta-${id})`} fill="currentColor" stroke="currentColor">
        <circle cx="100" cy="100" r="96" fill="none" strokeWidth="3" />
        <circle cx="100" cy="100" r="88" fill="none" strokeWidth="1.2" />
        <circle cx="100" cy="100" r="56" fill="none" strokeWidth="1.2" />
        <text fontSize="14" stroke="none" style={{ fontFamily: "var(--font-mono)", fontWeight: 500 }}>
          <textPath href={`#aro-${id}`} startOffset="0" textLength="460" lengthAdjust="spacing">
            {texto}
          </textPath>
        </text>
        <foreignObject x="48" y="48" width="104" height="104">
          <div className="grid h-full w-full place-items-center text-center leading-none" style={{ color: "currentColor" }}>
            {centro}
          </div>
        </foreignObject>
        {abajo && (
          <text x="100" y="146" textAnchor="middle" fontSize="9" letterSpacing="1.6" stroke="none" style={{ fontFamily: "var(--font-mono)" }}>
            {abajo.toUpperCase()}
          </text>
        )}
      </g>
    </svg>
  );
}
