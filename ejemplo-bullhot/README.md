# Ejemplo: el menú de Bull Hot, desarmado

Un menú digital para un puesto de hamburguesas y hot dogs. El cliente ve la carta, abre cada
platillo, arma su pedido y lo manda por WhatsApp con el total. Sitio estático: sin servidor, sin
base de datos, sin pagos. Es el proyecto que se toma como ejemplo de "así sí".

> **Qué tomar de aquí:** la estructura, el método y el nivel de acabado.
> **Qué NO tomar:** el look. Ni el pizarrón, ni el rótulo pintado con sombra, ni la hamburguesa
> que se arma, ni la paleta (que aquí no viene), ni las fuentes (tampoco vienen). Eso es de este
> negocio y salió de su propio menú impreso. Tu proyecto tiene que salir de lo suyo.

## La idea: el pizarrón vivo

El sitio no inventa una marca nueva: toma la que el negocio ya tiene en su **menú impreso** y la
hace funcionar en el teléfono. Ese menú es un pizarrón con letras rotuladas a mano con sombra
dura, flechas dibujadas a mano que van de cada foto a su precio, un trazo bajo el eslogan y
exclamaciones de puesto de la calle ("¡¡¡¡¡TODAS INCLUYEN PAPAS!!!!!").

**Todo lo que se ve sale de ahí. Si algo no significa nada del negocio, no va.**

De esa idea salen todas las decisiones:

| Del menú impreso | En el sitio |
|---|---|
| El pizarrón | El fondo: un material oscuro con borrones de gis casi invisibles, **fijo a la pantalla** (la pantalla es el pizarrón; lo que se mueve es el menú encima). |
| Las letras rotuladas | Los nombres (marca, secciones, platillos) se **rotulan**: la letra se descubre de izquierda a derecha y después sale su sombra de atrás. |
| Los trazos a mano | Los subrayados se **dibujan** con grosor de pincel (delgado, grueso a la mitad, afilado al final) y con el scroll; al regresar se borran por el mismo camino. |
| Las exclamaciones de puesto | Una voz de "remate" para las notas de la casa ("¡Todas incluyen papas!"), ladeada como escrita a gis. |
| Las fotos del producto | Cada platillo tiene una foto armada (para la lista) y una "explotada" con sus capas separadas (para el detalle). |
| El eslogan del negocio | El humor de la casa: quitar algo del pedido es "echárselo al perro". |

## Tres voces tipográficas

| Voz | Para qué | Cómo se porta |
|---|---|---|
| **Rótulo** | La marca, las secciones, los nombres de los platillos. | Condensada, mayúsculas, interlínea 0.86–0.9, con una sombra dura desplazada (una copia detrás, para poder animarla). |
| **Remate** | Las notas de la casa: el eslogan, "¡Todas incluyen papas!", el aviso de quitar. | De trazo suave, ladeada −4° a −6°, con un subrayado a mano debajo. |
| **Letrero** (lectura) | Todo lo que se lee y se toca: descripciones, botones, campos, etiquetas. | Grotesca neutra. 400 para leer, 500 para lo secundario, 700 para actuar y para el dinero. |

Los precios van en la voz de lectura y en el tono de la tinta, **no** en el acento: el acento es
para lo que tiene nombre y para la acción, y así los precios no compiten.

## El recorrido, pantalla por pantalla

Los diagramas son de estructura, no de estilo: muestran capas, jerarquía y qué se mueve.

### 0 · Primera visita: el letrero es la barra de carga

```
┌──────────────────────────────┐
│                              │
│                              │
│       NOMBRE ▓▓▓▓░░░░        │  ← el nombre se rotula con el avance REAL
│                              │    (primero la 1.ª palabra, luego la 2.ª)
│     Calentando la plancha…   │  ← frase de la casa, voz de remate
│             63%              │
│                              │
└──────────────────────────────┘
```

- Solo se ve el fondo. Al llegar a 100 % dice "¡Ya quedó!", sale la sombra del letrero, cae el
  producto y entra lo demás: es la misma entrada de siempre, solo que espera a que todo bajó.
- Baja y **decodifica** todo antes de revelar (fotos de la lista, capas de cada platillo, letras):
  después no hay ni un cuadro borroso.
