# Rendimiento y acabado

El acabado es parte de la UX: una transición con costura o un cuadro borroso arruina la mejor
idea. Esto es lo que separa algo "bonito en la captura" de algo que se siente bien hecho.

## Nunca un frame feo

- Ni rectángulos degenerados, ni saltos a (0,0), ni parpadeos entre estados.
- Ni el primer keyframe asomándose durante un delay (usa `fromTo`, no `from`, cuando el estado
  inicial lo controla otra cosa, como el CSS del preloader).
- Ni costuras: si dos piezas se tocan en reposo, sin transformaciones 3D en reposo (un 3D a 0°
  dejaba ver una línea blanca entre dos cuartos de una crepa).
- Ni restos al despintar: en Safari, lo que se pinta fuera de la caja del elemento se queda
  pegado en pantalla. Recortes y sombras siempre dentro de la caja (con holgura y margen negativo
  para compensar). Ya despintado del todo, el elemento se oculta para que se repinte completo.
- Ni imágenes que pasan de borrosas a nítidas si ya estaban descargadas.

## 60 fps mínimo

- 60 fps es el piso; 120 fps el objetivo en una máquina buena.
- Se anima `transform` y `opacity`. `will-change` solo en lo que de verdad se mueve.
- Escenas pesadas en WebGL con instancing, no cientos de nodos 3D del DOM.
- Calidad escalonada (alta, media, baja, cuadros pre-renderizados) para que una máquina débil
  también lo vea bien.

## La primera visita no se traba

Cuando el sitio depende de imágenes para su momento firma, la primera visita lleva un preloader,
pero **con sentido**:

- **La marca es la barra de carga.** El nombre se rotula con el avance real (una variable CSS de
  0 a 1 que mueve un `clip-path`), con una frase de la casa y el porcentaje. Al terminar dice
  "¡Ya quedó!" y entra lo demás: es la misma entrada de siempre, solo que espera a que todo haya
  bajado.
- **Baja todo antes de revelar**: las fotos de la lista, las capas de cada detalle, sus
  miniaturas y las fuentes. Cada imagen se **decodifica** (`img.decode()`), así al abrir un
  detalle no hay ni un cuadro borroso ni una espera.
- **Arranca antes que el framework**: lo lleva un script en el `<head>`, así está desde el primer
  cuadro aunque el JavaScript del sitio tarde en llegar.
- **Se rinde**: con muy mala señal revela a los ~30 s (lo que falte sigue bajando).
- Se puede calentar la GPU con un barrido oculto de las escenas antes de revelar.

## Al volver, al instante

- Un service worker guarda fotos y código: **primero lo guardado**.
- La página se pide **primero a la red** (para ver precios nuevos); si tarda más de ~3.5 s o no hay
  señal, se usa la guardada.
- La versión del caché sale del manifiesto de fotos: si cambia una foto, se tira lo viejo y vuelve
  el preloader.
- En la segunda visita no hay preloader.

## Imágenes

- AVIF y WebP en varios tamaños con `srcset`/`sizes` correctos.
- Placeholder borroso de la misma imagen (LQIP) mientras carga; si ya estaba bajada, aparece tal
  cual, sin transición.
- Las capas de una vista "exploded" se cortan solas: un script recorta la foto en bloques **solo
  donde hay un hueco transparente** (donde los ingredientes se enciman, los deja juntos) y deja una
  hoja de revisión para comprobar los cortes a ojo (`../ejemplo-bullhot/scripts/fotos.py`).
- Si la descarga de una capa falla, reintenta (hasta 3 veces, con espera creciente).
- La imagen protagonista de la portada se pide desde el `<head>` con `fetchpriority="high"`.

## Red mala

- Si falla la descarga de un script del sitio, la página se ve pero no responde: un script en línea
  al principio del `<head>` escucha ese error y recarga sola (máximo 2 veces seguidas).
- Si las capas tardan más de ~1 s, se avisa que vienen en camino.

## Navegadores

- `backdrop-filter` con un filtro SVG (refracción real) hoy solo lo pinta Chromium: se detecta y,
  en Safari y Firefox, el vidrio queda esmerilado. Con `prefers-reduced-transparency`, sólido.
- `@property` para animar suave variables CSS (un ángulo de luz, un brillo).
- Lo que se condiciona a mouse: `(hover: hover) and (pointer: fine)`.

## Accesibilidad

- `prefers-reduced-motion`: contenido completo y estático; todas las acciones funcionan.
- `prefers-reduced-transparency`: nada translúcido.
- Contraste AA en todo el texto, incluido el secundario.
- `:focus-visible` con anillo claro; foco atrapado en paneles; `inert` en lo de atrás.
- Todo con teclado. Lector de pantalla revisado (lo que dice cada etiqueta).

## Cómo se comprueba

- Capturas a **390 px y 1440 px** (y una pasada a 320 px y en horizontal).
- **Ancho del documento = ancho de la ventana**: 0 elementos fuera de la pantalla.
- Consola sin errores. El build y la revisión de tipos pasan.
- Las fuentes que cargan son solo las que deben (revisarlo en el navegador, no suponerlo).
- Red lenta simulada para ver el preloader y los estados de espera.
- En un teléfono real cuando se pueda (Safari en iPhone es el que más sorprende).
- En movimiento: hacia adelante y hacia atrás.
