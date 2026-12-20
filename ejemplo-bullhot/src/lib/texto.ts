/** Largo del pedazo más largo de un nombre que no se puede partir. El renglón se puede cortar
 *  en los espacios y después de un guion ("Hambur-" / "Gruesa"), como en el menú impreso. */
export function palabraMasLarga(nombre: string, minimo = 4): number {
  return Math.max(...nombre.split(/\s+|(?<=-)/).map((p) => p.length), minimo);
}

/** La fuente de rótulo en mayúsculas con interlineado 0.88: el acento de una línea de abajo (ALEMÁN) se
 *  mete en las letras de arriba y desaparece. Si el nombre lleva acento, se abre un poco. */
export function interlineadoTitulo(nombre: string): number | undefined {
  return /[áéíóúü]/i.test(nombre) ? 1 : undefined;
}
