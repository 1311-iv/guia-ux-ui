import type { Dia, HorarioDia } from "../config/tipos.ts";

const DIAS: Dia[] = ["domingo", "lunes", "martes", "miercoles", "jueves", "viernes", "sabado"];
const NOMBRE: Record<Dia, string> = {
  lunes: "lunes", martes: "martes", miercoles: "miércoles", jueves: "jueves",
  viernes: "viernes", sabado: "sábado", domingo: "domingo",
};

export type Estado = { abierto: boolean; texto: string };

function minutos(hhmm: string): number {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + (m || 0);
}

export function hora12(hhmm: string): string {
  const [h, m] = hhmm.split(":").map(Number);
  const sufijo = h >= 12 ? "p. m." : "a. m.";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return m ? `${h12}:${String(m).padStart(2, "0")} ${sufijo}` : `${h12} ${sufijo}`;
}

/** Día y minuto actuales en la zona horaria del negocio. */
function ahoraEn(zona: string, fecha: Date): { dia: number; min: number } {
  const partes = new Intl.DateTimeFormat("en-US", {
    timeZone: zona, weekday: "short", hour: "2-digit", minute: "2-digit", hour12: false,
  }).formatToParts(fecha);
  const get = (t: string) => partes.find((p) => p.type === t)?.value ?? "";
  const dia = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(get("weekday"));
  return { dia, min: (Number(get("hour")) % 24) * 60 + Number(get("minute")) };
}

/** null si el horario todavía no está capturado. */
export function estadoAhora(horario: Record<Dia, HorarioDia>, zona: string, fecha = new Date()): Estado | null {
  if (DIAS.every((d) => horario[d] === null)) return null;
  const { dia, min } = ahoraEn(zona, fecha);

  // ¿Sigue abierto un turno de ayer que cruza la medianoche?
  const ayer = horario[DIAS[(dia + 6) % 7]];
  if (ayer && ayer !== "cerrado" && minutos(ayer.cierra) < minutos(ayer.abre) && min < minutos(ayer.cierra)) {
    return { abierto: true, texto: `Abierto · cierra ${hora12(ayer.cierra)}` };
  }
  const hoy = horario[DIAS[dia]];
  if (hoy && hoy !== "cerrado") {
    const a = minutos(hoy.abre);
    const c = minutos(hoy.cierra);
    const cruza = c < a;
    if (min >= a && (cruza || min < c)) return { abierto: true, texto: `Abierto · cierra ${hora12(hoy.cierra)}` };
    if (min < a) return { abierto: false, texto: `Cerrado · abre hoy ${hora12(hoy.abre)}` };
  }
  for (let i = 1; i <= 7; i++) {
    const d = DIAS[(dia + i) % 7];
    const h = horario[d];
    if (h && h !== "cerrado") {
      return { abierto: false, texto: `Cerrado · abre ${i === 1 ? "mañana" : `el ${NOMBRE[d]}`} ${hora12(h.abre)}` };
    }
  }
  return { abierto: false, texto: "Cerrado" };
}

export function filasHorario(horario: Record<Dia, HorarioDia>): { dia: string; texto: string }[] {
  const orden: Dia[] = ["lunes", "martes", "miercoles", "jueves", "viernes", "sabado", "domingo"];
  return orden.map((d) => {
    const h = horario[d];
    const texto = h === null ? "Por confirmar" : h === "cerrado" ? "Cerrado" : `${hora12(h.abre)} – ${hora12(h.cierra)}`;
    return { dia: NOMBRE[d][0].toUpperCase() + NOMBRE[d].slice(1), texto };
  });
}
