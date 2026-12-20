/**
 * Trazos a mano (subrayados) como en el menú impreso de Bull Hot.
 *
 * Un trazo de pincel NO es una línea del mismo grueso (eso se lee como garabato de
 * computadora): entra delgado, engorda a la mitad y sale afilado, con un temblor leve.
 * Aquí se calcula el CONTORNO de ese trazo para rellenarlo, y aparte su línea central,
 * que sirve de máscara para "dibujarlo" de principio a fin.
 */

export type Punto = { x: number; y: number };
export type Curva = [Punto, Punto, Punto, Punto];

/** Números al azar repetibles (mulberry32): la misma semilla da siempre el mismo trazo. */
export function azar(semilla: number) {
  let a = semilla >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function semillaDe(texto: string): number {
  let h = 2166136261;
  for (let i = 0; i < texto.length; i++) h = Math.imul(h ^ texto.charCodeAt(i), 16777619);
  return h >>> 0;
}

function punto([a, b, c, d]: Curva, t: number): Punto {
  const u = 1 - t;
  return {
    x: u * u * u * a.x + 3 * u * u * t * b.x + 3 * u * t * t * c.x + t * t * t * d.x,
    y: u * u * u * a.y + 3 * u * u * t * b.y + 3 * u * t * t * c.y + t * t * t * d.y,
  };
}

function tangente([a, b, c, d]: Curva, t: number): Punto {
  const u = 1 - t;
  return {
    x: 3 * u * u * (b.x - a.x) + 6 * u * t * (c.x - b.x) + 3 * t * t * (d.x - c.x),
    y: 3 * u * u * (b.y - a.y) + 6 * u * t * (c.y - b.y) + 3 * t * t * (d.y - c.y),
  };
}

const f = (n: number) => n.toFixed(1);

/** Línea central (para la máscara que lo dibuja). */
export function centro(c: Curva): string {
  const [a, b, d, e] = c;
  return `M${f(a.x)} ${f(a.y)}C${f(b.x)} ${f(b.y)} ${f(d.x)} ${f(d.y)} ${f(e.x)} ${f(e.y)}`;
}

/**
 * Contorno relleno de un trazo de pincel a lo largo de la curva.
 * `grosor` es el máximo; `aterriza` (0–1) cuánto pesa la entrada contra la salida.
 */
export function pincel(c: Curva, grosor: number, rnd: () => number, aterriza = 0.6): string {
  const N = 36;
  const izq: Punto[] = [];
  const der: Punto[] = [];
  // Temblor del pulso: dos ondas lentas con fase al azar, nunca más del 12 % del grueso.
  const fase1 = rnd() * Math.PI * 2;
  const fase2 = rnd() * Math.PI * 2;
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    const p = punto(c, t);
    const d = tangente(c, t);
    const l = Math.hypot(d.x, d.y) || 1;
    const n = { x: -d.y / l, y: d.x / l };
    // Entra con presión, se sostiene y se levanta afilado (la salida es más larga que la entrada).
    const forma = Math.pow(Math.sin(Math.PI * Math.pow(t, aterriza)), 0.62);
    const temblor = 1 + 0.07 * Math.sin(t * 7 + fase1) + 0.05 * Math.sin(t * 17 + fase2);
    const w = Math.max(0.35, grosor * forma * temblor) / 2;
    izq.push({ x: p.x + n.x * w, y: p.y + n.y * w });
    der.push({ x: p.x - n.x * w, y: p.y - n.y * w });
  }
  const ida = izq.map((p, i) => `${i ? "L" : "M"}${f(p.x)} ${f(p.y)}`).join("");
  const vuelta = der.reverse().map((p) => `L${f(p.x)} ${f(p.y)}`).join("");
  return `${ida}${vuelta}Z`;
}

export type Trazo = { centro: string; relleno: string; grosor: number };

/** Subrayado a mano: un solo trazo apenas combado, que sube un poco al final. */
export function subrayado(ancho: number, alto: number, semilla: number, grosor: number): Trazo[] {
  const rnd = azar(semilla);
  const y0 = alto * (0.62 + rnd() * 0.12);
  const y1 = alto * (0.32 + rnd() * 0.12);
  const c: Curva = [
    { x: grosor * 0.6, y: y0 },
    { x: ancho * (0.28 + rnd() * 0.08), y: alto * (0.18 + rnd() * 0.1) },
    { x: ancho * (0.62 + rnd() * 0.08), y: alto * (0.2 + rnd() * 0.12) },
    { x: ancho - grosor * 0.6, y: y1 },
  ];
  return [{ centro: centro(c), relleno: pincel(c, grosor, rnd, 0.5), grosor }];
}
