import type { GrupoDeOpciones, Producto } from "../config/tipos.ts";

/** Opciones elegidas: id del grupo → ids de opciones. */
export type Seleccion = Record<string, string[]>;

export type Linea = {
  id: string;
  productoId: string;
  cantidad: number;
  seleccion: Seleccion;
  nota: string;
};

export const MAX_CANTIDAD = 20;
export const MAX_NOTA = 140;

const dinero = new Intl.NumberFormat("es-MX", {
  style: "currency",
  currency: "MXN",
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

/** $129 · $129.50 · "Por confirmar" si no hay precio. */
export function formatoDinero(n: number | null): string {
  return n === null ? "Por confirmar" : dinero.format(n);
}

export function seleccionInicial(p: Producto): Seleccion {
  const sel: Seleccion = {};
  for (const g of p.opciones ?? []) {
    sel[g.id] = g.obligatorio && g.tipo === "una" && g.opciones[0] ? [g.opciones[0].id] : [];
  }
  return sel;
}

/** Quita lo que ya no existe en la configuración (si cambió el menú desde que se guardó el carrito). */
export function limpiarSeleccion(p: Producto, sel: Seleccion | undefined): Seleccion {
  const limpia: Seleccion = {};
  for (const g of p.opciones ?? []) {
    const validas = (sel?.[g.id] ?? []).filter((id) => g.opciones.some((o) => o.id === id));
    const tope = g.tipo === "una" ? 1 : g.maximo ?? g.opciones.length;
    limpia[g.id] = validas.slice(0, tope);
    if (g.obligatorio && g.tipo === "una" && limpia[g.id].length === 0 && g.opciones[0]) {
      limpia[g.id] = [g.opciones[0].id];
    }
  }
  return limpia;
}

export function gruposFaltantes(p: Producto, sel: Seleccion): GrupoDeOpciones[] {
  return (p.opciones ?? []).filter(
    (g) => g.obligatorio && g.opciones.length > 0 && (sel[g.id]?.length ?? 0) === 0,
  );
}

/** Precio de una pieza con sus opciones. null si falta algún precio.
 *  Una opción con `precio` (un tamaño) reemplaza el precio del producto; `extra` se suma. */
export function precioUnitario(p: Producto, sel: Seleccion): number | null {
  let base = p.precio;
  let extras = 0;
  for (const g of p.opciones ?? []) {
    for (const id of sel[g.id] ?? []) {
      const o = g.opciones.find((x) => x.id === id);
      if (!o) continue;
      if (o.precio !== undefined) base = o.precio;
      else if (o.extra === null) return null;
      else extras += o.extra ?? 0;
    }
  }
  return base === null ? null : base + extras;
}

/** Precio fijo, o el más barato de sus tamaños ("desde $X"). La lista del menú ya no muestra
 *  precio; hoy solo lo usan las pruebas. */
export function precioDeLista(p: Producto): { precio: number | null; desde: boolean } {
  const tamanos = (p.opciones ?? []).flatMap((g) => g.opciones).filter((o) => o.precio !== undefined);
  if (!tamanos.length) return { precio: p.precio, desde: false };
  const precios = tamanos.map((o) => o.precio ?? null);
  if (precios.some((x) => x === null)) return { precio: null, desde: false };
  const numeros = precios as number[];
  return { precio: Math.min(...numeros), desde: new Set(numeros).size > 1 };
}

/** ["Tipo de papas: De gajo", …] para mostrar y para el mensaje. */
export function resumenOpciones(p: Producto, sel: Seleccion): string[] {
  const partes: string[] = [];
  for (const g of p.opciones ?? []) {
    const nombres = (sel[g.id] ?? [])
      .map((id) => g.opciones.find((o) => o.id === id))
      .filter((o): o is NonNullable<typeof o> => Boolean(o))
      .map((o) => (o.extra ? `${o.nombre} (+${formatoDinero(o.extra)})` : o.nombre));
    if (nombres.length) partes.push(`${g.titulo}: ${nombres.join(", ")}`);
  }
  return partes;
}

export function mismaSeleccion(a: Seleccion, b: Seleccion): boolean {
  const claves = new Set([...Object.keys(a), ...Object.keys(b)]);
  for (const k of claves) {
    const x = [...(a[k] ?? [])].sort().join("|");
    const y = [...(b[k] ?? [])].sort().join("|");
    if (x !== y) return false;
  }
  return true;
}

export type Totales = {
  piezas: number;
  /** null si algún producto del carrito no tiene precio todavía. */
  total: number | null;
  /** Suma de lo que sí tiene precio. */
  parcial: number;
};

export function totales(lineas: Linea[], buscar: (id: string) => Producto | undefined): Totales {
  let piezas = 0;
  let parcial = 0;
  let completo = true;
  for (const l of lineas) {
    const p = buscar(l.productoId);
    if (!p) continue;
    piezas += l.cantidad;
    const u = precioUnitario(p, l.seleccion);
    if (u === null) completo = false;
    else parcial += u * l.cantidad;
  }
  return { piezas, parcial, total: completo ? parcial : null };
}
