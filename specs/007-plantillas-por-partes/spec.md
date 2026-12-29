# 007 Plantillas por partes

## Por qué
La idea es llegar a tener miles de plantillas. Hoy el panel las pide y las muestra todas de una vez, con todo su contenido. Con miles, la página se pondría lenta y nadie encontraría nada.

## Requisitos
- RF-1: EL SISTEMA hará que la página de plantillas muestre 24 al entrar, y no todas.
- RF-2: CUANDO la persona pida ver más, EL SISTEMA hará que se agreguen las siguientes 24 debajo, sin perder las que ya estaban.
- RF-3: CUANDO la persona escriba en el buscador o elija un área, EL SISTEMA hará la búsqueda entre todas las plantillas que existen, no solo entre las que se ven.
- RF-4: EL SISTEMA hará que la búsqueda no distinga mayúsculas ni acentos.
- RF-5: EL SISTEMA hará visible cuántas se muestran y cuántas hay en total.
- RF-6: EL SISTEMA hará que la lista solo traiga nombre, descripción, área y miniatura. El contenido de la hoja se pide al abrir una.
- RF-7: SI falla la carga de más plantillas, ENTONCES EL SISTEMA hará que se conserven las que ya se ven y ofrecerá reintentar.
- RF-8: SI llega un número de página o una cantidad inválida, ENTONCES EL SISTEMA hará que se rechace con un mensaje claro.
- RF-9: EL SISTEMA hará que el inicio del panel pida solo las 8 plantillas que muestra.
- RF-10: CUANDO se cargan las plantillas del proyecto en la base de datos, EL SISTEMA hará que se actualicen las que ya existen por su nombre y se agreguen las nuevas, sin borrar ninguna otra.
- RF-11: EL SISTEMA hará que las plantillas del proyecto quepan en la hoja, sin piezas cortadas ni encimadas.

## Cómo sé que está listo
- Con 3.000 plantillas de prueba, la página abre mostrando 24 y el contador dice 3.000 o más.
- Al buscar el nombre de una que no se ve, aparece.

## Fuera de alcance
- Pantalla para que alguien cree o suba plantillas nuevas.
- Ordenar por más usadas o recientes.
