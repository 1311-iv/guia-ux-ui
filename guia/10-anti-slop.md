# Anti-slop: lo que delata que lo hizo una IA

Esta lista sale de auditorías reales: capturas a 390 y 1440 px de sitios que se veían genéricos,
y de lo que se rechazó en cada iteración. Cada punto dice por qué se ve a IA y qué hacer en su
lugar. Si te descubres haciendo uno, detente y vuelve a la pregunta: **¿qué significa esta pieza?**

## Composición

| Lo que se ve a IA | Por qué | En su lugar |
|---|---|---|
| Hero de plantilla: nombre gigante centrado, eslogan centrado, pastilla de estado y botón pastilla con resplandor. | Es la composición de mil landings. No dice nada de este proyecto. | La portada hace algo que solo tiene sentido aquí: el producto estrella se arma con el scroll, el letrero se rotula, la tapa de la caja se abre. |
| Tarjetas iguales en cuadrícula de 3 con el mismo radio, el mismo degradado y la misma sombra. | Iguala todo: nada tiene jerarquía. | Ritmo con intención: zig-zag que alterna, columnas escalonadas, una pieza 5× más grande que las demás. |
| La fila de app de delivery: miniatura en cuadro redondeado de color y un "+" flotando en la esquina. | Es el patrón de cualquier app de comida. | La fila se compone como el objeto real (la carta impresa, el menú del pizarrón): foto grande que sale de su lado, nombre con carácter, una línea, el "+" del lado del texto. |
| La fórmula repetida en cada sección: ceja en versalitas espaciadas + título display + remate en cursiva de color. | Al tercer uso deja de ser voz y se vuelve tic. | Cada sección con su propia jerarquía. Un remate por pantalla, no en cada título. |
| Pie con el nombre gigante al 10 % de opacidad. | Es un tropo. | Si el cierre lleva la marca, que haga algo con sentido (se rotula al llegar, como una firma). Si no, un pie útil: dónde, cuándo, cómo contactar. |
| Marcos, esquinas decorativas, viñetas, halos alrededor del protagonista. | Decoran en vez de decir. | La pieza va directo sobre el fondo. Quitar antes que agregar. |
| Carrusel horizontal en móvil. | Pelea el swipe con la página y tiene bugs de gestos. | Pila vertical. Si una barra de chips se desliza de lado, que se note que hay más (fundido en las orillas) y que la activa siempre quede a la vista. |
| Estados vacíos con un círculo y un ícono de librería. | Funcionales, sin personalidad. | Una frase con la voz del proyecto ("Está vacío y el perro sigue esperando"). |

## Superficies y color

(Aquí no hay paleta: cada proyecto trae la suya. Esto es sobre cómo se usa.)

| Lo que se ve a IA | En su lugar |
|---|---|
| Vidrio esmerilado (`backdrop-blur`) en la barra, las categorías, las tarjetas, el dock y el pie del carrito, sin nada detrás que lo justifique. | Lo fijo es fondo opaco con un renglón. El vidrio solo donde algo pasa detrás y eso aporta (y es la excepción documentada). |
| Glow, resplandor de color detrás de botones o del protagonista, sombras de color. | Botones planos. Máximo dos sombras en todo el sistema, oscuras y sin color. |
| Degradados de color de fondo. | Fondo de un material con sentido (papel, pizarrón, el local de noche) con textura casi invisible. |
| Radios sin sistema (2.25 rem, 2 rem, 1.75 rem, 1.6 rem, 2xl y full mezclados). | Tres radios con significado. La marca se reconoce por su forma. |
| Una sombra distinta por componente. | Las divisiones son renglones de 1 px. Sombra solo para lo que flota. |
| El color de marca por todos lados. | Una sola acción llena por vista. El acento ocupa menos del 10 % de la pantalla. |
| Fondos ambientales sin significado: lluvia, chispas que parecen estrellas, código que sube por un lado, formas de ameba hechas con ruido. | Un fondo que cuenta algo del contenido, a muy bajo contraste, que nunca se encima a la UI. |
| Una línea de escaneo barriendo el marco, neón uniforme, rayos con picos, telarañas de líneas de apoyo. | Nada de eso. Se rechazó como "feo". |

## Tipografía

