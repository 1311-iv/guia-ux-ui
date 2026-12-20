/**
 * Vidrio líquido: el mapa de desplazamiento que dobla lo que pasa por detrás de una pastilla,
 * como el canto grueso de un vidrio. En el centro no mueve nada; en la orilla jala lo de afuera
 * hacia adentro (se ve el fondo "dar la vuelta" al borde).
 *
 * Rojo = cuánto se mueve en x, verde = en y (128 = nada). Lo usa un feDisplacementMap dentro de
 * un backdrop-filter, que hoy solo pinta Chromium (Chrome, Edge, Samsung Internet, Android).
 * En los demás el vidrio queda esmerilado, sin refracción.
 */
export function mapaDeVidrio(ancho: number, alto: number, bisel: number): string {
  const w = Math.max(1, Math.round(ancho));
  const h = Math.max(1, Math.round(alto));
  const lienzo = document.createElement("canvas");
  lienzo.width = w;
  lienzo.height = h;
  const ctx = lienzo.getContext("2d");
  if (!ctx) return "";
  const img = ctx.createImageData(w, h);
  const r = h / 2;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      // Distancia a la orilla de la pastilla (un segmento con radio r): + hacia adentro.
      const cx = x + 0.5;
      const cy = y + 0.5;
      const px = Math.min(Math.max(cx, r), w - r);
      const vx = cx - px;
      const vy = cy - r;
      const dist = Math.hypot(vx, vy) || 1e-6;
      const d = r - dist;
      let m = 0;
      if (d < bisel) {
        // Perfil de canto redondo: casi nada hasta muy cerca de la orilla, luego se dobla fuerte.
        const u = 1 - Math.max(0, d) / bisel;
        m = 1 - Math.sqrt(1 - u * u);
      }
      const i = (y * w + x) * 4;
      img.data[i] = 128 + (vx / dist) * m * 127;
      img.data[i + 1] = 128 + (vy / dist) * m * 127;
      img.data[i + 2] = 128;
      img.data[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return lienzo.toDataURL("image/png");
}

/** ¿El navegador pinta filtros SVG dentro de backdrop-filter? Solo Chromium (tiene userAgentData). */
export function puedeRefractar(): boolean {
  if (typeof window === "undefined") return false;
  if (window.matchMedia("(prefers-reduced-transparency: reduce)").matches) return false;
  return "userAgentData" in navigator && CSS.supports("backdrop-filter", "blur(1px)");
}
