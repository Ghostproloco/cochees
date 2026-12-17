# TECHNICAL_ARCHITECTURE.md · Cómo está hecho

## Resumen
- Web estática: `index.html` + `js/*.js` + `css/` + `assets/`. Sin compilador ni empaquetador. Se publica sola desde `main` en GitHub Pages (~1 min).
- Dibujo en un lienzo (canvas 2D) de 640×360 lógicos, escalado a la pantalla.
- App de Android: Capacitor (`mobile/`). `mobile/scripts/prepare-web.mjs` copia la web dentro de la app.
- Servidor propio (otro repositorio): Node 22 + PostgreSQL en Hetzner, `api.legendcourt.com` (`/rr`: perfil, amigos, retos, liga, mercado, regalos, antitrampas).
- Cuentas y partida en la nube: Firebase Auth + Firestore (`cloudSaves/{uid}`), plan gratuito.

## Piezas principales (`js/`)
| Archivo | Qué hace |
|---|---|
| `main.js` | Bucle de juego, tamaño de pantalla, calidad automática o fija, pausa al minimizar |
| `ui.js` | Botones, textos, traducción al pintar, iconos en lugar de emojis, `G.SOLO_MOTOS`, `G.VERSION` |
| `iconos.js` | Iconos dibujados (sustituyen a los emojis) |
| `motos.js` | Todo el juego de motos: datos, física, modos, taller, HUD |
| `motometa.js` | Medidas de cada dibujo de moto (generado por `tools/montar.py`) |
| `mascotas.js` | Dibujo de las mascotas |
| `save.js` | Partida local, limpieza antitrampas, copia de partida dañada |
| `net.js`, `online.js` | Servidor propio y amigos/retos |
| `metas.js`, `logros.js`, `pase.js`, `calendario.js` | Metas, logros, pase de temporada, premio diario |
| `scenes.js`, `cars.js` | Escenarios e imágenes de coches (carga perezosa) |
| `i18n.js`, `lang/*.js` | Idiomas: diccionario por idioma; el español no descarga nada |
| `diag.js` | Panel de diagnóstico, solo con `?diag=1` |

## Modo motos y contenido de coches
`G.SOLO_MOTOS` es verdadero salvo con `?coches=1`. En modo motos:
- no se descargan imágenes de coches ni sus accesorios (`cars.js` las pide al usarlas);
- de los escenarios solo se descargan los de motos (`scenes.js`); el resto, si alguna pantalla los pide;
- logros, metas y pase usan su versión de motos;
- el online no consulta amigos cada 20 s (solo publica el perfil cada 5 min).

## Rendimiento
- Calidad: AUTO (baja o sube según FPS cada 3 s) o fija en AJUSTES › Gráficos (BAJO 0 · MEDIO 1 · ALTO 2). Guardado en `localStorage` `rr.q` y `rr.qfix`.
- Carga por turnos (`G.afterLoad`): lo esencial primero.
- Medidas en `PERFORMANCE.md`.

## Idiomas
`tools/i18n/extract.cjs` saca los textos, los JSON de cada idioma guardan las traducciones y `tools/i18n/build.cjs` genera `js/lang/*.js`. Ver `tools/i18n/LEEME.md`.

## Pruebas
`TESTING.md` / `QA_TEST_PLAN.md`.
