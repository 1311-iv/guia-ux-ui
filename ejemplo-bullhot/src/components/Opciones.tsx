"use client";

import { motion } from "motion/react";
import type { GrupoDeOpciones } from "@/config/tipos";
import { formatoDinero, type Seleccion } from "@/lib/precio";

type Props = {
  grupos: GrupoDeOpciones[];
  seleccion: Seleccion;
  onCambio: (s: Seleccion) => void;
  vistaPrevia: boolean;
  idBase: string;
};

export function Opciones({ grupos: todos, seleccion, onCambio, vistaPrevia, idBase }: Props) {
  // Un grupo sin opciones todavía (p. ej. salsas pendientes) solo se ve en vista previa.
  const grupos = todos.filter((g) => g.opciones.length > 0 || vistaPrevia);
  if (!grupos.length) return null;
  return (
    <div className="flex flex-col gap-7">
      {grupos.map((g) => {
        if (!g.opciones.length) {
          return (
            <div key={g.id} className="min-w-0">
              <p className="mb-3 flex items-baseline justify-between gap-3">
                <span className="t-etiqueta text-tenue">{g.titulo}</span>
                <span className="text-xs text-acento/80">por confirmar</span>
              </p>
              <p className="rounded-[4px] border border-dashed border-linea px-4 py-3 text-sm text-apagado">
                Las opciones salen del menú impreso (pendiente).
              </p>
            </div>
          );
        }
        const elegidas = seleccion[g.id] ?? [];
        const alternar = (id: string) => {
          let nuevas: string[];
          if (g.tipo === "una") nuevas = [id];
          else if (elegidas.includes(id)) nuevas = elegidas.filter((x) => x !== id);
          else nuevas = [...elegidas, id].slice(-(g.maximo ?? g.opciones.length));
          onCambio({ ...seleccion, [g.id]: nuevas });
        };
        const tituloId = `${idBase}-${g.id}`;
        return (
          <fieldset key={g.id} className="min-w-0">
            <legend id={tituloId} className="mb-3 flex w-full items-baseline justify-between gap-3">
              <span className="t-etiqueta text-tenue">{g.titulo}</span>
              <span className="text-xs text-apagado">
                {g.obligatorio ? "Elige una" : g.maximo ? `Hasta ${g.maximo}` : "Opcional"}
                {vistaPrevia && g.porConfirmar && <span className="ml-2 text-acento/80">· por confirmar</span>}
              </span>
            </legend>
            <div
              role={g.tipo === "una" ? "radiogroup" : "group"}
              aria-labelledby={tituloId}
              className="flex flex-wrap gap-2"
            >
              {g.opciones.map((o) => {
                const activa = elegidas.includes(o.id);
                return (
                  <button
                    key={o.id}
                    type="button"
                    role={g.tipo === "una" ? "radio" : "checkbox"}
                    aria-checked={activa}
                    onClick={() => alternar(o.id)}
                    className={`relative isolate min-h-12 rounded-[4px] border px-5 text-[0.95rem] font-semibold transition-colors duration-200 ${
                      activa ? "border-transparent text-fondo" : "border-linea text-tinta hover:border-tenue"
                    }`}
                  >
                    {activa && (
                      <motion.span
                        layoutId={g.tipo === "una" ? `pastilla-${idBase}-${g.id}` : undefined}
                        className="absolute inset-0 -z-10 rounded-[4px] bg-acento"
                        transition={{ type: "spring", stiffness: 420, damping: 34 }}
                        initial={g.tipo === "una" ? false : { scale: 0.6, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                      />
                    )}
                    {o.nombre}
                    {typeof o.precio === "number" ? (
                      <span className="ml-1.5 opacity-70 num">{formatoDinero(o.precio)}</span>
                    ) : o.extra ? (
                      <span className="ml-1.5 opacity-70 num">+{formatoDinero(o.extra)}</span>
                    ) : null}
                  </button>
                );
              })}
            </div>
          </fieldset>
        );
      })}
    </div>
  );
}
