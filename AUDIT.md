# AUDIT.md · Zona Azul · Fase 1 (estabilidad y auditoría)

Fecha: 2026-12-16 · Rama: `claude/fase1-auditoria` · Versión del juego tras la fase: **v0.85**

Estados: **diseñado** (solo en papel) · **implementado** (código hecho) · **verificado** (probado aquí, con el resultado indicado) · **desplegado** (en `main` → GitHub Pages; la app Android necesita compilar).

## Qué se revisó y cómo
| Área | Cómo | Resultado real |
|---|---|---|
| Todas las pantallas | «Prueba del mono» (Playwright): 49 pantallas, **452 toques** en botones | 48 pantallas alcanzadas, **0 errores de JS ni de consola** (`entrega` vuelve al garaje si no hay entrega pendiente: es lo esperado) |
| Recorrido de jugador nuevo | Bot que juega los primeros 5 min (v0.83) | Completo; se arregló el objetivo 2 que nunca se cumplía (v0.83) |
| Guardado en la nube | Lectura de `src/firebase-cloud.js` + `firestore.rules` + emuladores de Firebase | **Fallo grave encontrado y arreglado** (C-1) |
| Partida local (sin cuenta) | Lectura de `js/save.js` + prueba en navegador | Fallo moderado arreglado (M-1) |
| Tamaño de partida | 67 coches + todas las pantallas visitadas | 25 KB, 32 claves (límite reglas: 100 claves, 100 coches, 260 KB en el cliente) |
| Servidor `/rr` (`Basketball-game/server/src/redline.js`) | Lectura + `npm test` | Mercado atómico, regalos y premios de liga idempotentes; **todas las pruebas pasan** (ver TESTING.md) |
| Rendimiento | Medido en v0.84 (ver PERFORMANCE.md) | Carga del menú 76 s → 19 s en 4G flojo |
| iPhone / Safari | — | **No probado**: no hay WebKit en este entorno ni iPhone disponible |
| Android real | — | **No probado en móvil físico**; build 1.0.16 pasó el emulador de GitHub |

## Problemas encontrados

### Crítico
Ninguno abierto. (C-1 se clasificó como grave/crítico por pérdida de progreso; está arreglado.)

### Grave
**C-1 · La nube rechazaba para siempre una partida con mucho dinero o diamantes de golpe** — *implementado, verificado, pendiente de desplegar (este PR)*
- Causa: las reglas de Firestore solo aceptan **+1.000.000 €** y **+2.000 ♦** por guardado. Si entre dos guardados el jugador ganaba más (comprar el pack «Cámara acorazada» de 1.700 ♦ y otro en menos de 12 s, dos «Furgón» de 750.000 €, cobrar una venta del mercado de hasta 950.000 € justo tras una carrera, o jugar mucho rato sin conexión), **cada intento de guardar daba `permission-denied`** y se reintentaba cada 12 s sin éxito. El progreso quedaba solo en el móvil: al cambiar de móvil, reinstalar o borrar datos, **se perdía**.
- Arreglo (`src/firebase-cloud.js` → `js/firebase-cloud.js`): función `escalon()`. Si lo pendiente supera el límite, se sube un escalón (+1 M€ / +2.000 ♦ como máximo) y se sigue subiendo el resto cada ~1,5 s hasta llegar. Lo mismo al elegir «seguir con la copia de este móvil» en un conflicto. Las reglas **no** se han relajado.
- Prueba: nuevo paso en `tests/browser.test.cjs`: +2.500.000 € y +4.500 ♦ de golpe → se guarda, se recarga y llegan completos. **Sin el arreglo la prueba falla; con él pasa** (emuladores, 2/2).

**G-1 · Economía decidida por el cliente** — *diseñado como pendiente estructural (no se cambia en esta fase)*
- El dinero y los diamantes viven en la partida del jugador. Las reglas de Firestore limitan cuánto puede subir de golpe (+1 M€ / +2.000 ♦ por segundo), pero un cliente modificado puede ir sumando dentro de esos límites. El antitrampas del servidor (cubo de fichas, `trust`, `sus`) solo actúa en el online.
- El **mercado** no comprueba en el servidor que el comprador pague: un cliente modificado puede «comprar» sin restarse dinero y el vendedor recibe hasta 950.000 €. Límites que lo frenan: 10 compras/día, 2 por pareja/día, comisión 5 %. No da más de lo que un tramposo ya puede darse a sí mismo editando su partida, pero sí permite pasar dinero a otra cuenta.
- Solución real: economía en el servidor (saldo en PostgreSQL, compras y premios firmados). Es un cambio grande que afecta a carreras offline; va en ROADMAP (Fase 3). No se promete que sea imposible de hackear.

### Moderado
**M-1 · Una partida local dañada se pisaba sin copia** — *implementado, verificado*
- Si `localStorage['rr.save']` estaba corrupto (cierre a mitad de escritura, memoria llena), el juego empezaba una partida nueva y al primer guardado **sobrescribía** lo dañado sin dejar rastro.
- Arreglo (`js/save.js`): antes de empezar de nuevo se aparta la copia en `rr.save.danada` (solo la primera vez). Probado en Chromium: partida rota → copia guardada, el juego arranca sin errores.

