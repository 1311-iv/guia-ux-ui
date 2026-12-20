# Café / fonda · "El mostrador"

Carta digital para cafés, fondas y torterías: menú con detalle por platillo, comanda y pedido por
WhatsApp. Lo más útil de esta plantilla es **la auditoría que se hizo antes de rediseñarla**: es
el mejor ejemplo de cómo se ve lo genérico y cómo se nombra.

## La auditoría (antes)

Con capturas a 390 y 1440 px de dos ejemplos, esto era lo que se veía genérico o hecho por IA:

1. **Hero de plantilla.** Nombre centrado gigante, eslogan centrado, pastilla de estado y botón
   pastilla con resplandor de color. La composición de mil landings.
2. **Vidrio porque sí.** `backdrop-blur-xl` en la barra, las categorías, la tarjeta de la
   portada, el dock y el pie del carrito. Nada detrás justificaba el desenfoque.
3. **Tarjetas iguales.** Los favoritos eran tres tarjetas con el mismo radio, el mismo degradado y
   la misma sombra, en cuadrícula de 3 con escalonado decorativo.
4. **Fila de app de delivery.** Miniatura en un cuadro redondeado de color y un "+" flotando en la
   esquina.
5. **Fórmula repetida en cada sección.** Ceja en versalitas, título display y remate en cursiva se
   repetían en tres secciones. Al tercer uso deja de ser voz y se vuelve tic.
6. **Tipografías de moda.** Las combinaciones que salen por default en todo lo generado.
7. **Radios sin sistema.** Siete radios distintos mezclados; una sombra distinta por componente.
8. **Movimiento uniforme.** Todo entraba con el mismo fade y el mismo desplazamiento.
9. **Copy de relleno.** "Todo lo que sale de la cocina", "Lo que más piden" (sin dato) y "Hacer
   pedido".
10. **Pie con el nombre gigante al 10 %.** Un tropo.

## Concepto

Una carta de mostrador mexicano, no una app. La fonda, la tortería y el café de barrio comparten
objetos que todo mundo reconoce:

- la **carta impresa**, con los puntitos que llevan del platillo al precio;
- la **comanda** del mesero, con su folio, los palitos para contar y el papel picado de arriba;
- el **sello de goma** que dice que ya pasó a cocina;
- el **letrero colgado en la puerta** que dice si está abierto.

El sitio se siente hecho con esos materiales: papel, tinta, números de caja. Se pide como se pide
en la barra. Cada negocio entra con su tinta (color), su rótulo (tipografía display) y su papel
(claro u oscuro).

> Ojo: este concepto es bueno para una plantilla, pero justo por eso es genérico para un negocio
> concreto (ver `../README.md`).

## Referencias

1. **Cartas impresas de fonda y cantina.** Tipos móviles, filetes finos, puntos guía y precios
   alineados a la derecha en cifras de caja. Jerarquía por tamaño y peso, no por cajas de color.
2. **Comandas y notas de remisión.** Papel perforado, folio numerado en tipografía de máquina,
   sello entintado un poco chueco, palitos de conteo a pluma. El ticket como objeto que se arranca
   y se entrega.
3. **Rotulación de fachada y letreros de puerta.** Letras pintadas a mano en las cortinas de los
   negocios, el cartelito "ABIERTO / CERRADO" colgado de un clavo que se mece si lo empujas. En el
   cine, la barra de un café en luz de mañana, encuadres largos, nada que se mueva sin razón.

## Sistema

- **Tres voces por pareja**: rótulo (display), pluma (remate) e imprenta (cuerpo), más una mono
  para folios, horas y totales de la comanda.
- **Escala fija**: 12 · 14 · 16 · 20 · 28 · 40 · 64 · nombre gigante. Títulos con −0.03 em,
  versalitas con +0.12 em. Precios `tabular-nums` a la derecha. Títulos con `text-wrap: balance` y
  un espacio de no separación antes de la última palabra.
- **Radios**: 4 px (sellos, chips), 10 px (campos, filas), 18 px (hojas, comanda) y `full` solo
  para controles circulares.
- **Sombras**: dos. Papel sobre papel (casi nada) y lo que flota (hoja y dock). Se acabaron los
  resplandores.
- **Bordes** de 1 px; la perforación es un borde punteado.
- **Regla de color**: un solo relleno de marca por vista. Lo demás es tinta sobre papel.

## Movimiento

Objetos sobre el mostrador: papel que se desliza, tinta que se estampa, un letrero que cuelga.

- **Curvas**: papel `cubic-bezier(.22,1,.36,1)` (salidas largas sin frenón), cajón
  `cubic-bezier(.65,0,.35,1)` (lo que cambia de lugar), sello `cubic-bezier(.3,1.4,.5,1)` (el
  único rebote: el sello al golpear).
- **Duraciones**: 120 ms presionar, 240 ms estados, 420 ms paneles, 700 ms escenas.
- **Carta**: cada sección entra una sola vez; el filete se traza de izquierda a derecha y las filas
  siguen con 40 ms de diferencia y 8 px de desplazamiento como máximo.
- **Reduced motion**: todo en su lugar final, el sello no golpea, el letrero no se mece y el
  platillo se muestra armado.

## Momentos firma

| Pantalla | Momento | Componente |
|---|---|---|
| Portada | Junto al rótulo cuelga el horario de hoy como un letrero real. En reposo cuelga quieto; si lo jalas, se mece de su clavo (péndulo amortiguado) y regresa solo. | `components/Letrero.tsx` |
| Portada | El platillo estrella se abre en capas con el scroll, 1:1 y rebobinable (smootherstep sin costuras). | `components/PilaExplosion.tsx` |
| Carta | **Palitos de mesero**: al agregar un platillo, junto a su nombre se dibujan a pluma los palitos que haría un mesero (cuatro rayas y la quinta las cruza). Cada raya nueva se dibuja; las que ya estaban no se mueven. | `components/Palitos.tsx` |
| Detalle | **Cifras de caja**: el precio corre dígito por dígito, como rodillos de caja registradora, alineado desde la derecha para que las unidades nunca brinquen. | `components/Contador.tsx` |
| Comanda | El carrito es una comanda con borde perforado y folio real. Al mandar el pedido, cae el sello "ANOTADO", con el folio, un poco chueco. | (no incluido) |
| El lugar | El horario impreso como la nota del día, con la hora actual marcada en la fila de hoy. | (no incluido) |