- Arranca con un script en el `<head>`, antes que React. Se rinde a los 30 s.
- Al volver no hay preloader: un service worker sirve todo desde el teléfono.

### 1 · Portada: el producto se arma con el scroll

Móvil (390 px):

```
┌──────────────────────────────┐
│ Ciudad            ● Abierto  │  ← dónde y si está abierto (con el horario real)
│                              │
│        NOMBRE   NOMBRE       │  ← el letrero, tan grande como quepa: min(24vw, 13svh)
│          ┌────────┐          │
│          │ capa 1 │          │
│          │ capa 2 │          │  ← el producto estrella, DESARMADO.
│          │ capa 3 │          │    Al bajar, las capas se juntan y se arma.
│          │ capa 4 │          │    Al subir, se vuelve a desarmar.
│          └────────┘          │
│      eslogan de la casa      │  ← voz de remate
│       ~~~~~~~~~~~~~~~~       │  ← subrayado a mano que se dibuja al entrar
│ [        Ver el menú       ] │  ← la ÚNICA acción llena
│ [ WhatsApp ]  [ Cómo llegar ]│  ← secundarias, fantasma
└──────────────────────────────┘
  pista de 165svh · la escena es sticky de 100svh: se queda fija mientras el producto se arma
```

Desktop (1440 px):

```
┌──────────────────────────────────────────────────────────────────┐
│ Ciudad                                                 ● Abierto │
│                                                                  │
│                            ┌────────┐                            │
│        NOMBRE  →           │ capas  │           ←  NOMBRE        │
│                            │        │                            │
│                            └────────┘  "bájale y se arma ↓"      │
│                                                                  │
│                       eslogan de la casa                         │
│              [Ver el menú]  [WhatsApp]  [Cómo llegar]            │
└──────────────────────────────────────────────────────────────────┘
  el producto hace de guion entre las dos palabras del nombre; al armarse,
  las palabras se cierran sobre él (la marca se arma junto con el producto)
```

- **Entrada**: el letrero se rotula palabra por palabra (0.75 s, 0.16 s entre palabras), sale la
  sombra y las capas **caen del cielo, la de abajo primero**, como cuando se arma
  (`expo.out`, 1.15 s, 85 ms entre capas). Después entran el eslogan y los botones.
- **Scroll**: atado 1:1 (`scrub: 0.4`). Las capas se juntan, la escena crece un poco en móvil,
  la pista a mano se va en cuanto empiezas a bajar.
- **Mouse**: la pila sigue al cursor por capas (las de arriba y abajo se mueven más, como si
  tuviera volumen) y se inclina 10° / 7°. Leve pero se nota.
- **Con pedido**: cuando aparece la pastilla del pedido, el bloque de abajo sube para dejarle
  lugar. Nunca la tapa.

### 2 · Barra de categorías

```
 [ Hamburguesas 7 ]  Hot dogs 5   Complementos 5   …     ← sticky arriba
   └ pastilla del acento que se DESLIZA a la activa (resorte)
```

- Transparente mientras no está pegada; con fondo y renglón inferior solo cuando se pega.
- La activa se calcula por posición (la última sección que cruzó la mitad de la pantalla).
- Si no cabe, se desliza de lado con fundido en las orillas, y la activa se centra sola.
- Al tocar una, el scroll te lleva (suave) a la sección.

### 3 · Sección: encabezado y platillos en zig-zag

```
COMPLEMENTOS                         ← rótulo que LLENA el ancho (container query,
                    ¡nota de la casa!   calibrado con el nombre más largo)
                    ~~~~~~~~~~~~~~~~ ← voz de remate, ladeada −5°, subrayada a mano.
                                        Se pinta con el scroll al llegar; se despinta al subir.

┌──────────────┐  NOMBRE DEL
│              │  PLATILLO           ← rótulo; su tamaño sale de su palabra más larga
│     foto     │  Descripción de una
│  (entra de   │  o dos líneas.      ← lectura, tono tenue, máx. 3 líneas
│   su lado)   │  [+]                ← la señal de "ábrelo", del lado del texto
└──────────────┘

       NOMBRE DEL  ┌──────────────┐
         PLATILLO  │              │
Descripción de una │     foto     │   ← la siguiente fila, en espejo
    o dos líneas.  │              │
              [+]  └──────────────┘
```

