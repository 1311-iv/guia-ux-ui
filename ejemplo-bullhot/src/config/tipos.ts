/** Tipos del archivo de configuración. No hace falta tocar este archivo para cambiar precios. */

export type Dia = "lunes" | "martes" | "miercoles" | "jueves" | "viernes" | "sabado" | "domingo";

/** "cerrado", un turno { abre, cierra } en formato 24 h ("17:00"), o null si aún no lo sabemos. */
export type HorarioDia = "cerrado" | { abre: string; cierra: string } | null;

export type Opcion = {
  id: string;
  nombre: string;
  /** Pesos que se suman al precio del producto. 0 (o sin poner) si no cambia el precio. null = pendiente. */
  extra?: number | null;
  /** Para tamaños: precio COMPLETO del producto en esta opción (reemplaza el `precio` del producto).
   *  Ej.: 30 cm → precio: 65 · 50 cm → precio: 95. null = pendiente. */
  precio?: number | null;
};

export type GrupoDeOpciones = {
  id: string;
  titulo: string;
  /** "una" = elige una (radio). "varias" = puede elegir varias (casillas). */
  tipo: "una" | "varias";
  obligatorio: boolean;
  /** Para "varias": máximo que se puede elegir. */
  maximo?: number;
  /** Si todavía no se saben (p. ej. las salsas), se deja vacío: en vista previa se ve un
   *  recuadro de pendiente y en el sitio final el grupo no aparece. */
  opciones: Opcion[];
  /** true si el menú impreso no lo dice claro y hay que confirmarlo con el cliente. */
  porConfirmar?: boolean;
};

export type Producto = {
  id: string;
  nombre: string;
  /** Nombre base de la foto en FotosMenu (sin _1 / _2). null si no tiene foto. */
  foto: string | null;
  /** Texto tal cual viene en el menú. null = pendiente. */
  descripcion: string | null;
  /** Precio en pesos, sin signo. null = pendiente. */
  precio: number | null;
  /** Lo que acompaña al platillo y NO sale en la vista explotada (p. ej. "papas"). */
  incluye?: string[];
  opciones?: GrupoDeOpciones[];
  /** Ocultar sin borrarlo (p. ej. si se acabó). */
  oculto?: boolean;
};

export type Categoria = {
  id: string;
  nombre: string;
  /** Frase corta bajo el título de la sección. */
  nota?: string;
  productos: Producto[];
};

export type Red = { nombre: string; url: string | null };

export type Negocio = {
  nombre: string;
  giro: string;
  eslogan: string | null;
  whatsapp: string;
  direccion: string;
  mapsUrl: string;
  zonaHoraria: string;
  horario: Record<Dia, HorarioDia>;
  redes: Red[];
};
