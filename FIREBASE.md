# Cuentas y guardado gratuito

El juego usa Firebase Authentication (Google o correo/contraseña) y Cloud Firestore directamente desde la web. Proyecto `redline-rush-4e410`, plan **Spark**, base en Madrid. No se activa facturación, Blaze, Cloud Run ni Cloud Functions. Si se alcanza una cuota gratuita se conserva la partida pendiente en el dispositivo y se reintenta; no se convierte automáticamente a pago.

## Qué se guarda

Cada jugador completa un apodo y su edad y tiene un documento privado `cloudSaves/{uid}`: monedas, diamantes, coches, mejoras, estética, historia, récords, metas y demás contenido de `G.save`. La sesión persiste al recargar. Una cuenta nueva comienza con 50.000 € y 100 diamantes (desde v0.32); se ha eliminado la reposición de 20 millones de prueba.

Si existe una partida anterior `rr.save`, se ofrece importarla explícitamente una vez. Por compatibilidad con el antiguo saldo de pruebas, la importación tiene un techo de 20 millones y 100.000 diamantes. No se importa automáticamente a otra cuenta.

Los cambios se agrupan y sincronizan cada 12 segundos como máximo mientras haya cambios, al ocultar la página, volver la conexión o pulsar «Guardar ahora». La copia local pendiente se escribe inmediatamente, separada por UID. El navegador no garantiza que termine una petición al cerrar una pestaña: al entrar de nuevo se recupera esa copia y se reintenta. No borres los datos del navegador si el indicador muestra cambios pendientes.

Una transacción compara la revisión antes de guardar. Si otro dispositivo avanzó la partida, el juego pausa y pide cargar la nube; conserva la copia pendiente antigua para evitar sobrescribirla silenciosamente. La edad solo está en el documento privado, no en el perfil público de amigos.

## Seguridad y límites reales

Las reglas solo permiten leer/escribir al propietario autenticado; no permiten listar partidas ni leer las de otros. Validan esquema, edad, saldos no negativos, rangos, revisión y tiempos. Una escritura no admite más de un millón de incremento de dinero ni 2.000 diamantes. El perfil y la fecha de creación no se cambian desde el cliente.

Esto **no hace invulnerable la economía**: el juego y las carreras se ejecutan en el navegador; alguien con conocimientos puede manipular su propia partida dentro de los límites permitidos. No existe aquí un servidor que verifique cada recompensa. Firebase protege la autenticación y las partidas ajenas, pero las reglas no demuestran que se haya ganado una carrera. La propuesta anterior de servidor en el PR #18 queda sustituida por esta opción gratuita, por petición de la persona dueña.

## Configuración y mantenimiento

- `firebase.web.json`: configuración pública de la aplicación web. No es una clave administrativa ni concede acceso por sí sola. Nunca añadir cuentas de servicio o secretos.
- `firestore.rules`: reglas publicadas en Firestore; `firebase.json` y `.firebaserc` permiten desplegarlas con una sesión autorizada de Firebase CLI.
- Authentication: Google y correo/contraseña habilitados; contraseña mínima de 10 caracteres. Dominio autorizado: `ghostproloco.github.io`.
- `src/firebase-cloud.js`: fuente de la integración. `npm ci && npm run build` regenera `js/firebase-cloud.js`, que se versiona para que GitHub Pages funcione sin servidor ni build de Node.
- Amigos, retos, club, directo y administración usan el servidor `api.legendcourt.com` (`js/net.js`), que comprueba el token de Firebase de la cuenta. El guardado de cuenta no depende de él.

## Verificación

`npm run test:emulators` usa únicamente `demo-redline-rush` con Authentication y Firestore locales, sin crear usuarios de prueba en producción. Cubre privacidad entre cuentas, rechazo de valores inválidos, registro con perfil, importación local, gasto de monedas, persistencia de sesión, recarga, otro dispositivo, conflicto de revisiones, guardado pendiente sin conexión y cierre de sesión. El indicador «Guardado» solo aparece tras confirmar la escritura.

Probado en Chromium automatizado y emuladores. No probado en iPhone físico ni con muchas cuentas simultáneas. La consola real mantiene Spark y las reglas/domino deben coincidir con los de este repositorio.
