# 025 Entrar con Google

## Por qué
Las profesoras entran con un toque y no tienen que recordar otra contraseña.

## Requisitos
- RF-1: EL SISTEMA hará un botón «Continuar con Google» en entrar y en crear cuenta.
- RF-2: EL SISTEMA hará que el servidor compruebe con Google que la identidad es verdadera antes de abrir la sesión.
- RF-3: CUANDO el correo no tiene cuenta, EL SISTEMA hará una cuenta nueva sin contraseña.
- RF-4: CUANDO el correo ya tiene cuenta y Google es quien administra ese correo (Gmail o colegio), EL SISTEMA hará que entre a esa misma cuenta y anulará la contraseña anterior.
- RF-5: SI el correo ya tiene cuenta y Google no lo administra, ENTONCES EL SISTEMA pedirá entrar con la contraseña.
- RF-6: SI Google no confirma la identidad o el correo, ENTONCES EL SISTEMA no abrirá sesión y lo dirá.
- RF-7: SI la cuenta no tiene contraseña, ENTONCES EL SISTEMA no ofrecerá cambiarla.
- RF-8: SI Google no está configurado, ENTONCES EL SISTEMA no mostrará el botón y todo lo demás seguirá igual.
- RF-9: EL SISTEMA hará que la política de privacidad diga qué se recibe de Google: nombre y correo.

## Cómo sé que está listo
- Entro con mi Gmail, salgo, vuelvo a entrar y están mis actividades.

## Fuera de alcance
- Otros proveedores (Facebook, Microsoft).
- Leer contactos, Drive o cualquier otro dato de Google.
