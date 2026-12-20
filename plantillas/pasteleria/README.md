# Pastelería · "Oficio de mostrador" (y Pizca & Confeti)

Sitio para una pastelería local: galería por temática, "arma tu pastel" en nueve pasos, vitrina
con carrito y pedido final por WhatsApp con el mensaje escrito. De sus dos ejemplos, **Pizca &
Confeti** (repostería de fiesta, ficticia) es el que mejor salió, y es el que más vale la pena
estudiar.

## Concepto

Una pastelería mexicana vive en tres objetos:

- **La vitrina**, con sus letreros de precio puestos a mano.
- **La nota**, ese talonario con renglones, folio impreso y sello de goma donde se apunta el
  pedido.
- **La caja**, impresa a una tinta con el sello de la casa y amarrada con cordón.

El sitio no se diseña como "una app moderna": se diseña como si esos tres objetos los hubiera
hecho un buen impresor y un buen rotulista. La tipografía se compone como la etiqueta de una caja.
Los precios cuelgan como en la vitrina. El pedido es una nota que, al final, se sella.

Lo que se debe sentir: la calma de asomarse al vidrio antes de elegir y la confianza de un pedido
apuntado a mano por alguien que sabe lo que hace. **Nada brilla, nada flota: todo está puesto en
su lugar, con oficio.**

La misma estructura sirve para cualquier pastelería; cambia la *voz* de la tinta. Un ejemplo es
la caja fina con sello; Pizca es **el cartel de fiesta de barrio**.

## Referencias (con palabras)

1. **La nota de talonario de pastelería de barrio.** Papel bond con renglones, folio impreso,
   columna de importe a la derecha, puntos guía entre el concepto y el precio, y un sello de goma
   estampado chueco ("PAGADO", "PARA EL SÁBADO"). → Hoja del pedido, revisión y pantalla de
   "listo".
2. **El letrero ranurado de vitrina.** Tablero de fieltro con letras de plástico encajadas a mano,
   nunca perfectamente derecho, pinchado junto a la charola. → Precios de la vitrina.
3. **La caja de pastel y el letrero de la puerta.** Cartón impreso a una tinta, sello circular con
   el nombre y la ciudad alrededor; en la puerta, el letrero colgado de un clavo que dice ABIERTO
   de un lado y trae el horario del otro. → Encabezados de sección, sello de la casa en el cierre
   y letrero colgante en "Visítanos".
4. **Cine de cocina de autor.** Luz de ventana, macro con foco corto, cámara que empuja despacio
   sobre el material. → Fotos protagonistas: el pastel abierto por capas en la portada, el corte
   en la galería.
5. *(Solo Pizca)* **Carteles de kermés y sonidero pintados a mano.** Letra condensada, gruesa, a
   tinta plana, en mayúsculas. → La display de la variante "divertida".

## Qué hace que Pizca funcione

- **Una display con carácter, usada como cartel**: grotesca condensada, muy gruesa, en MAYÚSCULAS,
  interlínea 0.86. Es la letra del cartel de kermés, no la de "una marca bonita".
- **Forma por marca**: esquinas redondas (tres radios: chico, mediano, grande) y botones de
  píldora. En otra marca, la misma plantilla usa esquinas casi rectas como etiqueta impresa. Ningún
  `rounded-full` decorativo: la marca se reconoce por su forma.
- **El remate en su lugar**: una sola parte emocional por titular, no en cada título.
- **Copy de barrio, específico y con humor**:
  - "Pasteles que se roban la fiesta." / "Cuéntanos cómo lo imaginas, nosotros le ponemos el
    betún."
  - "Fiestas que ya armamos." · "Para el antojo de hoy." · "Arma el pastel de la fiesta."
  - "Nueve pasos, sin llamadas ni vueltas. Al final te abrimos WhatsApp con todo escrito: tú nomás
    le das enviar."
  - Capas del pastel de la portada con su porqué: "Base de galleta — Para que no se ladee."
  - Opciones que hablan como la dueña: "Húmedo, de los que no necesitan leche." · "Ligerito. Va
    directo al refri." · "Corazón con encaje de betún, el que viste en TikTok."
  - Cierre: "¿Le damos?" / "Tú pon la fecha, nosotros la fiesta."
  - Historia corta y real: "Empezamos en la cocina de la casa…", firmada "Las de Pizca".
