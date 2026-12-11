# Cuentas y guardado seguro de Redline Rush

## Estado confirmado del proyecto (11-12-2026)

- Proyecto creado: `redline-rush-4e410`, aplicación web «Redline Rush Web» registrada. Configuración pública en `firebase.web.json`; no contiene credenciales administrativas.
- Authentication: correo/contraseña y Google habilitados. Nombre público «Redline Rush», política de contraseñas obligatoria de 10 a 128 caracteres.
- Firestore Standard `(default)` creado en **Madrid (`europe-southwest1`)**, región confirmada por la persona dueña. Iniciado en producción: todas las lecturas/escrituras directas de clientes denegadas.
- Gemini y Analytics desactivados al crear el proyecto.
- **La persona dueña eligió mantener Spark gratuito y no activar cargos.** No activar Blaze, Cloud Run, copias de seguridad pagadas ni facturación sin nueva autorización.
- El juego publicado sigue funcionando con su guardado anterior. Esta rama de economía verificada continúa como borrador: no está desplegada ni conectada al juego. Authentication/Firestore están preparados, pero no sustituyen por sí solos al servidor que valida las carreras.

## Qué incluye

- Registro con correo/contraseña o Google mediante Firebase Authentication; recuperación por correo.
- Perfil inicial obligatorio con apodo de piloto y edad (privada). No se pide nombre legal ni fecha de nacimiento.
- Firestore guarda dinero, diamantes, coches, piezas compradas, estética, reglajes, liga, historia y finales, retos, garaje, récords, tutorial y ajustes.
- El navegador solo envía pulsaciones, teclas y movimientos de deslizadores. El servidor ejecuta el juego, fija los precios y calcula premios. No existe una API para subir un saldo, un resultado de carrera o una partida arbitraria.
- Las reglas deniegan el acceso directo a todos los documentos. El backend verifica los ID tokens de Firebase y solo accede a la partida del UID autenticado.
- Una reserva transaccional por cuenta impide que dos dispositivos/instancias sobrescriban la partida. Los controles llevan secuencia; repetirlos o enviar controles de otra pantalla se rechaza.
- Cada cambio de progreso se confirma en Firestore antes de indicar «Guardado». Si falla, se pausa la simulación y se reintenta. Al reconectar se carga el último guardado confirmado.

No se importan los antiguos saldos de `localStorage`, incluido el dinero de prueba. Las cuentas nuevas reciben 8.000 € y 60 diamantes. La recompensa diaria se calcula con la fecha UTC del servidor.

## Arquitectura y despliegue pendiente

Los datos y las cuentas usan Firebase. Para verificar también los premios, el juego se ejecuta en un backend Node 24 con WebSockets, preparado para **Cloud Run en el mismo proyecto**. Esto requiere facturación habilitada; no se ha contratado ni desplegado ningún recurso desde este cambio.

GitHub Pages no ejecuta Node ni valida carreras. La URL de juego con cuentas debe ser la del servicio Cloud Run (o un dominio propio apuntando a él). No publiques esta versión de `index.html` como reemplazo del juego estático antes de configurar el backend.

1. Crea un proyecto Firebase exclusivo para este juego y registra una aplicación web.
2. Activa Authentication → Correo/contraseña y Google. Configura la política de contraseña con mínimo 10 caracteres, protección contra enumeración de correos y el correo de recuperación.
3. Crea Firestore en modo producción, en una región cercana a los jugadores (por ejemplo, Europa). Habilita recuperación a un momento dado y copias programadas desde la consola; verifica una restauración antes del lanzamiento. Las copias no se habilitan automáticamente con el código.
4. Publica las reglas en ese proyecto, sin afectar a los otros juegos:

   ```sh
   npx firebase deploy --only firestore:rules --project TU_PROYECTO
   ```

5. Crea una identidad de servicio para el backend con `roles/datastore.user` y `roles/firebaseauth.viewer`. Usa la identidad de Cloud Run, sin descargar claves privadas ni subirlas a GitHub.
6. Despliega el `Dockerfile` en Cloud Run, inicialmente con máximo **1 instancia**, concurrencia **20**, tiempo de espera **3600 s** y CPU durante la petición. El servicio debe permitir peticiones públicas; la aplicación autentica todos los accesos a partidas. Prueba carga antes de aumentar jugadores/instancias.
7. Configura estas variables en Cloud Run:

   | Variable | Contenido |
   | --- | --- |
   | `GCLOUD_PROJECT` | ID del proyecto Firebase |
   | `PUBLIC_ORIGIN` | URL exacta HTTPS del juego, sin `/` final |
   | `FIREBASE_WEB_CONFIG` | JSON de la app web: `apiKey`, `authDomain`, `projectId`, `appId` |

   La configuración web identifica el proyecto; no es una clave administrativa. Las credenciales de servidor se obtienen mediante la identidad de servicio. No pegues tokens ni claves privadas en el chat.

8. Añade el dominio de Cloud Run (y el propio, si existe) a Authentication → Dominios autorizados. Actualiza `PUBLIC_ORIGIN` al dominio final. Sirve frontend y backend en el mismo origen; el WebSocket comprueba el origen y usa un ticket de un solo uso, válido 30 segundos, enviado dentro del canal TLS y no en la URL.
9. Abre esa URL, crea dos cuentas y comprueba recuperación, cambio de móvil, compra, carrera, historia y reconexión. Usa las pruebas de abajo antes de publicar.

## Desarrollo y comprobaciones

```sh
npm ci
npm run build
GCLOUD_PROJECT=demo-redline-rush npx firebase emulators:exec --project demo-redline-rush --only auth,firestore 'npm test'
```

Si Chromium ya está instalado, establece `CHROMIUM_PATH=/ruta/a/chromium`. `npm test` sin emuladores ejecuta las pruebas del motor y omite las integraciones Firebase y navegador. Los emuladores usan exclusivamente `demo-redline-rush`, sin acceder a producción.

Para desarrollo interactivo, ejecuta los emuladores y después el servidor con `FIREBASE_AUTH_EMULATOR_HOST=127.0.0.1:9099`, `FIRESTORE_EMULATOR_HOST=127.0.0.1:8085`, `GCLOUD_PROJECT=demo-redline-rush` y una configuración web de ese proyecto en `FIREBASE_WEB_CONFIG`. `npm start` sirve todo en `http://localhost:8080`. La conexión automática al emulador Auth solo se expone en desarrollo.

## Límites que hay que conocer

Hace falta conexión para jugar con economía verificada. La simulación llega desde el servidor a 20 actualizaciones por segundo; debe probarse la latencia en iPhone y redes móviles antes del lanzamiento. Una carrera interrumpida vuelve al menú al reconectar; no se acepta una victoria enviada posteriormente por el móvil. La conducción libre se liquida al salir o desconectar normalmente. Una caída brusca del proceso puede perder el tramo todavía no liquidado de esa sesión, pero conserva los cambios que ya confirmó Firestore.

No hay sistema invulnerable: estas medidas impiden editar saldos/precios/resultados desde el cliente, pero no prometen impedir bots que jueguen enviando controles válidos. El escalado, las alertas de gasto y las copias/restauraciones en producción necesitan configuración del proyecto. No se ha probado producción ni un iPhone real desde este cambio.

Referencias: [Verificar ID tokens](https://firebase.google.com/docs/auth/admin/verify-id-tokens), [Reglas y SDK servidor](https://firebase.google.com/docs/firestore/security/rules-conditions), [WebSockets en Cloud Run](https://docs.cloud.google.com/run/docs/triggering/websockets).
