# Layout y composición

## Principios

**Quitar antes que agregar.** En un rediseño se fueron quitando el principio, la cita, la
descripción, las miniaturas, el marco, el glow, el anillo, las esquinas, el fondo oscuro y las
viñetas. Lo que quedó: título, número y nombre, la pieza y un botón. Ese es el sentido.

**Centrado y en capas.** Una pantalla protagonista se apila en tres capas: **título arriba, la
pieza al centro, la acción abajo**. Igual en desktop y en móvil. Solo un teléfono en horizontal
pone el texto al lado.

**Una pantalla, una idea.** Las secciones que son "escena" ocupan exactamente una pantalla: un
contenedor `sticky` de `100svh` dentro de una pista más alta. Mientras recorres la pista, la
escena se queda fija y lo que pasa adentro avanza con el scroll.

```html
<header class="h-[165svh]">            <!-- la pista: cuánto scroll dura la escena -->
  <div class="sticky top-0 h-svh">      <!-- la escena: una pantalla exacta -->
    ...
  </div>
</header>
```

Si la escena pasa demasiado rápido, se alarga la pista (más `svh`). Nunca se frena el scroll.

**Sin marcos ni halos alrededor de lo importante.** El protagonista va directo sobre el fondo.
Rejillas o halos de apoyo, si los hay, se desvanecen radialmente para que nunca dibujen un cuadro.

**Las piezas no se enciman.** Tarjetas, tooltips y etiquetas se colocan midiendo y evitando el
texto, los controles y entre sí. Un tooltip que no cabe se voltea. Ejemplo: las etiquetas de
ingredientes de la vista desarmada calculan cuántos renglones ocupa cada una y se reparten de
arriba abajo sin chocar; si la última se sale, todas suben juntas.

**Jerarquía clara para la acción principal.** Una sola acción llena por vista. Las secundarias van
como botones fantasma (borde de 1 px, sin relleno). Si hay una opción principal entre varias (la
red social que más importa), es varias veces más grande que las demás, que quedan como pastillas
chicas.

## Unidades estables

- `svh` y no `vh`/`dvh`: la barra de URL del teléfono no mueve el layout.
- Tipografía fluida con `clamp()` y **limitada por alto**: `min(24vw, 13svh)`, para que quepa en
  pantallas bajas y en teléfonos en horizontal.
- **Container queries** para que un título llene su columna exacta: el nombre de sección usa
  `min(16.2cqi, 9rem)` dentro de un contenedor `container-type: inline-size`, calibrado con el
  nombre más largo. Un nombre de producto toma su tamaño de la palabra más larga
  (`calc(94cqi / <letras × 0.47>)`), así "Xoloitzcuintle" nunca se parte.
- `env(safe-area-inset-*)` en todo lo que toca las orillas: `pt-[max(1rem,env(safe-area-inset-top))]`.
- `overflow-x: clip` en el contenedor principal (no `hidden`, que rompe los `sticky`; y no en
  `body`, que en el teléfono no evita que la página se aleje cuando algo entra desde fuera).

## Ritmo: romper la cuadrícula con intención

Una cuadrícula de tarjetas iguales es lo primero que delata una plantilla. Alternativas que
funcionaron:

- **Zig-zag como un menú impreso.** La foto alterna de lado en cada fila (en móvil cada platillo;
  en desktop, con dos columnas, cada renglón, para que las dos fotos de un renglón miren al mismo
  lado). El texto se alinea hacia la foto y el "+" sigue al texto.
- **Columnas escalonadas** en una galería (2 en móvil, 3 en desktop), no una rejilla plana.
- **Una pieza grande y el resto chico**, en vez de N tarjetas del mismo tamaño.
- Diferencias de proporción mínimas pero deliberadas: la columna de la foto `1.08fr` contra la
  del texto `1fr`.

## Lista y detalle

- **La lista es para escoger**: foto, nombre con carácter, una o dos líneas de descripción y la
  señal de "ábrelo". Toda la fila se toca (un botón absoluto encima de todo), con un anillo de
  foco que rodea la fila entera.
- **El detalle es para decidir**: precio, opciones, nota, cantidad y la acción.
- Decisiones así se toman por proyecto y se escriben. Ejemplo: en el menú de hamburguesas la
  lista **no lleva precio, a propósito**: para verlo hay que abrir el platillo, que es donde está
  el momento firma (la vista desarmada). No es una regla universal; es una decisión con su porqué.
- En móvil el detalle se apila (la escena ocupa ~70 svh y debajo la información); en desktop son
  dos columnas: la escena `sticky` a la izquierda y la información a la derecha, con la barra de
  acción solo bajo la columna de la información.
- La acción del detalle vive en una **barra fija abajo**: contador de cantidad + botón con la
  acción y el total ("Agregar al pedido · $129"). Un degradado del fondo hacia arriba la separa
  del contenido sin poner una caja.

## Navegación discreta

- Una barra de categorías que se pega arriba al bajar y **solo toma fondo cuando ya está
  pegada** (antes es transparente). La activa se marca con una pastilla que se desliza de una a
  otra con un resorte.
- La categoría activa se calcula **por posición** (la última sección que cruzó la mitad de la
  pantalla), no con eventos de entrada/salida: así queda bien aunque el scroll brinque.
- Si la barra no cabe y se desliza de lado: fundido en las orillas (que se note que hay más) y la
  activa se centra sola.
- Alternativa probada: una pastilla flotante con íconos, fondo con blur e indicador activo que se
  desliza con resorte.

## Flotantes

- Un solo flotante a la vez: la pastilla del pedido, chica y al centro abajo.
- **El contenido le hace lugar**: cuando aparece, la portada sube sus botones para que la pastilla
  nunca tape "WhatsApp" o "Cómo llegar".
- Los avisos (toasts) van abajo, pero si hay un panel abierto se mueven arriba para no tapar su
  contenido.

## Fondos

- Un fondo que significa algo: el pizarrón, el papel de la caja, el local de noche. A muy bajo
  contraste, que se apague alrededor del protagonista para que su silueta se lea clarito, y que
  nunca se encime a la UI.
- Si el fondo es un material (el pizarrón), va **fijo a la pantalla**: la pantalla es el pizarrón
  y lo que se mueve es el contenido encima. Si se moviera con la página, mientras una escena
  `sticky` se queda quieta se vería el fondo deslizándose detrás.
- El mismo fondo en los paneles que tapan la página (detalle, carrito), para que todo sea la
  misma materia.
- Grano fotográfico encima de todo, muy leve: une las fotos con el fondo.

## Cierre

Si la página termina con la marca, que haga algo (se rotula al llegar, como una firma que cierra
lo que abrió la portada). Un nombre gigante al 10 % de opacidad es un tropo. Un pie útil (dónde,
horario, redes, cómo llegar) siempre gana a un pie decorativo.
