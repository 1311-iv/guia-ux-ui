# Florería

Catálogo de arreglos con detalle, tarjeta de dedicatoria y pedido por WhatsApp. No trae código
aquí: lo que vale la pena es su auditoría y cómo convirtió "la tarjeta que llega con el ramo" en el
centro del sitio.

## La auditoría (antes de rediseñar)

Capturas a 390 y 1440 px. Lo que se veía genérico o hecho por IA:

1. **Hero con título en serif + palabra en itálica de color + un botón.** El patrón más repetido de
   las plantillas "de lujo". Hay que decidir por qué esa frase y no otra.
2. **Catálogo de tarjetas en arco**, todas con la misma sombra en cuadrícula de 3–4. Sin fotos,
   cada tarjeta era un gris con un óvalo: parecía maqueta.
3. **Fade-up parejo en casi todo.**
4. **Copy genérico**: "Elige el tuyo.", "Tres pasos y listo.", "Aún no eliges flores.", "Atelier
   floral". Frases de catálogo, no de un negocio concreto.
5. **Íconos de librería** (bolsa, flecha, ojo, capas) en botones y estados vacíos: correctos pero
   anónimos.
6. **Chips de filtro que se cortan a mitad** en 390 px sin indicar que hay más.
7. **Detalle con cajas vacías** cuando faltan fotos, y extras con ilustraciones que compiten con
   el arreglo.
8. **Estado vacío del pedido** con un círculo y un ícono: funcional, sin personalidad.
9. **Tipografía**: la display bien elegida, pero el cuerpo era la fuente por default y la
   jerarquía entre cejas, precios y títulos era plana.
10. **Pie genérico**: nombre, dos links y copyright.

Y relleno: teléfono de ejemplo `55 0000 0000` y datos de zona escritos en el código en vez de venir
del archivo de datos.

## Concepto

Una florería de barrio que se siente como una casa de flores de autor: papel, luz de taller, flor
recién cortada. **Cálido, cercano y muy bien hecho, como una tarjeta escrita a mano que llega con
un ramo.** La marca se reconoce por la forma de hablar (frases cortas, nombres de flores, la
tarjeta como protagonista), no por adornos. Lo local manda: colonia, precios en pesos, horario
real.

## Referencias

- **Editorial de flores de temporada**: mucho aire, fotos grandes sin marco, pies de foto cortos,
  numeración discreta.
- **Empaque de papelería fina**: sello seco, papel grueso, una sola tinta, la tarjeta como objeto.
- **Señalética de taller de barrio**: letreros pintados a mano, horario escrito con tiza, precios
  en la pared. Directo, sin ornamento.

## Sistema y movimiento

- La fuente de la **tarjeta** (script, manuscrita o de máquina de escribir, según el negocio) vive
  **solo en la tarjeta**, nunca en la interfaz.
- Texto en dos pesos (400 y 500). Cejas en mayúsculas con tracking 0.16 em. Precios tabulares.
- Una sola sombra para lo que flota; las tarjetas se separan con línea y tono.
- Curvas: salida `cubic-bezier(.22,1,.36,1)`; suave `cubic-bezier(.65,0,.35,1)` para lo que cambia
  de lugar. 160 ms botón, 260 ms estados, 480–620 ms capas o páginas.
- Las tarjetas del catálogo entran con 40 ms de diferencia y solo una vez. El detalle comparte el
  arreglo con la lista (transición de vista).

## Momentos firma

- **Inicio**: la tarjeta de dedicatoria se escribe sola con la fuente de tarjeta mientras el
  arreglo se abre capa por capa con el scroll.
- **Catálogo**: cada arreglo tiene su propia luz de fondo, tomada de sus flores.
- **Detalle**: al cambiar de tamaño, el número de flores se cuenta de golpe, como en una lista de
  compra.
- **Pedido**: el mensaje de WhatsApp se ve como nota de taller, con folio escrito a mano.
- **Estado vacío**: un ramo sin armar, con una tarjeta en blanco esperando nombre.
