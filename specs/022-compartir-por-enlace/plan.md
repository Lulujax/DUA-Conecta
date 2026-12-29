# Plan 022

## Cómo
- Tabla nueva `enlaces_compartidos`: id, `activity_id` (único, se borra con la actividad), `codigo_hash` (único) y `created_at`.
- El código son 32 bytes al azar. En la base solo se guarda su hash SHA-256: si alguien ve la base, no puede abrir los enlaces.
- Como el código no se puede recuperar, volver a tocar «Compartir» crea uno nuevo y el anterior deja de servir. La ventana lo dice.
- `POST /api/activities/:id/enlace` crea, `DELETE /api/activities/:id/enlace` quita. Las dos comprueban que la actividad sea de la cuenta.
- `GET /api/compartidas/:codigo` es pública, con límite de visitas, y devuelve solo nombre de la actividad y elementos.
- `POST /api/compartidas/:codigo/copia` pide sesión y crea la copia en la cuenta de quien entra.
- La página del enlace es `/compartida/[codigo]`, con `noindex` para que no salga en Google.

## Opciones descartadas
- Usar el número de la actividad en el enlace: se adivina cambiando el número.
- Dejar editar la original: una persona podría dañar el trabajo de otra.
- Guardar el código sin hash para poder mostrarlo otra vez: es más cómodo, pero expone todos los enlaces si se filtra la base.
