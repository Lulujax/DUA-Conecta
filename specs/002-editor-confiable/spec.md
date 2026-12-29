# 002 Editor confiable

## Por qué
El editor es el corazón de la app y hoy falla justo en lo básico: seleccionar, rehacer, exportar y no perder el trabajo.

## Requisitos
- RF-1: CUANDO una actividad tiene fotos buscadas en internet, EL SISTEMA hará un PDF que las incluya.
- RF-2: SI una foto no se puede cargar al crear el PDF, ENTONCES EL SISTEMA hará un aviso claro y no un PDF incompleto en silencio.
- RF-3: CUANDO se usa Ctrl o Shift + clic, EL SISTEMA hará que se sume o quite ese elemento de la selección.
- RF-4: CUANDO se arrastra un elemento de una selección múltiple, EL SISTEMA hará que se muevan todos juntos.
- RF-5: CUANDO se presiona Ctrl+Shift+Z o Ctrl+Y, EL SISTEMA hará rehacer.
- RF-6: EL SISTEMA hará que el nombre del PDF conserve tildes y ñ.
- RF-7: SI el servidor no responde un momento, ENTONCES EL SISTEMA hará que la sesión siga abierta. Solo se cierra si el servidor dice que ya no es válida.
- RF-8: CUANDO se cierra la pestaña con cambios sin guardar, EL SISTEMA hará una advertencia.
- RF-9: SI falla el borrado de una actividad, ENTONCES EL SISTEMA hará un aviso y la dejará en la lista.
- RF-10: CUANDO se achica un elemento hasta el mínimo, EL SISTEMA hará que se quede en su sitio.
- RF-11: EL SISTEMA hará que el editor esté separado en módulos: historial, selección, creación, geometría y exportación.
- RF-12: EL SISTEMA hará que la plantilla "Finger Counting" muestre las diez manos. Hoy seis salen rotas.
- RF-13: EL SISTEMA hará un PDF que se pueda enviar por correo o WhatsApp: menos de 5 MB en una actividad con una foto.
- RF-14: CUANDO se guarda una actividad por primera vez y se recarga la página, EL SISTEMA hará que se abra esa actividad y no la plantilla vacía.

## Cómo sé que está listo
- Pasan las pruebas y la revisión de tipos.
- En la app: selecciono dos elementos, los muevo juntos, deshago, rehago, agrego una foto de internet y sale en el PDF.

## Fuera de alcance
Guardado automático, trabajo entre varias personas y personajes personalizados.
