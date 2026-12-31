# 024 Servidor en Vercel

## Por qué
El proyecto está fuera de internet. Se quiere publicar todo en un solo sitio gratuito, sin Render.

## Requisitos
- RF-1: EL SISTEMA hará que el servidor funcione en Vercel y siga funcionando igual en la computadora.
- RF-2: CUANDO llega la primera petición, EL SISTEMA hará que las tablas existan antes de atenderla.
- RF-3: EL SISTEMA hará que el límite de intentos de entrada y de enlaces compartidos se cuente en la base de datos, sin guardar la dirección de red tal cual.
- RF-4: EL SISTEMA hará que las fotos subidas pesen lo menos posible sin verse mal.
- RF-5: SI la hoja pesa más de 4 MB, ENTONCES EL SISTEMA mostrará que hay que quitar o cambiar fotos, y no perderá el trabajo.
- RF-6: EL SISTEMA hará que la lista de actividades nunca pase del tamaño que acepta Vercel, aunque haya cientos. Las más viejas pueden mostrar la miniatura de su plantilla.

## Cómo sé que está listo
- En internet entro, guardo una actividad con fotos, la reabro y descargo el PDF.

## Fuera de alcance
- Guardar las fotos fuera de la base de datos.
- Publicidad.
