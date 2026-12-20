"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { buscarProducto } from "./catalogo.ts";
import { limpiarSeleccion, MAX_CANTIDAD, MAX_NOTA, mismaSeleccion, type Linea, type Seleccion } from "./precio.ts";

type Datos = {
  lineas: Linea[];
  nombre: string;
  comentarios: string;
  /** Momento en que se abrió WhatsApp con el pedido (para preguntar si ya se envió). */
  enviadoEn: number | null;
};

type Acciones = {
  agregar: (l: { productoId: string; cantidad: number; seleccion: Seleccion; nota: string }) => string;
  reemplazar: (id: string, l: { cantidad: number; seleccion: Seleccion; nota: string }) => void;
  cambiarCantidad: (id: string, cantidad: number) => void;
  quitar: (id: string) => { linea: Linea; indice: number } | null;
  restaurar: (linea: Linea, indice: number) => void;
  vaciar: () => void;
  setNombre: (v: string) => void;
  setComentarios: (v: string) => void;
  marcarEnviado: (v: number | null) => void;
};

const nuevoId = () => Math.random().toString(36).slice(2, 10);
const clamp = (n: number) => Math.max(1, Math.min(MAX_CANTIDAD, Math.round(n) || 1));

/** Lo guardado puede venir de una versión vieja del menú: se valida contra la configuración actual. */
function sanear(lineas: unknown): Linea[] {
  if (!Array.isArray(lineas)) return [];
  const out: Linea[] = [];
  for (const l of lineas as Partial<Linea>[]) {
    const p = l && typeof l.productoId === "string" ? buscarProducto(l.productoId) : undefined;
    if (!p) continue;
    out.push({
      id: typeof l.id === "string" ? l.id : nuevoId(),
      productoId: p.id,
      cantidad: clamp(Number(l.cantidad)),
      seleccion: limpiarSeleccion(p, l.seleccion),
      nota: typeof l.nota === "string" ? l.nota.slice(0, MAX_NOTA) : "",
    });
  }
  return out;
}

export const useCarrito = create<Datos & Acciones>()(
  persist(
    (set, get) => ({
      lineas: [],
      nombre: "",
      comentarios: "",
      enviadoEn: null,

      agregar: ({ productoId, cantidad, seleccion, nota }) => {
        const notaLimpia = nota.trim().slice(0, MAX_NOTA);
        const igual = get().lineas.find(
          (l) => l.productoId === productoId && l.nota.trim() === notaLimpia && mismaSeleccion(l.seleccion, seleccion),
        );
        if (igual) {
          set({ lineas: get().lineas.map((l) => (l === igual ? { ...l, cantidad: clamp(l.cantidad + cantidad) } : l)) });
          return igual.id;
        }
        const id = nuevoId();
        set({ lineas: [...get().lineas, { id, productoId, cantidad: clamp(cantidad), seleccion, nota: notaLimpia }] });
        return id;
      },

      reemplazar: (id, { cantidad, seleccion, nota }) =>
        set({
          lineas: get().lineas.map((l) =>
            l.id === id ? { ...l, cantidad: clamp(cantidad), seleccion, nota: nota.trim().slice(0, MAX_NOTA) } : l,
          ),
        }),

      cambiarCantidad: (id, cantidad) =>
        set({ lineas: get().lineas.map((l) => (l.id === id ? { ...l, cantidad: clamp(cantidad) } : l)) }),

      quitar: (id) => {
        const indice = get().lineas.findIndex((l) => l.id === id);
        if (indice < 0) return null;
        const linea = get().lineas[indice];
        set({ lineas: get().lineas.filter((l) => l.id !== id) });
        return { linea, indice };
      },

      restaurar: (linea, indice) => {
        const lineas = [...get().lineas];
        lineas.splice(Math.min(indice, lineas.length), 0, linea);
        set({ lineas });
      },

      vaciar: () => set({ lineas: [], comentarios: "", enviadoEn: null }),
      setNombre: (nombre) => set({ nombre: nombre.slice(0, 60) }),
      setComentarios: (comentarios) => set({ comentarios: comentarios.slice(0, 200) }),
      marcarEnviado: (enviadoEn) => set({ enviadoEn }),
    }),
    {
      name: "bullhot-carrito",
      version: 1,
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
      partialize: (s) => ({ lineas: s.lineas, nombre: s.nombre, comentarios: s.comentarios, enviadoEn: s.enviadoEn }),
      merge: (guardado, actual) => {
        const g = (guardado ?? {}) as Partial<Datos>;
        return {
          ...actual,
          lineas: sanear(g.lineas),
          nombre: typeof g.nombre === "string" ? g.nombre : "",
          comentarios: typeof g.comentarios === "string" ? g.comentarios : "",
          enviadoEn: typeof g.enviadoEn === "number" ? g.enviadoEn : null,
        };
      },
    },
  ),
);
