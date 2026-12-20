# El concepto

Una buena interfaz tiene tres cosas: **una idea con sentido**, **un acabado impecable** y
**personalidad**. Este archivo es sobre la primera, que es la que más falta en lo generado.

> "Poca producción y mucha idea."

## La regla

**Cada pieza dice algo del contenido o de quien lo usa. Si algo no significa nada, no va.**

No se diseña "una app moderna". Se diseña desde los objetos reales que vive la gente de ese
mundo, como si los hubiera hecho un buen impresor, un buen rotulista o un buen artesano de ese
oficio.

## De dónde sale: los objetos reales

Así se llegó al concepto en cada proyecto que salió bien:

| Proyecto | Objetos reales | Lo que se volvió en la interfaz |
|---|---|---|
| Menú de un puesto de hamburguesas | Su propio menú impreso: un pizarrón con letras rotuladas a mano con sombra dura, flechas dibujadas de la foto al precio, un trazo bajo el eslogan, exclamaciones de puesto de la calle. | El fondo es el pizarrón. Los nombres se rotulan como letrero pintado. Los subrayados se dibujan con grosor de pincel. El preloader es el letrero rotulándose. El producto se arma y se desarma. (Desglose completo en `../ejemplo-bullhot/`.) |
| Pastelería | La vitrina con letreros de precio puestos a mano; la nota de talonario con folio y sello de goma; la caja impresa a una tinta, amarrada con cordón. | Precios como letreros ranurados un poco chuecos. El pedido es una nota que al final se sella. Los encabezados se componen como la etiqueta de la caja. |
| Café / fonda | La carta impresa con puntos guía al precio; la comanda del mesero con folio y palitos para contar; el sello "ya pasó a cocina"; el letrero de la puerta. | Al agregar un platillo se dibujan los palitos del mesero junto a su nombre. El carrito es una comanda perforada. El horario cuelga como letrero que se mece. |
| Barbería | El rótulo pintado a mano en el vidrio; la nota de remisión; un foco de tungsteno sobre la silla; la navaja. | Revelados en diagonal a 45° (el ángulo de la navaja). Antes/después con una navaja que se arrastra. Al confirmar la cita te quedas con el talón arrancado. |
| Crepería | Una crepa es un círculo que se dobla dos veces: círculo → media luna → cuarto. Su logo ya es una crepa dentro de un arco. | Esa secuencia es la geometría de la marca: la crepa se dobla con el scroll, se dobla y cae en tu pedido al agregar, y se cierra al mandar. Las fotos entran en una ventana con arco. |

Fíjate en el patrón: **primero los objetos, luego la interfaz.** Nunca al revés ("quiero un
efecto de vidrio, ¿dónde lo pongo?").

## La trampa: el concepto que sirve para todo

El concepto "El mostrador" (comanda, sello, letrero colgado, palitos de mesero) era bueno... para
una plantilla. Se usó en 8 demos distintas, y al revisarlas se vio el problema: **funcionaba igual
para una tortería que para un café, y por eso no decía nada de ninguno.** Se reemplazó en la
crepería por uno que solo podía ser de ella.

Prueba rápida: **si tu concepto funcionaría igual para el proyecto de al lado, todavía no es un
concepto.** Busca lo que solo tiene este: su material impreso, la forma de su producto, su logo,
cómo hablan, un ritual que solo pasa ahí.

## Si el proyecto no es un negocio local

La pregunta es la misma, aunque sea una app, un dashboard o una herramienta interna: ¿qué
objetos, documentos y rituales reales vive esta gente? ¿Qué papel llenan hoy, qué pantalla miran,
qué se dicen entre ellos? Los ejemplos de aquí son de comida y oficios porque eso se construyó;
el método no depende del giro.

## Referencias: con palabras, no con capturas de Dribbble

Se describen 3 a 5 referencias concretas y, para cada una, qué pieza sale de ahí:

> **La nota de talonario de pastelería de barrio.** Papel bond con renglones, folio impreso,
> columna de importe a la derecha, puntos guía, un sello estampado chueco.
> → Hoja del pedido, revisión y pantalla de "listo".

> **La fotografía de Gabriel Figueroa.** Un solo foco duro, sombras profundas con detalle, un
> contraluz que recorta la silueta.
> → La dirección de foto, los fondos y el grano. Ningún degradado de colores.

Buenas fuentes de referencia: oficios y su papelería, señalética de calle, cine (un plano, una
luz, un encuadre concretos), empaques. Malas: "otras apps", "landing pages premium".

## Momentos firma: un detalle por pantalla

El concepto se vuelve concreto en **un momento firma por pantalla**: una interacción que solo
tiene sentido en este proyecto. Ejemplos reales:

- La portada: el producto estrella empieza desarmado y se arma con el scroll; las palabras del
  nombre se cierran sobre él.
- Una galería: al pasar el dedo, un filo de cuchillo baja por la foto y deja ver el pastel por
  dentro; al soltar, el corte se cierra por el mismo camino.
- Precios: cada uno es un letrero puesto a mano, un poco chueco; al pasar el mouse se endereza.
- Horario: el letrero de la puerta cuelga de un clavo; se jala y se columpia con física de
  péndulo; al tocarlo se voltea y atrás trae el horario.
- Confirmación: el sello de la casa cae sobre la nota con su folio y la fecha, y la hoja acusa el
  golpe.
- 404: "Esta página ya se rapó."

Uno por pantalla. No cinco. Y que salga del concepto, no de una galería de efectos.

## Personalidad

Hay espacio para el juego y el humor, pero al servicio del recorrido, no como minijuego aparte:

- El humor sale de la voz del propio proyecto. En el puesto de hamburguesas, quitar algo del
  pedido es "echárselo al perro", porque así habla su eslogan.
- La gamificación con propósito: en un portfolio, el final es una pantalla de selección de
  personaje y Contacto queda bloqueado hasta PRESS START. Cada personaje lleva a Contacto con su
  propio botón temático.
- Guiños, no listas de hobbies.
