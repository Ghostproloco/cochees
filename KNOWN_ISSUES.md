# KNOWN_ISSUES.md · Fallos conocidos

Lista viva. Al arreglar algo se mueve a «Arreglados» con la versión. Riesgos de seguridad en `SECURITY.md` y `AUDIT.md`.

## Abiertos
| Fallo | Dónde | Gravedad | Notas |
|---|---|---|---|
| Nada probado en un iPhone ni en un Android barato reales | todo | Alta | Las medidas son de Chromium en un servidor. Lo prueba la persona dueña o testers |
| La app de Android lleva la web de cuando se compiló | app | Media | Los arreglos de la web no llegan a la app hasta compilar otra (por ahora no se compila, a petición de la persona dueña) |
| Eventos duplicados | — | Baja | Venía en la lista del plan maestro; no se ha reproducido ninguno. Falta una prueba específica |
| La banda 1 a veces se pierde llegando 1º con una moto muy buena | 4 contra 4 | Baja | Tu peña es floja a propósito en la primera banda; con la moto de inicio y una mejora se gana 8 de 8 |
| Pase de temporada: sin premios propios de motos | pase | Baja | En modo motos, los premios de coche se pagan en dinero o diamantes. Premios de moto propios: fase P2 |
| Emblemas de peña con emoji (lobo, águila, dragón…) | social | Baja | Son la «cara» del club; no tienen icono dibujado todavía |
| Los logros de motos solo cuentan desde v0.90 | logros | Baja | Antes no se apuntaban los eventos de moto |
| En el 4 contra 4 se puede ir con una A2 de 400 cc contra bandas de 49 cc | 4 contra 4 | Media | Gana la banda 6 sin mejoras. Para «4 contra 4 2.0» (P1): bandas por categoría o límite de cilindrada |
| Economía decidida por el cliente (G-1) | economía | Media | Ver `SECURITY.md`. Límites en el servidor y en las reglas de la nube |

## Arreglados en v0.96 (fase cero)
- Banda 6 imposible: tu equipo perdía aunque llegaras 1º. La banda 4 también (no estaba apuntado).
- En 10 motos (las de 4 tiempos) el escape de diseño se cobraba y no se veía. Ya no se vende para ellas y se devuelve si alguien lo pagó.
- Emojis del móvil en avisos, títulos y consejos: ahora salen con los iconos dibujados del juego.
- Logros de coche imposibles en el juego de motos: hay 12 logros de moto.
- El pase prometía «un coche de leyenda» y daba premios de coche en el juego de motos.
- «Medallas: 0 / 36» pisaba el título de LOGROS (`G.header` medía con la letra equivocada).
- El aviso del cambio de nombre hablaba de «tus coches».
- Al abrir el juego se descargaban 6,4 MB de coches que el modo motos no usa.
