# Diseño

## Idea

Un **cuaderno anotado**. Dos gestos visuales, y solo dos, llevan el peso de la identidad:

1. **La línea del margen**: una línea rosa vertical, como la de los cuadernos escolares, separa el tipo de entrada (y la página) del texto. Aparece en cada entrada, en el logotipo y en las portadas generadas.
2. **El subrayador**: las citas llevan un subrayado amarillo, como si se hubieran marcado con rotulador.

Todo lo demás es tinta sobre papel frío, sin decoración añadida.

## Tokens

| Nombre     | Valor     | Uso                                               |
| ---------- | --------- | ------------------------------------------------- |
| Tinta      | `#14213D` | Texto y botones principales                       |
| Papel      | `#EEF0F6` | Fondo                                             |
| Superficie | `#F8F9FC` | Tarjetas, formularios, barra superior             |
| Grafito    | `#566079` | Texto secundario                                  |
| Subrayador | `#E0457B` | Línea de margen, foco, estados activos            |
| Marca      | `#FFE27A` | Subrayado de citas, entradas públicas, aviso demo |
| Línea      | `#D5D9E5` | Bordes                                            |

El rosa no se usa para texto pequeño (su contraste con el papel es bajo); solo en líneas, subrayados y estados.

## Tipografía

- **Literata** (serif pensada para leer en pantalla): títulos y texto de las entradas.
- **Schibsted Grotesk**: interfaz (botones, etiquetas, márgenes).
- Cuerpo a 17 px, interlineado 1,65 y líneas de unos 66 caracteres como máximo.

## Accesibilidad

- Enlace «Saltar al contenido», foco visible de 3 px en todos los controles y `prefers-reduced-motion` respetado.
- Valoración con `role="radiogroup"` al editar y texto accesible cuando es de solo lectura.
- Mensajes de error con `role="alert"`.
- Diseño adaptable desde 360 px de ancho.

## Textos

Frases en español de España, tono directo, mayúscula solo al inicio. Los botones dicen qué ocurre («Guardar entrada», «Publicar») y el mismo verbo se mantiene en todo el flujo.

## Modo oscuro

Mismos tokens con valores de noche: papel `#0F1527`, superficie `#171F38`, tinta `#E8EBF5`, grafito `#A3ADC8`, línea `#2B3556` y subrayador `#FF6B9E`. El amarillo del subrayador se vuelve un dorado oscuro (`#4D4214`) para que el texto claro siga leyéndose sobre las citas. Se activa solo con el sistema y se puede forzar (auto, claro, oscuro) desde el botón del pie de página.
