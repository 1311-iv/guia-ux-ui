# Movimiento

## El movimiento es cámara, no efectos

Cuando se pide "motion", se piensa en una pieza editada: planos, encuadres, zoom, seguir la
escritura letra por letra, cortes y paneos escondidos en la forma de una letra. Se propone como
**lista de planos**: plano, encuadre, movimiento de cámara, qué hace el texto y cómo pasa al
siguiente. Blur, glow y guías tipográficas son condimento como mucho, nunca la idea.

Y es **fotográfico, no ilustrado**: los efectos salen del material mismo (los tonos y el grano de
la foto) y se comportan como óptica: un pull de lente, motion blur ligado a la velocidad real,
halación de película. Bordes nítidos; lo que se desplaza apenas se percibe.

## Atado al scroll, siempre

- La animación sigue al scroll **1:1**, con un suavizado ligero (Lenis con `lerp` ~0.1, solo en
  desktop con mouse; en el teléfono, el scroll nativo). Al parar se para y al regresar rebobina
  al instante.
- **Nunca** limitar la velocidad del scroll ni hacer que el progreso vaya a su propio ritmo. Se
  siente como input lag.
- Si algo pasa demasiado rápido, se le da más recorrido (más `svh` a la pista), no un freno.
- Todo lo que se anima con scroll funciona hacia atrás igual de bien que hacia adelante.
- Una compuerta (no soltar un sticky hasta que termine algo) se vale si nunca traba ni salta la
  rueda.

```ts
// Patrón: atado al scroll con un suavizado corto, y rebobina solo.
gsap.fromTo(foto,
  { x: lado * 50, rotation: lado * 7, scale: 0.86 },
  { x: 0, rotation: 0, scale: 1, ease: "none",
    scrollTrigger: { trigger: fila, start: "top bottom", end: "top 55%", scrub: 0.4 } });
```

## Curvas con nombre y significado

| Nombre | Curva | Para qué |
|---|---|---|
| **Salida** | `cubic-bezier(.22, 1, .36, 1)` | Todo lo que entra y se asienta. Sin frenón. |
| **Suave / corte** | `cubic-bezier(.65, 0, .35, 1)` | Lo que cambia de lugar, revelar fotos: entra y sale parejo, como un cuchillo. |
| **Navaja** | `cubic-bezier(.77, 0, .18, 1)` | Revelados con máscara: acelera y frena como un pase de navaja. |
| **Resorte casi crítico** | ζ ≈ 0.9 (p. ej. stiffness 260 · damping 29) | Lo que cambia de forma o sigue al dedo: filtros, contador, botón → contador. Sin rebote visible. |
| **Resorte con rebote** | stiffness 520 · damping 20 | **Solo** donde físicamente hay rebote: el golpe de un sello, un letrero que cuelga. |

Easing sin velocidad ni aceleración en las costuras (smootherstep o `.22,1,.36,1`). Las curvas se
nombran por lo que significan en el concepto ("masa", "corte", "betún", "sello", "papel",
"cajón"), no por su forma.

## Duraciones

- 120–160 ms al presionar.
- 240 ms en hover y cambios de estado.
- 320–420 ms en paneles.
- 600 ms para líneas de texto.
- 850 ms–1.1 s para fotos y revelados.
- Nada pasa de ~1.4 s salvo lo que va atado al scroll.
- "Más lento, más smooth, más premium" = alargar ~50 % (1.45 s → 2.2 s), no duplicar.
- Un hover que dispara una animación larga debe durar poco (una cámara pasó de 2.5 s a 1.4 s).

## Coreografía: en orden, nunca todo junto

Una sección entra así (y cada cosa como lo que es):

1. **El renglón** del encabezado se traza de izquierda a derecha (~400 ms).
2. **El título** sube línea por línea a través de una máscara (70 ms entre palabras o renglones).
3. **La foto** se destapa con la curva de corte mientras la imagen se asienta de 1.12 a 1 de escala.
4. **El texto de apoyo** aparece con una opacidad simple, ~150 ms después.
5. **Las listas** trazan su renglón y luego su contenido, 40–50 ms entre filas, con 8 px de
   desplazamiento como máximo.

