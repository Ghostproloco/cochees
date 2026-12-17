# KNOWN_ISSUES.md · Fallos conocidos

Lista viva. Al arreglar algo se mueve a «Arreglados» con la versión. Riesgos de seguridad en `SECURITY.md` y `AUDIT.md`.

## Abiertos
| Fallo | Dónde | Gravedad | Notas |
|---|---|---|---|
| Nada probado en un iPhone ni en un Android barato reales | todo | Alta | Las medidas son de Chromium en un servidor. Lo prueba la persona dueña o testers |
| La app de Android lleva la web de cuando se compiló | app | Media | Los arreglos de la web no llegan a la app hasta compilar otra (por ahora no se compila, a petición de la persona dueña) |
| Eventos duplicados | — | Baja | Venía en la lista del plan maestro; no se ha reproducido ninguno. Falta una prueba específica |
| Pase de temporada: sin premios propios de motos | pase | Baja | En modo motos, los premios de coche se pagan en dinero o diamantes. Premios de moto propios: fase P2 |
| Emblemas de peña con emoji (lobo, águila, dragón…) | social | Baja | Son la «cara» del club; no tienen icono dibujado todavía |
| Los logros de motos solo cuentan desde v0.90 | logros | Baja | Antes no se apuntaban los eventos de moto |
| Economía decidida por el cliente (G-1) | economía | Media | Ver `SECURITY.md`. Límites en el servidor y en las reglas de la nube |

## Arreglados en v1.13 (propuesta sin desplegar)
- Bajo 20 FPS se descartaba tiempo de simulación por el límite de 50 ms por fotograma. Ahora se avanza a pasos de 60 Hz con un máximo de recuperación de 250 ms.
- Las funciones de economía permitían importes negativos/no finitos. Ahora los rechazan antes de modificar el saldo. No es una solución al riesgo G-1.
- Las pruebas cubren repetición de premio diario, desbloqueo, resultado de carrera, medallas y eliminación; no se ha demostrado que todos los eventos del juego sean inmunes a duplicados.

## Arreglados en v1.00
- 4 contra 4: llegando 1.º se podía perder (también en la banda 1 con una moto muy buena). Ahora el ganador suma +4: llegando 1.º se gana 10 de 10 en la simulación.
- 4 contra 4 con una 400 contra bandas de 49: ahora es liga de 49 (corres con tu 49 y luego vuelves a tu moto).

## Arreglados en v0.96 (fase cero)
- Banda 6 imposible: tu equipo perdía aunque llegaras 1º. La banda 4 también (no estaba apuntado).
- En 10 motos (las de 4 tiempos) el escape de diseño se cobraba y no se veía. Ya no se vende para ellas y se devuelve si alguien lo pagó.
- Emojis del móvil en avisos, títulos y consejos: ahora salen con los iconos dibujados del juego.
- Logros de coche imposibles en el juego de motos: hay 12 logros de moto.
- El pase prometía «un coche de leyenda» y daba premios de coche en el juego de motos.
- «Medallas: 0 / 36» pisaba el título de LOGROS (`G.header` medía con la letra equivocada).
- El aviso del cambio de nombre hablaba de «tus coches».
- Al abrir el juego se descargaban 6,4 MB de coches que el modo motos no usa.