| Lo que se ve a IA | En su lugar |
|---|---|
| Las parejas de moda que salen por default: Fraunces + Manrope, Bricolage Grotesque + Instrument Serif, Inter Tight, Bodoni Moda + Libre Franklin ("editorial" de alto contraste), Geist para todo. | Elegir con el concepto en la mano, comparando muestras renderizadas con el texto real a su tamaño real. |
| La serif en itálica como remate en cada título ("Pasteles que se *roban la fiesta*" en cada sección). | Un solo remate por pantalla. Mejor aún: otra solución (otra voz, otro tamaño, otro renglón). Hubo un rediseño entero para quitar todas las cursivas. |
| Versalitas espaciadas como ceja de todo. | Etiquetas en minúscula de frase, o ninguna. Que el título se presente solo. |
| Jerarquía plana entre cejas, precios y títulos. | Escala fija con contraste fuerte entre niveles. |
| Precios en una fuente sin cifras tabulares, columnas que bailan. | Precios en la fuente de lectura con `tabular-nums`, alineados. (Ojo: en algunas fuentes la cifra tabular separa la coma: "$1 , 500". Probar.) |
| Letra que no cabe en 320–390 px y se parte a media palabra. | El tamaño sale de la palabra más larga y del ancho real (container queries). |

## Movimiento

| Lo que se ve a IA | En su lugar |
|---|---|
| Todo entra con el mismo fade-up del mismo tamaño. | Coreografía en orden: el renglón se traza, el título sube por su máscara, la foto se destapa, el apoyo aparece. Cada cosa como lo que es. |
| Efectos sobre una composición estática presentados como "motion graphics". | Movimiento de cámara: planos, encuadres, empujes. Una lista de planos antes de animar. |
| Blur-in, glow y halos en texto animado. | Las letras aparecen con un fade simple, o se escriben, o se rotulan. |
| Vaivén en reposo (idle sway). | En reposo todo está quieto. |
| Limitar o "suavizar" la velocidad del scroll, animaciones que van a su propio ritmo. | Atado 1:1 al scroll. Si va rápido, más recorrido, no un freno. |
| Animación a pocos fps que "hierve". | 60 fps mínimo. |
| Algo que se anima al bajar pero se rompe al subir. | Todo rebobina igual de bien. |
| Un fade-out seguido de un fade-in entre dos estados. | El mismo elemento se transforma (la foto viaja de la lista al detalle; el "+" se vuelve contador). |
| Rebote en todo. | Resortes casi críticos (ζ ≈ 0.9). Rebote solo donde físicamente lo hay: un sello que golpea, un letrero que cuelga. |

## Copy

| Lo que se ve a IA | En su lugar |
|---|---|
| "Descubre", "Experiencia única", "Bienvenido a", "Elige el tuyo.", "Tres pasos y listo.", "Atelier floral". | Frases cortas con un dato real del proyecto. |
| "Lo que más piden" sin ningún dato que lo respalde. | Decir lo que se sabe ("El más pedido de la casa, por dentro.") o no decirlo. |
| "Hacer pedido". | "Agregar al pedido · $129". La acción y su consecuencia. |
| Teléfonos `55 0000 0000`, testimonios inventados, equipos ficticios. | Datos reales de un solo archivo. Lo que falta se marca "por confirmar". Nunca inventar. |

## Contenido e imágenes

- Recortes de IA sin fondo flotando en papel vacío, o fotos que se repiten entre proyectos: delatan todo. Foto real con dirección de foto (luz de ventana, foco corto, un solo foco duro, lo que pida el concepto), o ninguna foto y que el diseño cargue la idea.
- Placeholders grises con un óvalo en medio: parecen maqueta. Si falta la foto, el diseño tiene que verse terminado sin ella.
- Íconos de librería en todos los botones: correctos y anónimos. Pocos, y los que sean del concepto.
- Fotos de una persona generadas con IA: no se le parecen. Silueta y material real.

## Proceso

- Saltar al extremo cuando se pide un ajuste ("más leve" no es "nada"; "un poco más" no es el doble).
- Construir una secuencia completa de una vez, sin enseñar un beat primero.
- "Limpiar" algo ya aprobado al arreglar otra cosa.
- Un concepto que funcionaría igual para cualquier otro proyecto (ver `02-concepto.md`).
- Producción pesada (ráfagas de fotos, video IA a pocos fps) cuando una idea simple con código resuelve.