- **Honestidad con los precios**: los pasteles se cotizan (según diseño) y la vitrina tiene precio
  fijo, y se dice una vez. Si ningún diseño de la galería tiene precio, "A cotizar" no se repite
  en las doce tarjetas.

## Sistema

- **Radios por marca** (`--r-sm/md/lg` y `--r-btn`), dos sombras (objeto sobre papel / hoja encima
  de la página), divisiones con renglones de 1 px, discontinuo solo para "se cotiza" (como la
  línea de corte de un cupón).
- Espaciado en múltiplos de 8; secciones de `clamp(96px, 12vw, 176px)`; márgenes de 20/40 px.
- Cuatro voces: display (según la marca), remate, cuerpo, y una mono para lo que en papel
  imprimiría la máquina (folios, fechas, importes de la nota), siempre en versalitas con +0.08 em.
- Todos los precios con cifras tabulares, para que las columnas de importe se alineen como en una
  nota.

## Movimiento: cuatro curvas con significado

| Nombre | Curva | Para qué |
|---|---|---|
| **Masa** | `cubic-bezier(.22, 1, .36, 1)` | Entradas: lo que se asienta. |
| **Corte** | `cubic-bezier(.65, 0, .35, 1)` | Revelar fotos y cortes: un cuchillo entra y sale parejo. |
| **Resorte "betún"** | stiffness 260 · damping 29 | Lo que cambia de forma (filtros, contador, botón → contador). Sin rebote visible. |
| **Resorte "sello"** | stiffness 520 · damping 20 | Solo el golpe del sello y el letrero colgante. El único rebote, porque físicamente lo hay. |

Duraciones: 160 ms al presionar, 240 ms en hover, 600 ms para líneas de texto, 0.9–1.1 s para
fotos. Nada pasa de 1.4 s salvo lo atado al scroll.

Coreografía (siempre en este orden): el renglón del encabezado se traza → el título sube línea
por línea por una máscara, "como charolas saliendo del horno" → la foto se destapa de abajo hacia
arriba mientras se asienta de 1.12 a 1, "como quitar la campana de vidrio" → el texto de apoyo
aparece → las listas trazan su renglón y luego su contenido.

## Momentos firma

| Pantalla | Momento | Componente |
|---|---|---|
| Portada | El pastel firma está **delante** del titular, como en una portada de revista. Al bajar, el titular se abre hacia los lados como la tapa de una caja y el pastel se separa capa por capa, cada capa con su nombre y su porqué. Atado 1:1 y rebobina. El encuadre del pastel abierto **se mide** con el espacio real para que ninguna capa ni rótulo choque con nada, sean cuales sean los datos. | `components/Portada.tsx` |
| Galería | **El corte.** Al pasar el mouse (o dejar el dedo) un filo de cuchillo baja por la foto y deja ver el pastel por dentro; al soltar, el corte se cierra por el mismo camino. Columnas escalonadas, no rejilla plana. | `components/Galeria.tsx` |
| Arma tu pastel | La lista de pasos se lee como el índice de una receta. Si dejaste un pastel a medias, la nota te dice dónde te quedaste. Al elegir una opción simple por primera vez, avanza solo tras un respiro; si solo queda una opción posible, se elige sola. | (configurador, no incluido) |
| Vitrina | Cada precio es un letrero ranurado puesto a mano, un poco chueco (cada uno con su inclinación fija); al pasar el mouse se endereza. El "+" **se transforma** en contador (el mismo elemento). | `components/Vitrina.tsx` |
| Visítanos | El letrero de la puerta cuelga de un clavo. Se puede jalar y se columpia con física de péndulo; rozarlo lo empuja; al tocarlo se voltea y atrás trae el horario. | `components/LetreroPuerta.tsx` |
| Pedido | La hoja es una nota de talonario, con borde perforado, puntos guía y renglón doble en el total. | `components/PedidoSheet.tsx` |
| Listo | El sello de la casa cae sobre la nota con su folio y la fecha, y la hoja acusa el golpe. El sello no es perfecto: la tinta tiene un desplazamiento leve con ruido, como uno real. | `components/ui/Sello.tsx` |
| Cierre | El sello circular de la casa gira con el scroll, como cuando se rueda una caja para cerrarla. | (secciones, no incluido) |

## Voz

Español de México, cálido y corto, siempre con un dato del negocio. Prohibido: "Descubre",
"Experiencia única", "Bienvenido a". Los títulos de sección viven en el archivo de datos, así cada
pastelería habla con su propia voz.
