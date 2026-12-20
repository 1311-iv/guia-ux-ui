import type { Producto } from "../config/tipos.ts";
import { formatoDinero, precioUnitario, resumenOpciones, totales, type Linea } from "./precio.ts";

export type DatosPedido = {
  negocio: string;
  lineas: Linea[];
  buscar: (id: string) => Producto | undefined;
  nombre?: string;
  comentarios?: string;
  vistaPrevia?: boolean;
};

/** Texto que llega al WhatsApp del negocio. WhatsApp respeta *negritas* y saltos de línea. */
export function construirMensaje(d: DatosPedido): string {
  const r: string[] = [];
  if (d.vistaPrevia) r.push("*[VISTA PREVIA · pedido de prueba]*", "");
  r.push(`¡Hola, ${d.negocio}! 🔥 Quiero hacer este pedido:`, "");

  let n = 0;
  for (const l of d.lineas) {
    const p = d.buscar(l.productoId);
    if (!p) continue;
    n += 1;
    const u = precioUnitario(p, l.seleccion);
    const importe = u === null ? "precio por confirmar" : formatoDinero(u * l.cantidad);
    r.push(`${n}) ${l.cantidad} × *${p.nombre}* — ${importe}`);
    for (const o of resumenOpciones(p, l.seleccion)) r.push(`   · ${o}`);
    const nota = l.nota.trim();
    if (nota) r.push(`   · Nota: ${nota}`);
  }

  const t = totales(d.lineas, d.buscar);
  r.push("");
  if (t.total !== null) {
    r.push(`*Total: ${formatoDinero(t.total)}*`);
  } else if (t.parcial > 0) {
    r.push(`*Total: ${formatoDinero(t.parcial)} + productos con precio por confirmar*`);
  } else {
    r.push("*Total: por confirmar*");
  }
  r.push(`Piezas: ${t.piezas}`);

  const nombre = d.nombre?.trim();
  const comentarios = d.comentarios?.trim();
  if (nombre) r.push(`A nombre de: ${nombre}`);
  if (comentarios) r.push(`Comentarios: ${comentarios}`);
  r.push("", "Enviado desde el menú digital.");
  return r.join("\n");
}

export function enlaceWhatsApp(numero: string, mensaje?: string): string {
  const base = `https://wa.me/${numero.replace(/\D/g, "")}`;
  return mensaje ? `${base}?text=${encodeURIComponent(mensaje)}` : base;
}
