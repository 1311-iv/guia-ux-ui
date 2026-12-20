# Plantillas: cuatro conceptos y sus momentos firma

Cuatro plantillas para negocios locales (pastelería, café/fonda, barbería y florería). Cada una
cambia de negocio editando un solo archivo de datos, y todas terminan en un pedido o una cita por
WhatsApp con el mensaje ya escrito.

Lo que sirve de aquí no es el giro: es **cómo cada una convirtió los objetos reales de un oficio
en momentos concretos de interfaz**, y cómo se auditó lo genérico antes de rediseñar.

> Aquí no vienen las paletas ni las fuentes de ninguna. Solo concepto, estructura, movimiento y
> los componentes de sus momentos firma.

## Los huesos que comparten

- **Un archivo de datos** (`content/negocio.ts`) con todo lo que sale en pantalla: nombre, horario,
  productos, opciones, textos de cada sección. El código nunca lleva datos escritos a mano: "si
  algo no está aquí, no existe". Los precios son opcionales en todos lados (si falta, "A cotizar").
- **La marca entra como parámetros**, no como rediseño: su color (de donde se genera el resto), su
  forma de esquinas (`rectas | suaves | redondas`), su voz tipográfica (`clasica | moderna |
  divertida`) y su tema (claro u oscuro). Así un negocio sobrio y uno escandaloso salen del mismo
  sistema sin parecerse.
- **Pedido por WhatsApp** con el mensaje armado y una página `/qr` imprimible con el QR del sitio.
- **Dos ejemplos ficticios** por plantilla en `/demo/<slug>`, que no se indexan.

## Los cuatro conceptos

| Plantilla | Concepto | Objetos reales | Momentos firma |
|---|---|---|---|
| [Pastelería](pasteleria/README.md) | **Oficio de mostrador** | La vitrina con letreros a mano, la nota de talonario, la caja de pastel. | El pastel se abre capa por capa con el scroll; un cuchillo corta la foto y enseña el pastel por dentro; letreros de precio chuecos que se enderezan; el letrero de la puerta que se columpia; el sello que cae sobre la nota. |
| [Café / fonda](cafe/README.md) | **El mostrador** | La carta impresa, la comanda del mesero, el sello de cocina, el letrero de la puerta. | Palitos de mesero junto a lo que llevas; cifras de caja que ruedan; la comanda perforada con folio; el sello "ANOTADO". |
| [Barbería](barberia/README.md) | **Rótulo y navaja** | El rótulo pintado en el vidrio, la nota de remisión, el foco de tungsteno, la navaja. | Revelados en diagonal a 45°; antes/después con una navaja que arrastras; el talón arrancado al confirmar la cita. |
| [Florería](floreria/README.md) | *(sin nombre propio)* Casa de flores de autor | La tarjeta escrita a mano, la papelería fina, el horario escrito con tiza. | La dedicatoria se escribe sola mientras el arreglo se abre; el número de flores se cuenta de golpe; el pedido como nota de taller. |

## Una advertencia que salió de aquí

"El mostrador" se usó como base de 8 demos para negocios distintos. Al revisarlas, el concepto
funcionaba igual para una tortería que para un café, **y por eso no decía nada de ninguno**. Para
una plantilla está bien; para un proyecto concreto, no. En la demo de una crepería se reemplazó
por un concepto que solo podía ser de ella ("Doblada en cuatro": la crepa se dobla con el scroll,
cae doblada en tu pedido y se cierra al mandarlo).

Usa estas plantillas para ver el método, no como catálogo de conceptos para reciclar.

## El código

Cada carpeta trae los componentes de sus momentos firma, tal cual. **No corren solos**: dependen
del resto de su plantilla (datos, tokens, utilidades). Son para leer cómo se resolvió cada
interacción.
