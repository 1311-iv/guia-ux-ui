/** Marca de "Vista previa". Se quita con `ajustes.vistaPrevia = false` en src/config/menu.ts (no se incluye: tenía los datos del cliente). */
export function VistaPrevia({ sinPastilla = false }: { sinPastilla?: boolean }) {
  return (
    <>
      <div className="cinta pointer-events-none fixed inset-x-0 top-0 z-[70] h-1.5 opacity-90" aria-hidden />
      {!sinPastilla && (
        <div
          role="note"
          className="pointer-events-none fixed top-3 left-1/2 z-[45] -translate-x-1/2 rounded-[4px] border border-acento/50 bg-fondo/85 px-3.5 py-1 whitespace-nowrap backdrop-blur"
        >
          <span className="t-etiqueta text-acento">Vista previa</span>
        </div>
      )}
    </>
  );
}
