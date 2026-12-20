# Sistema: tokens con significado

Un sistema de diseño genérico tiene siete radios, una sombra por componente y el color de marca en
todas partes. Aquí cada token tiene un trabajo, y se nombra por el papel que juega en el objeto
real, no por su valor.

## Color por rol (sin paleta)

**Aquí no hay colores, a propósito.** La paleta la trae cada proyecto. Lo que sí es estructura es
cuántos roles hay, qué hace cada uno y cuánto ocupa:

| Rol | Trabajo | Regla |
|---|---|---|
| `fondo` | El material: el papel, el pizarrón, el local de noche. | ~85 % de la pantalla. Nunca blanco ni negro puros. |
| `superficie` / `superficie-2` | El papel encima del papel: hojas, campos, bandas alternas. | Agrupan por tono, no por sombra. |
| `linea` | El renglón, el filete de imprenta, la perforación. | Siempre 1 px. Todas las divisiones son renglones, no sombras. |
| `tinta` | Lo que se lee. | Nunca negro ni blanco puros. |
| `tenue` | Lo secundario. | Siempre con contraste AA (≥ 4.5:1). |
| `acento` | La acción principal, lo elegido, lo que tiene nombre. | **Una sola acción llena por vista.** Menos del 10 % de la pantalla. |
| `whatsapp` (o el canal que sea) | Solo el botón que abre ese canal. | Es el único lugar donde aparece. El usuario lo reconoce sin leer. |
| `error` | Validación y "cerrado". | Puntual. |

Reglas que no dependen de la paleta:

- Sin degradados de color. Sin glow. Sin sombras de color.
- Si las plantillas generan la paleta de un solo color de marca (en OKLCH), el contraste AA se
  calcula, no se adivina.
- Con `prefers-reduced-transparency`, todo lo translúcido queda sólido.

## Radios: pocos y con significado

Tres radios, y la marca se reconoce por su forma:

- Un proyecto con esquinas de **4 px en todo lo que se toca** (botones, chips, opciones, contador,
  campos, el "+"): cuadrado como letrero, no pastilla. Solo son redondos los puntos de estado, el
  contador del carrito y la pastilla flotante del pedido (la excepción, documentada).
- Una plantilla con **radios por marca**: rectas 2/3/4 px con botones de 3 px (etiqueta impresa)
  o redondas 14/22/32 px con botones de píldora (cartel de fiesta). Ningún `rounded-full`
  decorativo: botones, chips y contadores usan el mismo `--r-btn`.
- Otra con **4 / 10 / 18 px** (sellos y chips / campos y filas / hojas) y `full` solo para
  controles circulares.

Mal: 2.25 rem, 2 rem, 1.75 rem, 1.6 rem, 1.1 rem, 2xl y full mezclados.

## Sombras: una o dos

- `sombra-1`: objeto sobre papel (un letrero, un contador). Casi nada.
- `sombra-2`: hoja encima de la página (el pedido, un configurador, un panel).

Lo demás se separa con renglones. Una variante aún más estricta: **una sola sombra**, solo para lo
que flota.

Las fotos de producto recortadas sí llevan sombra de caída (`drop-shadow`), oscura y suave: es lo
que las asienta en el fondo.

## Bordes

- 1 px de `linea`.
- **Discontinuo solo con significado**: "se cotiza" (la línea de corte de un cupón), "pendiente
  de confirmar", la perforación de una nota.

## Espaciado

- Base de 4 px, ritmo vertical de 8.
- Secciones: `clamp(96px, 12vw, 176px)` arriba y abajo (o 96 en móvil, 144–160 en desktop).
- Márgenes laterales: 20 px móvil, 40 px tablet/desktop, 64 px pantallas grandes.
- Jerarquía de espacio: sección > bloque > grupo > dentro del grupo (por ejemplo 96 / 56 / 24 / 12
  en móvil).

## Botones

- **Principal**: relleno de acento, 700, alto mínimo ~52 px, sin sombra ni glow. Al presionar,
  `scale(0.97)`. Deshabilitado: superficie apagada, no el acento desvaído.
- **Fantasma**: borde de 1 px, sin relleno (o fondo apenas translúcido si va sobre una escena),
  500. Al hover, el borde sube de tono.
- **Campo**: borde de 1 px, superficie, y al foco el borde toma el acento con un anillo suave.
- Foco visible siempre: `outline` de 2–2.5 px del acento con `offset` de 3 px.

## Texturas

- **Grano fotográfico** encima de todo (`mix-blend-mode: overlay`, opacidad ~0.07): une las fotos
  con el fondo. Es el único "efecto" permitido en varias de las direcciones.
- **Textura de material** (borrones de gis, fibra de papel) generada con `feTurbulence` en un SVG
  en línea, casi invisible, fija a la pantalla.

## La excepción, documentada

Todo sistema estricto tiene una excepción, y se escribe con su porqué. Ejemplo: en un sistema de
botones planos y esquinas de 4 px, la pastilla del pedido es redonda y de vidrio líquido, porque
es lo único que flota sobre el contenido y lo que pasa detrás le da sentido al vidrio. Es lo único
con sombra oscura. Una excepción sin porqué es inconsistencia.
