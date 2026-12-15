# Zona Azul (antes Redline Rush) en Google Play

## Cómo se hace la app
- `mobile/` convierte la web en app con Capacitor 8. El juego va **dentro** de la app (no carga la web), así que funciona sin internet (sin cuenta).
- La app se compila en GitHub, en el repositorio de Legend Court: **Actions → «Redline Rush Android» → Run workflow** (rama `main`). Usa la misma clave de subida que Legend Court (secretos `LC_UPLOAD_*`; Google permite la misma clave de subida en varias apps).
- Sale el artefacto **redline-android** con:
  - `redline-rush-N.aab`: el archivo que se sube a Google Play.
  - `app-debug.apk`: para instalar a mano y probar.
  - capturas del emulador (`android-menu.png`, `android-back.png`).
- Cada vez que cambie el juego hay que volver a compilar y subir una versión nueva (el número N sube solo).

## Datos de la app
- Nombre: **Zona Azul: Drag Racing** (hasta la 1.0.11 se llamó «Redline Rush»; se cambió porque ya existe otro juego de coches con ese nombre) · paquete: `com.ricjuram.redlinerush` (no se puede cambiar después de la primera subida).
- Categoría: Juegos → Carreras. Gratis. Sin anuncios. Sin compras (por ahora).
- Política de privacidad: https://legendcourt.com/redline-rush/privacidad.html
- Borrar la cuenta (enlace que pide Google): https://legendcourt.com/redline-rush/borrar-cuenta.html
- Icono 512×512: `mobile/store/icon-512.png` · gráfico destacado 1024×500: `mobile/store/feature-graphic-1024x500.png` · capturas: `mobile/store/screenshots/`.

## Ficha de la tienda
**Descripción corta (80 caracteres máx.):**
Arrancones y motos en pixel art: tunea, cambia en la zona azul y gana.

**Descripción completa:**
Zona Azul es un juego de arrancones de 1/4 de milla en pixel art.

🏁 Sal en verde, cambia de marcha en la zona azul y cruza la meta antes que tu rival.
🔧 Prepara tu coche en el taller: motor, turbo, caja, neumáticos, nitro, centralita y reglajes.
🚗 Más de 60 coches y motos inventados (sin marcas reales): compactos de barrio, clásicos, de rally e hiperdeportivos.
🎨 Pinturas, llantas, alerones, vinilos, neones y kits de carrocería.
🌆 Mapas en 3D de día, de noche y con lluvia, y conducción libre por la ciudad.
🌦️ El tiempo cuenta: lluvia, calor y frío cambian el agarre y la potencia (y hay gomas de lluvia).
🧑‍✈️ Sube de nivel como piloto y mejora tus habilidades: reflejos, nitro, cambio, mecánica…
🔑 Carreras por las llaves: juégate tu coche contra el de un rival y llévatelo con sus mejoras.
📖 Modo historia, eventos, pase de temporada y logros.
🏅 Liga online por puntos: sube de Bronce a Leyenda cada mes y gana diamantes.
🛒 Mercado entre jugadores: compra y vende coches preparados.
👥 Online: reta a tus amigos, únete a un club y corre en directo.
🏍️ Motos de 49cc: caballitos, stoppies, saltos y arrancones, con motor que se calienta, se gripa y arranca a patadas.
🍕 Reparte pizzas por el barrio… esquivando palomas, a la abuela del carrito, al perro del vecino y a la policía (carnet por puntos incluido).
🛠️ Tunea tu moto: pintura mate, metalizada, perlada o camaleón, pegatinas, llantas que brillan, letras en las ruedas, mascota y cláxones de broma.
🎬 Guarda un clip de tus mejores carreras y reta a tus amigos con un enlace.
💬 Únete a la comunidad en Discord desde el menú.

Juega sin cuenta o crea una para guardar tu garaje en la nube.

## Cuestionario de seguridad de los datos (Data safety)
- ¿Recoge datos? **Sí**. ¿Cifrados en tránsito? **Sí**. ¿Se pueden borrar? **Sí** (en el juego y en el enlace de arriba).
- Datos recogidos (todos para «Funcionalidad de la app» y «Gestión de la cuenta», ninguno compartido con terceros, ninguno para publicidad):
  - Información personal: **correo electrónico** (cuenta), **nombre** (apodo de piloto), **otra información** (edad).
  - Actividad en la app: **progreso del juego** y **otro contenido generado por el usuario** (mensajes del club).
  - Identificadores: **ID de usuario**.
- Opcional: la cuenta es opcional (se puede jugar sin cuenta).

## Clasificación de contenido (IARC)
Juego de carreras, sin violencia, sin sangre, sin apuestas con dinero real, sin compras. (Las «carreras por las llaves» y el mercado usan solo coches y dinero del juego, que no se pueden comprar ni cambiar por dinero real.) **Sí** hay interacción entre usuarios (chat de club y nombres de piloto) → respóndelo así en el cuestionario.

## Pasos en Play Console (desde el móvil, en Safari con «Versión de escritorio»)
1. **Crear app** → nombre «Redline Rush», idioma español, Juego, Gratis. Acepta las declaraciones.
2. **Configurar la app** (panel): política de privacidad, acceso a la app («toda la funcionalidad disponible sin restricciones»), anuncios: **no**, clasificación, público objetivo (13+ recomendado), seguridad de los datos (arriba), borrado de cuenta (enlace de arriba).
3. **Ficha principal**: textos de arriba, icono, gráfico y capturas.
4. **Probar → Prueba interna** → Crear versión → sube el `.aab` → nombre de versión → Guardar → Revisar → Publicar. Añade tu correo como tester.
5. Si tu cuenta de desarrollador es **personal y nueva**, Google pide una **prueba cerrada con al menos 12 personas durante 14 días** antes de poder publicar para todo el mundo.

## Novedades de esta versión (para «Notas de la versión», máx. 500 caracteres)
<es-ES>
🔵 ¡Nuevo nombre! Redline Rush ahora se llama ZONA AZUL. Tu garaje, tu dinero y tus coches siguen igual.
🎁 ¡Regalo de tester! Al entrar al menú recibes un Kiba 180 edición tester, 50 diamantes y 20.000 € del juego. Gracias por probarlo.
• Foto finish arreglado: ya no dice «PIERDES» cuando ganas.
</es-ES>

(1.0.11: regalo de tester y foto finish arreglado. Versión 1.0.10: ¡Gran actualización de motos! 4 contra 4, caballitos a matrícula con chispas, cilindros de 70/86 cc, luz de freno, avisos opcionales y vibración.)

Permisos de esta versión: internet, estado de la red, **notificaciones** (avisos locales, se piden dentro del juego y se pueden negar), **vibración** y los que trae el plugin de avisos para reprogramarlos al reiniciar el móvil (arranque y bloqueo de activación). **No** lleva alarma exacta (se quita a propósito: Google la limita a despertadores y calendarios). En «Seguridad de los datos» no cambia nada: los avisos no envían datos.
