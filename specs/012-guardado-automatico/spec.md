# 012 Guardado automático

## Por qué
Si se va la luz o se cierra la pestaña antes de guardar, se pierde el trabajo.

## Requisitos
- RF-1: CUANDO una actividad ya guardada cambia y pasan 4 segundos sin tocarla, EL SISTEMA hará que se guarde sola.
- RF-2: CUANDO la actividad todavía no se ha guardado nunca, EL SISTEMA hará que quede un borrador en ese navegador.
- RF-3: CUANDO se vuelve a abrir la misma plantilla o la hoja en blanco y hay un borrador, EL SISTEMA hará la pregunta «¿Seguir donde quedaste?» con las opciones de seguir o empezar de nuevo.
- RF-4: EL SISTEMA hará que se vea siempre el estado: Guardando, Guardada, o Sin conexión.
- RF-5: SI falla el guardado, ENTONCES EL SISTEMA conservará el borrador en el navegador, avisará una sola vez y volverá a intentarlo con el siguiente cambio o al volver la conexión.
- RF-6: CUANDO se cierra la sesión, EL SISTEMA hará que se borren los borradores de ese navegador, porque la computadora puede ser compartida.
- RF-7: EL SISTEMA hará que dos guardados nunca se crucen: si hay uno en curso, el siguiente espera y guarda lo último.
- RF-8: SI el borrador no cabe en el navegador, ENTONCES EL SISTEMA avisará que hay que guardar a mano, sin detener el editor.

## Cómo sé que está listo
- Edito, espero, recargo sin tocar Guardar y todo sigue ahí.
- Apago el servidor, edito, lo prendo y se guarda.

## Fuera de alcance
- Historial de versiones anteriores.
- Trabajar entre varias personas a la vez.
