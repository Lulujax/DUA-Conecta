# Plan 001

`server/index.ts` queda solo para arrancar. Lo demás pasa a `server/src/`:

- `config/entorno.ts`: lee y valida la configuración.
- `db/`: conexión y creación de tablas.
- `shared/`: registros, validaciones y límites de peticiones.
- `modules/<tema>/`: cada tema con `rutas` (recibe la petición), `servicio` (reglas) y `repositorio` (base de datos).
- `app.ts`: arma la aplicación y recibe sus dependencias, para poder probarla sin base de datos.

## Descartado
- Cambiar Express por otra herramienta: obliga a reescribir sin que el docente gane nada.
- Un archivo por tema sin separar reglas y base de datos: las reglas no se podrían probar solas.
