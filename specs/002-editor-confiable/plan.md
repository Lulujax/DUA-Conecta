# Plan 002

La lógica pura (sin pantalla) sale a archivos pequeños en `client/src/lib/editor/` y se prueba sola. El estado del editor solo coordina esos archivos, así las pantallas siguen usando el mismo `editorStore`.

- Fotos en el PDF: se descargan con la sesión del usuario y se colocan como copia local antes de capturar la hoja.
- Pruebas con Vitest, la herramienta del mismo equipo de Vite que ya usa el proyecto.

## Descartado
- Quitar la sesión al servicio de fotos: cualquiera podría gastar nuestro servidor.
- Rehacer el editor con una librería de dibujo: las 19 plantillas y lo guardado tendrían que convertirse.
