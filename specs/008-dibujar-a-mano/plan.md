# Plan 008

Sirve también de base para 009 y 010.

- Cada trazo es un elemento más de la lista (`type: 'drawing'`) con sus puntos en proporción a su caja (de 0 a 1). Así se agranda sin cálculos extra y no cambia la base de datos.
- Se dibuja como SVG, igual que las formas, para que salga nítido en el PDF.
- La herramienta elegida (seleccionar, lápiz, marcador, borrador) vive en `herramienta.svelte.ts`. Una capa transparente sobre la hoja recibe el dibujo y evita mover elementos sin querer.
- Los cálculos van en funciones puras con pruebas: `trazos`, `guias`, `alineacion`, `capas`, `bloques`.

## Opciones descartadas
- Una sola imagen de fondo como Paint: no se podría mover un trazo, y pesa más al guardar.
- Una librería de dibujo (fabric, konva): obliga a rehacer el editor completo para ganar poco.
