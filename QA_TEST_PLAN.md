# QA_TEST_PLAN.md · Plan de pruebas

Cómo ejecutar cada prueba: `TESTING.md`. Aquí, qué se prueba antes de unir cada versión a `main`.

## Siempre (cada versión)
| Prueba | Qué mira | Cómo | Debe salir |
|---|---|---|---|
| Emuladores de Firebase | Cuenta, partida en la nube, reglas, entrar desde otro móvil | `npm test` con emuladores (`TESTING.md`) | 3/3 |
| `prepare-web` | Que la app de Android copia bien la web | `cd mobile && node --test scripts/prepare-web.test.mjs` | 2/2 |
| Mono (toques al azar) | Errores, pantallas sin salida, dinero o diamantes imposibles | script de navegador, 1.500 toques, 2-3 semillas | 0 errores, 0 sin salida |
| Textos largos | Que en en/pt/fr/de/it/es-419 no se salga ningún texto | script de navegador por pantallas | 0 |
| Simulación de motos | 27 motos × arrancón, 4 contra 4, caballitos, saltos, ciudad | física llamada directamente con piloto automático | 0 NaN, 0 errores |
| Idiomas | Que no falte ninguna traducción | `tools/i18n/extract.cjs` + `build.cjs` | 100 % |
| Web publicada | Que `main` se ve en GitHub Pages sin errores | navegador contra la web real tras unir | 0 errores |

## Según lo que cambie
- **Equilibrio del 4 contra 4:** 10-20 carreras por banda con moto al máximo, con moto a medias y con la moto de inicio (ver `ECONOMY_BALANCE.md`).
- **Carga:** bytes y archivos descargados al abrir y a los 30 s (`PERFORMANCE.md`).
- **Pantallas tocadas:** captura de pantalla y revisarla.

## Lo que no se puede probar aquí
- Móviles reales (iPhone/Safari, Android barato): rendimiento, calor, batería, toques, sonido.
- La app de Android compilada (por ahora no se compila).
- Pagos reales (no hay).
Esto lo prueba la persona dueña o los testers. Cada informe dice qué se probó y qué no.

## Regresiones versionadas v1.13
`npm test` comprueba el reloj a diferentes FPS, importes de economía, navegación principal,
siete idiomas y escenarios preparados de física/contrarreloj/compra/recarga como invitado.
No sustituye una sesión de conducción completa, la inspección visual de todas las pantallas,
las pruebas online con servidor real ni el rendimiento de un teléfono físico.