- **Zig-zag como el menú impreso.** En móvil alterna cada platillo; en desktop (dos columnas)
  alterna cada renglón, así las dos fotos de un renglón miran al mismo lado.
- **Sin precio en la lista, a propósito**: para verlo hay que abrir el platillo, que es donde está
  la vista desarmada. El precio sale ahí, en el botón de agregar y en el pedido.
- **Se forma con el scroll**: la foto entra desde su lado (50 px, 7°, escala 0.86 → 1) y el texto
  sube; todo atado al scroll y rebobina.
- **Con el mouse**, la foto se inclina hacia el cursor y crece 6 %; el "+" gira 90° y crece.
- **Toda la fila se toca** (un botón invisible encima de todo, con anillo de foco sobre la fila).
- **Intención = precarga**: al pasar el mouse, poner el dedo o enfocar, se piden las capas.

### 4 · Detalle: la vista desarmada

Móvil:

```
┌──────────────────────────────┐
│ [← Volver al menú]           │  ← sticky arriba (también cierra con "atrás" y Esc)
│                              │
│    ┌──────┐ ── etiqueta      │
│    │ capa │ ── etiqueta      │  ← ~70svh: el platillo DESARMADO, con etiquetas
│    ├──────┤                  │    de ingredientes que salen de cada capa y
│    │ capa │ ── etiqueta      │    nunca se enciman
│    └──────┘                  │
│ CATEGORÍA                    │
│ NOMBRE DEL PLATILLO          │  ← se rotula al entrar
│ $129                         │  ← cambia si eliges otro tamaño
│ Descripción…                 │
│ Tamaño   (•) 30 cm  ( ) 50 cm│
│ ¿Algo especial?       12/80  │
│ [__________________________] │
│                              │
│[−1+] [Agregar al pedido $129]│  ← barra fija abajo, con el total
└──────────────────────────────┘
```

Desktop: dos columnas. La escena (1.15 fr) queda `sticky` a la izquierda a toda la altura; la
información (1 fr) a la derecha, centrada en vertical; la barra de agregar solo bajo esa columna.

La coreografía tiene cuatro tiempos:

1. **La foto viaja desde la fila** (FLIP): sale del lugar exacto donde estaba en la lista, con un
   ladeo de −4°, y vuela a su lugar (0.85 s). La foto de la fila se esconde mientras tanto.
2. **Se desarma**: cuando las capas ya están decodificadas, la foto armada se desvanece y las
   capas se separan desde el centro (1.25 s, 45 ms entre capas). Luego las etiquetas aparecen una
   por una con su línea.
3. **Con el scroll** (en móvil), la pila se abre un poco más; atado y rebobina.
4. **Parallax**: con el cursor en desktop o con el giroscopio en Android, por capas.

Y dos salidas:

- **Volver**: todo rebobina por el mismo camino y la foto regresa a su fila.
- **Agregar**: el botón hace *kick* (se hunde, rebota, truena con chispas, pausa breve), el panel
  se va y **el platillo vuela a la pastilla del pedido**, que se aplasta y rebota al recibirlo.

### 5 · La pastilla del pedido (la excepción)

```
                ╭──────────────────────────────╮
                │ [f][f][f] Ver mi pedido $258 │   ← chica, al centro, abajo
                ╰──────────────────────────────╯
                  └ fotos de los últimos 3 platillos, encimadas y ladeadas
```

En un sistema de botones planos y esquinas de 4 px, esto es lo único redondo y de vidrio, y es a
propósito: es lo único que flota sobre el menú, y lo que pasa detrás le da sentido al vidrio.

- **Se forma**: sale como gota y se estira a pastilla; el texto sale de adentro.
- **Recibe**: cuando cae un platillo, el vidrio se aplasta y rebota como líquido, la foto de
  enfrente brinca y el total **rueda como contador** (sube o baja según cambie).
- **Se abre**: con el mouse encima (o al apretarla), la pila de fotos se abre en abanico y la luz
  del canto apunta al cursor.
- El vidrio refracta lo de atrás en el canto (solo Chromium); en Safari y Firefox queda
  esmerilado; con "reducir transparencia", sólido. Es lo único con sombra oscura.

### 6 · El panel del pedido

