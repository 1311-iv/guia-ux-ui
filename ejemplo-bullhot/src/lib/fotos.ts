import manifiesto from "@/generated/fotos.json";
import { capasPrecargadas } from "./precarga";

export type Variante = { w: number; avif: string; webp: string; bytes: number };
export type FotoArmada = { w: number; h: number; variantes: Variante[]; lqip: string };
export type FuenteBloque = { w: number; h: number; avif: string; webp: string; bytes: number };
export type Bloque = {
  x: number; y: number; w: number; h: number;      // normalizados al escenario (0–1)
  src: { sm: FuenteBloque; lg: FuenteBloque };
  bordes: { der: (number | null)[]; izq: (number | null)[] };
  /** Desplazamiento vertical (normalizado) para la pose "armada". */
  armado: number;
};
export type Capas = { w: number; h: number; origen: { x: number; y: number }; bloques: Bloque[] };

type Entrada = {
  slug: string;
  armada: FotoArmada;
  explotada: { w: number; h: number; bloques: number; capas: string; bytes: number };
};

const datos = manifiesto as Record<string, Entrada>;

export function fotoDe(nombre: string | null | undefined): Entrada | undefined {
  return nombre ? datos[nombre] : undefined;
}

export function srcSet(v: Variante[], formato: "avif" | "webp") {
  return v.map((x) => `${x[formato]} ${x.w}w`).join(", ");
}

/* ───────── carga diferida de la vista explotada ───────── */

const cache = new Map<string, Promise<Capas>>();

/** fetch que reintenta (con datos malos a veces falla la primera vez). */
async function pedir(url: string, intentos = 3): Promise<Response> {
  for (let i = 0; ; i++) {
    try {
      const r = await fetch(url);
      if (r.ok) return r;
      throw new Error(`No cargó ${url} (${r.status})`);
    } catch (err) {
      if (i >= intentos - 1) throw err;
    }
    await new Promise((listo) => setTimeout(listo, 800 * (i + 1)));
  }
}

export function cargarCapas(nombre: string): Promise<Capas> {
  const e = fotoDe(nombre);
  if (!e) return Promise.reject(new Error(`Sin foto: ${nombre}`));
  let p = cache.get(nombre);
  if (!p) {
    // Si el preloader ya las bajó, se usan esas; si aquello falló, se piden de nuevo.
    const url = e.explotada.capas;
    const pre = capasPrecargadas(url) as Promise<Capas> | undefined;
    const deRed = () => pedir(url).then((r) => r.json() as Promise<Capas>);
    p = pre ? pre.catch(deRed) : deRed();
    p.catch(() => cache.delete(nombre));
    cache.set(nombre, p);
  }
  return p;
}

const precargadas = new Set<string>();

/** Se llama con la intención (hover, dedo encima, foco) para que al abrir ya esté todo. */
export function precargar(nombre: string | null) {
  if (!nombre || precargadas.has(nombre) || typeof document === "undefined") return;
  precargadas.add(nombre);
  const tam = tamanoCapas();
  cargarCapas(nombre)
    .then((c) => {
      for (const b of c.bloques) {
        const link = document.createElement("link");
        link.rel = "preload";
        link.as = "image";
        link.type = "image/avif";
        link.href = b.src[tam].avif;
        document.head.appendChild(link);
      }
    })
    .catch(() => precargadas.delete(nombre));
}

/** "lg" en pantallas densas o grandes; "sm" en el resto. */
export function tamanoCapas(): "sm" | "lg" {
  if (typeof window === "undefined") return "sm";
  const altoEscena = Math.min(window.innerHeight * 0.72, 900);
  return altoEscena * (window.devicePixelRatio || 1) > 1000 ? "lg" : "sm";
}
