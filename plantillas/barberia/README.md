# Barbería · "Rótulo y navaja"

Sitio para una barbería: servicios, barberos, galería, antes y después, productos y cita por
WhatsApp con día, hora y barbero.

## Concepto

Una barbería mexicana es un oficio de barrio con modales de sastre: el letrero pintado a mano en
el vidrio, la nota de remisión con folio, la toalla caliente, un foco de tungsteno sobre la silla.
El sitio tiene que sentirse como entrar a ese local de noche: oscuro, cálido y preciso. Casi nada
brilla, y lo que brilla se usa poco y solo para lo que importa: la acción, el precio, la hora
elegida.

La interacción se porta como el oficio: **cortes limpios que se revelan en diagonal a 45°, el
ángulo de la navaja; nada rebota, todo asienta.** No queremos parecer app: queremos parecer local,
letrero y nota.

## Referencias

1. **Rótulos pintados a mano en el vidrio de las peluquerías del centro.** Letra grande con
   filete, el número de la casa pintado en la puerta. → La display a gran tamaño, los numerales
   de sección y la regla que se dibuja antes del título.
2. **La nota de remisión de papelería mexicana.** Talonario, folio impreso, renglones punteados,
   la perforación para arrancar el talón. → El ticket de la cita, el folio, la voz mono de precios
   y horas, y el gesto de arrancar el talón al mandarlo.
3. **La fotografía de Gabriel Figueroa en el cine mexicano de los 40 y 50.** Un solo foco duro,
   sombras profundas con detalle, un contraluz que recorta la silueta. → La dirección de foto, los
   fondos y el grano encima de todo. Ningún degradado.

## Sistema

- **Display** según la marca (de contraste alto de rótulo de vidrio; de lámina pintada en
  mayúsculas; o expandida, de vinil de barbería nueva), **texto** en una grotesca un poco
  condensada con trazo humano, **mono** tabular para folio, horas y precios.
- Escala: 11 · 12.5 · 14 · 15.5 · 18 · 24 · display fluida. Interlínea display 0.86–0.96, texto
  1.55, cejas 1.2 con tracking .16em.
- Radios según la marca (recta 2/3/4 · suave 8/14/22 · redonda 14/22/32).
- **Una sola sombra**, solo para lo que flota. Lo demás se separa con renglones. Punteado para lo
  que es "nota". Sin glassmorphism: lo fijo es fondo opaco con un renglón.
- Espaciado base 4: sección 96/144, bloque 56/80, grupo 24/32, dentro de un grupo 12/16.

## Movimiento

- **Curvas**: salida `cubic-bezier(.22,1,.36,1)` para lo que entra; **corte**
  `cubic-bezier(.77,0,.18,1)` para revelados con máscara (acelera y frena como un pase de navaja);
  resortes casi críticos para lo que se arrastra o se presiona.
- **Duraciones**: presión 120 ms · hover 240 ms · cambio de interfaz 320 ms · revelado 850 ms ·
  nada pasa de 1.1 s.
- **Coreografía de sección**: la regla se dibuja de izquierda a derecha → la ceja → el título
  renglón por renglón con máscara (70 ms entre renglones) → el texto → las imágenes **se cortan en
  diagonal a 45°** con 90 ms de desfase por columna. Las imágenes nunca entran con fade-up.
- **Lista → detalle**: la misma foto viaja (layout animation); no hay cortes a negro.

## Momentos firma

| Pantalla | Momento | Componente |
|---|---|---|
| Portada | El kit de herramientas se desarma con el scroll (vista "exploded") y rebobina. | (no incluido) |
| Todo el sitio | Revelado en diagonal a 45°, el ángulo de la navaja. | `components/ui/Revelar.tsx` |
| Carta | Al sumar un servicio, un talón con su precio sale del + y vuela a "Tu cita". | (no incluido) |
| Barberos | Mantén presionado un retrato: se corta en diagonal y aparece su trabajo. | (no incluido) |
| Antes y después | Una navaja que se arrastra con el dedo. | `components/inicio/AntesDespues.tsx` |
| Galería | La foto crece desde el mosaico a pantalla completa y regresa a su lugar. | (no incluido) |
| Día y hora | "Tu silla": la barra del día del barbero con tu bloque de tiempo acomodado. | (no incluido) |
| Enviada | Al mandar, te quedas con el talón: cae arrancado por la perforación, con folio, día, hora y con quién. | (no incluido) |
| 404 | "Esta página ya se rapó." | — |