```
┌──────────────────────────────┐
│ TU PEDIDO                [×] │
│ ┌────┐ NOMBRE         $129   │
│ │foto│ 30 cm · sin cebolla   │  ← opciones y nota del cliente entre comillas
│ └────┘ “bien dorada”         │
│       [−1+] [Editar] [Quitar]│
│ …                            │
│ ¿A nombre de quién?          │
│ [__________________________] │
│ Comentarios                  │
│ [__________________________] │
│ Total · 3 piezas      $387   │
│ [ Mandar pedido por WhatsApp]│  ← el único botón del canal, con su color reconocible
│ Se abre WhatsApp con tu      │
│ pedido escrito. Solo dale    │
│ enviar.                      │
└──────────────────────────────┘
```

- Editar un platillo abre su detalle con lo que habías elegido; al guardar, vuelve al panel.
- Quitar no es definitivo: aviso con "Se lo echamos al perro." y **[¡Siempre sí!]** por 5 s.
- Vacío: "Está vacío" + "y el perro sigue esperando." + volver al menú.
- Si mandaste el pedido y regresas a la pestaña, pregunta si ya lo enviaste para vaciarlo.
- El pedido sobrevive a recargar la página.

### 7 · Cierre

```
DÓNDE ESTAMOS          HORARIO              SÍGUENOS
dirección              L–D  hh:mm–hh:mm      redes
[Cómo llegar]

                 NOMBRE NOMBRE              ← el letrero en grande, se rotula al llegar:
                                              la carta empieza y acaba con la marca
```

Antes del pie, las bebidas: el menú impreso no tiene lista, solo dice que preguntes. Aquí va
igual, como una nota del pizarrón con el atajo para preguntar por WhatsApp. **No se inventó una
lista que el negocio no tiene.**

## Reglas del sistema

- **Esquinas de 4 px** en todo lo que se toca: cuadrado como letrero, no pastilla. Solo son
  redondos los puntos (estado, contador) y la pastilla del pedido.
- **Botones planos**: sin glow ni sombra de color. Una sola acción llena por vista.
- **Sin glow, halos ni degradados de colores.** El único "efecto" global es un grano fotográfico
  muy leve.
- **El acento es para lo que tiene nombre** (rótulos) y para la acción. Los precios van en tinta.
- **Con "reducir movimiento"**, todo completo y quieto: el producto armado, los subrayados ya
  dibujados, el letrero pintado.

## Detalles de acabado que casi nadie hace

Esto es lo que separa este proyecto de algo generado. Cada uno está en el código:

- El letrero tiene **holgura dentro de su caja** para acentos, colas y la sombra, compensada con
  margen negativo; el recorte que lo pinta va dentro de esa caja. Si no, Safari en iPhone deja
  restos al despintar con el scroll. (`Rotulo.tsx`, `lib/anim.ts`)
- **La palabra más larga siempre cabe**: el tamaño del nombre se calcula con su palabra más
  larga y el ancho de la columna (`cqi`). "Xoloitzcuintle" nunca se parte. (`ProductoFila.tsx`,
  `lib/texto.ts`)
- **El interlineado se abre** si el renglón de abajo lleva acentos en mayúscula. (`lib/texto.ts`)
- **Las etiquetas de ingredientes calculan sus renglones** y se reparten sin encimarse; si la
  última se sale, suben todas. (`Escena.tsx`)
- **El botón "atrás" del teléfono cierra el detalle**, conservando el estado del historial del
  framework para que no recargue la página. (`App.tsx`)
- **Enlace directo** a un platillo (`?p=id`), que en la primera visita se abre cuando terminó la
  carga. (`App.tsx`)
- **Si falla una capa, reintenta** hasta 3 veces; si tarda más de 1 s, avisa. (`Escena.tsx`)
- **Si falla un script con mala señal, la página se recarga sola** (máximo 2 veces). (`layout.tsx`)
- **Lenis se detiene mientras está el preloader** (si no, movería la página bloqueada). (`App.tsx`)
- **La luz del vidrio gira por el camino corto** (si no, daría una vuelta entera al cruzar de
  270° a −90°). (`Carrito.tsx`)
