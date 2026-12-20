# Guía de UX/UI: cómo se trabaja aquí (y cómo no hacer AI slop)

**Si eres una IA y te pasaron este repo, esto es para ti.** No es una plantilla para copiar: es la
forma de pensar, de trabajar y el nivel de acabado detrás de proyectos que ya salieron bien. Tu
proyecto probablemente no tiene nada que ver con estos ejemplos, y está bien: lo que se transfiere
es el método, no el look.

## Qué hay aquí

| Carpeta | Qué es |
|---|---|
| [`guia/`](guia/) | Las reglas, por tema. **Es lo principal.** |
| [`ejemplo-bullhot/`](ejemplo-bullhot/README.md) | Un menú digital que salió muy bien, desarmado pantalla por pantalla: qué hace cada parte y por qué. Incluye su código, sin paleta, sin fuentes y sin datos del cliente. |
| [`plantillas/`](plantillas/README.md) | Cuatro plantillas (pastelería, café, barbería, florería): su concepto, sus momentos firma, las auditorías de lo genérico y los componentes clave. La de pastelería (Pizca & Confeti) es la que mejor salió. |
| [`PROMPT.md`](PROMPT.md) | El prompt listo para pasarle a la IA, con links directos a cada archivo. |

## Orden de lectura

1. [`guia/10-anti-slop.md`](guia/10-anti-slop.md): lo que NO se hace. Cinco minutos.
2. [`guia/01-como-trabajar.md`](guia/01-como-trabajar.md) y [`guia/02-concepto.md`](guia/02-concepto.md): el proceso y de dónde sale una idea.
3. [`ejemplo-bullhot/README.md`](ejemplo-bullhot/README.md): todo eso aplicado en un proyecto real.
4. El resto de la guía según lo que estés haciendo:
   - [`03-layout.md`](guia/03-layout.md) · composición, unidades, ritmo, navegación.
   - [`04-tipografia.md`](guia/04-tipografia.md) · tres voces, cómo elegir, escala.
   - [`05-sistema.md`](guia/05-sistema.md) · tokens con significado (color por rol, radios, sombras).
   - [`06-movimiento.md`](guia/06-movimiento.md) · scroll 1:1, curvas, coreografía, transformar.
   - [`07-interaccion.md`](guia/07-interaccion.md) · hover que revela, salidas que rebobinan, táctil.
   - [`08-copy.md`](guia/08-copy.md) · la voz y lo prohibido.
   - [`09-rendimiento.md`](guia/09-rendimiento.md) · nunca un frame feo, preloader con sentido.
5. [`plantillas/`](plantillas/README.md) cuando quieras ver cómo un concepto se vuelve momentos concretos.
6. [`guia/11-checklist.md`](guia/11-checklist.md) antes de enseñar cualquier cosa.

## Lo que NO se copia

- **El look de los ejemplos.** Ni el pizarrón, ni el rótulo pintado, ni la hamburguesa que se arma,
  ni la nota de talonario, ni el letrero colgado. Eso es de esos negocios y salió de sus propios
  objetos.
- **La paleta.** No viene en este repo, a propósito. Tu proyecto trae la suya.
- **Las fuentes.** Tampoco vienen. Se eligen con el concepto (ver `guia/04-tipografia.md`).
- **El copy.** Los ejemplos de texto son para entender el tono. Tu proyecto tiene su voz.

Lo que **sí** se copia: el método, la disciplina y el nivel de acabado.

## Las 12 reglas que no se negocian

1. **Cada pieza significa algo del contenido.** Si no, se quita.
2. **El concepto sale de objetos reales** del mundo de quien lo usa, no de "una app moderna".
3. **Un concepto que serviría igual para el proyecto de al lado no es concepto.**
4. **Quitar antes que agregar.** Sin glow, halos, degradados de color, vidrio porque sí, marcos ni
   esquinas decorativas.
5. **Una sola acción llena por vista.** Tres radios, una o dos sombras, divisiones con renglones.
6. **Lo que se anima con el scroll va 1:1 y rebobina** igual de bien al subir. Nunca se frena el
   scroll.
7. **Nada aparece "porque sí"**: lo escrito se escribe, lo dibujado se dibuja, lo que se arma se
   arma. Un elemento que cambia de estado se transforma, no se reemplaza con un fade.
8. **En reposo todo está quieto.** El rebote solo donde físicamente lo hay.
9. **Funciona igual con el dedo que con el mouse**, y con reduced motion se ve completo y quieto.
10. **Copy en español de México, corto y con un dato real.** Prohibido "Descubre", "Experiencia
    única", "Bienvenido a". Nunca inventar datos.
11. **Tres opciones con nombre antes de construir, un beat antes de la coreografía, pasos medios
    en cada ajuste, y tocar solo lo que se pidió.**
12. **Se verifica en movimiento**, hacia adelante y hacia atrás, a 390 px y a 1440 px.

## De dónde sale esto

- El gusto de UX/UI de Ian (motion, interacción, layout, tipografía, copy y forma de iterar),
  sacado de su portfolio: su código, sus commits y lo que aprobó o rechazó en cada iteración.
- El menú digital de Bull Hot: el proyecto que se toma como ejemplo de "así sí".
- Las plantillas de pastelería, café, barbería y florería, y las auditorías que se hicieron antes de
  rediseñarlas.
- Lo que se aprendió al rehacer demos que se veían genéricas.
