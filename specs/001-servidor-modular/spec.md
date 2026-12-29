# 001 Servidor modular

## Por qué
Todo el servidor vive en un solo archivo de 738 líneas. Tocar una cosa puede romper otra y no hay pruebas que avisen.

## Requisitos
- RF-1: EL SISTEMA hará lo mismo que hoy en cada dirección que usa la app, con las mismas respuestas.
- RF-2: EL SISTEMA hará que cada tema (cuentas, plantillas, imágenes, actividades, proyectos) viva en su propia carpeta.
- RF-3: CUANDO alguien cambia o recupera su contraseña, EL SISTEMA hará cumplir el mismo mínimo de 8 caracteres del registro.
- RF-4: CUANDO alguien escribe su correo con mayúsculas o espacios, EL SISTEMA hará que entre a la misma cuenta.
- RF-5: SI el número de una plantilla o actividad no es válido, ENTONCES EL SISTEMA hará una respuesta de "no encontrada" y no un error interno.
- RF-6: EL SISTEMA hará registros de lo que pasa sin mostrar correos, claves ni tokens, y su nivel se podrá cambiar por configuración.
- RF-7: CUANDO se lista "Mis Actividades", EL SISTEMA hará el envío sin el contenido completo de cada actividad, para que cargue rápido.

## Cómo sé que está listo
- Las pruebas del servidor pasan.
- Entrar, ver plantillas, guardar, abrir y borrar una actividad funciona igual que antes.

## Fuera de alcance
Cambiar de base de datos, publicar en internet y funciones nuevas.
