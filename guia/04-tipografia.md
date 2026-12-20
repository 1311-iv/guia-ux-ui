# Tipografía

Aquí no hay fuentes recomendadas a propósito: se eligen con el concepto de cada proyecto. Lo que
sí hay es cómo se reparten los papeles y cómo se elige.

## Tres voces, cada una con un trabajo

Todos los proyectos que salieron bien usan tres voces, y cada una tiene un trabajo claro:

| Voz | Trabajo | Ejemplos de cómo se resolvió |
|---|---|---|
| **Rótulo** (display) | Lo que tiene nombre: la marca, las secciones, los nombres de los productos. | Una condensada en mayúsculas pintada como letrero; una serif de cartel angosta; una grotesca condensada gruesa como cartel de kermés. |
| **Lectura** | Todo lo que se lee y se toca: descripciones, botones, campos, etiquetas, precios. | Una grotesca neutra con buen ojo a 14–16 px y cifras tabulares. |
| **Remate** | Lo cálido y corto: el eslogan, la nota de la casa, un aviso con humor. | Una de trazo suave y redondo; una de rótulo de repostería. Una por pantalla, no en cada título. |

A veces hay una cuarta, muy acotada: una mono para lo que en papel imprimiría una máquina
(folios, horas, importes de la nota), o una pixel solo para la capa de videojuego. Si existe, se
queda en su carril.

## Cómo elegir

1. **Desde el concepto.** ¿Qué letra tendría ese objeto real? (El letrero pintado, la etiqueta
   de la caja, la carta de bistró, el cartel de fiesta.)
2. **Renderizadas, con el texto real, a su tamaño real.** Se comparan muestras lado a lado (en un
   rediseño se eligió entre 25). La de lectura se prueba a 13–16 px junto a 3 o 4 alternativas y
   se anota por qué ganó.
3. **Revisa lo que trae el archivo**: á é í ó ú ñ ü ¿ ¡ $ · × y cifras. Si la display no tiene
   cifras tabulares, los precios van en la de lectura.
4. **Licencia.** Si se puede servir en el sitio pero no entregar al cliente, se dice por escrito.
5. **Evita las parejas que hoy salen por default** (ver `10-anti-slop.md`). Que una fuente sea
   buena no basta: si está en todo lo generado, se lee "hecho por IA".

## Pesos con oficio

En la fuente de lectura, tres pesos y cada uno con su trabajo:

- **400** para leer (descripciones, campos).
- **500** para lo secundario (botones fantasma, etiquetas).
- **700** para actuar y para el dinero (botón principal, chips, totales).

Un 600 cae en 700. Un peso extra grueso solo en la acción principal de cada vista.

## Escala y composición

- **Escala fija con contraste fuerte** entre niveles. Ejemplo: 12 · 14 · 16 · 20 · 28 · 40 · 64
  · nombre gigante. El título grande contra un cuerpo de 16 px.
- **Fluida y limitada por alto**: `clamp()` y `min(… vw, … svh)`.
- **Tracking** negativo en títulos grandes (−0.015 a −0.03 em); positivo solo en etiquetas chicas
  en mayúsculas, y con medida (las versalitas espaciadas en todo son un tic).
- **Interlínea**: display apretada (0.86–0.98), cuerpo 1.45–1.55.
- `text-wrap: balance` en títulos, `text-wrap: pretty` en párrafos, y un espacio de no separación
  antes de la última palabra para que no queden viudas.
- **Precios** con `tabular-nums`, alineados a la derecha en columnas. Pero prueba: en algunas
  fuentes la cifra tabular deja la coma suelta ("$1 , 500"); ahí no se usa.

## El remate, con cuidado

La serif en itálica como remate emocional ("Pasteles que se *roban la fiesta.*") funcionó al
principio y luego se volvió el tic número uno de lo generado. Reglas:

- **Uno por pantalla**, no en cada título.
- Mejor aún, **otra solución**: una voz distinta, otro tamaño, el remate en su propio renglón.
  Un rediseño completo quitó todas las cursivas y le dio a cada remate una solución propia (el
  remate del eslogan en otra voz a 0.8 em; el número de sección en la display; la nota del
  cliente entre comillas).

## Que la letra se porte bien

- **Mide las fuentes anchas.** `font-size-adjust` deja una fuente ancha al ~83 % para que las
  frases quepan en el teléfono sin tocar el tamaño de cada nota.
- **Holgura para acentos y sombras.** Un rótulo en mayúsculas con interlínea apretada necesita
  aire dentro de su caja: los acentos (Á, Ñ) suben ~0.24 em, las colas (Q, J, ¿) bajan ~0.1 em, y
  una sombra desplazada sale 0.05 em. Se da padding y se compensa con margen negativo: el acomodo
  no cambia y nada se recorta (Safari deja restos de lo que pinta fuera de la caja).
- **Interlineado según el texto**: si la línea de abajo lleva acentos en mayúscula, se abre un
  poco para que no toquen la de arriba.
- **Texto nítido siempre.** Bajo zoom o escala, el texto se dibuja como vector o se re-rasteriza.
  Nunca escalar un bitmap con CSS.

## Lo dibujado y lo escrito

- **Caligrafía con contraste.** Una línea del mismo grosor se lee como garabato de computadora.
  Un trazo de pincel entra delgado, engorda a la mitad y sale afilado, con un temblor leve. Se
  calcula el contorno del trazo para rellenarlo y, aparte, su línea central como máscara para
  dibujarlo de principio a fin (`../ejemplo-bullhot/src/lib/trazo.ts`).
- **Tipografía cinética con historia.** El texto se escribe en vivo con el scroll, con borradores
  que se seleccionan y reescriben ("programar" → "construir cosas"). El cursor y los borradores
  cuentan algo.
- **Sobriedad al animar texto.** Las letras aparecen con un fade simple, se escriben o se
  rotulan. Sin blur, sin glow, sin halo que siga al cursor.
