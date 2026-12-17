# TESTING.md · Cómo se prueba Zona Azul

## Pruebas automáticas (repositorio `cochees`)
Las pruebas de economía, reloj y juego como invitado funcionan con `npm test` sin servicios externos.
Las tres pruebas de cuentas/reglas se omiten si no hay emuladores. Para ejecutarlas también (sin tocar el proyecto real):
```bash
export CHROMIUM_PATH=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome   # en el entorno de Claude
npx firebase emulators:exec --project demo-redline-rush --only auth,firestore "npm test"
```
- `tests/timing.test.cjs`: 60 segundos de simulación a 10/15/20/30/60/90/120 FPS, pausas, bloqueos y transición de pantalla.
- `tests/economy.test.cjs`: importes inválidos, saldo insuficiente, persistencia, desbloqueos y premios repetidos.
- `tests/game.test.cjs`: Chromium local como invitado, botones del menú, 7 idiomas, salida/resultado de arrancón, física básica de los modos de motos, dos contrarrelojes con parciales/fantasma/medallas, eliminación con rondas preparadas, compra de escape, recarga y pausa en vertical. Las peticiones externas están bloqueadas. Son escenarios automatizados con estados preparados; no equivalen a completar todos los modos conduciendo ni a pruebas en móviles reales. `QA_SCREENSHOTS=/tmp/zona-azul-qa npm test` permite inspeccionar capturas del menú.
- `tests/browser.test.cjs`: registro, importar partida, gastar, recargar, otro dispositivo, conflicto, seguir con la copia del móvil, sin conexión, **subida por escalones (v0.85)**, borrar cuenta.
- v0.86: comprar en el mercado sube antes la partida a la nube (la compra apuntada y el dinero ya restado cuando llega la petición). Sin el cambio, falla.
- `tests/firebase.test.cjs`: reglas (dueño, monedas, edad, incrementos, revisión, datos privados).
- `tests/login.test.cjs` (v0.88): entrar desde otro dispositivo con el mismo correo y contraseña, contraseña mal, correo sin cuenta, «Ver contraseña», sin red y **nube caída justo después de entrar** (+ REINTENTAR). Con el código anterior falla; con el arreglo pasa.

v0.87: la prueba del navegador fija el idioma en español (`rr.lang = es`), porque el navegador de pruebas está en inglés y el juego ahora se pondría en inglés.

Último resultado (2026-12-16, v0.88): **3/3 pasan** (`--test-concurrency=1`; en paralelo, dos Chromium a la vez se pasan de tiempo en este entorno). v0.87: 2/2. (v0.86: 2/2.) Sin el arreglo de v0.85 la prueba del navegador **falla** (comprobado).

`npm test` usa `--test-concurrency=1` para que las tres pruebas de navegador no compitan por CPU y emuladores.

## Pruebas del servidor (repositorio `Basketball-game`)
```bash
cd server && npm test
```
Último resultado (2026-12-16): todo correcto: 16/16 Redline, 20/20, caja fuerte 13/13, reclamos 11/11, tienda 10/10, rutas de economía 8/8, bot de Discord y el resto en PASS. `pg-real` se salta (no hay `PG_TEST_URL`). v0.86: el mercado y el antitrampas con partida de la nube de mentira (16/16). La lectura real de Firestore (`server/src/rr-cloud.js`) se probó contra el emulador: el dueño lee, otro jugador recibe 403, un token falso 400.

## Pruebas con navegador hechas a mano por Claude (scripts no versionados)
- **Prueba del mono**: recorre las 49 pantallas y toca cada botón (452 toques). v0.85: 0 errores.
- **Jugador nuevo**: primeros 5 minutos (v0.83).
- **Partida dañada**: `rr.save` corrupto → se guarda `rr.save.danada` y el juego arranca (v0.85).

## Idiomas (v0.87, scripts de Claude no versionados)
- **Idioma de prueba ⟦…⟧**: carga un diccionario que pone corchetes a todo y recorre las 50 pantallas; lo que se pinta sin corchetes se ha escapado. Último: solo nombres propios, unidades (km/h, mph), el logo y el panel de admin.
- **Textos largos**: recorre las 50 pantallas en cada idioma y apunta los textos que, encogidos al 72 %, siguen siendo más anchos que el español. Último: de 12, fr 5, it 4, pt 2 (pequeños y con sitio).
- **Capturas** de 12–14 pantallas en en/fr/de revisadas a ojo.
- **Detección**: móvil en inglés → inglés; partida antigua → español; es-MX → Latinoamérica; ca → España; ja → inglés.
- Para corregir una traducción: `tools/i18n/LEEME.md`.

## Android
El workflow `redline-android.yml` (en `Basketball-game`) compila y prueba en un emulador: arranque, jugar sin cuenta, entrar con correo, atrás. Último: 1.0.16, todo bien. **No es un móvil real.**

**Cuentas en Android (v0.88):** workflow `zona-azul-login-qa.yml` (en `Basketball-game`, se lanza con un push que lo toque o a mano). Compila la APK del código elegido y recorre, en el emulador y contra el **Firebase de verdad**, con una cuenta nueva `za-qa-…@example.com` (contraseña aleatoria que no se imprime): crear cuenta → perfil → guardar → cerrar sesión → volver a entrar → cerrar la app del todo → instalación limpia y entrar con la tecla Ir → contraseña mal → sin red → instalación limpia con Firestore bloqueado → al volver la red recupera la partida. Capturas y resultado en una Release `qa-cuentas-<id>` (solo pruebas; se puede borrar). Script: `mobile/scripts/login-e2e.mjs`. Las cuentas de prueba se quedan en Firebase (no se borran usuarios).

## Lista manual (móvil real) · para la persona dueña o testers
Marca ✅/❌ y apunta modelo de móvil:
1. Instalar desde Play (prueba interna) y abrir: sale la portada en < 30 s con 4G.
2. «Jugar sin cuenta» → carrera de Nils → CONTINUAR → menú.
3. Entrar con correo; jugar una carrera; cerrar la app del todo; abrir: el dinero sigue.
4. Entrar con la misma cuenta en otro móvil o en la web: el dinero coincide.
5. Modo avión, jugar 2 carreras, quitar modo avión: «☁ Guardado» en < 30 s.
6. Garaje → PIEZAS → comprar una pieza; Taller de estilo → pintura.
7. Motos: una carrera en ciudad; tocar matrícula (chispas).
8. Online: liga, una partida rápida (si hay gente).
9. Girar el móvil / bloquear y desbloquear: el sonido vuelve y no se congela.
10. Ajustes: ver «calidad … (automática)». En un móvil barato debería bajar sola.

### iPhone (Safari)
Igual que la lista anterior abriendo https://ghostproloco.github.io/cochees/ en Safari, más:
- «Añadir a pantalla de inicio» y abrir desde el icono.
- Que el sonido empiece tras el primer toque.
- Que no haya zoom al tocar dos veces.
**Pendiente: nadie lo ha probado aún en iPhone.**
