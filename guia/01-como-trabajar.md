# Cómo trabajar

La mitad del AI slop no es de gusto, es de proceso: adivinar un concepto, construir todo de una
vez, irse al extremo en cada ajuste y "arreglar" lo que ya estaba aprobado. Esto es cómo se
trabaja aquí.

## Antes de diseñar

1. **Si ya existe algo, audítalo primero.** Capturas a 390 px y a 1440 px. Haz una lista numerada
   de lo que se ve genérico o hecho por IA (usa `10-anti-slop.md`) y de lo que es relleno o dato
   inventado. Eso se escribe en el documento de dirección antes de proponer nada.
2. **Busca lo que ya es del proyecto.** Su material real: el menú impreso, el logo, la forma de
   hablar, los objetos del oficio. Eso se conserva; casi todo lo demás sobra.
3. **No adivines el concepto.** Propón **3 opciones concretas**, cada una con nombre y una línea, y
   de qué objetos reales sale. Ejemplo de formato:
   - **"Doblada en cuatro"**: una crepa es un círculo que se dobla dos veces; esa secuencia es la
     geometría de todo el sitio.
   - **"El pizarrón vivo"**: el menú del pizarrón del local, funcionando en el teléfono.
   - **"Oficio de mostrador"**: la vitrina, la nota de talonario y la caja de pastel.

   La persona elige, a veces mezcla (A + C) y descarta otras. No construyas nada antes de eso.

## Mientras construyes

4. **Un beat primero.** Enseña una sola pieza (la portada, un primer estado, una transición) antes
   de construir toda la coreografía. Una secuencia completa hecha de una vez y sin preguntar se
   tiró a la basura entera.
5. **Pasos moderados.** "Más hacia el centro", "más leve", "un poco más" significan un paso
   intermedio: más o menos la mitad entre el valor actual y el extremo. Ejemplo real: un tilt de
   7° era invisible, 42° exagerado, quedó en 15°. "Más lento, más premium" es alargar ~50 %
   (1.45 s → 2.2 s), no duplicar.
6. **Lee bien la palabra.** Ante una palabra ambigua ("desacoplado", "ajusta este"), pregunta a qué
   se refiere antes de construir.
7. **Toca solo lo que se nombró.** Un arreglo no puede cambiar algo ya aprobado. Si algo gustó
   antes, se restaura ese código exacto, no un parecido "más limpio".
8. **"Sé creativo"** significa una idea propia, no la opción obvia.
9. **"No me gusta para nada"** significa que el concepto entero está mal, no los detalles. Vuelve a
   la pregunta de qué significa la pieza.
10. **Datos reales en un solo lugar.** Todo lo que sale en pantalla viene de un archivo de datos
    (`negocio.ts`, `menu.ts`…). El código nunca trae datos escritos a mano. Lo que falta se marca
    "por confirmar" (visible solo en vista previa); nunca se inventa.

## Antes de enseñar

11. **Verifica en movimiento**, hacia adelante y hacia atrás, en móvil vertical, horizontal y
    desktop. Un frame fijo esconde lo que solo se ve al hacer scroll.
12. **Comprueba lo medible:** el build pasa, ancho del documento = ancho de la ventana (nada se
    sale de lado), consola sin errores, nada recortado que no deba estarlo, fuentes que realmente
    cargan.
13. **Pasa el checklist** (`11-checklist.md`).

## Qué se documenta

Cada proyecto lleva un documento de dirección corto. Esta estructura funcionó en todos:

```markdown
# Dirección · "<nombre del concepto>"

## Auditoría (si había algo antes)
Lista numerada de lo genérico, con capturas a 390 y 1440.

## Concepto
Un párrafo: de qué objetos reales sale, qué se debe sentir, qué NO queremos parecer.

## Referencias (descritas con palabras)
3 a 5 referencias concretas y, para cada una, qué sale de ella (→ qué pieza del sitio).

## Color por rol
Roles, no valores: qué es el fondo, la tinta, la acción, cuánto ocupa cada uno.

## Tipografía
Tres voces: qué hace cada una y por qué. Escala, pesos, reglas.

## Sistema
Radios, sombras, bordes, espaciado. Pocos y con significado.

## Movimiento
Curvas con nombre y significado, duraciones, coreografía en orden, qué pasa con reduced motion.

## Momentos firma
Un detalle por pantalla, sacado del concepto.

## Voz
Cómo habla. Palabras prohibidas.
```

Y después de cada vuelta de trabajo, una revisión:

```markdown
## <qué se hizo> (fecha)
### Qué cambió
### Decisiones (tomadas sin preguntar)   ← con su porqué, para que se puedan revertir
### Comprobado                            ← build, tamaños, consola, capturas
### Qué mejoraría                         ← lo que no quedó y lo que hay que vigilar
```
