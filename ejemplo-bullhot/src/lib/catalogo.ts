import { categorias } from "../config/menu.ts";
import type { Producto } from "../config/tipos.ts";

export const categoriasVisibles = categorias
  .map((c) => ({ ...c, productos: c.productos.filter((p) => !p.oculto) }))
  .filter((c) => c.productos.length > 0);

const porId = new Map<string, Producto>();
for (const c of categoriasVisibles) for (const p of c.productos) porId.set(p.id, p);

export function buscarProducto(id: string): Producto | undefined {
  return porId.get(id);
}
