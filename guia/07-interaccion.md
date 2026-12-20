# Interacción

## Tres tiempos por elemento protagonista

1. **Se forma** al aparecer (la foto entra de su lado con el scroll; el producto cae capa por
   capa; la gota se estira a pastilla).
2. **Se expande** o revela algo con hover (la pila se abre en abanico; el letrero se endereza).
3. **Se transforma** con la acción principal (el "+" se vuelve contador; el botón hace kick y
   truena).

## El hover revela contenido, no solo brilla

Un hover que solo cambia de color o levanta una sombra no dice nada. Ejemplos que sí:

- En una galería de pasteles, un filo de cuchillo baja por la foto y deja ver el pastel **por
  dentro**.
- En los retratos de una barbería, mantener presionado corta la foto en diagonal y aparece **su
  trabajo**.
- En una vitrina, cada letrero de precio está un poco chueco y **se endereza** al pasar el mouse.
- En un traductor de jerga, el hover **traduce** la palabra.
- En una gráfica de contribuciones, cada cuadrito es un commit con su tooltip.
- En la pastilla del pedido, las fotos encimadas **se abren en abanico** y la luz del canto sigue
  al cursor.

## El hover anticipa y el clic confirma

- Al pasar sobre la acción principal, la transformación empieza.
- Al salir, se **rebobina** por el mismo camino y con el mismo ritmo.
- Al hacer clic, se completa.
- Un hover rápido que nunca se completó solo rebobina; volver a entrar a media salida la cancela
  y repite la entrada.

## Volver siempre funciona

- Después de un overlay o una selección, la sección regresa a su estado inicial. Nunca se queda
  "seleccionada".
- **Esc** y **Volver** siempre funcionan.
- **El botón "atrás" del teléfono cierra el detalle** en vez de salir del sitio: al abrir se hace
  `history.pushState` (conservando el estado que guarde el framework) y `popstate` dispara la
  salida animada.
- **Enlace directo**: `?p=<id>` abre ese producto; debajo queda la página base para que "atrás"
  lo cierre sin salir. En la primera visita, se abre cuando terminó la carga, no encima de ella.

## Táctil de primera clase

- Cada hover tiene equivalente táctil: mantener presionado, arrastrar el dedo, un tap que hace
  todo.
- Si un efecto de hover no se vería nunca en un teléfono, se demuestra con un puntero que salta
  solo entre botones.
- La velocidad de un gesto se mide en relación al marco, para que un dedo pegue igual de fuerte
  que el mouse.
- `touch-action: pan-y` en escenas que se tocan, para no pelearle el scroll vertical a la página.
- **Sin scroll horizontal anidado en móvil.** Ningún contenedor le pelea el swipe a la página.
- Lo que depende del mouse se condiciona a `(hover: hover) and (pointer: fine)`.

## Microinteracciones con golpe

- **El kick del botón**: al presionar "Agregar", el botón se hunde (0.93), rebota (1.04) y se
  asienta, salen unas chispas, y hay una pausa breve (~80–160 ms) antes de cerrar o navegar,
  para que se vea el golpe.
- **El sello**: al confirmar, el sello de la casa cae sobre la nota con su folio y la fecha, un
  poco chueco, y la hoja acusa el golpe. Único lugar con rebote.
- **El talón**: al mandar la cita, el talón cae arrancado por la perforación y te quedas con él.

## Feedback con destino

- Al agregar un producto, la foto **vuela a la pastilla del pedido**; la pastilla se aplasta y
  rebota como líquido y la foto de enfrente brinca. Solo con golpes nuevos: al reaparecer, no.
- El total **rueda como contador**: cada dígito sube si aumenta, baja si disminuye, alineado desde
  la derecha para que las unidades nunca brinquen de lugar.
- Junto al nombre de lo que llevas, **los palitos del mesero** (|, ||, |||, ||||, y el quinto los
  cruza): sabes qué llevas sin abrir nada. Cada raya nueva se dibuja; las que ya estaban no se
  mueven.
- Un aviso breve confirma ("2 × Nombre al pedido") con `aria-live="polite"`.

## Deshacer, con la voz de la casa

Quitar algo nunca es definitivo de golpe:

> Quitaste Nombre del platillo
> *Se lo echamos al perro.* **[¡Siempre sí!]**

Cinco segundos para deshacer, y el aviso dice algo con la personalidad del proyecto. (Sin
deshacer, el aviso dura ~2.6 s.)

## Física real, con medida

- Un letrero colgado de un clavo: en reposo **cuelga quieto**. Si lo jalas, se columpia como
  péndulo con un resorte poco amortiguado y vuelve al reposo (sin vaivén eterno). Rozarlo con el
  mouse lo empuja un poco según hacia dónde vas. Al tocarlo se voltea y atrás trae el horario. La
  sombra se corre al lado contrario del columpio. Con teclado (Enter/Espacio) también se voltea.
- Lo que se arrastra responde al dedo y regresa con inercia suave.

## Anticipar al usuario

- **La intención es precarga**: al pasar el mouse, al poner el dedo o al enfocar una fila, ya se
  piden las imágenes del detalle. Cuando toca, ya están.
- **Regresar de WhatsApp**: si el usuario mandó el pedido y vuelve a la pestaña (dentro de 45 min),
  se le pregunta "¿Ya mandaste tu pedido por WhatsApp?" para vaciar el carrito.
- **El pedido sobrevive a recargar** (se guarda en el teléfono).
- **Avanzar solo**: al elegir una opción simple por primera vez en un configurador, avanza al
  siguiente paso tras un respiro. Si solo queda una opción posible, se elige sola. Si un cambio
  invalida otra elección (cambia el tamaño y ya no caben los pisos), se quita sola.
- **Si te quedaste a medias**, la página te dice dónde ibas.

## Formularios que no estorban

- Etiquetas que preguntan como persona: "¿A nombre de quién?", "¿Algo especial?".
- Placeholder con un ejemplo útil: "Lo que quieras quitar o cambiar…".
- Contador de caracteres visible (`12/80`).
- Debajo de la acción final, qué va a pasar: "Se abre WhatsApp con tu pedido escrito. Solo dale
  enviar."

## Gamificación con propósito

Lo lúdico está al servicio del recorrido. Ejemplo: el final de un portfolio es una pantalla de
selección de personaje; Contacto queda bloqueado (con un candado visible en el menú) hasta
Seleccionar → PRESS START, y cada personaje termina en Contacto con su propio botón temático
(PRESS START, MERGE, CONTRIBUIR, DAME OTRO PROBLEMA).

## Accesibilidad que no se negocia

- Lo de atrás de un panel abierto queda `inert`; el foco se atrapa dentro del panel y vuelve a
  donde estaba al cerrar.
- El `h1` real existe aunque el título visible sea un letrero decorativo (`sr-only` + el letrero
  con `aria-hidden`).
- Avisos con `aria-live`. Botones solo-ícono con `aria-label`. Anillo de foco visible sobre la
  fila entera cuando el botón es invisible.
- Todo se puede hacer con teclado.
