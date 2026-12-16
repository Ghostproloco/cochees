# RELEASE_CHECKLIST.md · Antes de publicar

## Web (GitHub Pages, sale sola desde `main`)
- [ ] `npm run build` si se tocó `src/firebase-cloud.js`.
- [ ] Pruebas con emuladores 2/2 (TESTING.md).
- [ ] Prueba del mono sin errores de consola.
- [ ] Nada de secretos en el diff.
- [ ] Entrada en NOTAS.md (qué, por qué, cómo se probó, qué no).

## App Android (Google Play)
- [ ] Workflow `redline-android.yml` en `Basketball-game` con la rama/commit; versionCode = número de ejecución.
- [ ] Comprobar firma (SHA-256 `9A:40:2F:30…53:54`) y paquete `com.ricjuram.redlinerush`.
- [ ] Emulador del workflow en verde.
- [ ] **La persona dueña sube el AAB** a la pista que elija. Claude no publica ni envía a revisión.
- [ ] No sustituir ni enviar la 1.0.16 automáticamente.

## Antes de abrir a todo el mundo
- [ ] `ACTIVO = false` en `js/tester.js`.
- [ ] Quitar el texto «aún sale como Redline Rush» de la web.
- [ ] Nombre público y plantillas de correo de Firebase → «Zona Azul».
- [ ] Si hay más de 100 carrocerías, subir el límite de coches de las reglas (AUDIT M-2).
- [ ] Probar en iPhone y Android barato real (TESTING.md).