**M-2 · Límite de 100 coches en las reglas** — *pendiente vigilado*
- Hay 67 carrocerías (75 cuando lleguen las 8 imágenes nuevas). Si se pasa de 100, las reglas rechazarían el guardado de quien los tenga todos. Avisado en RELEASE_CHECKLIST.

**M-3 · Safari / iPhone sin probar** — *pendiente*
- No hay WebKit en el entorno ni iPhone. Hay una lista manual en TESTING.md.

### Menor
- **m-1** El aviso de Discord en la prueba del mono «navega» solo porque la prueba anula `window.open`; en la app abre con `openUrl` y en la web en otra pestaña. No es un fallo.
- **m-2** El modo tester (`js/tester.js`, `ACTIVO = true`) debe apagarse al salir para todo el mundo (ya anotado en NOTAS v0.80 y en RELEASE_CHECKLIST).
- **m-3** La tienda no cobra nada en producción («Compras con dinero real: próximamente»); el modo prueba solo sale en `localhost`/archivo local o para el admin. Correcto: no hay botones de pago falsos.

## v0.86 · Antitrampas con la partida real (seguimiento de G-1)
- **implementado, verificado (pruebas), pendiente de ver en producción**
- El servidor lee la partida **real** de la nube (Firestore, con el token del propio jugador; sin claves nuevas en el servidor). Antes solo se fiaba de lo que declaraba el móvil.
  - Antitrampas: usa lo mayor entre lo declarado y lo de la nube (como mucho una lectura cada 5 min por jugador). Esconder dinero al servidor ya no sirve.
  - Mercado · vender: en la nube tiene que constar la venta (el coche fuera del garaje). El coche anunciado es **el de la nube**, no el que mande la petición (no se pueden inventar piezas).
  - Mercado · comprar: en la nube tiene que constar la compra con su precio, y no puedes tener ya ese coche.
  - Mercado · retirar: no se recupera un coche que ya tienes (no se duplica).
  - Si Firestore no responde, el mercado no compra a ciegas: dice «inténtalo en un rato».
  - Las versiones viejas del juego (app 1.0.16) siguen funcionando: el servidor espera hasta 18 s a que guarden.
- **Lo que sigue sin estar resuelto:** quien modifique el juego aún puede sumarse dinero o coches dentro de los límites de las reglas (+1 M€ / +2.000 ♦ por guardado). Las comprobaciones de v0.86 impiden atajos (llamar al servidor sin pasar por la partida, duplicar o inventar coches en el mercado, esconder el saldo), pero **no** hacen imposible la trampa. Lo definitivo es la economía en el servidor (Fase 3).
- **Por qué no se endurecieron las reglas de Firestore:** se estudió limitar el dinero por segundo, pero el coche, las piezas y casi toda la partida también se pueden editar, así que la ganancia era pequeña y obligaba a publicar reglas a mano. Se deja para la economía en el servidor.

## v0.87 · Idiomas (riesgos nuevos)
- **m-4** Traducciones hechas por IA: pueden tener frases poco naturales o términos distintos entre pantallas. Mitigación: glosario y guía (`tools/i18n/GUIA_TRADUCCION.md`), revisión pendiente por nativos.
- **m-5** El diccionario se carga con `document.write` (mismo servidor, antes del juego) para que el primer fotograma ya salga traducido. Si fallara la descarga, el juego sale en español (no se rompe).
- **m-6** Textos nuevos en el código salen en español hasta que se pase `tools/i18n` (extraer → traducir → construir).

## v0.88 · Inicio de sesión en Android
- **G-2 · Cuenta buena + nube que no contesta = «Crea tu piloto» con error en inglés** — *implementado, verificado en emuladores de Firebase y en emulador Android (ver NOTAS v0.88)*. Afectaba a la 1.0.14 de Google Play: en una instalación limpia, si Firestore no respondía tras entrar, la cuenta parecía nueva y no se recuperaba sola. No se perdía nada (el formulario solo crea la partida si no existe), pero confundía.
- **m-7 · «Correo o contraseña incorrectos» también para correos sin cuenta y cuentas de Google** — es lo que devuelve Firebase con la protección contra enumeración (no se puede distinguir sin debilitarla). Mitigación: el mensaje explica las tres salidas. **No** se desactivó la protección.
- **Sin comprobar:** las cuentas concretas de quien avisó (hace falta mirarlas en la consola de Firebase › Authentication: si existen y si tienen «Correo/contraseña» o solo Google) y la cuenta de revisión de Google.

## Qué NO se tocó (a propósito)
- No se cambiaron reglas de Firestore, paquete, firma, versión 1.0.16 ni nada de Google Play.
- No se activó ningún servicio de pago ni plan nuevo de Firebase.
- No se quitó contenido.