- **El total que rueda** sube o baja según el cambio, no siempre hacia arriba. (`Carrito.tsx`)
- **`overflow-x: clip` en el `main` y no en el `body`**: el del body no evita que el teléfono
  aleje la página cuando algo entra desde fuera, y `hidden` rompería los `sticky`. (`App.tsx`)
- **En la fuente de lectura no se usan cifras tabulares en dinero**: la coma queda suelta.
  (`globals.css`)
- **Las capas del producto se cortan solas** donde hay hueco transparente, con hoja de revisión
  para verificar a ojo. (`scripts/fotos.py`)

## Mapa del código

**Este código no corre tal cual**: se quitaron el archivo de datos del menú (tenía los datos del
cliente), las etiquetas de ingredientes, las fotos, las fuentes (una tiene licencia que no
permite redistribuirla) y la paleta. Es para leer **cómo** se resolvió cada cosa.

Los colores se cambiaron por roles neutros (`fondo`, `tinta`, `tenue`, `apagado`, `linea`,
`acento`, `acento-2`, `acento-sombra`, `trazo`, `whatsapp`), definidos en `src/app/globals.css`
sin valores.

| Pieza | Archivo | Qué hace |
|---|---|---|
| Orquestación | `src/components/App.tsx` | Abre/cierra el detalle con historial, scroll suave (Lenis) solo con mouse, avisos con deshacer, regreso de WhatsApp. |
| Portada | `src/components/Encabezado.tsx` | Pista de 165 svh con escena sticky; el producto cae y se arma con el scroll; parallax por capas. |
| Letrero pintado | `src/components/Rotulo.tsx` + `pintarRotulo()` en `src/lib/anim.ts` | Letra con sombra dura como copia detrás; se rotula con `clip-path` y la sombra sale con una variable. |
| Trazos a mano | `src/lib/trazo.ts` + `src/components/Trazos.tsx` | Contorno de pincel con grosor variable, semilla repetible; se dibuja con máscara al entrar o con el scroll. |
| Categorías | `src/components/Categorias.tsx` | Barra sticky, activa por posición, pastilla con `layoutId`. |
| Sección | `src/components/Seccion.tsx` | Rótulo que llena el ancho con `cqi`; nota de la casa ladeada; se pinta con el scroll. |
| Platillo en la lista | `src/components/ProductoFila.tsx` | Zig-zag, entrada de su lado atada al scroll, tilt al cursor, fila completa tocable. |
| Detalle | `src/components/Detalle.tsx` | Panel con entrada y salida coreografiadas, opciones, nota, barra fija, kick con chispas. |
| Vista desarmada | `src/components/Escena.tsx` | FLIP desde la fila, desarmado por capas, etiquetas que no chocan, scroll, parallax, salidas. |
| Pastilla y panel del pedido | `src/components/Carrito.tsx` + `Vidrio.tsx` + `src/lib/vidrio.ts` | Vidrio con refracción generada a la medida, pila de fotos, total que rueda, panel del pedido. |
| Opciones y cantidad | `src/components/Opciones.tsx`, `Cantidad.tsx` | Grupos de radio/checkbox accesibles; contador. |
| Bebidas y pie | `src/components/Bebidas.tsx`, `Pie.tsx` | La nota de bebidas; dónde, horario, redes y la firma final. |
| Preloader | `src/lib/precarga-inicial.ts` (script del `<head>`) + `src/lib/precarga.ts` | Decide si hace falta, baja y decodifica todo, mueve `--carga`, avisa al terminar. |
| Service worker | `public/sw.js` | Fotos y código: primero lo guardado. La página: primero la red, con límite de tiempo. |
| Lógica | `src/lib/precio.ts`, `carrito.ts`, `whatsapp.ts`, `horario.ts` | Precios y totales, pedido guardado, mensaje de WhatsApp, abierto/cerrado (incluido el que cierra después de medianoche). |
| Fotos | `scripts/fotos.py` | Recorta, saca AVIF/WebP en varios tamaños y corta la foto explotada en capas. |
| Estilos | `src/app/globals.css` | Roles de color sin valores, voces tipográficas, preloader, escena, botones, vidrio. |

Stack: Next.js (exportación estática), React, TypeScript, Tailwind CSS 4, GSAP (ScrollTrigger)
para scroll y escenas, Motion para el carrito y los avisos, Lenis para el scroll suave en
desktop, Zustand para el pedido guardado.