Nada entra con desenfoque ni todo con el mismo fade-up. Cada sección entra una sola vez (o se
pinta con el scroll y se despinta al regresar, si va atada).

Capas con ritmos un poco distintos dan profundidad: el contenedor va con resorte y el texto entra
breve detrás.

## Transformar, no reemplazar

Un elemento que se **transforma** de un estado a otro (el mismo nodo cambia de posición y tamaño)
es mejor que un fade-out seguido de un fade-in:

- **La foto viaja de la lista al detalle** (FLIP): se mide dónde estaba en la fila y dónde va en
  el detalle, se pone en el origen con un ladeo de −4° y vuela a su lugar (0.85 s, `expo.out`).
  La foto de la fila se esconde mientras tanto. Al cerrar, regresa por el mismo camino.
- **El "+" se vuelve contador**: el mismo botón se estira y muestra − 1 +; no se reemplaza por
  otro.
- **La gota se vuelve pastilla**: el botón flotante del pedido sale como gota y se estira; el
  texto sale de adentro.
- **Entre estados hermanos** (personajes, slides, vistas): un sistema integrado donde la salida de
  uno converge en la entrada del siguiente, como un morph. Ejemplo aprobado: todo se convierte en
  puntos, se abre en espiral más allá del marco y se vuelve a juntar en la siguiente forma.

## Nada aparece "porque sí"

Si algo representa escritura, dibujo o armado, **se escribe, se dibuja o se arma**:

- Los subrayados a mano se trazan de principio a fin con grosor de pincel. Los que van con el
  scroll, al regresar se borran por el mismo camino.
- Un letrero se **rotula**: la letra se descubre de izquierda a derecha (`clip-path`) y después su
  sombra sale de atrás. El recorte siempre dentro de su caja (Safari deja restos si se sale).
- Una firma se dibuja trazo por trazo en su orden real, incluido el punto final.
- El producto de la portada empieza desarmado y **se arma con el scroll**; al subir se desarma.
- El preloader no es una barra genérica: **la marca se rotula con el avance real de la carga**.

## Sin vaivén en reposo

En reposo todo está quieto y alineado. El idle sway se quitó en todos lados.

## Parallax 3D con medida

- El tilt hacia el cursor gusta cuando es parte de la escena y funciona en **todas** las
  direcciones. Leve pero perceptible: 7° era invisible, 42° exagerado, quedó en 15° por eje.
  En una foto de lista: ±9° y ±7° con escala 1.06 al hover.
- Capas con profundidad distinta: las de arriba y abajo de una pila se mueven más que las del
  centro, como si tuviera volumen.
- El fondo sigue al protagonista con menos amplitud (más lejos = menos parallax).
- En Android se puede usar el giroscopio en lugar del cursor.
- Un motor de parallax aplicado a todo el sitio se revirtió. Solo donde la escena lo pide.

## Salidas

- **La salida rebobina la entrada**: mismo camino, mismo ritmo. Nunca corta en seco.
- O tiene **un destino con significado**: al agregar un platillo, la foto vuela a la pastilla del
  pedido mientras el panel se va; la pastilla se aplasta y rebota al recibirlo.
- Un hover rápido que nunca llegó a completarse solo rebobina. Volver a entrar a media salida la
  cancela y repite la entrada.

## `prefers-reduced-motion`

Todo se ve **completo y quieto**: el producto armado, los subrayados ya dibujados, el letrero
pintado, el sello puesto, el letrero sin mecerse. Las acciones funcionan igual, sin animación. El
movimiento nunca bloquea el botón principal.

```ts
if (prefiereMenosMovimiento()) {
  capas.forEach((c, i) => gsap.set(c, { yPercent: armado[i] })); // estado final
  return;
}
```
