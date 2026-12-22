# Notas del proyecto
- **F4, bloque 1 (hecho): EL BARRIO.** `js/barrio.js` (`?barrio=0` vuelve a las postales, que ahora son la pantalla `modos`): mapa de `assets/ui/mapa_historia.jpg` teñido con 6 zonas (`ZONAS`: rivales, bandas, circuitos, recorridos, calles y 2 jefes cada una). Vista general → zona → ficha y CORRER; al volver de una carrera lanzada desde el mapa (`opt.mapa`) se vuelve al mapa. **Farolas:** `save.moto.fars = {calle: bits}` (1 limpia, 2 tres aciertos, 4 cinco), limpiadas en `sanitize()`; tres postes de verdad en cada calle, marcador bajo el minimapa y 0,4 min de sueldo por farola, una sola vez. Los aciertos: caballito en la zona (1 por segundo), por los pelos y demás `acierto()`; una caída pone la cuenta a cero.
- **F4, bloque 2 (hecho): LOS 12 JEFES.** `js/jefes.js` (`?jefes=0` los quita). Cada uno: retrato (`assets/jefes/*.webp`, sacados de los `cara_*.png`), moto, ropa (`js/gente.js`), calle, regla, 3 frases y premio del ROPERO (12 piezas nuevas `z:…`, contador `j_<id>`). Se guarda en `save.moto.jef = {id:{g,p}}`, limpiado en `sanitize()`. Puertas: el primero de cada zona pide 2 luces de la zona, el segundo 4 y el primero ganado, La Reina 9 jefes; Dani siempre abierto. La moto del jefe es **la tuya con pocas mejoras** y su dibujo encima: por eso cuesta parecido con cualquier moto. Cada derrota seguida le quita un 1,8 % (tope 5), y lo dice («TE DEJA VENTAJA»).
- **Motores:** `arr` (Dani, El Rubio), `banda` (El Toro), `crono` (Kato, Sombra, con fantasmas de `js/fantasmas.js`, que se graban con `node tools/fantasmas.cjs`), `ciudad` en calle larga (Rata, Vidal) y el modo nuevo `jefe` (Chispa, Bulldog, Lupe, DJ Voltio, La Reina). Ganchos en `js/motos.js` detrás de `r.jf`. En la ciudad de jefe el tráfico va acorde con la punta de tu moto. El recorrido de los Kato y Sombra se elige **antes** de crear la carrera (`tramo()`); hacerlo después los ponía en el recorrido corto.
- **Calibrado** con `tests/pilotos-jefes.js`: con buenas manos se ganan los 12 en 49, 125 y grandes; solo con GAS, solo Dani (El Toro a veces). Peor caso: el piloto automático se cae con `pistera` y las A2 grandes en la montaña y ahí pierde contra Kato/Sombra; una persona puede frenar. **No probado con personas ni en móvil real.**
- **Probado:** `tests/barrio.test.cjs` y capturas con las 3 partidas. **No probado:** móvil real.
- **F4, bloque 3 (hecho): LOS VECINOS Y EL ENCARGO.** `js/vecinos.js` (`?vecinos=0`): Paco, Rosa, Marta, Don Ramón y Las Neón. `nuevo()` decide quién tiene algo que decir (uno cada vez, por orden: ayuda de Rosa → portada de Marta → historia de Don Ramón → mejora que ya puedes pagar → un consejo al día); sale como una cara en el mapa y un punto en la puerta BARRIO. Nada se abre solo y todo se cierra con un toque. Las Neón: «te han grabado» al ganar a un jefe → repetición. Se guarda en `save.moto.vec = {v:{leídos}, enc:{jefe:día}, cd}`, limpio en `sanitize()`. **Encargo:** tras 2 derrotas seguidas contra un jefe (menos Lupe y Voltio, que van de manos), si no te llega para la mejora más barata, 2 repartos que pagan justo lo que falta (tope 8 min de sueldo, uno por jefe y día); sin patrulla y sin cancelarse; el último completa lo que te hayan quitado las multas. Medido con piloto automático: 148-197 s.
- **Jefes, retoque:** el jefe lleva como mucho 1 nivel de cada mejora y además cede casi la mitad de lo que ganas (`cede`), así mejorar siempre acerca. Los de la sierra (Kato, Sombra), desde la 3.ª derrota, corren a tu mejor tiempo contra ellos (`jef[id].m`) y aflojan un 5 % por cada derrota más.
- **Medido al cerrar F4** (`tools/economia.cjs muros|hora|largo`): jugador flojo (2 de cada 3 veces solo GAS), 5 semillas por jefe: el peor muro es La Reina, 9,3 min; Kato y Sombra con moto que se cae en la sierra, 8,4; los demás ≤ 6,3. Primera hora: buenas manos 2.ª moto a los 6,6 min y 5.ª a los 21; flojo 2.ª a los 28 y 4.ª a los 55. Las 32 motos, 15,5 h.
- **F4 CERRADA. Siguiente: F5, La Noche** (las farolas también se encienden allí).
- **F3, bloque 2 (hecho): ECONOMÍA.** `js/economia.js` (`?eco=0`): todo premio sale de un RITMO (€/min) que sube con tu etapa; repetir la misma prueba paga un 10 % menos cada vez (mínimo la mitad) y nunca más de 1.300 €/min, ZONA AZUL incluida. Los premios de una sola vez (rival, banda, copa, medallas) bajan. Partidas nuevas con 0 €. Calendario, cofre, semana y oficio pagan en minutos de juego. Si faltas un día, el calendario sigue donde estaba (y el aviso de Android ya no mete prisa). En motos no se cambian diamantes por dinero ni hay VIP.
- **Medido** (`tools/economia.cjs`, física de verdad): sin contar ZONA AZUL, los modos pagan entre 0,7 y 1,3 veces el ritmo de su etapa (fuera: control lento con moto grande y perder el 4 contra 4). Primera hora desde 0 €: con buenas manos, 2.ª moto a los 7 min y 5.ª a los 24; fallando y gastando antes en mejoras, 2.ª a los 16-29 y 5.ª a los 49. Las 32 motos en unas 16 h (modelo, no partida entera). Repetir al cerrar F4 y F5.
- **F3, bloque 4 (hecho): GARAJE, MOMENTAZOS Y MEJORAS A LA VISTA.** `js/mejoras.js` (`?mejoras=0`): cada pieza del taller cambia algo en la moto (filtro, variador o corona, muelle, raya de las gomas, culata, cable de bujía y quilla; el escape ya se veía) en las 32 motos y en las de los rivales; azul = nivel 1, rojo = 2, oro = tope. Se pinta una vez por moto y combinación y luego se copia; `drawBike` lo recibe en `o.up`. `js/garaje.js` (`?garaje=0`, vuelven las postales): tus motos aparcadas (se arrastra la fila; tocas una y es la que llevas), vitrina con lo ganado de verdad (6 banderines de bandas, 3 copas, 3 retos y 16 matrículas de rivales) y tu peña en el banco. La vitrina abre los retos del garaje y el banco, MI PEÑA. `rejilla()`: en MOTOS, las 32 de un vistazo en lugar de la lista de modos repetida. `js/momentazo.js` (`?momentazo=0`): `G.Momento.abre({k:'moto'|'carnet'|'premio', id, l, item, tit, sub, sal})` = persiana, luces en dos pasos (sin parpadeo), arranque y FOTO (tarjeta para compartir); se salta con un toque. El de jefe ya está listo para la fase 4. `G.logro(texto, color)`: un aviso por carrera como mucho; los demás salen en una tira arriba del resultado. En la ciudad (no tiene resultado) salen como siempre.
- **Probado:** `tests/garaje.test.cjs` (4 pruebas) con toques de verdad, capturas a 844×390 y 568×320 en español y alemán. **No probado:** móvil real.
- **F3, bloque 3 (hecho): TEMPORADAS.** `js/temporadas.js` y `js/temporadas-arte.js` (`?temp=0`): 4 temporadas de 49 días que se turnan solas desde el 21/12/2026 (Noches de neón, Goma quemada, Marea alta, Tormenta) y vuelven a empezar, así que nada desaparece. 30 niveles; en la fila gratis se lucen 15 de 30 y los gordos son 10, 20 y 30; la fila ORO (120 ♦) solo da cosas para lucirse y diamantes. 60 cosas nuevas pintadas por código (el ropero pasa a 226). Tocas un premio y tu moto lo lleva puesto antes de ganarlo. Datos en `save.moto.temp`.
- **Al cambiar de fecha** se entrega todo lo no recogido. **Quien venía del pase antiguo** conserva nivel y ORO (para siempre) y recibe el premio nuevo de cada casilla ya cobrada. Lo repetido se paga con 6 ♦.
- **XP:** acabar una prueba da 25 por minuto, y lo demás cuenta el 45 %. Medido: 54 XP/min con buenas manos y 26 fallando → los 30 niveles son 12-13 h con buenas manos (más las misiones, que recortan). Primera hora: nunca más de 7,8 min sin algo nuevo en las dos simulaciones.
- El ropero también se paga con diamantes (35 € = 1 ♦). En la tienda no queda nada de coches ni prisas.

## v2.0 · «LA CALLE ES TUYA» · TERMINADA · 22/12/2026
Encargo completo en `ENCARGO_2.0.md` (7 fases, se publica por fases). Punto de vuelta atrás: v1.18 (`bb1e016`).
- **F7 (hecha): REMATE Y APP.** `G.nivel(bajo, medio, alto)` (`js/main.js`) es la forma de escalar un efecto con la calidad; lo usan reflejos, lluvia, humo, halos, gente del inicio y suavizado. Las láminas de mejoras se recortan a lo pintado (costaban más que la moto). Cachés con tope: llantas 9, pilotos 14, y las calles la mitad de memoria en BAJO. Durante el VS se pintan las motos una a una (`calienta`), antes daba un tirón.
  - **2.0.1 (partida final sobre lo publicado, una por calidad).** Tres probadores jugaron la 2.0 entera en BAJO, MEDIO y ALTO, con el dedo y guardando de verdad, y otros tres comprobaron lo encontrado. Arreglado: (1) **grave**: en Ajustes, CUENTA se abría y se cerraba en el mismo toque, porque los botones del lienzo actúan al bajar el dedo y el «click» de levantarlo caía en el cuadro; lo mismo hacía que GUARDA TU GARAJE pulsara ENTRAR solo. Ahora un toque que empieza en el lienzo no pulsa nada fuera de él (`js/main.js`). (2) En pantallas 16:9 la moto quedaba detrás de LEVANTA y FRENA en ciudad y noche: la cámara la pone 40 px a la derecha (`vista`, `js/camara.js`; solo dibujo). (3) Los avisos no se pintan encima de las cartas de La Noche. (4) Con 0 m ya no pone «Récord nuevo». (5) Al abrir un enlace de pique, la respuesta de Firebase devolvía un instante a la portada y el toque en ACEPTAR se perdía (`portada`, `src/firebase-cloud.js`). Prueba nueva con dedo en 844, 667 y 568 (`tests/remate.test.cjs`); la anterior no lo vio porque llamaba al botón sin tocar la pantalla. **Regla:** todo botón que abra algo de HTML se prueba con `touchscreen.tap`, no con ratón.
  - **Android (22/12/2026):** compilada en local con la 2.0.1 (código 27, 1.0.27): APK de prueba y AAB **sin firmar**. `redline-android.yml` se lanzó (nº 26) y GitHub no lo arrancó: «recent account payments have failed or your spending limit needs to be increased». **Pendiente del dueño:** arreglar Settings → Billing & plans; después, lanzar el flujo y sale el AAB firmado. No se ha subido nada a Google Play.
  - **Pendiente:** probar en iPhone y Android reales (fluidez, memoria, clip a 30, sonido) y que el dueño diga si le gusta la música para dejarla con todas las capas (`APROBADA`, `js/musica.js`).
- **Medido** (Chromium sin gráfica, 844×390, máquina ocupada; ms por fotograma BAJO/MEDIO/ALTO): contrarreloj 32/46/65, ciudad 30/42/58, noche con lluvia 19/25/52, inicio 27/36/83.
- **Jugado de principio a fin por 4 probadores y 4 comprobadores**, repartidos en las 3 calidades: primera hora, todos los modos, los 12 jefes, menús, 40 carreras seguidas (sin fugas), sin red, cambio de reloj y partidas dañadas. Ni un error de consola. Fallos graves encontrados y arreglados: borrar la partida con un doble toque, el examen que se comía 1.500 €, dos pestañas pisándose la partida y la multa al dejar el reto de la Inspectora; más los medios y leves. Pruebas en `tests/remate.test.cjs`.
- **Dos pestañas:** cada `Save.write()` deja su marca en `rr.save.n`; si la marca no es la nuestra, se relee el disco en vez de pisarlo. Con cuenta lo sigue vigilando la nube (revisión). El examen a medias va en `save.moto.ex`.
- **Sin conexión:** la primera visita manda al `sw.js` la lista de lo cargado, y ya abre sin red.
- **Tienda:** `mobile/store/` rehecho (8 capturas 1920×1080, gráfico 1024×500, icono). Son capturas reales del juego. **No subido a Google Play.**
- **No probado:** móvil real (ni fluidez, ni memoria de Safari, ni el clip a 30), ni el cuadro de CUENTA con una sesión de verdad.
- **F6, bloque 1 (hecho): DOS EN UN MÓVIL.** `js/duo.js` (`G.Duo`, `?duo=0`): arrancón cara a cara, móvil tumbado, cada uno con sus dedos en su lado; botón en ARRANCÓN. Misma moto y mejoras (la tuya) para los dos; no paga, no guarda y no rompe nada. Son dos carreras con la forma de siempre (`A.me` es `B.rival`); `K.pon(r, mandos)` pone una u otra en `js/motos.js` antes de moverla o pintarla. Se quitó de `update()` el bloque `efectos()` para poder usarlo con los dos, y `js/calles.js` pinta también girado del todo.
- **F6, bloque 2 (hecho): PICAR A UN COLEGA.** Al acabar un arrancón, un contrarreloj o un caballito de distancia, PICAR comparte un enlace `#pique=…` con tu carrera dentro (`js/pique-codigo.js`: moto, mejoras, tiempo, estilo y la posición 7,5 veces por segundo, con suma de control; un arrancón, unas 100-150 letras). Quien lo abre corre con **la misma moto y mejoras**, sin cuenta (`js/pique.js`, `G.Pique`, `?pique=0`); no paga, no guarda récords, no rompe la moto ni toca la partida. DEVUÉLVESELA crea otro. Las habilidades, el clima y los desarrollos son los de quien pica (`PF`, `weather`, `DES_K` en motos.js). `js/apodos.js`: filtro de apodos (insultos, teléfonos, webs) con las listas giradas 13 letras. **No es antitrampas**: el enlace lo podría fabricar alguien; por eso no cuenta para nada. Hooks para el servidor: `G.Pique.sube` y `G.Pique.gane`. Revisión con 14 hallazgos, todos arreglados: un contrarreloj con caída daba un enlace que no abría; quien ya jugaba sin cuenta no veía el pique; el pique daba experiencia y logros (ahora la partida queda idéntica, se compara entera); el apodo se pregunta una vez por visita y se puede cambiar. Lo que no se vaya a poder abrir no se ofrece (`ofrece`). Pruebas: `tests/pique.test.cjs`. **Sin probar:** iPhone y WhatsApp reales.
- **F6, bloque 3 (hecho): CON AMIGOS.** `js/pena.js` (`G.Pena`, `?pena=0`), puerta en MI PEÑA. Amigos por código o por enlace `#amigo=ABC123` (se abre la ficha y tú decides); peña de hasta 8 con nombre de dos ruedas (nadie escribe texto libre), meta semanal juntos (cada contrarreloj suma, hasta 5 al día), evento de finde (viernes 06:00 a lunes 06:00 UTC, una regla para todos) y seis gestos fijos, **sin chat**. Ficha de cada persona, también desde la clasificación: añadir, bloquear, denunciar (nombre, vinilo, trampas) y, si la creaste tú, echar. CAMBIAR APODO pasa el mismo filtro que el servidor (`js/apodos.js` = `server/src/rr-apodos.js`, copia idéntica: hay una prueba que lo comprueba). Premios solo de estética: casco, chupa y estela de peña y pintura De finde (`save.moto.pen = {v, f}`, se limpia ANTES del ropero). Aviso «te ha ganado por 0,12 s» en el inicio, con REVANCHA. Una vuelta que no es récord solo se sube, en silencio, si estás en una peña o si cuenta para el finde. Servidor: `rr-pena.js` en Basketball-game (PR 201). Pruebas: `tests/pena.test.cjs` juega contra el servidor de verdad con base de datos en memoria (`tests/servidor.cjs`; si no está la carpeta hermana, se salta).
- **Bloque 3, revisión:** 21 fallos encontrados (varios repetidos) y arreglados: al cambiar de cuenta en el mismo móvil se borra lo de la anterior (`js/net.js`, `N.uid`); la invitación `#amigo=` se guarda 7 días y sale la ficha cuando ya hay cuenta y apodo; el nombre de la cuenta ya no se publica nunca (sin apodo, se pide); las peticiones van en cola y no se pierde ninguna; un doble toque no confirma nada; ganar varias veces al mismo enlace avisa una vez; LUEGO no borra el pique; si tu récord aún no está subido, va delante de una vuelta peor; un fantasma con una moto inventada ya no echa a nadie de la carrera; y la CLASIFICACIÓN pasa a filas grandes, 5 por página. **Probado:** `tests/pena.test.cjs` (6 pruebas contra el servidor real en memoria), batería entera con emuladores, capturas. **No probado:** móvil real, WhatsApp ni dos personas de verdad.
- **F6, bloque 4 (hecho): LA SEMANA Y LA NOCHE DE HOY.** `js/semana.js` (`G.Semana`, `?sem=0`), pantalla `semana`, con entradas en CONTRARRELOJ, CABALLITOS y LA NOCHE. El móvil no manda puntos: manda los mandos (`js/graba.js`) y el servidor vuelve a jugar la carrera con el mismo código. `js/mates.js` da senos, exponenciales, etc. idénticos en todos los móviles. Lo pendiente de enviar se guarda en `localStorage` `za.sem` y sale solo al volver la conexión.
- **SI TOCAS LA FÍSICA** (motos, noche, reglas, aire, equilibrio, graba, mates): pasa `tests/graba.test.cjs`. Si falla «las grabaciones patrón», sube `F` en `js/graba.js`, ejecuta `node tools/grabaciones.cjs` y `node tools/sim-servidor.cjs`, y **publica el servidor antes que el juego**. Aunque no falle, regenera el paquete del servidor.
- **Revisión del bloque 4:** arreglado todo lo encontrado. Lo grave: el último ⤴ (`inp.upAt`) pasaba de una carrera a la siguiente (daba impulsos gratis en el juego y el servidor rechazaba carreras buenas); la pantalla pedía `/rr/me` 50 veces por segundo sin red; y la marca de invitado tapaba la de la siguiente cuenta. También: con teclado, E cambiaba de marcha sin grabarse; al cambiar de cuenta se veía el puesto de la anterior. `node tools/azar-juez.cjs 60 1` corre con dedos al azar y compara con el juez (con el código viejo fallaba casi la mitad; ahora, 0 de unas 290).
- **Probado:** `tests/graba.test.cjs` (26 carreras patrón iguales con otras matemáticas y en el navegador; carrera con los dedos → servidor de verdad → «Puesto 1 de 1»; sin cuenta y sin red), capturas a 844×390 y 568×320 en español y alemán. **No probado:** móvil real, ni una carrera de iPhone repetida en el servidor de producción.
- **Clasificación semanal, puerta de viabilidad (medida):** todo el juego carga en `node:vm` con piezas de mentira en 80-110 ms y 19 MB; una vuelta de contrarreloj se repite en ~0,1 s, un caballito de 60 s en ~0,2 s y una noche de 2 a 7 min en 1-4 s (con el piloto automático incluido y la máquina ocupada), con ~55 MB de memoria viva. El servidor puede volver a jugar las grabaciones.
- **Medido:** mismos mandos = empate exacto; pintar las dos mitades cuesta lo mismo que un arrancón normal (19 frente a 22 ms en ALTO, 10 y 10 en MEDIO, 4,5 y 5,7 en BAJO). **Probado:** `tests/duo.test.cjs` (justicia, partida intacta, cuatro dedos a la vez, pausa). **No probado:** dos personas en un móvil real.
- **F5 (hecho): LA NOCHE.** `js/noche.js` (reglas) y `js/noche-vista.js` (pantallas); `?noche=0` vuelve a los tres retos de antes, que siguen en OTROS RETOS (`nocheRetos`). Usa la ciudad (`startCity({noche})`) y se engancha en `motos.js` con `r.nc`. Datos en `save.moto.noc` (`hoy {d,b,n}`, `lib`, `n`, `am`, `dias`, `s` sellos, `a` apaños vistos), limpiados en `sanitize`. El récord y los sellos se apuntan en cada cruce: cerrar la app no los borra; ‹ acaba la noche y enseña el resultado.
- **Números calibrados (`Noche.N`), distintos de los de partida del encargo:** +5 por calle (no +7) y caballito hasta 4 s por calle (no 5), porque los roces, retos, jefes y apaños también dan segundos; el resto, como en el encargo (50 al salir, +2 caída limpia, −4 caerse, tope 75, 10 % menos cada 3 calles). Pasado el amanecer aprieta más.
- **Medido** (`tools/noches.cjs`, pilotos de `tests/pilotos-noche.js`): torpe 149 s (75 noches, nunca amanece), bueno 305 s y 34 % de amaneceres (96), experto 340 s y 53 % (30, con el 11 % de bajada). 200 noches seguidas sin un error. Los 28 apaños, puestos desde la salida en 20 noches cada uno: de 280 a 386 s frente a 303 sin ninguno; los cuatro mejores van casi iguales, así que no hay uno que gane siempre.
- **NOCHE DE HOY:** calles, sucesos, apaños, baches, aceite y coches de salida salen de la fecha; moto prestada igual para todos y sin la habilidad de agarre. El tráfico que aparece después sí es al azar.
- **Sin cargas:** las calles que vienen se pintan antes, a ratos (`Calles.adelanta`). Cambiar de calle cuesta 1-3 ms; peor fotograma en un cruce, 77 ms, con la máquina ocupada.
- **Dinero:** mismo ritmo que los demás modos, con tope de 7 min de ritmo por noche; no cuenta como arrancón ganado. Farolas: hasta 4 por noche, las que te has ganado, y siempre al menos una.
- **Fallo publicado desde 2.0a6 y arreglado aquí:** en `conZoom` el pintado del cielo había quedado dentro de un comentario.
- **Revisión:** 4 revisores y 4 comprobadores; 46 hallazgos (varios repetidos), todos ciertos y arreglados.
- **Probado:** `tests/noche.test.cjs`, batería entera con emuladores, capturas a 844×390 y 568×320. Primera hora repetida: igual que la publicada (el flojo, hasta 11 min sin moto ni premio; en ese rato sí monta mejoras y gana rivales). **No probado:** móvil real ni personas.
- **F5 CERRADA. Siguiente: F6, Piques** (la clasificación de NOCHE DE HOY va allí).
- **F1, bloque 1 (hecho): calles pintadas y pantalla completa.** `js/calles.js` pinta por código los 15 sitios a tinta (tiras en caché, copiadas a píxel entero); interruptor `?calles=0`. El lienzo llena toda la ventana (`G.X0…G.Y1`, `G.PL/PR`; `G.W` sigue en 640) y los mandos se van a los lados respetando la muesca. Saira Condensed dentro del repo (OFL). Atlas grandes en WebP.
- **Medido** (Chromium, 844×390@2, misma máquina): al abrir baja 3.468 KB (antes 8.837). CPU por fotograma, antes → ahora: arrancón 13,6 → 10,8 ms · saltos 11,6 → 8 · crono 12,4 → 8,8 · ciudad 16 → 14,8; en calidad baja caballitos 10,8 → 3,6. 4 contra 4 sube de 17,2 a 18 y el inicio de 29,6 a 35,6 (el inicio se rehace en esta misma fase).
- **Herramientas:** `tools/vara.cjs` (CPU por pantalla), `tools/peso.cjs` (KB al abrir), `tools/capturas.cjs` (capturas), `tests/partidas/` (nueva, media, llena).
- **F1, bloque 2 (hecho): gente, VS, inicio vivo y portada.** `js/gente.js`: 36 personas con casco, ropa, cara (dibujada por código), calle y piques fijos; presentación VS de 1,5 s que se salta tocando; recuerda quién ganó (`save.moto.vs`). `js/inicio.js` (`?inicio=0` vuelve al inicio de v1.18): portada con moto a una rueda, JUGAR y «Ya tengo cuenta»; elegir moto en un toque; inicio con la moto sobre la zona azul, cielo por hora (`?hora=23`), lluvia del día (`?lluvia=1`), ventanas según lo avanzado, dedo en la moto = gas; ficha del siguiente rival y CORRER; puertas BARRIO, LA NOCHE, GARAJE y PEÑA. `G.puerta` = a qué pantalla vuelve el botón atrás.
- **Cuenta:** sin sesión ya no se abre la ventana: `AccountCloud.fuera` (portada con JUGAR) y `AccountCloud.cargando` (hubo sesión en este móvil: espera hasta 9 s). La cuenta se ofrece tras la primera victoria. No cambian reglas, contraseñas ni el formato del guardado.
- **Iconos:** `node tools/iconos.cjs` los pinta con el dibujo del juego (web y `mobile/branding`). La app de Android los cogerá en la próxima compilación.
- **F1, bloque 3 (hecho): PEGATINA DE BARRIO 2.0.** `js/carteles.js` (interruptor `?carteles=0`, vuelve a las listas de la v1.18): rivales, bandas, caballitos, saltos, contrarreloj, copas, peña y las dos fichas de antes de correr son ahora caras y sitios grandes; lo bloqueado es una silueta iluminada con «te faltan 2 victorias». `js/ui.js`: tinta azul noche con contorno gordo, cabecera inclinada, **nada por debajo de 12 px** (lo pequeño se estrecha en vez de encoger), persiana de 0,3 s entre pantallas y humo al salir a la calle. `js/main.js`: si fallas por poco, cuenta el botón más cercano (zona mínima 44 px). Todas las pantallas llevan una calle detrás (`G.bg('sitio')`). Público con vallas en la salida y en la meta (`publico()` en `js/motos.js`).
- **Prueba nueva:** `tests/pantallas.cjs` (la usan `idiomas` e `idiomas2`) pinta 22 pantallas en 7 idiomas y falla si hay errores, letra de menos de 12 px o más de 45 palabras en las 12 principales.
- **F2, bloque 1 (hecho): reglas.** `js/reglas.js` guarda los números (tiempos de medalla por clase de moto, limpias, ráfagas). Contrarreloj: los obstáculos se agrupan (4, 5 y 6) y cuentan como «limpios» si llegas a badenes/olas con la rueda arriba o caes a menos de 8° del suelo; oro = tiempo + 65 % limpias, platino = tiempo + todas (`best.crono[id].pl`, aparte para que la app antigua no lo borre). La física, los tiempos y los fantasmas no cambian. Distancia y Supervivencia: lomos largos y ráfagas avisadas en vez de badenes (`viento`). Precisión: récord nuevo `cabPz`; el viejo queda en `cabPrH` («histórico»). `best.cab` solo sube desde Distancia. Solo pagan los metros de caballitos sin caída. `moto.arrN`: ayuda (cambia y baja la rueda) en las 3 primeras carreras con marchas.
- **Pilotos automáticos:** `tests/pilotos.cjs` (gas, loco y bueno, con 0,1 s de reflejos) y `tests/reglas.test.cjs`. Antes → ahora: solo GAS con moto inicial sacaba oro en los 3 recorridos → ninguno, con 7 motos de serie y a tope; aporrear ⤴ (14-17 caídas/min) pagaba 890-1.470 € → 0-44 €; Supervivencia 4-8 s → 33-88 s con buenas manos; primera carrera con marchas y solo GAS: caída segura → llega.
- **F2, bloque 2 (hecho): decisiones, mandos y lección.** `js/manos.js` (`?manos=0`): acople del variador (4 toques en el ⅛, 6 en el ¼; ×1,45 de fuerza 1 s en el azul), agacharse (⬇ con gas: 18 % menos de aire), rebufo (1,2-9,5 m; en el 4 contra 4 entero en tu carril y a medias en el de al lado) y carriles con ▲ ▼ (no se atraviesa a nadie). Los rivales hacen lo mismo según su nivel; `AJUSTE` es la potencia calibrada de cada uno. Solo arrancón y 4 contra 4. Al saltar el pulgar de GAS a ACOPLE no se corta el gas (`inp.hop`). Mandos nuevos (`BTN0`, `BTN4`, `pad`, `which`): del 17 % al 9 % de la pantalla; la zona que responde sigue siendo media pantalla. `js/leccion.js` (`?leccion=0`): modo `lec`, sale antes de la primera carrera, 8-12 s, no se puede fallar, se salta.
- **Medido (16 semillas por rival, 36 por banda, misma moto y mejoras):** en el uno contra uno, buenas manos ganan 56-100 % y solo GAS 0-19 % (69 % con Lolo, el primero). En el 4 contra 4, buenas manos 61-78 % y solo GAS 0-25 %. Una decisión cada 1-2,7 s con scooter y marchas (antes, cada 6-20). El rival queda a menos de 8 m el 60-100 % del tiempo (con El Jefe, el 56 %).
- **F2, bloque 3 (hecho): cámara, impacto, ZONA AZUL y resultado.** `js/camara.js` (`?camara=0`): aumento 1,4 parado → 0,72 a 130 km/h (unos 15 m por delante), empujones, llegada apretada, farolas y público en primer plano, casco del rival en el borde. La calle también se amplía: `Calles.conZoom` (ancla abajo, x = `vx`); `draw()` pinta el mundo con `mundo()`, que ajusta `G.X0/X1`. `js/impacto.js` (`?impacto=0`): tabla `T` con 3 niveles; máximo 3 destellos por segundo; la imagen quieta es `G.hielo` (solo salta el dibujo). `js/zona.js` (`?zona=0`): 6 s, +1 s por acierto, tope 12; no cambia la física. Se probaron tres dibujos y ganó «todo azul»; en calidad baja, un velo más barato. Dinero: cruzar la meta dentro dobla el premio (`me.finZ`); si no, se dobla la parte de aciertos hechos dentro (`Zona.parte`, `zx`). `js/resultado.js` (`?resultado=0`): una razón (la salida se mide; acople, cambios y aire son estimaciones), lo que falta y OTRA. Con QUIETA no hay temblor, destellos, empujones ni imagen quieta. Los decimales llevan coma salvo en inglés y es-419 (`G.fmt`).
- `acierto(clase)` en `motos.js` es la única puerta: alimenta impacto y zona. La música (bloque 4) debe escuchar `G.Musica.zona(1/0)`.
- Prueba: `tests/sensaciones.test.cjs` (mismos tiempos con y sin espectáculo, límites, OTRA < 1 s).
- **Pendiente de F3:** la ZONA AZUL sube los ingresos (hasta el doble por carrera); ajustarlo en la simulación de la primera hora.
- **F2, bloque 4 (hecho): música original.** `js/musica.js` (`?musica=0` la quita, `?musica=todo` suena entera). 5 temas (Esquina, Neón 49, Nave 6, Paseo y El Jefe) escritos nota a nota en `TEMAS`; se calculan una vez con OfflineAudioContext y se repiten. 4 capas que entran con velocidad, posición y ZONA AZUL. **Solo suena la base hasta que el dueño diga que sí** (`APROBADA`): tiene las muestras de 20 s desde el 22-12-2026. Para activarla entera: `APROBADA = true` por defecto. Volumen: `VOL` y el MÚSICA del mezclador. Prueba: `tests/musica.test.cjs`. Nadie la ha oído todavía: solo está medida (acordes, volumen, graves).
- **F3, bloque 1: ROPERO** (2.0b1, `js/ropero.js` + `js/ropero-arte.js`, interruptor `?ropero=0`). Datos en `save.moto.rop` = `t` (lo tuyo), `n` (cuentas), `p` (estela/gesto/fondo, valen en todas); lo puesto en cada moto en `own.st.z` (la app 1.12 no lo conoce y no lo borra). Al abrir una partida antigua, todo lo que llevaba puesto cualquier moto pasa a ser tuyo. 60 cosas ganadas (lista `ZITEMS`, cada una con su cuenta y su meta); ninguna se compra ni sale por suerte. Pruebas: `tests/ropero.test.cjs` (3 partidas antiguas, pagar una vez, las 60 alcanzables). Los fondos solo usan calles donde se corre.
- **F2 CERRADA. Siguiente: F3, Lo tuyo se ve** (puntos 15-20 y simulación de la primera hora).
- **No probado:** móvil real.

## v1.18 · Motos, taller táctil y saltos · 18/12/2026
- **Encargo:** revisión móvil y ampliación de contenido; el usuario añadió animaciones/posturas del piloto y giros/rampas durante el trabajo. Rama `claude/mobile-content-refresh`.
- **Tres motos originales (32 entradas en el catálogo):** Ponzio Brisa 50 (scooter clásica 2T), Escorpa Pulga 125 (pit bike 4T, A1) y Darro Fénix 200 (calle 2T, A2). Dibujos nuevos sin logos, ruedas/piloto por separado, anclajes medidos, máscaras de dos colores y vinilos. Se conservan las motos/partidas anteriores. Las nuevas no se regalan ni saltan el permiso correspondiente. 134.694 bytes entre seis PNG. Procedencia, hashes, medidas y prompts en `assets/motos/originales-v118.json`, receta `tools/prepare-new-bikes.cjs` y prompts `tools/new-bike-prompts.json`. Generación con image_gen; no se atribuyen a fotografías de marcas ni a CC0.
- **Menús/tuneo:** catálogo visual con filtros y fichas grandes; vista previa antes/después de configuraciones CALLE/CABALLITOS/SALTOS, coste exacto, estilos y mejoras completos. No baja piezas superiores, se paga solo lo pendiente y reponer una configuración comprada no cobra otro paquete cosmético. Taller de motor en dos páginas de cuatro filas, botones más grandes y textos ajustados. Encuadres de compra, inicio y taller para separar moto/piloto de texto/botones.
- **Piloto/aire:** anticipación al labio, recogida al girar, preparación de recepción y compensación del cuerpo. Tres maneras de moverse (suave/racing/libre) en ESTILO → PILOTO, sin ventaja estadística. Giros con respuesta según masa/categoría; soltar reduce la velocidad angular. Sin azar ni rotación automática de 360°.
- **Fallos corregidos:** el mortal se contaba con unas 324° y respecto al ángulo absoluto: ahora usa el giro desde el despegue y exige 360°; vueltas nuevas no vuelven a pagar las anteriores. El marcador convertía radianes multiplicando por 57: ahora usa 180/π. La música evitaba el volumen general: pasa por el master y el silencio la pausa/reanuda. Entre márgenes táctiles de dos mandos se elegía el primero: ahora gana la zona real o el más cercano. Aviso del kit de cilindro muestra el nombre apropiado para motos grandes. La ficha de caballitos deja de decir tres modos cuando hay cinco.
- **Rampas/contenido:** Patio de saltos (quinto circuito), accesible sin medallas, con carrerilla y recepciones amplias. Selector paginado con dos tarjetas grandes. Bordes y apoyos reforzados en rampas, color de recepción y guía de orientación en el aire. No se eliminan circuitos ni récords existentes.
- **Audio:** grabaciones CC0 ya disponibles como opción inicial; alternativa generada conservada y seleccionable en SONIDO Y CÁMARA. Preescucha del motor real seleccionado desde el mezclador. Música del menú más baja y ligada al control general. Se mantienen variación por revoluciones/carga, caída al cambiar, reintentos, reserva y apagado. No se gastan créditos ni se generan más sonidos en esta entrega.
- **Verificación:** 19 pruebas: regresión del juego como invitado y siete idiomas; retos de garaje; recorrido de contenido móvil (compras, permisos, coste/no duplicado, conservación de mejoras, saldo insuficiente, persistencia, mandos simultáneos, patio y contador real de mortales); audio PCM de cinco familias en las dos opciones, silencio de música, 503/reintento, suspensión y preescucha; física de aire/matrícula, economía/reloj y preparación web de Android (62 scripts y assets). Simulación del patio con GAS: las tres nuevas llegan a meta; Brisa/Pulga sin caídas, Fénix con una. Son escenarios con estados preparados, no 30 minutos de conducción manual. Capturas revisadas en móvil pequeño/horizontal y aviso de vertical.
- **Límites/entrega:** publicar web tras finalizar comprobaciones. Sin prueba en iPhone/Android físicos ni escucha humana en sus altavoces; la medición PCM no demuestra calidad subjetiva. No se recompila/sube AAB ni se cambia Play Console, producción, firma, ficha, cuentas o testers. La app instalada necesita otra compilación para recibirlo.

## v1.17 · Matrícula y garaje personal · 18/12/2026
- **Encargo:** primera entrega de la propuesta aprobada: equilibrio en matrícula, respuesta del piloto, garaje personal y tres retos con premios cosméticos. Se conserva la selección de motos y los modos existentes.
- **Matrícula:** deja de ser un apoyo indefinido. Tirar atrás o mantener gas carga el contacto; soltar y frenar lo descargan. Entrada demasiado brusca o sobrecarga causa caída, sin azar ni límite por duración total. Margen pequeño de flexión e histéresis para evitar saltos de contacto. Indicador naranja/rojo y aviso de corregir con freno. El piloto compensa con el tronco según giro y carga, sin modificar mejoras ni estadísticas.
- **Garaje:** acceso MI GARAJE desde el inicio. Fondos cochera/plaza al atardecer/taller de campeón, luz azul bajo la moto y vitrina de trofeos. Tres retos permanentes: roce de matrícula de 5 m recuperado, caballito de 30 m con bajada limpia y tres victorias en arrancón/4v4. Cada premio se recoge una vez, se puede equipar y se conserva en `moto.garage`; no da potencia ni dinero. Las carreras antiguas no se convierten en victorias nuevas para estos retos. Textos propios en los siete idiomas.
- **Verificación:** pruebas de equilibrio a 30/60/120 pasos, frenada y golpe fuerte; regresión del juego como invitado (modos/idiomas/compras/persistencia), economía/reloj y preparación web de Android. Se añaden pruebas integradas de retos, victorias sin duplicado, física real, selección/bloqueos y persistencia de decoraciones. Resultado: 14 pruebas aprobadas (dos recorridos de navegador y 12 de física/economía/reloj/copia Android). Recorrido integrado con física real: sostener LEVANTAR provoca caída, frenar a tiempo salva; tres victorias contadas una sola vez. Capturas del lienzo revisadas en castellano, inglés, alemán y 568×320; aviso de vertical correcto. Sin errores JavaScript en ambos recorridos.
- **Entrega:** rama `claude/garage-mastery`, PR y publicación web tras las pruebas. No se recompila ni sube AAB: los cambios no llegan por sí solos a la app instalada. Sin prueba en móviles físicos. El sonido de motor sigue pendiente de revisión auditiva en un dispositivo real; esta entrega no genera más muestras ni gasta créditos. Play Console, firma, cuentas y testers sin cambios.

## v1.16 · Deportiva con tres regímenes ElevenLabs · 18/12/2026
- **Qué:** se completa la deportiva bicilíndrica con tres bucles propios (bajo/medio/alto). Se mantiene la mezcla continua de tono/carga y la caída breve de volumen al cambiar. Las cinco familias usan ya tres capas; la scooter 4T comparte la base mono con su propio filtro/rango.
- **Autorización y gasto:** tras el bloqueo anterior, el usuario volvió a autorizar expresamente gastar todos los créditos necesarios. Las tres generaciones se aceptaron: 12 variantes nuevas, selección de una por régimen. **159 créditos adicionales; 636 acumulados**, saldo observado **8.390** de los 9.026 iniciales. Sin compras, cambio de plan ni publicación en Explore. El bloqueo/petición pendientes de v1.15 quedan resueltos.
- **Origen:** ElevenLabs v3, plan Starter ya verificado. Prompts, variantes, hashes, procesamiento y consumo actualizados en `motores/elevenlabs.json` y `tools/motores_elevenlabs.py`. Se conservan las nueve selecciones anteriores, sin regenerarlas. Los nuevos bucles son adaptaciones generadas, no grabaciones de una marca o modelo exacto.
- **Pruebas:** audio PCM en Chromium de las cinco familias (ralentí/medio/gas, señal audible, subida de centroide, volumen y silencio, recuperación, reintento tras HTTP 503), preescucha con botón y carrera con la deportiva seleccionada comprobando perfil twin4t, tres capas y respuesta a GAS. Copia Android con los tres WAV nuevos; sintaxis/diff correctos.
- **Entrega y límites:** rama `claude/sport-engine-audio`, publicar web al pasar las comprobaciones. Sin prueba en iPhone/Android físicos. No se compila/sube un AAB ni se cambia Play Console, firma, cuentas, Firebase, testers, progresión o física. La app instalada necesita una nueva compilación Android.

## v1.15 · Tres regímenes por motor y muestras ElevenLabs · 18/12/2026
- **Encargo:** crear sonidos con la suscripción ElevenLabs y hacer que acompañen las revoluciones. El usuario autorizó consumir los créditos necesarios. Nueve generaciones v3, cuatro variantes cada una; **477 créditos** (9.026 → 8.549), plan Starter verificado en pantalla. No se contrató ni compró nada. Se desactivó compartir en Explore.
- **Selección:** de las 36 variantes se preparan nueve bucles para scooter 2T, marchas 2T y mono 4T (bajo/medio/alto). La scooter 4T adapta la base mono; la deportiva conserva la grabación real CC0 ya usada. Créditos, prompts, hashes y receta en `assets/sonidos/motos/CREDITOS.md`, `motores/elevenlabs.json` y `tools/motores_elevenlabs.py`. Los sonidos generados no se atribuyen a CC0 ni a modelos reales exactos. 911.414 bytes de WAV añadidos.
- **Mezcla:** el motor admite dos o tres capas, cruza solo las dos adyacentes con mezcla de igual potencia y ajusta continuamente el tono a las revoluciones. El acelerador regula carga/volumen/filtro; se conserva caída de carga en cambios, apagado, reserva sintética, reintentos y controles de volumen. No se cambia física, progresión, cuentas o controles.
- **Procesamiento:** se conserva float al decodificar porque varias variantes superan el pico 1, se recortan zonas sostenidas, se afinan referencias espectrales, se solapan uniones y se normaliza con margen. La frecuencia solicitada en un prompt no se toma como medición de RPM. La selección usa medidas de estabilidad y señal; no sustituye una escucha final en móvil real.
- **Incidencias resueltas:** un error al nombrar descargas sobrescribió copias intermedias; se recuperaron las 36 variantes desde los grupos originales del historial, con nombres únicos y verificación por prompt, sin regenerar ni gastar créditos. La revisión automática bloqueó las tres generaciones de deportiva por el límite anterior de 500; no se reintentaron y se solicitó un máximo explícito de 700. Las tres siguen pendientes salvo nueva autorización. Esta versión funciona conservando los motores reales de deportiva de v1.14.
- **Verificación:** pruebas PCM en Chromium: cinco perfiles con ralentí/gas audibles y centroide mayor al acelerar, reintento tras 503, silencio general/motor, suspensión y recuperación, apagado sin bucle residual; carrera real y preescucha por botón. Copia Android: nuevo script y nueve WAV presentes. Regresión del juego como invitado y sus menús/guardado.
- **Límites:** sin prueba en Android/iPhone físicos. No se genera/sube una compilación Android ni se toca Play Console; la app instalada necesita otra compilación. No se modifica la deportiva por el bloqueo de créditos. Rama `claude/elevenlabs-motors`, publicar web al pasar las comprobaciones.

## v1.14 · Motores por familia · 18/12/2026
- **Audio:** ocho bucles de grabaciones CC0, cinco perfiles (scooter 2T, marchas 2T, scooter 4T, mono 4T y deportiva bicilíndrica). Orígenes y procesamiento reproducible documentados en `assets/sonidos/motos/CREDITOS.md`, `motores/fuentes.json` y `tools/motores_reales.py`. 614.748 bytes nuevos de WAV PCM mono 24 kHz. No son grabaciones exactas de cada moto dibujada; la scooter 4T adapta la base mono y la deportiva adapta una Ducati, sin cambiar las marcas ficticias.
- **Respuesta:** ralentí, tono y carga al acelerar/retener, caída breve al cambiar de marcha, cilindro y matiz por moto. Conmutación gradual a grabaciones cuando cargan; síntesis audible mientras tanto. Se prioriza la precarga del motor seleccionado. Motor apagado/caída silencia también a los rivales.
- **Robustez:** el nuevo cargador comprueba HTTP, aborta a 12 s y reintenta hasta tres veces con espera creciente. Los motores dejan de conservar fuentes sonando al salir; ESCUCHAR mantiene su preescucha de unos 4 s y la detiene al terminar o cambiar de pantalla. AudioContext `suspended`/`interrupted` reanuda mediante un método común con rechazo controlado; se respetan el silencio general y la mezcla guardada.
- **Pruebas:** medición de PCM real en Chromium de los cinco perfiles (ralentí RMS 0,018–0,042; gas 0,054–0,085; picos <0,47 antes del compresor), HTTP 503 simulado con reserva audible y recuperación, volumen motor 0, silencio general, suspensión/reanudación y apagado sin bucles residuales. Carrera real con GAS después del verde y ESCUCHAR con clic en el botón. Regresión de juego como invitado y copia Android verificando los ocho WAV y el nuevo script. Sintaxis y diff sin errores.
- **Límites:** no se prueba en Android/iPhone físicos ni se garantiza la percepción en sus altavoces. No se diagnostica como fallo confirmado el caso del dispositivo del dueño: no se ha podido reproducir allí. No se compila/sube un AAB ni se toca Play Console; la app instalada conserva el audio anterior hasta una nueva compilación Android. Tampoco se añaden motos, modos o cambios de menú en esta tarea.
- **Entrega:** rama `claude/moto-engine-audio`; publicar web tras superar las comprobaciones. Cuentas, firma, testers y ajustes de Firebase sin cambios.

## v1.13 · Publicada en la web · 17/12/2026
- **Autorización:** la persona dueña pidió publicar después de revisar la propuesta. PR #136 unido a `main`, commit `b5d1ba490861f7382b605cf72848e16eedc4fe72`; esta autorización sustituye la indicación anterior de dejarlo sin desplegar.
- **Despliegue confirmado:** `https://legendcourt.com/zona-azul/jugar/` y GitHub Pages sirven v1.13. En el dominio propio, `index.html` y `js/ui.js`, `main.js`, `timing.js`, `screens.js`, `guia.js`, `motos.js`, `save.js` responden 200 y coinciden por SHA-256 con los archivos probados.
- **Prueba en la web real:** Chromium, Jugar sin cuenta, llega al inicio con v1.13, reloj cargado y 21 zonas pulsables; sin errores JavaScript. No se crean cuentas ni se envían peticiones externas en esta comprobación.
- **Android:** sin compilar ni subir otra versión. Play Console, firma, ficha y testers no cambian. Siguen pendientes los móviles reales y las limitaciones online anotadas abajo.

## v1.13 · Garaje y estabilidad · 17/12/2026 · propuesta sin desplegar
- **Inicio:** la moto queda centrada en su zona de garaje, con encuadre propio y sin el caballito decorativo que la metía debajo del objetivo. Panel de modos oscuro con separador azul; objetivo de 378×54 en vez de 196×44, texto y progreso más legibles. Acceso directo al taller y ficha de la moto pulsable para abrir MOTOS. Se elimina el botón de tienda redundante de la cabecera: el saldo con + sigue abriéndola y deja espacio al piloto.
- **Reloj:** `js/timing.js` desacopla física y dibujo con pasos de 60 Hz. Antes, a menos de 20 FPS, `Math.min(.05, dt)` descartaba tiempo de carrera. Ahora admite hasta 250 ms/15 pasos; descarta bloqueos más largos y vacía el acumulador al ocultar la app, entrar en vertical, bloquear la cuenta o salir de la simulación. No recupera segundos al volver.
- **Economía local:** rechaza importes negativos, fraccionarios, cadenas, no finitos y desbordamientos de enteros seguros en cobros/premios antes de modificar el saldo. No cambia precios ni recompensas. No resuelve la economía autoritativa del servidor (G-1).
- **Pruebas:** `npm run test:emulators`: **11/11**, sin omitir pruebas; cuentas, conflictos, reglas, login y las nuevas pruebas de economía/reloj/juego. `node --test mobile/scripts/prepare-web.test.mjs`: **2/2**, copia 57 scripts incluido el reloj nuevo. Sintaxis de todos los scripts de `js/` y `git diff --check`: correctos. Los navegadores se ejecutan en serie para evitar competencia de CPU.
- **Juego local como invitado:** botones del inicio, 11 pantallas × 7 idiomas, premio diario sin duplicarse, resultado de arrancón sin volver a pagar, física básica de los 5 caballitos/saltos/4v4/contrarreloj, dos vueltas con parciales/medallas/fantasma, eliminación con rondas preparadas, compra de escape y persistencia de dinero/pieza/progreso tras recargar. Pausa en vertical. Las peticiones externas de esta prueba están bloqueadas.
- **Límites:** escenarios automatizados con estados preparados, no una partida completa conducida en todos los modos. No probado en iPhone/Safari ni Android reales, ni batería/calor/fluidez, ni multijugador/mercado con servidor real. Revisión del código del servidor: aún acepta progresión del cliente con límites; migrar transacciones online requiere otro cambio coordinado. No se toca el servidor ni Firebase.
- **Entrega:** rama `claude/menu-stability`, PR de revisión. No mezclar ni desplegar automáticamente esta propuesta: se prepara para revisión. No se compila AAB ni se cambia Play Console, firma, ficha o testers.

## App Android 1.0.25 (juego v1.12) · compilada, SIN subir a Google Play
- **Qué:** v1.12 publicada en la web (PR #134; GitHub Pages y legendcourt.com/zona-azul/jugar/ ya sirven 1.12) y compilación nº 25 en Actions del repositorio de Legend Court, desde el commit `55f6ae8` de `main`. Misma app (`com.ricjuram.redlinerush`), misma clave de subida (huella SHA-256 `9a402f…5354`, la de siempre), versionCode 25, versionName 1.0.25.
- **Archivos:** versión de prueba `redline-rush-25` del repositorio de Legend Court: `redline-rush-25.aab` (31,7 MB, el que se sube a Play Console), `redline-rush-25-firmada.apk` y `redline-rush-25-pruebas.apk`. **Sustituye a la 1.0.24**, que no lleva los arreglos de v1.12.
- **Pruebas hechas:** web en vivo con Chromium (carga v1.12 sin errores); emulador Android 15 en Actions: instalar, abrir, jugar sin cuenta, avisos, entrar con correo (Firebase contesta), salir y volver, botón atrás: correcto.
- **No probado:** en un móvil Android real ni en iPhone. **No subido** a Google Play: eso lo haces tú (Play Console → Prueba interna → Crear versión → subir el `.aab`).

## v1.12 · Arreglos del informe de pruebas (ChatGPT como invitado, 1363×936)
- **MÁS MODOS no se veía (confirmado, fallo mío de v1.09):** el acceso estaba solo dentro de la pantalla MOTOS (botón de abajo), no en el inicio. Ahora hay una casilla **⏱ MÁS MODOS** en el inicio (`js/screens.js`, las 4 casillas de modo son algo más bajas). La web publicada SÍ era la última versión (v1.11); no era caché.
- **Primera vez en el contrarreloj rompía el marcador (encontrado al arreglar lo anterior, fallo mío de v1.09):** faltaba su consejo de inicio y el marcador fallaba en cada fotograma. Añadido el consejo y una protección para modos sin consejo (`js/motos.js`).
- **«CHALLENGES» tapado por ACHIEVEMENTS (confirmado):** el botón de LOGROS iba en x fija. Ahora va después del título y antes del dinero, y se estrecha si no cabe (`js/logros.js`; `G.hdrEnd` y `G.mbLeft` en `js/ui.js`). Revisado en los 7 idiomas.
- **«Bronce a 4000» en español con el juego en inglés (confirmado):** la frase se montaba a trozos y no se podía traducir; además la «a» suelta no tenía traducción (también en el resultado del contrarreloj: «🥉 a 24.5 s»). Ahora es una frase entera con plantilla («Bronze at 4,000», «Bronze bei 4.000»…) y el número usa el formato del idioma.
- **Caballito 87 m en el resultado y 88 m en el menú (confirmado):** doble redondeo. El récord se guarda con 1 decimal (87,46 → 87,5) y el menú redondea eso (88), pero el resultado y el marcador redondeaban el valor original (87). Ahora todo usa el mismo criterio (`mM` en `js/motos.js`; el logro «Rueda de atrás» pasa de truncar a redondear). Los récords guardados no cambian.
- **Control lento puntuaba a toda velocidad (confirmado):** la base contaba solo el tiempo por debajo de 20 km/h, pero las bonificaciones (ángulo, estabilidad, posturas, matrícula y aterrizaje limpio) se sumaban siempre: un caballito a 46 km/h daba 242 puntos y uno a 21 km/h, 237. Ahora, en este modo, las bonificaciones van en proporción al tiempo por debajo de 20 km/h; todo rápido = 0 y aviso «DEMASIADO RÁPIDO». Los demás modos no cambian.
- **Textos:** el aviso de girar dice «Gira la pantalla» en aparatos no reconocidos (antes «tableta»); el aviso del online señala el botón de abajo (antes un botón «Cuenta» que en motos no existe).
- **Cronómetros lentos (no es fallo del juego):** el bucle limita cada fotograma a 0,05 s para que la física no se rompa; por debajo de ~20 fps el tiempo del juego va más lento que el real. Medido: 60 fps y relación 1,00 normal; con CPU ×4 más lenta, 43-60 fps y 1,00; con CPU ×12, 11-15 fps y 0,55-0,76 (lo del navegador remoto). No se cambia.
- **Pruebas hechas (Chromium, emulación; no móvil real):** inicio en 1363×936, 844×390, 667×375 y 568×320; vertical (aviso de girar) y vuelta a horizontal; ranking como invitado (pide cuenta); recarga y cambio de idioma conservan dinero, diamantes, moto, récords, fantasma y rival vencido; premios del arrancón con piloto automático (1.ª victoria 250 €, revancha 80 €; reabrir resultados o la repetición no vuelve a pagar; +300 € del primer nivel de dominio de la moto, que es un premio aparte); caballitos 1.253 € una sola vez; control lento en 7 casos (siempre lento, siempre rápido, cruzando el límite en los dos sentidos, justo por debajo y por encima de 20 km/h, rozando matrícula); primera vez en los 5 modos sin errores; contrarreloj con fantasma, eliminación completa, clasificación de principio a fin; textos que no caben 0; toques al azar sin errores; traducciones 100 %.
- **No probado:** en un móvil real; una caída real en control lento (el piloto automático no consiguió caerse; esa parte del código no se ha tocado: si te caes, ese caballito no puntúa, como antes).

## App Android 1.0.24 (juego v1.11) · compilada, SIN subir a Google Play
- **Qué:** compilación nº 24 en Actions del repositorio de Legend Court («Redline Rush Android», rama `main` de este repositorio, commit de v1.11). Misma app (`com.ricjuram.redlinerush`), misma clave de subida (secretos del repositorio, no se ha tocado ninguna clave). `versionCode 24` · `versionName 1.0.24`.
- **Archivos:** en la versión de prueba `redline-rush-24` del repositorio de Legend Court: `redline-rush-24.aab` (el que se sube a Play Console), `redline-rush-24-firmada.apk` y `redline-rush-24-pruebas.apk` (para instalar a mano).
- **Pruebas hechas (emulador Android 15, Pixel 6, en Actions):** instalar, abrir, jugar sin cuenta, avisos (permiso, 3 programados y uno mostrado), entrar con correo (Firebase contesta), salir y volver, botón atrás. Permisos: internet, estado de red, notificaciones, arranque, vibración y wake lock (los mismos de antes).
- **Aviso:** GitHub no guardó las capturas del emulador (se llenó el espacio de artefactos del repositorio; se libera solo en 6-12 h). El AAB y las APK sí están en la versión de prueba.
- **No probado:** en un móvil Android real. **No subido** a Google Play: eso lo haces tú (Play Console → Prueba interna → Crear versión → subir el `.aab`).

## v1.11 · P2: LOGROS DE MOTOS AMPLIADOS
- **Qué:** `js/logros.js`, 7 logros de moto nuevos (bronce, plata y oro; 5, 15 y 40 ♦ como los demás): Contra el reloj (medallas del contrarreloj 2/5/9), El último en pie (eliminaciones ganadas 1/5/15), Aviador (medallas de saltos 3/8/15), Copero (copas distintas 1/2/3), Rueda de atrás (caballito más largo 60/150/300 m), Dominio (niveles de dominio sumados 5/15/35) y Famoso (rango de FAMA 2/4/6).
- Se calculan con lo que ya guarda la partida, así que cuentan los récords de antes. No se guarda nada nuevo.
- **Pruebas hechas:** pantalla de LOGROS en español, alemán y francés con una partida de ejemplo (7 medallas para recoger, las 3 páginas, sin errores); traducciones al 100 %; pruebas de siempre.
- **No probado:** en móvil real.
- **Sigue pendiente de P2:** pase de temporada con premios propios de motos (necesita vinilos o piezas dibujadas nuevas).

## v1.10 · P3: CLASIFICACIÓN DEL CONTRARRELOJ Y FANTASMAS DE OTROS JUGADORES
- **Por qué:** P3 del plan maestro (online sin servidor caro). Se usa el servidor que ya teníamos (api.legendcourt.com, PostgreSQL); nada de pago nuevo.
- **Punto de vuelta atrás:** `main` en el commit de v1.09. El servidor (repositorio de Legend Court) también tiene su propio cambio.
- **Servidor:** tabla nueva `rr_mtime` (una fila por jugador y recorrido, solo la mejor vuelta y su fantasma). Rutas `POST /rr/mtime`, `GET /rr/mtop` (20 mejores + 20 amigos + tu puesto) y `GET /rr/mghost`. Cada vuelta se comprueba antes de guardarla: tiempo posible para la longitud, número de posiciones de acuerdo con el tiempo (15 por segundo), salida en la línea, sin saltos de más de 70 m/s y llegada a la meta. Las trampas se apuntan en el registro. A los demás solo se les enseña el código de jugador, nunca el uid. Borrar la cuenta borra también estas vueltas.
- **Juego:** botón 🏆 RANKING en cada recorrido de MÁS MODOS → pantalla `S.cronoTop` (necesita cuenta, como el resto del online): pestañas por recorrido, TODOS / AMIGOS, tu vuelta y tu puesto, SUBIR MI VUELTA (si tu récord de este aparato es mejor que el del servidor) y 👻 RETAR en cada fila. Al retar, se descarga su fantasma y corres contra él con su nombre encima; al acabar, «Ganas a X · −0,228 s» o «Pierdes contra X». Si no tienes su moto, el fantasma se ve con la tuya.
- Al batir tu récord con cuenta, la vuelta se sube sola y sale «🌍 Clasificación: puesto N». Sin apodo de online avisa de que lo elijas.
- **Pruebas hechas:** servidor: 17/17 de Redline y `npm test` entero bien. De principio a fin en el navegador contra un servidor local con la API nueva (base de datos en memoria y token de prueba): vuelta propia subida sola (25,783 s), otro jugador sube una vuelta más rápida, la clasificación los muestra en orden, RETAR descarga su fantasma (1500 valores) y le ganas por 0,228 s, VOLVER vuelve a la clasificación, SUBIR MI VUELTA vuelve a subirla tras borrarla, pestaña AMIGOS vacía y recorrido sin vueltas. En español y en alemán; traducciones al 100 %. Pruebas de siempre: textos que no caben (0), física sin NaN, arrancón con los mismos tiempos, toques al azar sin errores.
- **No probado:** contra el servidor de producción con cuentas reales (se comprueba al publicar que las rutas existen); en móvil real.

## v1.09 · P5 (1.ª parte): CONTRARRELOJ Y ELIMINACIÓN
- **Por qué:** P5 del plan maestro (modos nuevos). Se han hecho los dos que no necesitan imágenes nuevas; trial, gymkhana, motocross, resistencia, exhibición y desguace siguen pendientes (necesitan obstáculos dibujados o más física).
- **Punto de vuelta atrás:** `main` en el commit de v1.08.
- **Menú MOTOS:** casilla nueva **⏱ MÁS MODOS** (las de la derecha son algo más bajas para que quepa) → pantalla `S.motoModos`.
- **Contrarreloj (`CRONO`, modo `crono`):** 3 recorridos (Vuelta al barrio 282 m, Ruta del canal 366 m, Subida a la sierra 407 m) hechos con las piezas que ya había (badenes, olas, rampas, mesas, escalones y un foso). Cada uno se abre con el bronce del anterior.
  - El reloj empieza al cruzar la línea y acaba en la meta. Si te caes vuelves al tramo anterior y el reloj sigue.
  - Dos parciales (a ⅓ y ⅔) comparados con tu récord (verde si vas mejor, rojo si peor).
  - **Fantasma:** tu mejor vuelta (15 posiciones por segundo), guardada solo en este aparato (`localStorage` `rr.gh.<id>`, unos 5 KB) para no hinchar la partida en la nube. En pantalla, la moto transparente y «👻 +12 m».
  - Avisos: «BADENES: FRENA UN POCO» (por encima de ~41 km/h los badenes te tiran) y «ESCALÓN: SÚBELE EL MORRO».
  - Medallas por tiempo (barrio 30 / 26,5 / 24,5 s; canal 42 / 37 / 33,5 s; sierra 54 / 47 / 41 s), calculadas con un piloto automático que frena en los badenes y las motos de inicio: vuelta limpia 24-26 s, 33 s y unos 40 s. Premio 120-300 € por vuelta y 300 / 700 / 1.500 € la primera vez de cada medalla.
  - Récord en `data().best.crono[id] = {t, sp, med}` (saneado como el resto). Tarjeta de récord también para el contrarreloj.
- **Eliminación (modo `cab` con `opt.elim`):** 6 pilotos (tú y Chispa, El Rubio, Maca, Tito y Yeray); rondas de caballito de 25 s; en cada ronda se va el que hace el caballito más corto. Los rivales tienen un nivel fijo (20 a 37 m) con ±18 % de azar y un 5 % más cada ronda. Ganar: 3.000 € y 10 ♦ la primera vez, luego 1.000 €; si te eliminan, 120 € por ronda superada. Las rondas no pagan el premio normal de caballitos. Victorias y mejor ronda en `data().elim = {w, r}`.
- **FAMA:** suman las medallas del contrarreloj (×30) y las eliminaciones ganadas (×80, hasta 10).
- **Pruebas hechas (navegador, Playwright):** 3 recorridos × 4 motos de inicio con piloto automático (todos se pueden acabar); récord, parciales y fantasma guardado y cargado (5 KB); segunda vuelta contra el fantasma; eliminación completa (5 rondas, gana, 3.000 €, `elim = {w: 1, r: 5}`) y eliminado en la primera (0 €); prueba de mono dirigida a MÁS MODOS (300 toques, sin fallos); textos largos en 6 idiomas (0 cortes, pantalla nueva incluida); simulación de 174 carreras sin `NaN`; motos de inicio con los mismos tiempos; pruebas del emulador 3/3; web del móvil 2/2.
- **No probado:** en móvil real; el equilibrio de las medallas y de los rivales de la eliminación con jugadores de verdad. El fantasma no pasa de un aparato a otro.

## v1.08 · P4: REPETICIÓN, CÁMARA LENTA Y TARJETAS DE RÉCORD
- **Por qué:** P4 del plan maestro («compartir»): ver otra vez la carrera, a cámara lenta, y presumir del récord con una imagen.
- **Punto de vuelta atrás:** `main` en el commit de v1.07.
- **Repetición (`js/share.js`, pantalla `S.replay`, botón ⏪ arriba a la izquierda en los resultados de motos):** usa las fotos que ya se guardaban para el clip (últimos 15 s, 768×432). Ahora se guardan aunque el navegador no pueda grabar vídeo, y las motos las piden **antes** de dibujar los mandos y el marcador (`G.Clip.snap()`), así que la repetición y el clip salen limpios. Al aparecer los resultados se deja de grabar (`G.Clip.hold`): la repetición es la carrera, no la pantalla de resultados. Mandos: ❚❚/▶, 1×, ½×, ¼× (a cámara lenta se funde cada foto con la siguiente), ↺, barra para arrastrar y ⭐ «el momento» (va 1,5 s antes a ¼×). Momentos marcados (`G.Clip.mark`): la llegada, la caída y los mortales. Solo se decodifican las fotos de alrededor (unas 10) para no gastar memoria en móviles baratos.
- **No hay cámara lenta durante el arrancón:** el tiempo del ⅛ se mide en tiempo real y la cámara lenta lo falsearía. En saltos ya había un instante a cámara lenta (v0.59).
- **Tarjeta de récord (`G.Card`, pantalla `S.tarjeta`):** imagen 1080×1350 con el logo, «¡NUEVO RÉCORD!», el modo, la marca en grande, tu moto con su pintura y el piloto haciendo el caballito, tu apodo, tu título de FAMA, la fecha (en tu idioma) y la web. Sale con el botón 🃏 en los resultados cuando hay récord (⅛ personal o con esa moto, caballito por metros o por puntos, saltos) y en MI PEÑA › RÉCORDS (🃏 TARJETA, con los 4 récords). Se comparte como imagen (en el ordenador se descarga).
- **Pruebas hechas (navegador, Playwright):** arrancón real jugado en tiempo real → botones ⏪ y 🃏 en los resultados; repetición abierta, «la llegada» a ¼, barra, salir vuelve a los resultados; tarjeta generada (1080×1350, moto dibujada) y descargada como PNG; capturas en español y alemán; textos traducidos a los 7 idiomas (100 %); simulación de 174 carreras sin `NaN`; motos de inicio con los mismos tiempos; prueba de mono (semilla 7) sin fallos ni pantallas sin salida; prueba de la web del móvil 2/2.
- **No probado:** en móvil real (memoria y fluidez de la repetición en un Android barato; compartir la imagen desde la app). La repetición no tiene sonido.

## v1.07 · P2: FAMA, DOMINIO, TÍTULOS, RETOS DE LA SEMANA Y RACHA
- **Por qué:** P2 del plan maestro («volver cada día»): que cada carrera sume a algo que se ve y que haya motivo para volver.
- **Punto de vuelta atrás:** `main` en el commit de v1.06.
- **Archivo nuevo `js/fama.js` (`G.Fama`), pantalla `S.fama` (MI PILOTO › 🏅 rango, o RETOS › 📅 SEMANA):**
  - **Reputación y 8 rangos:** NOVATO, DEL BARRIO, CONOCIDO, RESPETADO, TEMIDO, LEYENDA LOCAL, REY DE LA ZONA, MITO (0/150/400/800/1300/2000/3000/4500). Se calcula de lo que ya hay en la partida (no se guarda un número que se pueda inflar): liga ×50, bandas ganadas ×100, copas (250 + 50 por repetición), medallas ×30, carnet ×150, niveles de dominio ×25, retos semanales ×40, mejor racha ×15 (máx. 30 días), récord de caballito (máx. 300).
  - **Dominio de cada moto (5 niveles):** la XP de MI PILOTO también suma a la moto con la que corres (100/300/600/1000/1500). Premios una sola vez: 300 €, 800 €, 5 ♦, 2.000 €, 15 ♦.
  - **Títulos:** el del rango y 7 más (Maestro de una moto, Coleccionista, Campeón de copa, Gato callejero, Equilibrista, Constante, Acróbata). Se elige uno y se ve en MI PILOTO.
  - **Retos de la semana:** 3 de 7, elegidos con la fecha del lunes (todos los jugadores tienen los mismos). Cuentan con los mismos eventos que los retos diarios (`G.Metas.ev`). 3.000 € + 5 ♦ cada uno y +15 ♦ por completar los tres. No cuentan si el reloj del móvil está adelantado (`Save.clockOK`).
- **Racha (`js/metas.js`):** abrir el cofre diario en días seguidos sube la racha (`G.save.racha = {day, n, best}`); da hasta +6 ♦ extra en el cofre. Se ve en el cofre y en el botón nuevo `📅 SEMANA · 🔥 n · FAMA ›`.
- **Guardado en la nube:** todo va dentro de `save.moto.fama` y `save.racha`; la partida sigue con 19-21 claves arriba (las reglas permiten 100). Pruebas del emulador 3/3.
- **Pruebas hechas (navegador, Playwright):** jugador nuevo = NOVATO; partida avanzada = 1.480 puntos (TEMIDO) con sus títulos; un arrancón de verdad da 40 de dominio a la moto; dominio a nivel 3 paga 1.100 € y los diamantes una sola vez; retos de la semana completados y cobrados (15 ♦ y aviso del extra); racha 4 → 5 con cofre de 14 ♦; textos largos en 6 idiomas (corregido un corte en alemán e italiano); simulación de 174 carreras sin `NaN`; motos de inicio con los mismos tiempos; prueba de mono (semilla 11) sin fallos, entró 11 veces en FAMA; emulador de Firebase 3/3.
- **No probado:** en móvil real; el equilibrio de los puntos con jugadores de verdad. **Pendiente de P2:** pase de temporada de motos con premios propios y más logros de motos.

## v1.06 · P1 (9.ª parte): RESTOS DE ARRANCONES, 4 CONTRA 4 Y CABALLITOS
- **Por qué:** lo que faltaba de P1 en `MASTER_PLAN.md`: ajustes previos, comparar motos y ayudas en el arrancón; estrategia y copas en el 4 contra 4; más modos de caballitos.
- **Punto de vuelta atrás:** `main` en el commit de v1.05.
- **Arrancón · ficha previa (`arrSheet`):** al tocar un rival se abre una ficha (antes se corría directamente). Compara potencia, peso con piloto, punta y kilos por cv (en verde o rojo, el mejor). Ajustes guardados en `data().arrSet`:
  - CAMBIO: MANUAL o AYUDA (cambia sola a 10.900 rpm con un cambio de 0,15 s; sin botón ▲). Con la misma moto y el mismo bot: manual perfecto 16,883 s, ayuda 17,083 s: ayuda, pero no gana a un buen cambio.
  - SALIDA: TÚ o AYUDA (sale sola a 0,40 s del verde; nunca hay nula). También vale en el 4 contra 4.
  - DESARROLLO: CORTO (×1,07), NORMAL, LARGO (×0,94) en las motos de marchas. Ruta X Rodada en ⅛: corto 16,80 s, normal 16,88 s, largo 17,02 s (manual); el corto hace un cambio más.
  - En los resultados, «Cambios buenos» dice «Ayuda» si se usó.
- **4 contra 4 · estrategia (`EST`, `bandaSheet`):** TODOS A UNA (igual que antes), SALIDA RELÁMPAGO (−0,05 s de reacción a tu peña, 12 % de que a cada uno se le cale), MOTOS AL LÍMITE (algo más de potencia, 25 % de que a cada uno se le gripe a mitad), A LO SEGURO (salidas siempre buenas, sin riesgo). Se avisa en carrera si sale mal. Equilibrado con 40 carreras por estrategia (bot con 0,30 s de reacción): diferencia media de puntos entre −9,7 y −10,7 en las cuatro; las arriesgadas ganan algo más a menudo y pierden peor.
- **Copas (`COPAS`, `S.motoCopas`, botón 🏆 COPAS en 4 contra 4):** DEL BARRIO (bandas 1-3, hay que haber ganado 3), MOTARD (3-5, ganadas 5) y DEL HUMO (4-6, ganadas 6). 3 carreras seguidas; gana la peña con más puntos entre las tres. Premio 2.500 / 5.000 / 8.000 € la primera vez y un 30 % después; las carreras de copa no dan el premio normal de banda (sí los 100 € por llegar 1.º). La copa a medias se guarda (`data().copa`); empezar otra la abandona.
- **Caballitos:** SUPERVIVENCIA (un solo caballito; 30 s para empezar; los baches se acercan, de 42 m a 7 m; se acaba al bajar la rueda; récord `best.cabSv`, premio 6 € por metro hasta 1.500) y ESTILO LIBRE (sin tiempo ni premio ni récords). En la pantalla de caballitos van como dos fichas pequeñas abajo a la derecha. La celebración del final ya existía (el piloto levanta los brazos).
- **Pruebas hechas (navegador, Playwright):** ficha del arrancón y carreras con cada ajuste (tiempos arriba); 4 estrategias × 40 carreras; copa del barrio completa (3 carreras, suma 60-69, copa perdida, la copa se cierra); supervivencia (45 m, récord, se acaba al bajar la rueda); estilo libre 90 s sin final; capturas en alemán, francés y portugués; textos largos en 6 idiomas (0 cortes, pantalla de copas incluida); 174 carreras sin `NaN`; motos de inicio con los mismos tiempos; prueba de mono (semilla 29) sin fallos.
- **No probado:** en móvil real; equilibrio de las copas con jugadores de verdad.

## v1.05 · P1 (8.ª parte): SONIDO Y ANIMACIONES
- **Por qué:** puntos 18-19 del plan maestro: mezclador de sonido, opción de reducir movimientos de cámara, más vibración y más posturas del piloto.
- **Punto de vuelta atrás:** `main` en el commit de v1.04.
- **Mezclador (`js/audio.js`):** cuatro grupos (`Snd.bus`: motor, fx, amb, ui) entre cada sonido y el volumen general; la música usa su propio volumen × el del mezclador. `Snd.mix()`, `Snd.setMix(k, v)` y `Snd.out(k)`. Se guarda en este aparato (`localStorage` `rr.mix`, pasos de 25 %).
  - Motor: voces de motor (coches y motos), petardeo de las motos y golpe de la caja de cambios. Efectos: el resto de sonidos grabados, chirrido, eco de los petardazos. Ambiente: lluvia, viento, sirena y ambiente del mapa. Botones: el toque de los menús.
  - `js/motos.js` usa `OUT(k)` en lugar de `Snd.master`.
- **Pantalla `S.mezcla` (AJUSTES › 🎚 SONIDO):** 5 filas de 0 a 100 (al tocar suena una muestra de ese grupo), cámara, vibración y «COMO AL PRINCIPIO».
- **Cámara (`rr.cam`):** NORMAL (como antes), SUAVE (temblor × 0,35 y zoom más lento) y QUIETA (sin temblor, zoom aún más lento).
- **Vibración nueva:** al cambiar de marcha a mano (doble toque corto si es perfecto), al salir en verde (arrancón y 4 contra 4) y al batir el récord del arrancón. Ya vibraba en caídas, aterrizajes, baches, impulso, sin manos, policía, etc.
- **Piloto:** al caer de un salto se agacha 0,15-0,4 s (según la fuerza) y baja con la suspensión; parado (sin gas) respira despacio y se echa un poco atrás.
- **Pruebas hechas (navegador, Playwright):** tocar MOTOR 50, AMBIENTE 0 y SUAVE en la pantalla nueva cambia `localStorage` y el volumen real de cada grupo (`Snd.bus.motor` = 0,5, `amb` = 0); saltos con piloto automático: recepción tras cada salto y temblor ~1,7 con SUAVE; simulación de 174 carreras sin `NaN`; motos de inicio (mismos tiempos); textos largos en 6 idiomas (0 cortes, pantalla nueva incluida); prueba de mono (semilla 11) sin fallos, entró 20 veces en la pantalla nueva.
- **No probado:** no puedo escuchar: el reparto de volúmenes está comprobado en los valores, no de oído. Vibración solo en móvil real (Android; en iPhone Safari no vibra). Sin compilar Android.

## v1.04 · P1 (7.ª parte): FÍSICA 2.0 Y SUSPENSIÓN
- **Por qué:** punto 7 del plan maestro: que cada moto se sienta distinta y que la suspensión se vea, con peso y sin deformar las ruedas.
- **Punto de vuelta atrás:** `main` en el commit de v1.03.
- **9 categorías (`CLS` y `CLS_OF` en `js/motos.js`):** Scooter, Ciclomotor, Supermotard, Enduro, Trail, Deportiva, Naked, Custom y Café racer. Cambian el caballito (peso `g`, amortiguación `d`, respuesta a ⤴ `up`), el recorrido de suspensión (`tr`) y el aguante en baches (`bump`) y al caer (`land`).
  - **No** cambian la velocidad en recta ni la aceleración (eso ya lo dan potencia, peso y aerodinámica de cada moto): los arrancones dan los mismos tiempos que antes (`start.cjs`: 16,87 / 16,85 / 16,75 / 16,85 s, iguales).
  - La ficha de MOTOS enseña la categoría y una línea con su ventaja (▲) y su pega (▼). Cada texto corresponde a un efecto real.
- **Suspensión 2.0:**
  - las ruedas ya no se aplastan: se quedan ancladas y es el chasis (con el piloto) el que baja detrás y cabecea delante;
  - delante y detrás por separado (`b.pt`): al frenar se hunde la horquilla; al acelerar, la trasera; en el caballito la delantera va estirada; en el aire, las dos se estiran;
  - al entrar en una subida o un bache se comprime (según el recorrido de la categoría);
  - más amortiguada que antes (sin rebotes de goma). Al frenar fuerte la horquilla llega a 0,5 en ~0,4 s y vuelve sin pasarse.
- **Ruedas:** con lluvia, la delantera también levanta agua, más cuanto más rápido; en tierra (Cantera, Cañón y caminos de la ciudad), el derrape levanta polvo o barro en vez de humo de goma.
- **Fallo evitado:** los muelles empezaban con la velocidad sin definir y daban `NaN`; ahora empiezan en 0.
- **Pruebas hechas (navegador, Playwright):**
  - capturas de cerca parada, acelerando y frenando (Ruta SM Rodada) y en el salto (Cabra RR);
  - fichas de Ruta SM Rodada y Coyote 160;
  - simulación de 174 carreras sin `NaN`; motos de inicio (arrancón idéntico);
  - piloto automático de caballitos: Pipo, distancia 12.325 puntos (antes 10.318) y lento 59,6 s; Ruta SM Rodada, 10.728 puntos y 59,8 s; Coyote 160, 9.582 puntos con 7 caídas (cuesta más levantarla, como dice su pega);
  - textos largos en 6 idiomas.
- **No probado:** en móvil real (si el cabeceo se nota bien en pantalla pequeña). Sin compilar Android.
- **Pendiente del punto 7:** cambios automáticos opcionales y ayudas en el arrancón (van con los restos de Arrancones 2.0).

## v1.03 · Sin GitHub a la vista de los jugadores
- **Por qué:** la persona dueña no quiere que los jugadores vean GitHub (el repositorio es público). El juego web pasa a `https://legendcourt.com/zona-azul/jugar/`, servido por el servidor de Legend Court (ver `server/DEPLOY.md` de Basketball-game, «Zona Azul en la web propia»: copia solo los archivos del juego, sin notas ni herramientas).
- **Qué cambia:** `G.Share.SITE` (retos `#reto=`, compartir resultados y clips) y el texto de la tarjeta de vídeo (`legendcourt.com/zona-azul`); el enlace de garaje (`#garaje=`) usa también esa dirección (antes usaba la dirección de la página; en la app Android era una interna).
- **Sin cambiar:** la dirección de GitHub Pages sigue funcionando (quien juega ahí sin cuenta conserva su partida, que se guarda en el navegador), y la app Android no cambia (`hostname` de Capacitor intacto).
- **Probado:** navegador (versión 1.03, `G.Share.SITE` nuevo, 0 errores, ni rastro de «github» en la página); el juego entero desde `/zona-azul/jugar/` con nginx local (ver PR #153 de Basketball-game).
- **No probado:** en legendcourt.com real hasta que se instale en el servidor; inicio de sesión con Google desde legendcourt.com (hay que añadir el dominio en Firebase › Authentication › Authorized domains). La app Android lleva el cambio cuando se vuelva a compilar.

## v1.02 · P1 (6.ª parte): CABALLITOS 2.0
- **Por qué:** punto «Caballitos 2.0» del plan maestro (el modo estrella): indicador de equilibrio claro, puntuación con combo, modos de juego y récords.
- **Punto de vuelta atrás:** `main` en `e830a41` (v1.01).
- **Física:** la misma de antes (par del gas, ⤴/⬇, gravedad, caída al pasar el punto de vuelco, parada en la matrícula). Solo se añade la postura (ver abajo). No se ha tocado nada de arrancones, 4 contra 4 ni saltos.
- **Indicador nuevo (`wheelGauge`):** zona segura fina, zona óptima ★ gruesa, precaución amarilla y riesgo rojo rayado con «!». La aguja marca el ángulo real; un triángulo dice si sube o baja, y se ven los grados.
- **Pantalla nueva `motoCab` (CABALLITOS en el menú de motos):** 3 modos con su récord y dos cajas: CÓMO SE PUNTÚA y TRUCOS.
  - **Distancia** (60 s): el modo de siempre, ahora con puntos.
  - **Control lento**: solo cuenta la rueda arriba por debajo de 20 km/h (`SLOW = 5,6 m/s`); recta llana; aviso «¡MÁS DESPACIO!».
  - **Precisión**: 7 parejas de zonas en recta llana: levanta la rueda en la verde (+150) y bájala en la naranja (+350). Carteles ⤴ LEVANTA / ⬇ BAJA en la calle y «Zona ⤴ en N m» arriba.
- **Puntos (`endRun`):** metros (o segundos lentos) + control (tiempo con la aguja en la zona ★) + estabilidad (poca oscilación, desde 2 s) + trucos + aterrizaje limpio (+100), todo por el combo.
  - Trucos: ALTO, LENTO, UNA MANO, DE PIE, CAMBIO DE POSTURA, A MATRÍCULA. Repetir el mismo en los últimos 3 caballitos vale cada vez menos (×0,6).
  - Combo: si encadenas otro caballito en menos de 3 s con algún truco nuevo, sube 0,5 (máximo x3). Si te caes, pierdes ese caballito y el combo.
- **Posturas:** botón 🙌 POSTURA durante el caballito: sentado → una mano → de pie. Una mano: ⤴ más flojo (×0,6). De pie: ⬇ más flojo y algo más de gravedad. El piloto usa las poses que ya había (saludo y de pie).
- **Récords (`sanitize`):** `cabP` / `cabL` / `cabPr` (puntos por modo), `cabS` (más tiempo lento), `cabC` (mejor combo, máx. 3), `cabM` (metros por moto). El récord de metros de siempre (`best.cab`) se conserva.
- **Premio:** en distancia, la fórmula de antes; en lento y precisión, puntos ÷ 5 (máximo 1500 €).
- **Pruebas hechas (navegador, piloto automático `cab.cjs`, Pipo de serie):**
  - distancia: 10.318 puntos, 19 caballitos, el más largo 58 m, combo x2, 5 caídas;
  - lento: 59,7 s seguidos por debajo de 20 km/h;
  - precisión: con el piloto un poco adelantado, 7/7 arriba y 7/7 abajo en zona; sin adelantarlo, 7/7 arriba y 0/7 abajo (bajar en zona hay que prepararlo);
  - capturas de menú, carrera, zonas y resultados en es; textos largos en 6 idiomas; pruebas de monos; simulación; emuladores; app web. 0 errores de página.
- **No probado:** en móvil real (si el botón POSTURA se pulsa bien con el pulgar mientras se mantiene GAS); con jugadores reales (si la puntuación se entiende). Sin compilar Android.
- **Imágenes que faltan:** poses de piloto propias para «una mano» y «de pie» en caballito (hoy se reutilizan las de saludo y de pie) y una de celebración; ver `ASSET_REQUIREMENTS.md`.
- **Pendiente de Caballitos 2.0:** estilo libre, supervivencia, duelo contra fantasma, copa semanal, repetición y validación online.

## v1.01 · P1 (5.ª parte): ARRANCONES 2.0
- **Por qué:** punto 9 del plan maestro («Arrancones 2.0»): semáforo, rivales con perfil, más datos en carrera y resultados completos.
- **Punto de vuelta atrás:** `main` en `f084eb7` (v1.00).
- **Semáforo:** el verde sale entre 2,2 y 2,8 s (antes siempre a los 2,2 s): hay que reaccionar, no adivinar. Vale también para el 4 contra 4. La IA sigue sin ver nada que tú no veas: sale cuando se pone el verde más su reacción.
- **Rivales con perfil (`PERF` en `js/motos.js`):** Salidas, Cambios, Constante, Agresivo, Nervioso, Técnico y Veterano. Cada uno falla a su manera:
  - Nervioso y Agresivo a veces se adelantan (**salida nula del rival**: el que se adelanta pierde; tú solo tienes que llegar);
  - Agresivo y Nervioso a veces cortan gas un momento al salir (rueda arriba o atasco);
  - en motos de marchas cada cambio del rival tiene un error según su perfil (Técnico casi nunca falla; Nervioso mucho; Agresivo cambia tarde y se come el limitador).
  - Sin «goma» (rubber-banding): nadie acelera de más para alcanzarte.
  - El perfil sale en la tarjeta del rival y, antes de salir, una línea con cómo es.
- **En carrera:** «¡SALIDA PERFECTA!» (reacción < 0,2 s), PARCIAL a mitad del ⅛ con la diferencia, «CAMBIO PRONTO» si cambias antes de tiempo, y en meta la diferencia con el rival. El crono se para en tu tiempo.
- **Resultados:** quién gana y por cuánto, tu tiempo y el del rival, reacción, 60 pies, mitad (1/16), velocidad final, cambios buenos (o «Automática»), tu récord, ¡RÉCORD PERSONAL! / récord con esta moto, premio y XP en una línea. Botones VOLVER, REVANCHA, SIGUIENTE y 📤 compartir (texto con tu tiempo y el enlace del juego).
- **Récords:** el mejor ⅛ ahora cuenta aunque pierdas (es tu tiempo). Nuevo: récord por moto (`best.arrM`) y mejor reacción (`best.rt`), comprobados en `sanitize`.
- **Fallo arreglado:** si ibas más de 3 s detrás del rival, salía «NO SALISTE» aunque hubieras salido. Ahora te deja llegar (y si te paras, «Te paraste antes de la meta»).
- **Equilibrio (`arr.cjs`, piloto automático, 16 carreras por rival):** casi igual que antes. Pipo de serie: Lolo 16/16, La Pecas 16/16, Rulo 3/16 (antes 0/12: ahora a veces se adelanta). RS con mejoras: 16/16 contra 3-6. GP al máximo: Rayo 5/16 (antes 5/12).
- **Pruebas hechas (navegador):** arrancón con moto de marchas (5/5 cambios buenos, parcial, récord), con automática, salida nula forzada del rival, derrota con mucha diferencia, botón compartir (en el navegador de pruebas sale la caja «Copia este enlace»), alemán y francés; textos largos 6 idiomas: 0.
- **No probado:** en móvil real (el menú de compartir del teléfono), con jugadores reales (si el verde aleatorio se nota justo). Sin compilar Android.
- **Pendiente de Arrancones 2.0:** calentar ruedas ya existía (⬇ + GAS); faltan ajustes previos sencillos, comparar motos antes de correr y elegir ayudas.

## v1.00 · P1 (4.ª parte): 4 CONTRA 4 2.0 · GUERRAS DE PEÑAS
- **Por qué:** punto «4 contra 4 2.0» del plan maestro: que si llegas 1.º no pierdas por compañeros flojos, elegir compañeros con especialidad y que las motos grandes no ganen a las bandas de 49.
- **Punto de vuelta atrás:** `main` en `ba09823` (v0.99).
- **Liga de 49 cc:** el 4 contra 4 se corre siempre con una 49. Si llevas una moto grande, corres con tu 49 (la que elijas con «CAMBIAR DE 49 ›» o la más potente) y al salir vuelves a la tuya (`moto49()`, `d.m49`, `d.curBack`; se comprueban en `sanitize`).
- **+4 a quien gane la carrera:** el 1.º suma 14 (10 + 4). Total 43, impar: nunca hay empate. Se ve en la pantalla de bandas, en el marcador en vivo y en los resultados.
- **6 compañeros con especialidad (`CREW` en `js/motos.js`), llevas a 3:**
  - Toni (constante: siempre sale bien), Rocío (agarre; con lluvia sale 0,15 s antes), Bubu (veterano: moto fina y cambios justos), Kevin (novato: mejora con cada banda ganada);
  - Chispa (reflejos) se une al vencer a Las Avispas; Tuercas (mecánico) al vencer a Los del Muelle.
  - En MI PEÑA se toca un compañero (⇄) para cambiarlo; se guarda en `d.crew` (comprobado en `sanitize`: 3 distintos y desbloqueados; si no, vuelve la peña de siempre).
  - Las ventajas son pequeñas y parecidas (≈0,1-0,3 s en el ¼ de milla) y la base de la peña baja un poco (`PENA_PW = 0,975`) para que, de media, la peña corra como antes.
- **Equilibrio (script `band.cjs`, piloto automático, 10 carreras por caso):**
  - llegando **1.º se gana 10 de 10** en todas las bandas y motos probadas (Pipo/RS con mejoras, Aerox y GP al máximo; también la banda 1 con moto muy buena, que antes a veces se perdía);
  - 2.º en la banda 4: 1-2 de 10; 3.º en la banda 3: 2 de 10; 6.º o peor: 0 (salvo la banda 1, que es amable a propósito: con la moto de serie y llegando atrás, 1-3 de 8);
  - la banda 6 se gana con una 49 al máximo (GP y Aerox, 8 de 8 llegando 1.º);
  - cambiar de compañeros mueve el tiempo de cada uno ≈0,1 s; ninguno es obligatorio.
- **Pruebas hechas (navegador, Playwright):** cambiar compañeros tocando (se guarda, salta los que ya llevas y los bloqueados); lluvia: Rocío sale de media 0,31 s frente a 0,47 s en seco; carrera y resultados (14 al ganador, 43 en total); liga 49 con una 400 (corre con la 49 y vuelve a la 400); textos largos 6 idiomas: 0; mono 2 semillas: 0 errores de página (la recarga que anota es el cambio de idioma, que recarga a propósito); simulación sin NaN; emulador 3/3; preparar web 2/2.
- **No probado:** con jugadores reales (si se entiende el +4 y el cambio de compañeros); en móvil real. Sin compilar Android.
- **Pendiente del 4 contra 4 2.0:** elegir estrategia antes de la carrera y copas nuevas.

## v0.99 · P1 (3.ª parte): PRIMEROS 5 MINUTOS
- **Por qué:** punto 6 del plan maestro («Primeros cinco minutos»).
- **Punto de vuelta atrás:** `main` en `5e57f6a` (v0.98).
- **Bienvenida (`js/guia.js`):** en motos te recibe **Paco** (antes salía Nils, que es de los coches), dibujado en código (`paco()` en `js/motos.js`: gorra, bigote, mono). Botón «EMPEZAR A JUGAR». «Más tarde» sigue ahí (se puede saltar).
- **Elegir moto (`S.motoInicio`):** 3 motos de 49 cc: Ponzio Pipo (automática, la de antes), Darro Ruta X Rodada (6 marchas, enduro) y Darro Ruta SM Rodada (supermotard). Las dos nuevas son de segunda mano (1.500 € en la tienda) y usan los dibujos de la Ruta X y la Ruta SM. Cada tarjeta tiene barras (salida, caballitos, saltos, fácil), botón 🔊 para escuchar el motor y ELEGIR. Al elegir, la moto sustituye a la Pipo regalada y empieza el arrancón contra Lolo. Solo sale si eres nuevo (solo la Pipo, sin mejoras, sin rivales ni bandas ganadas).
- **Equilibrio (script `start.cjs`, piloto automático, reacción 0,3 s):** arrancón contra Lolo Pipo 16,87 s · Ruta X 16,87 s · Ruta SM 16,75 s; las tres ganan a Lolo. 4 contra 4 (banda 1): parecidas. Caballitos: las de marchas aguantan más (88 m frente a 63 m de la Pipo), pero la Pipo no hay que cambiarla. Potencias: 5,0 y 5,15 CV frente a 4,4 de la Pipo (las de marchas pierden tiempo al cambiar).
- **Lolo** (primer rival) reacciona entre 0,50 y 0,75 s (antes entre 0,42 y 0,62): se le gana con reflejos normales (~0,6 s).
- **Guía de motos (8 objetivos):**
  - arrancón;
  - **Hazla tuya** (nuevo): TALLER › ESTILO; el primer cambio de pago lo regala Paco;
  - caballito de **10 m** (antes 30);
  - **Sal a la ciudad** (nuevo; cuenta `best.city`);
  - mejora, salto, 4 contra 4, segunda moto.

  A quien ya jugaba le salen los 2 objetivos nuevos (premios pequeños).
- **Mientras aprendes** (hasta salir a la ciudad), Paco repara **gratis**.
- **Minuto 5:** si juegas sin cuenta, al acabar «Sal a la ciudad» sale una vez una tarjeta «GUARDA TU PARTIDA» con ENTRAR (abre la cuenta de siempre) y AHORA NO. No toca el sistema de cuentas.
- **Escuchar el motor:** botón 🔊 en elegir moto y en el TALLER (arranque y dos acelerones, 3 s; se calla si te vas).
- **AJUSTES › MANDOS Y MARCADOR:** fila AYUDAS (SÍ/NO: la frase de cómo se juega cada modo y las flechas de la guía) y **↺ REPETIR TUTORIAL** (vuelve la bienvenida y las frases; la partida no se toca).
- **Pruebas hechas (navegador, Playwright):**
  - jugador nuevo de principio a fin (`inicio.cjs`, es/de/fr): bienvenida → elegir → arrancón ganado → taller (1.º color gratis, 2.º cobra 120 €) → caballito → ciudad → tarjeta de la nube. 0 errores;
  - jugador con progreso: REPETIR TUTORIAL no toca motos, dinero ni rivales; no le deja elegir moto; con AYUDAS en NO no sale la frase;
  - textos largos 6 idiomas (pantalla nueva incluida): 0; mono (2 semillas, pasa por la pantalla nueva): 0 errores; simulación 174 pruebas sin NaN; emulador 3/3; preparar web 2/2.
- **No probado:** con jugadores nuevos reales (si el tutorial se entiende sin leer); el sonido de ESCUCHAR solo se ha comprobado que no da error (el navegador de pruebas no tiene altavoz); en móvil real. Sin compilar Android.

## v0.98 · P1 (2.ª parte): MARCADOR CON 3 NIVELES Y MANDOS A MEDIDA
- **Por qué:** siguiente punto de P1 del plan maestro («HUD mínimo con 3 niveles; tamaño y transparencia de los mandos»).
- **Punto de vuelta atrás:** `main` en `5cb0c55` (v0.97).
- **Dónde:** AJUSTES › ⚙ MANDOS Y MARCADOR (`S.mandos` en `js/motos.js`). Ocupa el sitio de «Burnout antes de salir», que solo servía para coches (en `?coches=1` sigue saliendo el de antes). Tiene vista previa de la pantalla de carrera con tu moto.
- **Se guarda en el móvil** (`localStorage` `rr.hud`), no en la cuenta: cada pantalla y cada mano es distinta. No toca la partida ni las reglas de Firestore.
- **Marcador (`gauges()` y `hud()`):**
  - COMPLETO: lo de antes (vueltas del motor, grados del caballito, récord y mejor de hoy, medallas de saltos, segundos en el aire);
  - NORMAL (por defecto): velocidad, barra de vueltas, «Marcha N», temperatura, récord del caballito, medallas;
  - MÍNIMO: velocidad; la barra y la marcha solo en arrancón/4 contra 4 con marchas; la temperatura solo si pasa del 60 %; sin rótulos en los mandos (salvo PATADA, BURNOUT y SIN MANOS, que cambian lo que hace el mando).
  - Los avisos importantes (¡CALIENTE!, ¡EMBRAGUE!, MOTOR APAGADO, ¡CAMBIA!) salen siempre.
- **Mandos (`layout()`):** 85 %, 100 % o 115 %. Los de la izquierda crecen desde la esquina de abajo a la izquierda y los de la derecha desde la de abajo a la derecha. La zona de toque crece con ellos y la línea entre LEVANTAR y FRENAR se calcula sola. ¡CAMBIA! se pone encima del mando MARCHA. En la ciudad, PITA, REPARTO y el pedido suben si el GAS grande los pisaría.
- **Transparencia:** SÓLIDOS (fondo oscuro, borde lleno), NORMALES (los de v0.95), SUAVES (45 %; al pulsarlos se ven enteros).
- **Pruebas hechas (navegador, Playwright):**
  - capturas de arrancón, caballitos, saltos y ciudad con las combinaciones 1-1-1, 0-2-0, 2-0-2 y 1-2-1; pantalla nueva en es y de;
  - toques: 4 mandos × 3 puntos (centro y esquinas) × 3 tamaños = 36/36 responden (MARCHA sube la marcha);
  - textos largos en 6 idiomas (pantalla nueva incluida): 0; mono (2 semillas): 0 errores; simulación de física 162 sin NaN; emulador 3/3; preparar web 2/2.
- **No probado:** en móvil real (si el tamaño GRANDE tapa demasiado en un iPhone pequeño, o si SUAVES se ve al sol). Sin compilar Android.

## v0.97 · P1 (1.ª parte): MENÚ NUEVO, MI PILOTO DE MOTOS Y MI PEÑA
- **Por qué:** la persona dueña dijo «Sigue» tras la fase cero; el plan maestro pide en P1 un menú con RETOS, MI PEÑA y MI PILOTO.
- **Punto de vuelta atrás:** `main` en `da1e30e` (v0.96).
- **Menú de abajo (`js/screens.js`):** MOTOS, TALLER, RETOS, MI PEÑA (banda n/6), MI PILOTO (nivel o puntos, con aviso si hay puntos) y AJUSTES. CUENTA y DISCORD salen de la barra: siguen en AJUSTES.
- **MI PILOTO (`js/piloto.js`, `js/motos.js`):**
  - 6 habilidades solo de moto (`SKM`), 5 niveles cada una: Tacto (agarre +1,5 %/nivel), Salida limpia (rueda arriba al salir −8 %), Sangre fría (calor del motor −6 %), Acróbata (puntos en saltos +4 %), Mecánico (golpes −12 %, Paco cobra −6 %), Negociante (dinero +3 %);
  - las habilidades de coche siguen guardadas y se usan si se vuelve a `?coches=1`; «repartir de nuevo» solo toca las de la lista que se ve;
  - XP en arrancón, 4 contra 4, caballitos (más de 5 m) y saltos; la pantalla final enseña «⭐ +N XP DE PILOTO».
- **MI PEÑA (`S.pena` en `js/motos.js`):** Tú, Toni, Rocío y Bubu con sus motos y su manía; las 6 bandas, la siguiente y su premio, botón al 4 contra 4; récords (arrancón, caballito, saltos, rivales). Amigos y retos online de moto: cuando lleguen los fantasmas (P3).
- **RETOS:** la pantalla de metas se llama RETOS en modo motos. En modo motos, «atrás» en amigos vuelve al inicio.
- **Traducción:** textos nuevos en los 5 idiomas, 100 %. Arreglo: «Siguiente: Agarre … +1.5 %» no se traducía (el traductor quitaba « %» antes de partir por «: »); ahora se traduce la parte de dentro primero.
- **Pruebas hechas (navegador, Playwright):**
  - capturas de inicio, MI PEÑA, MI PILOTO y RETOS en es, fr y de; pantalla final con la XP (arrancón y 4 contra 4);
  - XP: banda + arrancón + banda → 48, 96, 144 XP guardados;
  - 4 contra 4 con moto mejorada, bandas 4–6, con y sin habilidades al máximo: mismo resultado (10/10, 1.º), las habilidades no rompen el equilibrio;
  - simulación de física: 162 pruebas, 0 NaN, 0 errores; mono (3 semillas, 1.500 toques): 0 errores, 0 dinero raro; textos largos (6 idiomas, MI PEÑA incluida): 0 que se salgan;
  - emulador de Firebase 3/3; preparar web Android 2/2.
- **No probado:** en móvil real (iPhone ni Android); no se ha compilado la app (la persona dueña pidió no compilar todavía).
- **Pendiente de P1:** HUD con 3 niveles y tamaño/transparencia de mandos, primeros 5 minutos (3 motos y Paco), física 2.0, Caballitos 2.0, Arrancones 2.0, 4 contra 4 2.0 (una 400 cc A2 sin mejoras gana la banda 6: separar por cilindrada).

## v0.96 · FASE CERO DE «LEYENDAS DEL BARRIO»: BASE ESTABLE, MENOS COCHES Y FALLOS CONOCIDOS
- **Por qué:** la persona dueña trajo un plan maestro (hecho con ChatGPT) para una actualización grande y pidió empezar por la fase cero: ver el estado real, separar lo de coches, cargar menos y arreglar los fallos conocidos. Plan y estados en `MASTER_PLAN.md`.
- **Documentos nuevos:** `MASTER_PLAN.md`, `KNOWN_ISSUES.md`, `GAME_DESIGN.md`, `TECHNICAL_ARCHITECTURE.md`, `ASSET_REQUIREMENTS.md`, `QA_TEST_PLAN.md`, `ECONOMY_BALANCE.md`. Actualizados `SECURITY.md`, `PERFORMANCE.md`, `CHANGELOG.md`.
- **Punto de vuelta atrás:** `main` en `83c81f0` (v0.95).
- **Carga (`js/cars.js`, `js/scenes.js`):** en modo motos no se descargan las imágenes de coches ni sus escenarios; se piden solo si algo las usa. Al abrir y a los 30 s: **13,5 MB / 250 archivos → 8,4 MB / 128** (Chromium en el servidor, no un móvil).
- **Online (`js/online.js`):** en modo motos ya no consulta amigos y retos cada 20 s; cada 5 min solo publica el perfil. En el modo en vivo sigue igual.
- **Panel de diagnóstico (`js/diag.js`, solo desarrollo):** `?diag=1` lo enciende (se recuerda), `?diag=0` lo apaga. FPS, ms por fotograma, fotogramas lentos, calidad, pantalla, partículas, tráfico, gente, avisos, imágenes cargadas y KB, tiempo de carga, red y versión.
- **Gráficos (AJUSTES › Gráficos):** AUTO (como antes), BAJO, MEDIO o ALTO fijos. Con uno fijo el automático no lo cambia.
- **Banda 6 (y banda 4) del 4 contra 4:** se perdían siempre aunque llegaras 1º. Simulación de 20 carreras por banda: banda 4 0/20 y banda 6 0/20. Se subió el nivel de **tu peña** en las bandas 3, 4 y 6 (no el de los rivales ni los premios). Ahora, llegando 1º con la moto al máximo, 10/10; llegando 2º en la banda 6, se pierde 19-20. Tabla en `ECONOMY_BALANCE.md`.
- **Escapes que no se veían (`js/motos.js`):** las 10 motos de 4 tiempos llevan su escape dibujado y los diseños del taller son de 2 tiempos, así que se cobraban y no se veían. En esas motos la pestaña ESCAPE explica que llevan el de fábrica, sin vender nada. Quien lo pagó recibe el dinero al abrir el juego (620–1.220 €).
- **Emojis (`js/ui.js`, `js/iconos.js`):** todos los textos, avisos y títulos grandes pintan los emojis con los iconos dibujados del juego, también en mitad de una frase («Suelta 🙌 antes de caer»). 15 iconos nuevos: flechas, manos, patada, temperatura, aceite, altavoz, calavera… Los que no tienen icono se quedan como estaban.
- **Coches en el juego de motos:**
  - LOGROS: 12 logros de moto (ganador, el barrio, jefe de peña, caballitos, saltos, stoppies, por los pelos, fugitivo, repartidor, palomazo, coleccionista, cliente de Paco) con los eventos que el juego ya contaba;
  - PASE: los premios de coche (bocinas, relojes, matrículas, llantas, el coche del nivel 30) se pagan en dinero o diamantes; el texto ya no promete un coche;
  - aviso del cambio de nombre: «Tu partida sigue igual» en vez de «tus coches».
- **Otros:** «Medallas: 0 / 36» pisaba el título de LOGROS: `G.header` medía el título con la letra del dinero.
- **Pruebas hechas:**
  - simulación de bandas (script nuevo): curva de arriba;
  - simulación de 27 motos en 6 modos: 162 carreras, 0 NaN, 0 errores;
  - mono con 3 semillas (1.500 toques cada una): 0 errores, 0 pantallas sin salida, 0 dinero imposible;
  - textos largos en 6 idiomas: 0 se salen (2 acortados: francés y alemán);
  - idiomas 100 % (28 textos nuevos traducidos);
  - emuladores 3/3; `prepare-web` 2/2;
  - capturas: ajustes con gráficos, logros de moto, premio diario con icono, textos con iconos, panel de diagnóstico.
- **No probado:** en un móvil real ni en la app de Android (no se compila, como se pidió); la devolución del escape con una partida real que lo tuviera pagado (probado el código con la limpieza de la partida, no con una cuenta real).
- **Pendiente:**
  - eventos duplicados: no se ha reproducido ninguno;
  - en el 4 contra 4 se puede llevar una A2 de 400 cc contra bandas de 49 cc y se gana sin mejoras (para «4 contra 4 2.0»);
  - fase P1 del plan (menú nuevo, HUD por niveles, primeros 5 minutos, física 2.0…).

## v0.95 · MENOS TEXTO AL JUGAR, TRÁFICO QUE SE VE Y MASCOTAS NUEVAS
- **Por qué:** la persona dueña pidió:
  - que no se llene la pantalla de texto mientras juegas;
  - que haya coches por la calle en la ciudad;
  - mascotas «reales», porque las de antes eran feas.
- **Texto en pantalla** (`js/motos.js`, función `hud`):
  - **Tutorial la primera vez:** antes era un párrafo de 4-5 líneas en mitad de la carretera; ahora es una sola línea corta arriba (en la ciudad, debajo del mapa) que dura 4,5-6 s.
  - **Avisos** («¡POR LOS PELOS!», «¡MORTAL!»…): más pequeños (80 %), duran 1,4 s en vez de 1,8 s, como mucho 2 a la vez y el anterior sin subtítulo.
  - **Quitados por repetidos:**
    - el nombre de la calle en grande al entrar (ahora se ilumina el cartel del HUD);
    - «N m de caballito» al acabar uno (ya está el contador);
    - los subtítulos de «¡ARRANCA!» y de los hitos de metros;
    - «REBUFO» sale solo la primera vez.
  - **Salida (arrancón y 4 contra 4):** solo «ATENTO AL VERDE». Las frases largas desaparecen; el truco del burnout solo sale la primera vez o mientras quemas rueda.
  - **Contador de caballitos:** más pequeño.
  - **Mandos de carrera:** semitransparentes, para que se vea la carretera y los coches por debajo.
- **Tráfico de la ciudad** (`populate` en `js/motos.js`):
  - **Fallo:** contaban como «coches delante» los que ya iban a 100-250 m (fuera de la pantalla), así que no salían más. Encima, iban casi tan rápido como una 49 cc y se escapaban: en los primeros 15 s no se veía ninguno.
  - **Arreglo:**
    - solo cuentan los que están a menos de 110 m;
    - los carriles van más despacio (100/86/72/58 % del límite);
    - al empezar, el primero de cada carril ya está a la vista;
    - si vas despacio o parado, te adelantan coches por cualquier carril.
  - **Medido** con piloto automático 60 s (`trsim.cjs`): con la 49 cc hay coches cerca 58 de 60 segundos (antes, 44).
- **Mascotas** (`js/mascotas.js`, nuevo, `G.drawPetArt`):
  - dibujadas con forma real: contorno, degradados, pelo, ojos con brillo y parpadeo;
  - **perro** tipo ratonero (blanco con manchas canela, collar con chapa): jadea y mueve el rabo;
  - **gato** atigrado naranja: ojos verdes, bigotes y cola en gancho;
  - **guacamayo** rojo, con alas amarillas, verdes y azules: aletea de vez en cuando;
  - orejas, cola y plumas se mueven con el aire según la velocidad;
  - se ven en el inicio, en el taller y en carrera; en el taller los botones ya no llevan emoji.
- **Pruebas:**
  - capturas jugando a ciudad, caballitos, saltos, arrancón y 4 contra 4, antes y después;
  - simulación de 60 s de tráfico;
  - simulación de 27 motos, mono de toques, textos en 6 idiomas, emulador y `prepare-web` (resultados abajo).
- **No probado:** en un móvil real (sobre todo si los mandos semitransparentes se ven bien con sol).

## v0.94 · CAZA DE FALLOS Y ARRANCÓN POR CATEGORÍAS
- **Por qué:** la persona dueña pidió buscar fallos y glitches de todo y mejorar el juego.
- **Cómo se buscaron:**
  - una revisión de código del modo moto;
  - un «mono» que toca botones al azar 1500-2000 veces (scratchpad, `mono.cjs`);
  - una simulación rápida de física con piloto automático: 27 motos × arrancón, 4 contra 4, caballitos, saltos y ciudad (`sim.cjs`);
  - la revisión de textos que no caben en los 6 idiomas.
- **Fallos arreglados** (`js/motos.js` salvo donde se indica):
  - Concesionario: al dar la vuelta entera hacia atrás con ‹ el índice salía negativo y la pantalla se rompía. Ahora da la vuelta bien.
  - Ciudad, semáforo en rojo: se podía «despistar» a la policía en un cruce sin persecución real y cobrar una y otra vez. Ahora hace falta llevar 4 s de persecución y sacarle 20 m (o meterse por tierra).
  - Caerse justo después de cruzar la meta en arrancón o 4 contra 4 reiniciaba la carrera o la cobraba dos veces. Ahora la carrera ya terminada no se toca (`finishArr` y `finishBanda` salen si ya hay resultado).
  - 4 contra 4: quedarse parado en la salida podía acabar como empate a favor. Ahora, si no te mueves, pierdes.
  - Examen de la autoescuela: con dos toques rápidos se contaban dos respuestas. Ahora solo cuenta la primera.
  - Saltos: el récord guardaba mal si habías acabado el circuito; la guía (`js/guia.js`) no daba el objetivo por cumplido.
  - Caballitos: se ganaba demasiado dinero (hasta 2500 por intento). Ahora como mucho 1500.
  - Metas (`js/metas.js`): la cuenta atrás de las misiones del día usaba la hora UTC; ahora llega a la medianoche del móvil.
  - Medallas (`js/logros.js`, `G.header` en `js/ui.js`): el contador se montaba encima del título. `G.header` devuelve dónde acaba el título.
  - 4 contra 4: el texto «Si llegas 1º tú…» tapaba la cabecera.
  - **Discord en la web** (`js/share.js`): `window.open(url, '_blank', 'noopener')` devuelve siempre `null`, así que el juego pensaba que no se había abierto y además se iba él mismo a Discord (perdías la partida). Ahora abre otra pestaña y quita `opener` a mano; si el navegador la bloquea, pregunta antes de salir.
- **Mejoras:**
  - **Arrancón por categorías:** pestañas 49 CC, A1 · 125 CC y A2, con 8 rivales nuevos (4 de A1 y 4 de A2, El Jefe el último). Una categoría sin permiso muestra qué falta y lleva a la autoescuela o a las motos. Antes las motos 125 y A2 solo corrían contra los rivales de 49.
  - **Sonido de 4 tiempos:** las motos de 4 tiempos suenan más graves y redondas (menos vueltas y más «cilindro»); las de 2 tiempos siguen igual.
  - **Botones de carrera rediseñados:** con el estilo nuevo, flechas dibujadas, color de cada acción y hundidos al pulsar.
  - Textos cortados en francés, alemán e italiano acortados.
- **Pruebas hechas:**
  - mono con 3 semillas: sin excepciones ni páginas rotas (la primera vez descubrió lo de Discord);
  - simulación de 27 motos en 6 modos: 0 NaN, 0 errores; las motos al máximo de cada categoría ganan a su último rival, salvo A2, donde solo la deportiva y la naked ganan a El Jefe;
  - textos largos en 6 idiomas: 0 se salen;
  - Discord con `window.open` real de Chromium: abre otra pestaña y el juego no se mueve;
  - emulador 3/3; `prepare-web` 2/2.
- **No probado:** en un móvil real ni en la app Android (no se ha compilado, como se pidió).
- **Pendiente:**
  - la banda 6 se pierde aunque llegues 1º (está así a propósito, pero quizá es demasiado difícil);
  - los escapes del taller no se ven en las 10 motos nuevas;
  - quedan emojis en algunos textos sueltos (habilidades del piloto, pestañas de la tienda, avisos);
  - motos del carnet A.

## v0.93 · DISEÑO NUEVO: «PEGATINA DE BARRIO»
- **Por qué:** a la persona dueña no le gustaban los botones. El menú «parecía hecho por inteligencia artificial»: botones redondeados con degradado y brillo, emojis como iconos y todas las tarjetas iguales.
- **Estilo nuevo** (`js/ui.js`, `G.K`, `G.STY`, `G.plate`, `G.slant`, `G.cutBox`):
  - botones como pegatinas de taller: inclinados, de color plano, con contorno negro y sombra dura;
  - al tocarlos se hunden en la sombra; sin brillos ni resplandores;
  - colores con significado: amarillo = la acción buena (jugar, comprar); azul = lo elegido; verde = confirmar; oscuro = el resto;
  - el acento naranja pasa a amarillo (`G.COL.ORANGE`);
  - todas las esquinas son duras: `G.rr` redondea como mucho 4 px, así cambia todo el juego de una vez.
- **Iconos dibujados** (`js/iconos.js`, nuevo):
  - 50 iconos vectoriales (bandera, piloto, llama, rampa, llave, diana, engranaje, carrito, candado…) sustituyen a los emojis en botones, casillas, la barra de abajo y las cabeceras;
  - `G.splitIcon` separa el emoji del texto ya traducido, así no cambia ninguna traducción;
  - los emojis sin icono se quedan como estaban.
- **Casillas** (`G.card`):
  - caja oscura con la esquina cortada pintada del color del modo: arrancón amarillo, 4 contra 4 azul, caballitos rojo, saltos verde;
  - la principal (CIUDAD ABIERTA) es una pegatina amarilla grande con rayas de velocidad.
- **Cabecera:** barra negra con filo amarillo y una marca inclinada delante del título.
- **Marcadores:** dinero y diamantes en placas inclinadas; las barras de datos van a tramos.
- **Logo** (`G.logo`): «ZONA» en blanco y «AZUL» dentro de una placa azul, como las señales de zona azul de aparcar.
- **Portada nueva** (`portadaMoto`): calle de neón que se mueve, una deportiva haciendo un caballito con humo y lluvia (antes salía un coche). Botón «TOCA PARA EMPEZAR» amarillo, que ya no pisa la barra de cuenta. Esa barra (HTML) también cambia de estilo.
- **Arreglos:**
  - en el arrancón, el nombre del rival se montaba con el de su moto;
  - la tarjeta de objetivo, el chip del piloto y la ficha de la moto, al estilo nuevo.
- **Probado:**
  - capturas de portada, inicio, concesionario, taller (motor y estilo), arrancón, 4 contra 4, autoescuela, metas, piloto, tienda, premio diario, carrera y resultado, en español y alemán; 0 errores;
  - autoescuela de principio a fin pulsando botones (siguen funcionando);
  - emuladores 3/3 y prepare-web 2/2.
- **No probado:** móvil real; la app Android (no se compila, por petición).
- **Pendiente:** quedan emojis en textos sueltos (habilidades del piloto, pestañas de la tienda, avisos). Los mandos de la carrera (LEVANTAR, FRENAR, GAS) siguen con el estilo de antes.

## v0.92 · AUTOESCUELA (PERMISOS AM → A1 → A2) Y 10 MOTOS DE CALLE
- **Motos nuevas** (dibujos de ChatGPT que la persona dueña pidió a partir de motos reales; en el juego solo llevan **nombres inventados**, los modelos reales no se guardan en el repositorio): Hormiga 110 (`semiauto`), Pique 115 (`pistera`, la única de 2 tiempos), Café 125 (`cafe125`), Dardo SM 125 (`smoto125`), Urbana 150 (`motoneta`, scooter), Faena 160 (`grau`), Coyote 160 (`chopera`), Sierra 250 (`doble`), Saeta 300 (`sport300`, 39 CV, ~162 km/h) y Lobo 400 (`naked400`, 44 CV, ~160 km/h). Precios de 9.000 a 52.000 €.
- **Cómo se montan:** `tools/motos_carnet.py` (nuevo) recorta cada imagen, la escala para que la distancia entre ejes en metros × 260 px/m coincida, escribe `assets/motos/<id>.png` y la máscara de pintura `<id>_m.png` (los escapes cromados quedan fuera: `SIN_PINTURA`), y actualiza `MOTOMETA` y `MOTOPILOTO` en `js/motometa.js`. Ejes, asiento y puño marcados a mano (la detección automática fallaba). A la Urbana 150 se le dibuja la barra de la horquilla, que la imagen no tenía. Matrículas: `PLACA` en `js/motos.js`.
- **Cilindrada y permisos** (`CC`, `ccOf`, `licOf`, `CARNETS` en `js/motos.js`): las de 49 cc piden AM, hasta 125 cc el A1 y el resto el A2. En el concesionario sale «cc · 2T/4T · permiso»; sin permiso, el botón «🪪 NECESITAS EL A1/A2» lleva a la autoescuela. Las grandes tienen kits propios en el taller (`CILG`: de serie, Kit 1, Kit 2, Kit de carreras; `CILKG` ×1 a ×1,45) en vez de los cilindros de 70/86 cc.
- **Autoescuela** (`S.motoCarnet`; casilla «🪪 AUTOESCUELA» en el concesionario): 4 tarjetas (AM, A1, A2 y A «muy pronto»), requisitos y motos que abre cada una. **A1:** ganar a 4 rivales del arrancón y a 1 banda; tasa 1.500 €. **A2:** ganar a los 8 rivales, a 3 bandas y tener una moto del A1; tasa 4.000 €. Examen de 5 preguntas al azar (de 10 por permiso, de seguridad vial de verdad), se aprueba con 4; suspender cuesta repetir la tasa.
- **Antitrampas:** `sanitize` deja `d.lic` entre 0 y 2 y, si tienes una moto que lo pide, sube el permiso (no se queda nadie sin poder usar lo que ya tiene).
- **Probado:**
  - Bot en el navegador con Lobo 400, Saeta 300, Faena 160, Urbana 150 y Pique 115: arrancón contra el rival 8, caballitos 60 s, saltos (Polígono) y ciudad. 0 errores y 0 NaN. Las de 39–44 CV ganan al último rival; las de 13–15 CV no.
  - Autoescuela entera: moto bloqueada → examen suspendido → examen aprobado (5/5, cobra las dos tasas) → comprar la Hormiga 110. Capturas revisadas.
  - Hoja de las 10 motos con piloto, pintura, vinilos y matrícula. Capturas revisadas.
  - Traducciones al 100 % (en, pt, fr, de, it).
  - Pruebas con emuladores y prepare-web.
- **No probado:** móvil real; la app Android (no se compila, por petición).
- **Pendiente:**
  - Las grandes suenan con el sonido de 2 tiempos.
  - Los escapes del taller no se dibujan en estas motos (`e: null`).
  - No hay rivales nuevos de A1/A2 en el arrancón.
  - El permiso A y sus motos.
  - Con el bot, la Faena 160 perdió el arrancón por lenta: el bot cambia mal con ella. Revisarlo jugando.

## v0.91 · VINILOS DE MOTO MEJORES + REVISIÓN DE FALLOS
- **Vinilos nuevos** (`VINILOS` en `js/motos.js`): «Bandera de tu país» (24 países: España, Latinoamérica, Brasil, Portugal, Italia y Francia; `PAISES` y `flag()`), «Kit de carreras» (franja + patrocinador inventado + dorsal en el colín; `SPONS`, 10 marcas inventadas), «Tu nombre» (texto de 12 letras con subrayado) y «Grafiti» (letras gordas con chorretones).
- **Más control:** dorsal 0–99 (Dorsal y Kit), botón MARCA › (patrocinador), país ‹ ›, ✏ para escribir el texto (`cleanTxt`: letras, números, espacio y _.-!), y **segundo color** (contornos y detalles, `vcol2`). Todo gratis una vez comprado el vinilo.
- **Vinilos comprados se guardan** (`st.vins`): si cambias a otro y vuelves, no se cobra otra vez. Al cargar una partida vieja, el vinilo puesto cuenta como comprado.
- **Pestaña VINILOS** por páginas (12 por página, ‹ 1/2 ›). Los textos se encogen para caber y se apartan de las piernas del piloto.
- **Antitrampas:** `sanStyle` valida `vcol2`, `num`, `pais`, `spon`, `txt` y `vins`.
- **Imágenes:** en `IMAGENES_CHATGPT.md` (sección 7) están los prompts para 10 motos nuevas (Latinoamérica, España y más) y una hoja de pegatinas.
- **Revisión de fallos (bot en el navegador):** arrancón (gana a Lolo, pierde con Yeray), 4 contra 4, caballitos (60 s), los 4 circuitos de saltos hasta el final del tiempo y 40 s de ciudad: 0 errores de JavaScript y 0 valores rotos (NaN) en posición, velocidad, ángulo y vueltas.
- **Observación (sin cambiar):** caballitos paga mucho más que el arrancón (el bot sacó 2.273 € en un minuto; un arrancón ganado da 250 €). Decidir si se ajusta.
- **Probado:** taller en es/en/de/fr (móvil apaisado y tableta), comprar kit/texto/bandera, MARCA, dorsal, texto, volver gratis a un vinilo comprado, hoja de motos con todos los vinilos nuevos (capturas revisadas); traducciones al 100 %.
- **No probado:** móvil real; la app Android (no se ha compilado, por petición).

## v0.90 · SOLO MOTOS (LOS COCHES SE ESCONDEN)
- **Decisión de la persona dueña:** el juego se centra en las motos; los coches se esconden (los que tienen cuenta son amigos suyos y están de acuerdo). Después vendrá el **carnet** AM → A1 → A2 → A con 125 y motos más grandes.
- **Interruptor:** `G.SOLO_MOTOS` (en `js/ui.js`). Está encendido; con `?coches=1` en la dirección se ve el juego de antes (para probar o volver atrás). No se ha borrado código ni datos: `G.save.cars`, el dinero y los diamantes siguen.
- **Inicio** (`homeMotos` en `js/screens.js`): tu moto en el taller (`Motos.stage`, hace un caballito cada 9 s), ficha (nombre, cambio, cilindro, punta, CV), CIUDAD ABIERTA y 4 casillas grandes (ARRANCÓN, 4 CONTRA 4, CABALLITOS, SALTOS); barra: MOTOS, TALLER, METAS, CUENTA, AJUSTES, DISCORD. Tienda, piloto, premio diario y admin siguen. Se quitan del inicio: historia, liga, rápida, libre, eventos, online, coches, taller de coches, garaje (nave) y los botones de rumores/distritos/club/obra. Los avisos de patrocinadores (vinilos de coche) no salen.
- **Volver:** con solo motos, los «‹» de arrancón, 4 contra 4, saltos, taller y la salida de las carreras de moto llevan al inicio (`HUB()` en `js/motos.js`).
- **Guía:** `PASOS_M` en `js/guia.js` (ids `m_…`, así quien hizo la de coches empieza esta): primer arrancón (Lolo), mejora, caballito de 30 m, meta en Polígono, ganar a Los del Parque, segunda moto. Bienvenida de Nils nueva (te lleva al arrancón con Lolo). Al acabar, «próximo objetivo» sugiere rival de arrancón, banda, la moto siguiente o la ciudad. La tarjeta es más estrecha para no tapar la moto.
- **Misiones del día:** con solo motos salen solo las de moto (`pool()` en `js/metas.js`); si hoy tenías de coche, se cambian por las de moto del día. Nuevas: `m_win` (ganar arrancón o 4 contra 4) y `m_salto` (meta en un circuito de saltos).
- **Ajustes:** estadísticas «Motos x de 17» y «Rivales del arrancón». La tienda ya no anuncia coches.
- **Probado (navegador):** inicio en es/en (capturas revisadas), bienvenida → arrancón con Lolo, un bot gana a Lolo de principio a fin (sin errores), botones del inicio y «volver», misiones de moto, `?coches=1` devuelve el inicio de antes, ajustes/metas/tienda; pruebas con emuladores de Firebase 3/3 y `prepare-web` 2/2.
- **No probado:** móvil real; la app Android con este cambio (hay que compilar).
- **Pendiente:** premios de la temporada que son de coche (bocinas sirven; relojes y matrículas no se ven en moto); el pack de inicio de la tienda trae «neón dorado» (de coche); el online, la liga, el mercado y la historia siguen siendo de coches (escondidos); la ficha de Play habla de coches; el carnet y las 125.

## v0.89 · SEIS MAPAS NUEVOS (Y 4.º CIRCUITO DE SALTOS EN MOTOS)
- **Mapas:** `canon` (Cañón Rojo), `eolico` (Parque Eólico, atardecer), `casco` (Casco Antiguo, anochecer), `selva` (Selva Húmeda, tierra), `fantasma` (Pueblo Fantasma, noche) y `presa` (La Presa, amanecer). Hechos con el generador 3D `tools/three/mapa.html` (nuevas piezas: aerogeneradores, balas de paja, cipreses, casas de pueblo con balcones, torre con reloj, árboles de selva, helechos, ruinas, saloons, molino de agua, árboles secos, mesetas de roca por capas y la presa con aliviadero). Imágenes en `assets/scenes/<id>_sky.jpg|_far.png|_mid.png`.
- **Cómo se generan:** copiar `three.module.min.js` (r170) junto a `mapa.html`, servir la carpeta en 127.0.0.1:8766 y `GEN=1 MAP=<id> node tools/three/render.js` (saca `raw_sky/far/mid.png`). far y mid se copian tal cual; el cielo se guarda como JPG (calidad 86). Comprobado que el proceso da lo mismo que lo ya publicado (coral, diferencia 0).
- **Dónde salen:** todo lo que usa `Scenes.ids` (carrera rápida, libre, distritos, rumores, eventos, trabajos). `fantasma` va en `NIGHT_MAPS` de `libre.js` (siempre de noche). Ya son 31 mapas.
- **Online (sala en vivo):** NO se han añadido a la lista del servidor (`RedlineRoom.js`, 21 mapas). La app Android lleva el juego dentro: un móvil con una versión vieja no conoce estos mapas, correría en «ciudad» con otro tiempo y la carrera no sería igual para los dos. Añadirlos cuando casi todos tengan la app con v0.89.
- **Motos:** 4.º circuito de saltos `canon` (Cañón Rojo, 100 s, 502 m, medallas 7k/16k/28k, premio ×2,8), se abre con bronce en Puerto. La pantalla de circuitos reparte el ancho entre los que haya; el título encoge si no cabe (en inglés «INDUSTRIAL PARK» se salía) y la línea del candado usa `G.textFit`.
- **Idiomas:** nombres traducidos en los 6 diccionarios (es-419: «Centro Histórico» en vez de «Casco Antiguo»). La línea «3 circuitos · ★ x/9» pasa a «{0} circuitos · ★ {1}/{2}».
- **Probado (navegador, Playwright):** carrera y libre en los 6 mapas con capturas revisadas, las 18 imágenes cargan, selector de mapas (página 7/7), pantalla de saltos en es/en/de, menú de motos en inglés, una salida en el circuito Cañón Rojo; 0 errores de JavaScript. Pruebas de inicio de sesión con los emuladores de Firebase: 3/3.
- **No probado:** móvil real (Android ni iPhone); terminar el circuito Cañón Rojo con medallas (solo arranca); el online con estos mapas (no están en el servidor).

## v0.88 · INICIO DE SESIÓN: NO CONFUNDIR FALLOS DE LA NUBE CON «CONTRASEÑA INCORRECTA»
- **Aviso recibido:** en la app Android, gente con cuenta creada antes recibe «Correo o contraseña incorrectos»; crear una cuenta nueva sí deja seguir.
- **Qué hay en Google Play:** la 1.0.14 es `cochees` `e374e97` (v0.81), según el registro de la compilación 14 (`git log -1`). Mismo proyecto de Firebase (`redline-rush-4e410`) para registrarse y entrar desde siempre (`firebase.web.json` no ha cambiado).
- **Cómo se reprodujo (emulador Android de GitHub, Android 15, contra el Firebase de verdad, APK 1.0.14 de la Release y APK del código nuevo):** `mobile/scripts/login-e2e.mjs` + `android-login.sh`, workflow `zona-azul-login-qa.yml` en `Basketball-game`. Cuenta nueva de prueba `za-qa-…@example.com` por APK (contraseña aleatoria, enmascarada, nunca impresa). Escribe con el teclado del emulador (`adb input text`, de 3 en 3 letras; de golpe se perdían letras) y toca con toques reales.
  - **1.0.14 (ejecución 49729951637): 10/12.** Crear cuenta, cargar perfil, guardar, cerrar sesión, **volver a entrar con el mismo correo y contraseña: bien**, cerrar la app y abrir: sigue dentro, **instalación limpia y entrar (tecla Ir): bien**, contraseña mal → «Correo o contraseña incorrectos.», sin red → «No hay conexión». **Falla:** instalación limpia + Firebase Auth acepta + Firestore no contesta → sale **«Crea tu piloto»** con **«Failed to get document because the client is offline.»** (en inglés) y el formulario de perfil, como si la cuenta fuera nueva; al volver la red no se recupera solo.
  - **Conclusión:** con correo y contraseña **no se reprodujo** que Firebase rechace datos buenos: ni en la 1.0.14 ni en el código nuevo. «Correo o contraseña incorrectos» solo sale cuando Firebase Auth rechaza (`auth/invalid-credential`). Con la protección contra enumeración de correos de Firebase, eso pasa igual con: contraseña mal escrita, **correo que no tiene cuenta** (p. ej. quien jugó «sin cuenta», o pulsó Ir/ENTRAR en vez de CREAR CUENTA: la tecla Ir hace ENTRAR) y **cuenta creada con Google** (no tiene contraseña). No se puede saber cuál es sin mirar esas cuentas en la consola de Firebase (no hay acceso desde aquí).
- **Arreglo (`src/firebase-cloud.js` → `js/firebase-cloud.js`, `index.html`):**
  - Los errores se clasifican: credenciales / sin red / la nube no responde / otros. «Correo o contraseña incorrectos» **solo** para credenciales, y ahora orienta: revisa el correo, CREAR CUENTA si no tienes, «¿Olvidaste la contraseña?» (también para cuentas de Google en la app). Nada de textos técnicos en inglés: un código entre paréntesis si es algo raro.
  - Si la cuenta entra pero la partida no se puede leer y no hay copia en el móvil: «Has entrado en tu cuenta, pero no se pudo cargar tu partida… Pulsa REINTENTAR», botón **REINTENTAR** y reintento solo cada 20 s. Ya no sale «Crea tu piloto» ni el formulario de perfil (`AccountCloud.loadFailed`).
  - Casilla **«Ver contraseña»** para no teclearla mal.
  - Traducido a los 7 idiomas. No se tocaron reglas, usuarios ni contraseñas.
- **Pruebas:** `tests/login.test.cjs` (emuladores de Firebase): entrar desde otro dispositivo, contraseña mal, correo inexistente, ver contraseña, sin red y nube caída tras entrar + REINTENTAR. **Con el código de `main` falla** («Failed to get document because the client is offline.»); con el arreglo pasa. `npm test` con emuladores: 3/3.
- **Android con el arreglo:** APK del código de v0.88 en el emulador: **12/12** (ejecución 49736973894), y otra vez con `main` ya unido (49739665863): 12/12. En esas ejecuciones, el teclado del emulador a veces no escribía nada; entonces se usó el plan B (DevTools), tanto para escribir como para la tecla Intro. Queda apuntado en `typing` y en el paso.
- **Compilado: 1.0.19** (Release `redline-rush-19`, de `cochees` `cf5664e`): AAB firmado con la clave de subida (SHA-256 `9A:40:2F:30…53:54`, comprobado con `keytool`), `com.ricjuram.redlinerush`, versionCode 19. También hay una APK firmada con la misma clave (`-firmada`) y la de depuración (`-pruebas`). La prueba rápida del emulador pasó (arranque, avisos, cuenta, atrás). La 18 falló porque la prueba rápida buscaba «incorrectos» en español con el emulador en inglés; se arregló la prueba (#106) y no hubo que tocar el juego. **No se ha subido nada a Google Play.**
- **Cuenta de revisión de Google:** **no probada**. Sus credenciales no son accesibles de forma segura desde aquí (los secretos de GitHub no se pueden leer) y no se han pedido por el chat.

## v0.87 · IDIOMAS: español (España y Latinoamérica), inglés, portugués (Brasil), francés, alemán e italiano
- **Cómo:** el juego sigue escrito en español; `js/i18n.js` traduce cada texto **al pintarlo** (`G.text`, `textFit`, `outlined`, `wrap`, toasts) y los textos/atributos del HTML (cuenta, avisos), sin reescribir las pantallas. Diccionarios en `js/lang/<idioma>.js` (solo se descarga el elegido, 50–200 KB). Frases con huecos («Premio {0}»), MAYÚSCULAS, trozos separados por « · » y símbolos delante/detrás.
- **Elegir idioma:** AJUSTES › 🌐 IDIOMA (pantalla nueva `idioma`, cambia y recarga sin tocar la partida). Primera vez: el del móvil (español de otros países → Latinoamérica; gallego/catalán/euskera → España; otros → inglés). **Quien ya jugaba sigue en español** (se le guarda `rr.lang = es`). Dinero y fechas con el formato de cada país.
- **Traducciones:** 3938 textos por idioma (100 %), hechas por IA con guía y glosario (`tools/i18n/GUIA_TRADUCCION.md`); español latino solo cambia 471 textos (auto, celular, ustedes, pretérito…). Proceso en `tools/i18n/LEEME.md`. El logo ZONA AZUL, nombres, marcas inventadas y apodos no se traducen. Incluye los mensajes de error del servidor.
- **Diseño:** los textos traducidos más anchos que el español se encogen solos (hasta 72 %); botones, tarjetas del inicio y botones del garaje encogen el texto si no cabe.
- **Borrar cuenta:** vale escribir BORRAR o la palabra del idioma (DELETE, LÖSCHEN, EFFACER, APAGAR…).
- **Probado:** idioma de prueba ⟦…⟧ en las 50 pantallas (solo quedan sin traducir nombres propios, unidades y el panel de admin); capturas en en/fr/de revisadas a ojo (y arreglos de lo que se salía); detector de textos largos en de/fr/pt/it (quedan 2–12 casos pequeños con sitio); coste < 0,1 ms por fotograma; detección de idioma con 9 casos; emuladores Firebase 2/2 (la prueba fija ahora español); prueba de toques en alemán; la app Android copia `js/lang`.
- **No probado:** iPhone/Safari y móvil Android real; revisión de las traducciones por nativos (pueden tener frases raras); todas las pantallas una a una en cada idioma.

## v0.86 · ANTITRAMPAS CON LA PARTIDA REAL DE LA NUBE (servidor + mercado)
- **Servidor** (`Basketball-game/server/src/rr-cloud.js`, `redline.js`): lee `cloudSaves/{uid}` de Firestore por REST con el token de Firebase del propio jugador (no hace falta ninguna clave nueva: las reglas solo dejan leer la suya).
  - Antitrampas (`/rr/profile`): toma lo mayor entre lo declarado y lo de la nube (lectura cada 5 min como mucho).
  - Mercado: vender exige `mventa` en la nube y el coche fuera del garaje, y anuncia el coche de la nube; comprar exige `mcompra` con ese id y precio y no tener ya el coche; retirar no deja duplicar. Si Firestore no responde → 503 «inténtalo en un rato». Espera hasta 18 s a que las versiones viejas guarden.
  - `/rr/health` enseña `nube: { ok, fallos }` para ver si las lecturas funcionan en producción.
- **Juego** (`js/net.js` `G.Net.guardar`, `js/mercado.js`): antes de comprar o vender sube la partida a la nube y avisa «⏳ Guardando y comprobando en la nube…».
- **Probado:** servidor `npm test` todo en verde (Redline 16/16 con casos nuevos: sin apuntar, precio distinto, ya lo tienes, nube caída, coche inventado, saldo escondido). Lectura de Firestore contra el emulador con reglas (dueño sí, otro no, token falso no). Navegador con emuladores 2/2: al llegar la compra al servidor, la nube ya tiene la compra y el dinero restado (sin el cambio falla).
- **No probado:** contra el Firestore real (se verá en `/rr/health` cuando alguien use el online); móvil real.
- **Sigue pendiente:** economía en el servidor (AUDIT G-1). No se tocaron reglas de Firestore.

## v0.85 · FASE 1: ESTABILIDAD Y AUDITORÍA (guardado en la nube por escalones)
- **Auditoría completa:** ver `AUDIT.md` (crítico/grave/moderado/menor). Documentos nuevos: `AUDIT.md`, `TESTING.md`, `SECURITY.md`, `PERFORMANCE.md`, `ROADMAP.md`, `RELEASE_CHECKLIST.md`, `ASSETS_NEEDED.md`, `ECONOMY.md`, `CHANGELOG.md`.
- **Fallo grave arreglado:** las reglas de Firestore solo aceptan +1 M€ y +2.000 ♦ por guardado. Si se ganaba más entre dos guardados (packs grandes seguidos, venta del mercado + carrera, mucho rato sin conexión) la nube rechazaba **todos** los guardados siguientes y el progreso se quedaba solo en el móvil. Ahora `escalon()` (`src/firebase-cloud.js`) sube por escalones hasta llegar; también al elegir «seguir con la copia de este móvil». Las reglas no cambian.
- **Partida local dañada:** antes se pisaba; ahora se aparta en `rr.save.danada` (`js/save.js`).
- **Probado:** emuladores 2/2 con un paso nuevo (+2,5 M€ y +4.500 ♦ de golpe → recarga → llega todo); **sin el arreglo ese paso falla**. Prueba del mono: 452 toques, 48 pantallas, 0 errores de JS. Partida dañada en Chromium: copia guardada y arranca. Servidor (`Basketball-game/server`, `npm test`): todo en verde.
- **No probado:** iPhone/Safari (no hay WebKit aquí), móvil Android real. La app necesita compilar otra versión para llevar el arreglo (no se ha compilado ni subido nada).
- **Pendiente estructural:** economía decidida por el cliente y pago del mercado sin comprobar en el servidor (AUDIT G-1) → Fase 3.

## v0.84 · RENDIMIENTO: CALIDAD AUTOMÁTICA Y CARGA POR TURNOS
- **Calidad automática** (`js/main.js`): cada 3 s mira a cuántas imágenes por segundo va. Por debajo de 40 baja de «alta» a «ahorro» (resolución 1,5×, menos humo, sin fondo en las bandas); por debajo de 24 ya en ahorro, a «mínima» (resolución 1×). Si va sobrado (más de 57) 12 s seguidos, sube un paso. Se guarda en `localStorage['rr.q']`. No cuenta los 2 s después de cambiar de pantalla ni con la app en segundo plano. En AJUSTES pone «calidad alta/ahorro/mínima (automática)». Los clips graban a 12 o 8 fotos por segundo con calidad baja (antes 15 siempre).
- **Carga por turnos** (`G.afterLoad` en `js/ui.js`, `js/scenes.js`, `js/cars.js`): primero portada, menú, Nils, trofeos, efectos, charcos, la primera pista y tus coches; el resto de imágenes (~250) cuando eso ha cargado (evento `load`) o a los 15 s. Si algo se pide antes (`Scenes.img`, dibujar un coche), se carga en el momento.
- **Medido** (Playwright, red de 4G flojo: 1,6 Mbps y 150 ms): el fondo del menú salía a los **76 s**; ahora a los **19 s**. La portada sigue a ~17 s (antes van ~2 MB de scripts; en GitHub Pages van comprimidos y tardan menos).
- **Fluidez:** con la CPU frenada ×4 (como un Android barato) el menú, la carrera y libre iban a ~24 FPS en el sandbox; la calidad automática bajó sola a «mínima». Ojo: el sandbox no tiene tarjeta gráfica y casi todo el tiempo es pintar (sobre todo degradados); en un móvil eso lo hace la GPU, así que **no se puede medir aquí la fluidez real**: por eso se hizo automática. Probado: guardar los degradados en caché no mejora nada (el coste es pintarlos, no crearlos).
- **Probado:** el recorrido de jugador nuevo, el concesionario con los coches cargados al momento, `npm test` con emuladores (2/2), sin errores de consola. A CPU normal sube sola de «ahorro» a «alta».
- **No probado:** en un móvil real (hace falta ver en un Android barato si se nota más fluido y si la calidad baja cuando toca).
- **Compilado:** 1.0.16 (Release `redline-rush-16`, lleva v0.82 + v0.83 + v0.84), misma firma (SHA-256 `9A:40:2F:30…53:54`) y paquete. En el emulador de GitHub pasaron todos los pasos (arranque, jugar sin cuenta, entrar con correo, atrás). Las capturas no se guardaron: la cuota de artefactos de GitHub está llena (se libera sola en horas). **Pendiente:** subir la 1.0.16 a Prueba cerrada en vez de la 1.0.15 cuando Google acabe de revisar la 1.0.14.

## v0.83 · PRIMEROS 5 MINUTOS: ENTRADA DE UN JUGADOR NUEVO MÁS CLARA
- **Cómo se revisó:** un «jugador nuevo» automático (Playwright, 844×390 como un móvil en horizontal, partida vacía) entra sin cuenta, hace la carrera de Nils, vuelve al menú, recoge el premio diario y sigue la guía. Se hizo en la web y en la versión de la app (`mobile/www`, con `RR_APP`).
- **Fallo encontrado:** el objetivo 2 de la guía («Mejora tu coche») **no se completaba nunca**: miraba `up.mec`, `up.x…` pero las piezas se guardan en `up.parts` y `owned['pieza:…']` desde v0.28. Ahora cuenta las piezas (los que ya tenían piezas lo recogen solos al entrar).
- **Cambios:**
  - «Jugar sin cuenta» la primera vez va directo al menú con la bienvenida de Nils (antes pasaba por «TOCA PARA EMPEZAR», un toque de más). Quien ya jugó sigue viendo la portada.
  - Tras ganar la carrera de Nils, un solo botón grande **CONTINUAR ›** (antes REVANCHA/SALIR, que no decía qué hacer).
  - **Flechas de la guía** (`G.Guia.foco`): en la pantalla a la que te lleva cada objetivo, un aro dorado que late y una flecha señalan qué tocar (PIEZAS en el garaje, la primera pieza que te puedes comprar, CORRER contra el primer rival de la liga, ¡A RODAR! en libre).
  - El premio de cada objetivo **se recoge solo** al cumplirlo (menos en carrera/libre/moto; el de la primera carrera sigue en la tarjeta) y a los 2 s avisa «Siguiente objetivo: …».
  - El aviso «¡TALLER NILS quiere patrocinarte!» espera a que acabes la guía (salía encima del premio diario).
  - Pantalla de entrar en la app: la nota de cuentas de Google va plegada («¿Creaste tu cuenta con Google en la web? ›») y el botón «Jugar sin cuenta» sale destacado (`autofocus`).
- **Probado:** el recorrido automático de arriba en web y en modo app sin errores de consola; el objetivo 2 se completa y avisa del 3; capturas de las flechas en garaje, piezas, liga y libre; pruebas con emuladores (`npm test`: navegador y reglas) y la simulación de entrar en la app con cuenta de Google.
- **No probado:** en un móvil real; en el emulador de Android de GitHub (se probará al compilar la siguiente versión).

## v0.82 · INICIAR SESIÓN EN LA APP: CUENTAS DE GOOGLE Y PRUEBAS DE CUENTAS ARREGLADAS
- **Problema:** en la app de Android el botón de Google va escondido (Google no deja iniciar sesión dentro de un WebView). Quien creó su cuenta con «Continuar con Google» en la web no tiene contraseña: en la app solo veía «Correo o contraseña incorrectos», sin pista. También pasa si una cuenta de correo sin verificar entra luego con Google en la web: Firebase quita la contraseña (pasó probablemente con la cuenta de prueba de Google Play).
- **Arreglo:**
  - En la app sale una nota fija: «¿Creaste tu cuenta con Google en la web? En la app se entra con correo: escribe tu Gmail y pulsa «¿Olvidaste la contraseña?»…» y el error de contraseña añade «Si tu cuenta es de Google, pulsa «¿Olvidaste la contraseña?» para ponerle una». Los textos de la app ya no dicen «Entra con Google».
  - Al crear una cuenta con correo se manda el correo de verificación (`sendEmailVerification`): con el correo verificado, entrar luego con Google ya no borra la contraseña.
  - Borrar cuenta en la app con cuenta solo de Google: explica cómo hacerlo (poner contraseña o la página web) en vez de fallar con la ventana de Google.
  - Conflicto «USAR LA DE ESTE MÓVIL»: si la otra copia se acababa de guardar (la nube pide 1 s entre guardados) daba «La nube no acepta esa copia (demasiado dinero…)»; ahora reintenta una vez a los 1,3 s.
  - `auth/wrong-password` y `auth/user-not-found` dan el mismo mensaje que `auth/invalid-credential`.
- **Pruebas:** `tests/browser.test.cjs` estaba roto desde v0.74 (el botón de cuenta va escondido): ahora se abre por código. `npx firebase emulators:exec --project demo-redline-rush --only auth,firestore "npm test"` (con `CHROMIUM_PATH`) pasa entero: registro, entrar en otro dispositivo, conflicto, cerrar sesión, importar, borrar cuenta y reglas. Además, con los emuladores y la versión de la app (`mobile/www`): cuenta creada solo con Google → en la app sale la pista → «¿Olvidaste la contraseña?» → contraseña nueva → entra. En el emulador Android de GitHub, paso nuevo `device-ui.mjs login`: la app habla con Firebase de verdad (correo inexistente) y enseña la pista; captura `qa/android-login.png`.
- **No probado:** en un móvil real; el restablecimiento de contraseña de una cuenta de Google en el Firebase real (sí en el emulador).
- **Compilado:** 1.0.15 (Release `redline-rush-15`); en el emulador de GitHub pasó el paso nuevo: «Cuenta: la app habla con Firebase y explica qué hacer». **Pendiente:** subirla a Prueba cerrada cuando Google termine de revisar la 1.0.14 (o directamente si la rechaza); poner contraseña nueva a la cuenta de prueba de Play y actualizarla en «Acceso a la app».

## v0.81 · EL JUEGO PASA A LLAMARSE «ZONA AZUL» (antes Redline Rush)
- **Por qué:** ya existe otro juego de coches llamado «Redline Rush» (Dogbyte Games, App Store desde 2013). Para evitar confusión y problemas en Google Play, la dueña eligió «Zona Azul» (la zona del cuentavueltas donde se cambia de marcha). Búsqueda rápida: no salió ningún juego de carreras con ese nombre; sí una app de aparcamiento en Brasil («Estapar Zona Azul»), de otra categoría.
- **Qué cambia (solo lo que se ve):** logo de la portada y del menú («ZONA» blanco + «AZUL» #2fd6ff), pantalla de cuenta, título de la página y del manifiesto («Zona Azul: Drag Racing», corto «Zona Azul»), nombre de la app Android (`appName` → «Zona Azul»), marca de agua de la foto de carrera, tarjeta de clip para compartir, textos de compartir/retos/avisos/regalo, pegatina «marca», patrocinador propio, cartel de neón del garaje y gasolinera de conducción libre, privacidad y borrar cuenta, gráfico destacado y captura 1 de la tienda (`mobile/store/`).
- **Qué NO cambia a propósito:** paquete `com.ricjuram.redlinerush`, claves internas (`redline` en patrocinadores/cartel, caché `redline` del service worker, sala `redline` del servidor, `REDLINE_*` de pruebas), proyecto de Firebase `redline-rush-4e410`, la dirección de GitHub Pages, el grupo de Google `redline-rush-testers` y las direcciones `legendcourt.com/redline-rush/…` (privacidad y borrar cuenta, ya puestas en Play).
- **Aviso:** `js/tester.js` enseña una vez «🔵 Redline Rush ahora se llama ZONA AZUL. Tu garaje y tus coches siguen igual.» a quien ya había corrido (`save.nombreZA`).
- **Probado:** Chromium: portada, cuenta y menú con el logo nuevo; aviso que sale una vez; sin errores de consola. **No probado:** en un móvil real ni el nombre bajo el icono en Android (llega con la siguiente compilación).
- **Hecho (15-12-2026):** compilada la 1.0.14 (Release `redline-rush-14`, misma firma, nombre «Zona Azul»). El agente de ChatGPT cambió en Play Console el nombre de la ficha a «Zona Azul: Drag Racing», la descripción, el gráfico destacado y la captura 1, y subió la 1.0.14 a Prueba cerrada — Alpha: «Cambios en revisión».
- **Pendiente:** esperar la aprobación de Google; después, lanzar el anuncio de TikTok (vídeo «Zona Azul») con destino legendcourt.com/#apuntate.

## v0.80 · REGALO DE TESTER (solo en la app de Android)
- **Qué:** `js/tester.js`. La primera vez que entras al menú en la app (tras la primera carrera, y cuando no hay otra ventana encima como el premio diario o los avisos) sale **🎁 REGALO DE TESTER**: un **Shogun Kiba 180 «edición tester»** (blanco perla, llantas doradas, kit drift, neón rosa, círculo rojo), **+50 ♦** y **+20.000 €**. Todo es del juego (virtual). Una vez por partida (`save.testerPack`). Si ya tenías el Kiba 180, te damos su valor en dinero.
- **Por qué:** la persona dueña quiere que los testers reciban algo al apuntarse y jugar, y anunciarlo en TikTok.
- **Dónde sale:** solo si existe `window.RRNative` (la app). En la web no sale; para probarlo en el navegador: `index.html?tester=1`.
- **Apagarlo** cuando la app salga para todo el mundo: `ACTIVO = false` en `js/tester.js` (si no, lo recibiría todo el que la instale).
- **Probado** en navegador (Playwright, con `?tester=1`): sale después del premio diario, al recogerlo suma 50 ♦ y 20.000 €, el Kiba 180 aparece en el garaje (2/67 coches), el aviso verde sale, y tras recargar sigue recogido y no vuelve a salir. Sin `?tester=1` no sale. Sin errores en la consola.
- **No probado:** en un Android real. **Pendiente:** compilar la versión 1.0.11 y subirla a la prueba cerrada; hasta entonces los testers con la 1.0.10 no lo tienen.

## v0.79c · FOTO FINISH: YA NO DICE «PIERDES» CUANDO GANAS
- **Fallo**: en el foto finish se comparaba solo el tiempo desde que sale cada coche (ET), sin la reacción. Si el rival tenía mejor ET pero peor reacción, el letrero decía «PIERDES POR 0,002 s» y luego el resultado ponía «¡GANASTE!».
- **Arreglo** (`js/race.js`, dibujo del foto finish): compara tiempo total = reacción + ET, igual que el resultado (`finish()`).
- **Cómo se vio y se probó**: grabando el vídeo de TikTok de coches (Familiar contra Kiba 180 en Bulevar Neón, gana por 0,006 s). Antes: «PIERDES POR 0.002 s!» + «¡GANASTE!». Después: «¡GANAS POR 0.006 s!». Probado en navegador (Playwright); no probado en móvil.

## v0.79b · APP DE ANDROID: AVISOS (NOTIFICACIONES), VIBRACIÓN Y NUEVA VERSIÓN CON TODO LO DE MOTOS
Petición: «haz el AAB y la APK con todo lo nuevo de las motos, bien currada y con permisos para mandar notificaciones y demás».
- **Avisos locales** (`@capacitor/local-notifications` 8.3.1): los programa el propio móvil, sin servidor ni datos. Ids fijos 7901–7903; al salir del juego se borran y se vuelven a poner (`G.Avisos.plan()` en `js/avisos.js`; puente `RRNative.notif` en `mobile/scripts/native-runtime.js`):
  - **premio diario** (calendario de 7 días): mañana a las 11:07 con el premio que toca («Día 7: +25 ♦ + 15.000 €»); si ayer entraste y hoy no, a las 19:03 «si no entras hoy, vuelves al día 1»;
  - **retos** si no vuelves: a los 2 días la banda del 4 contra 4 que te toca (o tu próximo rival) y a los 5 días «tu moto te echa de menos».
  - Canal «Avisos del juego», icono pequeño propio (`ic_stat_rr`, la silueta del coche) en naranja.
  - **Permiso**: no se pide al abrir. Tras 2 carreras, al volver al menú, sale el cartel «¿TE AVISAMOS?» (AHORA NO / SÍ, AVÍSAME); solo con SÍ aparece la pregunta de Android. Espera si hay otra ventana encima (bienvenida, premio diario). Interruptor 🔔 AVISOS en AJUSTES (solo en la app).
  - **Sin alarma exacta**: el plugin trae `SCHEDULE_EXACT_ALARM` y, con avisos exactos, abre la pantalla «Alarmas y recordatorios». Se quita del manifiesto (`tools:node="remove"`) y cada aviso va con `isExactNotification: false` (llega con unos minutos de margen). Google Play solo deja la alarma exacta a despertadores y calendarios.
- **Vibración**: permiso `VIBRATE` (sin él, `navigator.vibrate` no hace nada dentro de la app).
- Permisos finales: internet, estado de la red, notificaciones, vibración, y del plugin: arranque (reprogramar tras reiniciar) y bloqueo de activación. `check-android.mjs` lo comprueba y falla si aparece la alarma exacta.
- Prueba del emulador (GitHub): además de lo de antes, da el permiso con `pm grant`, programa los 3 avisos, comprueba que están pendientes, muestra uno y hace captura de la barra (`qa/android-avisos.png`).
- Privacidad (`privacidad.html`) y notas de versión de Play (`mobile/GOOGLE_PLAY.md`) actualizadas.
- **Compilada** en GitHub (Legend Court, ejecución 10): Release `redline-rush-10` con el `.aab` y la `.apk` de pruebas. Firmada con la misma clave que la 9 (mismo SHA-256 del certificado). El emulador pasó lo de los avisos.
- **Subida a Play** (14-12-2026, la hizo ChatGPT en modo agente): Prueba cerrada — Alpha, 1.0.10 (código 10), en revisión. Play avisa de que no hay «archivo de desofuscación»: es normal (la app no usa R8/ProGuard) y no bloquea. Ojo: el navegador del agente guardó el `.aab` sin extensión y Play dijo «Sube un app bundle válido»; con el enlace directo y el nombre `redline-rush-10.aab` entró bien.
- Probado aquí: `npm test`, `npm run android` (manifiesto y comprobación de permisos), y en el navegador con el puente simulado: cartel, permiso, los 3 avisos con sus textos y horas, botón de Ajustes, y que el cartel no tapa la bienvenida ni el premio diario. La compilación y el emulador se prueban en GitHub Actions. **No probado en un móvil real.**

## v0.79 · CHISPAS A MATRÍCULA, CARRERA 4 CONTRA 4 Y SONIDOS NUEVOS
Petición: «que cuando roce matrícula salgan chispas de la moto y de todo, cosas más guapas para las motos, carrera 4 vs 4, más sonidos y más cosas».
- **A matrícula**: cada moto lleva ahora su **matrícula colgando** del colín (tabla `PLACA` en `js/motos.js`: punto del colín, borde de abajo de la placa y ángulo al que toca el suelo, medidos con las imágenes: entre 56° y 76°). En un caballito muy alto la placa **toca el asfalto y hace de tope**: la moto se queda ahí, saltan **chispas** (y un brillo naranja en la placa), suena un **raspado** en bucle y un **golpe de chapa** al tocar. Si llegas con mucha fuerza, te pasas igual y te caes.
  - Puntos: en Caballitos los metros a matrícula **cuentan doble**; en Saltos suman al combo; en la ciudad pagan (hasta 90 €). Aviso «¡A MATRÍCULA!» y récord `best.placa`.
  - **Chispas también al caer**: la moto que se arrastra por el suelo tras una caída suelta chispas y suena el raspado.
  - **Estilos de matrícula** en el Taller › Extras: Blanca, Negra, Carbono, Neón, Oro (80–400 €). La de serie es amarilla.
- **4 CONTRA 4** (nuevo en el menú de motos): tú y tu peña (Toni, Rocío y Bubu, en azul) contra 4 de otra banda, **¼ de milla** en la recta. Puntos por puesto 10-8-6-5-4-3-2-1 (suman 39: con todos en meta no hay empate); gana el equipo que sume más. 6 bandas cada vez más duras (600–4.000 €; revancha 30 %; +100 € si llegas 1º tú).
  - Las 8 motos van en 8 carriles con perspectiva (las de atrás más pequeñas y desplazadas), cada una con su nombre y el color de su equipo. Barra con las 8 motos y los puntos de cada equipo en vivo, tu puesto, aviso al adelantar y cuando un compañero llega.
  - Tus compañeros llevan las mismas mejoras que la banda: **tu puesto es el que decide**. Con una moto de serie salen carreras ajustadas (probado: 22-17 ganando y 18-21 perdiendo).
  - Suenan las 2 motos más cercanas además de la tuya; **bocinas** de la banda en la salida y al ganar.
- **Sonidos nuevos** (síntesis propia, `tools/sonidos_sinte.py`): raspado, chapa, bocinas (motos) y para todo el juego: **toque** de botón en los menús, **whoosh** al cambiar de pantalla y **caja registradora** al gastar dinero.
- Menú de motos: los 6 botones más compactos para que quepa el nuevo modo.
- Probado (Playwright, 844×390): caballito a matrícula con la Neos y la Zip (tope estable, chispas, sin caídas), dibujo de las 20 motos con los 6 estilos, 4 contra 4 completo con la Furia GP al máximo (llega 1º), con la Zip y la Neos de serie, pantalla de bandas y resultados; prueba de todos los modos con 4 motos (incluido el 4 contra 4) y de las 49 pantallas con toques al azar: sin errores. **No escuchado** (aquí no hay altavoces: se revisaron los espectrogramas) y **no probado en móvil real**; la app Android necesita compilar otra versión.

## v0.78 · LAS LUCES YA NO SE PINTAN, FAROS Y LUZ DE FRENO, Y SONIDOS NUEVOS
Petición: «a veces con la pintura cambias los faros (donde va la luz); mejora todo, arregla bugs y más sonidos guapos».
- **Luces fuera de la pintura** (`tools/pintura.py`, función `lamps`): al pintar se teñían intermitentes naranjas, pilotos rojos y faros blancos (Neos, Ark, Booster, Furia GP, Bala 50, Zip…). Ahora se buscan las luces: zonas pequeñas que el contorno negro separa y que son naranjas (intermitente), rojas en la cola (piloto) o claras delante (faro), y además, píxel a píxel, manchas naranjas pequeñas y manchas blancas pequeñas delante (solo en scooters; en las de marchas el dorsal blanco es chapa). Se quitan de las dos pinturas y quedan marcadas con B = 64 en la máscara.
  - De paso: ya no se pintan las piezas finas de metal del motor (las piezas claras con huecos), ni la tapa del variador y la horquilla de la Neos negra y la Booster.
- **Luz de freno**: al frenar (⬇ sin gas) el piloto trasero se enciende con un halo rojo. **Faro de noche**: en la ciudad la moto alumbra la carretera con un haz. Las dos salen de las luces de la máscara (`brakeLamp` en `js/motos.js`); la Bala 50 de calle (sr50) no tiene piloto detectado y no brilla.
- **Sonidos nuevos** (síntesis propia, `tools/sonidos_sinte.py`, sin licencias de terceros):
  - **viento** en bucle que sube y se vuelve más agudo con la velocidad (a 160 km/h se nota; un poco más en el aire);
  - **carraca neumática** al montar piezas de motor (escape, carburador, variador, cilindro, encendido, carenado);
  - **spray** al pintar (principal, secundario, acabado, llantas, color del vinilo) y **pegatina** al poner un vinilo;
  - **intermitente** (tic-tac) al cambiar de carril en la ciudad;
  - el motor con **cilindro de 70/86 cc suena más rasposo y fuerte** (rama saturada y realzada en medios mezclada según los cc).
- **Fallos**: prueba automática de todos los modos de moto (arrancón, caballitos, 3 circuitos de saltos, ciudad) con 4 motos y teclas al azar, y de las 48 pantallas del juego con toques al azar: sin errores del juego.
- Probado (Playwright): hojas ampliadas de faros y pilotos de las 20 motos pintadas en verde/magenta, luz de freno de todas, faro en la ciudad con 2 motos, carga de los 5 sonidos y que el audio sigue funcionando sin errores. **No escuchado** (aquí no hay altavoces: se revisaron los espectrogramas) y **no probado en móvil real**; la app Android necesita compilar otra versión.

## v0.77 · CILINDROS DE 70 Y 86 CC (HASTA 160 KM/H), ESCAPES DE MARCHAS DE ANTES Y PINTURA DE SCOOTERS
Petición de un probador: «más mejoras para que lleguen a 160, cilindros de 70 y 86 cc; los escapes de marchas estaban bien, en scooter quedaban raros; algunas scooters no dejan cambiar la pintura».
- **3 mejoras nuevas en el taller** (`UPS` en `js/motos.js`): **Kit de cilindro** (50 de serie → 70 cc → 86 cc → 86 cc carreras; potencia ×1,55 / ×2,3 / ×2,72 y se calienta más: `sp.heat = 1 + 0,18·nivel`), **Encendido de carreras** (+6 % por nivel, 2 niveles) y **Carenado y postura** (−9 % de resistencia al aire por nivel, 2 niveles). Precios con `upPrice` (kit de la Furia GP: 1.270 / 2.540 / 3.810 €).
  - Punta con todo: Furia GP **160 km/h**, Bala 50 157, Aerox-tipo 138, la más lenta 119 (antes 102 como mucho).
  - La lista del taller ahora son 8 filas compactas (34 px) con el cilindro resaltado; la ficha dice los cc. La barra «Punta» va de 50 a 160 km/h.
  - Rivales: Mamen lleva 70 cc y Rayo 70 cc + encendido (si no, con el 86 cc se ganaba sin despeinarse).
- **Escapes**: las motos de **marchas vuelven a llevar los escapes de antes** (recortados del atlas anterior y guardados en `tools/escapes_marchas/`; `tools/motopiezas_unir.py` los usa tal cual). Los de scooter siguen siendo los nuevos de v0.76.
- **Pintura**: la Neos (versión negra, `neos2`) y la Booster tenían la chapa negra y la máscara casi no marcaba pintura → no cambiaba de color. `tools/pintura.py` ahora detecta chapa oscura en esas dos (sin tocar ruedas, asiento ni motor) y `painted()` aclara el color base cuando la chapa es negra.
- Probado (Playwright, 844×390): compra por toques de cilindro ×3, encendido ×2 y carenado ×2 (−11.860 €), arrancón contra Rayo con la Furia GP al máximo (gana, 126 km/h al final) y de serie (pierde), 30 s por la ciudad a fondo: sin errores. Pintura roja/azul/verde/rosa en neos2 y booster: cambia. **No probado en móvil real**; la app Android necesita compilar otra versión para tenerlo.

## v0.76 · ESCAPES DE MOTO CON FORMA DE VERDAD Y VINILOS BONITOS
- **Escapes nuevos** (Blender, `tools/blender/motopiezas.py escapes`): antes eran tramos rectos unidos en ángulo («como doblados»). Ahora cada uno es **un solo tubo continuo** cuyo grosor cambia poco a poco: codo que baja desde la brida, cono que se abre, panza, contracono, cordones de soldadura y acero con el codo dorado/azulado por el calor.
  - Scooter (como la foto de referencia): **curva en «U» por detrás** que sube y vuelve, **silencioso encima de la panza**, abrazaderas, pletina al chasis y puente panza-silencioso.
  - Marchas: panza bajo el motor y silencioso subiendo hacia atrás bajo el colín.
  - 6 modelos con **nombres inventados** (antes llevaban nombres de marcas reales): Avispa R (aluminio rojo), Halcón Z (negro), Tifón Corsa (cerámica + carbono), Mamba X (cromo), Lince Extra (titanio quemado), Trueno R/T (dorado). Los guardados siguen valiendo (se guarda el número 1-6).
  - `tools/motopiezas_unir.py` ya solo rehace las ruedas si hay renders de ruedas.
- **Vinilos rehechos**: antes se pintaban en un recuadro de toda la moto y casi todo quedaba debajo del piloto (o blanco sobre blanco). Ahora:
  - se buscan las **zonas de chapa que se ven** (colín y frontal) y cada diseño se dibuja en las dos;
  - van en la pintura principal **y en los paneles grandes del segundo color** (los faros y piezas pequeñas no);
  - **contorno oscuro de pegatina** y un segundo color que contrasta; se pintan encima del acabado (no los cambia el camaleón);
  - color **AUTO** (por defecto): elige uno que contraste con la chapa;
  - 14 diseños: Rayas GP, Llamas (con núcleo amarillo), Bandera, Rayo (doble), Tribal, Dorsal 49, Camuflaje digital, Trama, Degradado y 5 nuevos: **Tiburón** (boca con dientes y ojo), **Flechas**, **Salpicadura**, **Panal** y **Ola**.
- **Fallo arreglado**: la moto pintada (pintura, vinilo, acabado…) no se guardaba en caché y se recalculaba píxel a píxel en **cada fotograma**. Ahora se calcula una vez (0,04 ms por moto dibujada).
- **Probado** en Playwright: hoja de 15 motos con todos los vinilos y 9 con los escapes nuevos; en el Taller (844×390) se compra «Rayo» tocando el botón (−300 €), se cambia su color y se pone el escape Avispa R, sin errores. **No probado** en móvil real. En las motos de campo (poca chapa) los vinilos se ven menos.

## v0.75b · AVISOS DE LA MOTO SIN PISARSE
- Los avisos grandes de la moto (¡PATADA!, ¡ENTREGADA!, ¡STOPPIE!, −2 PUNTOS…) se montaban unos encima de otros (sobre todo los subtítulos). Ahora el más nuevo va arriba y grande, los anteriores debajo, más pequeños y con hueco para su subtítulo; en ciudad se ven como mucho 2 a la vez.
- El mismo aviso seguido ya no se repite tres veces: se renueva con «×2», «×3» (p. ej. las patadas).
- «¡⬇ EMBRAGUE!», «MOTOR APAGADO/GRIPADO» y la pista de la patada suben (y 146-164) para no chocar con los avisos de la ciudad (desde y 206).
- **Probado** en Playwright grabando 10 escenas del barrio (patada, palomas, abuela, perro, vecino, gripaje, aceite, entrega, policía, lluvia) sin errores y revisando los fotogramas: ya no se pisan. **No probado** en móvil real.

## v0.75 · SONIDOS NUEVOS EN LAS MOTOS (CC0)
- 12 sonidos nuevos en `assets/sonidos/motos/` (de opengameart.org, todos CC0; lista con enlaces en `assets/sonidos/motos/CREDITOS.md`):
  - **patada** al arrancar a patadas, **gripa** (golpe metálico) al griparse, **bache** al pisar un bache (más fuerte cuanto más rápido);
  - **perro**: ladra al empezar a perseguirte y sigue ladrando (más flojo cuanto más lejos); «boing» cuando te muerde;
  - **palomas**: aleteo al salir volando y «plof» con el regalito; **agua** con el vecino regando; frenazo + «boing» con la abuela;
  - **propina**: monedas si te dan propina; trombón triste si la pizza llega hecha tortilla o el carnet llega a cero;
  - **ciudad**: ruido de tráfico de fondo en bucle mientras vas por la ciudad (más bajo con lluvia);
  - **truenos** con lluvia: cada 18-43 s un relámpago (dos destellos en pantalla) y el trueno un poco después.
- No se usa ningún sonido CC-BY ni de juegos o películas. Los coches ya tenían sus 35 efectos y 30 motores propios: no se tocan.
- **Probado** en Playwright: los 12 archivos se descargan y se decodifican (duraciones correctas), la ciudad con lluvia lanza el relámpago, y la prueba de palomas/abuela/perro/vecino sigue sin errores.
- **Arreglo de la app:** la prueba del emulador de Android tocaba el primer `<canvas>` de la página, que tras la v0.74 era el fondo de las bandas (`#amb`). Ahora `#amb` va después de `#game` y la prueba usa `#game`.
- **No probado:** cómo suenan de verdad (no se ha escuchado nada, solo se ha medido el volumen) ni en un móvil real.

## v0.74 · INICIO NUEVO PARA CADA MÓVIL + ARREGLOS
- **Inicio rehecho** (`S.home` en `js/screens.js`):
  - logo más pequeño; RUMORES/DISTRITOS/CLUB/OBRA justo debajo; tarjeta de objetivo más arriba; ficha del coche más compacta;
  - a la derecha, HISTORIA y una rejilla 2 × 3 de casillas más altas (LIGA, RÁPIDA, LIBRE, EVENTOS, ONLINE y 🏍 MOTOS, que antes flotaba suelto);
  - **barra de abajo** con 7 botones grandes para el pulgar: COCHES, TALLER, MI GARAJE, METAS (punto rojo si hay premios), 👤 CUENTA (abre el mismo diálogo de la cuenta y enseña su estado), AJUSTES (o TUTORIAL al principio) y 💬 DISCORD.
- **La barra flotante de la cuenta tapaba botones en todas las pantallas**: el CSS `display:flex` anulaba el atributo `hidden`. Ahora solo sale en AJUSTES (`#cloud-tools[hidden]{display:none}`).
- **Bandas laterales** (móviles alargados 20:9, o tabletas): en vez de negro, los colores de la pantalla difuminados (`#amb`, 16 × 9 px estirado, se refresca cada 10 fotogramas; apagado en modo ahorro). En carrera, libre y motos, un toque en la banda cuenta como el pedal o botón del borde.
- **Arreglos** (de la revisión de fallos):
  - resultados de carrera: SALIR ya no se pulsa sin querer bajo el resumen; con 3-4 bonus ya no se montan con el XP; 0-100 del fantasma sale «—» si no hay dato; trofeos más pequeños;
  - premio diario, misiones diarias, tienda y segunda mano cambian de día a la hora **local** del móvil (antes UTC: en España a la 1-2 de la noche);
  - SEGUNDA MANO: «🌐 JUGADORES» ya no tapa el dinero; TALLER: el precio en diamantes ya no tapa el nombre de las opciones bloqueadas; títulos de EVENTOS y nombres de KIT se encogen si no caben (`G.textFit`);
  - la música del menú no sonaba al primer toque (el código estaba dentro de un comentario);
  - al salir de la app (bloquear, cambiar de app) se calla el sonido y se sueltan los pedales; `releaseAll` también suelta el two-step y el burnout;
  - resolución máxima ×2 (antes ×3: más calor y batería sin verse mejor).
- **Probado** en Playwright: inicio a 844×390, 915×412 y 1024×768 (sin errores en consola); calendario diario encima del inicio; toque en la banda derecha en el semáforo = acelerador (pre-carga); AJUSTES con la barra de cuenta y SEGUNDA MANO, EVENTOS y TALLER sin ella.
- **No probado:** en un móvil real (sobre todo el botón CUENTA, el de DISCORD dentro de la app de Android y el difuminado de las bandas en un móvil lento).

## v0.73 · TUNEO DE MOTOS: ACABADOS, PEGATINAS, LLANTAS QUE BRILLAN, LETRAS, MASCOTAS Y CLÁXONES DE BROMA
- **Taller → ESTILO**: ahora 10 pestañas en dos filas (antes 8). Nuevas:
  - **ACABADO**: la pintura principal en mate (300 €), metalizado con purpurina (400 €), perlado (500 €) o camaleón (900 €, el tono cambia a lo largo de la moto). Se aplica también a la pintura de serie.
  - **Pegatinas** (60-120 €): rayo, fuego, #49, 2T POWER, ojos, calavera, estrella y pizza, en el centro, delante o atrás. Se recortan a la pintura principal (no salen por fuera).
  - **EXTRAS**: llantas que brillan del color que quieras (220 €), letras blancas o doradas en los neumáticos (giran con la rueda) y **mascota** detrás de ti: perro (saca la lengua y mueve el rabo), gato o loro.
- **Cláxones**: además de los 3 de antes, patito, camión, tren, barco y fanfarria (los sonidos de las bocinas de los coches).
- Todo se dibuja una vez y se guarda en caché (`painted`), así que no cuesta más al jugar. La antitrampas (`sanStyle`) solo deja valores de las listas.
- **Probado** en Playwright, sin errores: taller con metalizado + calavera, camaleón + 2T POWER, mate + #49, perlado + llantas que brillan + letras + perro, pestaña de cláxones, y en la ciudad con loro, letras doradas y llantas rosas.
- **No probado:** en un móvil real (sobre todo el rendimiento al pintar la moto la primera vez) ni el sonido de los cláxones nuevos.

## v0.72 · EL BARRIO: PALOMAS, LA ABUELA, EL PERRO, EL VECINO, REPARTO DE PIZZAS, CARNET POR PUNTOS Y PACO
- **Personajes del barrio** en la ciudad (1-3 por calle, al azar; `funEvents`, `funStep`, `drawFun` en `js/motos.js`):
  - **palomas** en un carril: al pasar salen volando («¡PALOMAZO!»); a veces te dejan un «regalito» en la visera (mancha blanca 4 s);
  - **una abuela con el carrito** cruza la calle despacio: si vas por su carril, frenazo en seco, levanta el bastón («¡GAMBERRO! ¡Se lo digo a tu madre!») y −2 puntos del carnet; si pasas cerca y rápido, te riñe;
  - **el perro del vecino** te persigue si pasas despacio (ladra «¡GUAU!»); si te alcanza, te muerde el pantalón; si te escapas, +10 €;
  - **el vecino regando** desde el balcón: te empapa (gotas en la pantalla) y enfría el motor.
- **🍕 REPARTO** (botón en la ciudad): pedido de un cliente con nombre gracioso a otra calle (marcado en el mapa con 🍕 y con GPS). Hay tiempo límite; la pizza se estropea con caídas (−35 %), baches, saltos, stoppies y caballitos. Al llegar, para junto a la puerta: cobras según el estado de la pizza, más propina si llegas rápido y entera, con frase del cliente («Esto parece una tortilla»). Caja roja de reparto en la moto.
- **Carnet por puntos** (12): −4 si te pilla la policía, −2 por la abuela. Recuperas 1 al día. A cero: depósito y curso (−300 €) y vuelves con 6. Se ve en la ciudad (🪪). Guardado en `moto.pts` y `moto.ptsDay` (antitrampas: 0-12).
- **Daños y Paco el mecánico** (taller → pestaña 🧰 PACO, antes CARBURAR): cada caída suma daños (7-12 %); cada 1 % quita 0,12 % de potencia. Paco la repara por dinero y suelta frases según cómo esté la moto o el chiclé. Guardado en `own[id].dmg` (0-100).
- **Misiones de moto** en METAS (salen mezcladas con las de coches): stoppies, metros de caballito, pizzas, adelantamientos por los pelos, despistar a la policía y palomas (`js/metas.js`).
- **Probado** en Playwright, sin errores: palomas (vuelan y avisa), abuela (te riñe al pasar cerca), perro (te persigue y muerde), vecino (enfría el motor), pedido de pizza (sale en el mapa, panel y caja en la moto), pestaña de Paco con daños, pantalla de METAS.
- **No probado:** la entrega completa de una pizza de punta a punta por las calles (solo la lógica de llegada), el atropello de la abuela de frente y el carnet a cero; en un móvil real.

## v0.71 · MOTOS MÁS REALES: TEMPERATURA, GRIPAJE, CHICLÉ, PATADAS, BURNOUT, STOPPIE, BACHES Y ACEITE
- **Temperatura del motor** (termómetro junto a las revoluciones): sube con el motor muy arriba y gas (sobre todo en el corte), la enfría el aire (cuanto más rápido, más). Con calor sube antes.
- **Gripaje:** con el motor al rojo y gas, se clava el pistón: «¡SE GRIPA!». Tienes medio segundo para apretar ⬇ (embrague). Si llegas, se para el motor; si no, al suelo (en el arrancón, pierdes). Una moto gripada hay que arrancarla otra vez.
- **Arranque a patadas:** en caballitos, saltos y al entrar a la ciudad parado, el motor empieza apagado: cada toque de GAS es una patada (botón 🦵 PATADA). La 4.ª siempre arranca. En frío cuesta más (salvo con chiclé rico) y con el motor caliente también. Si vas rodando a más de 15 km/h arranca en marcha. Frases de humor al fallar. El reloj del modo no corre hasta que arranca.
- **Chiclé del carburador** (taller → pestaña nueva ⚙️ CARBURAR, gratis): de 60 a 90. Cada carburador tiene su chiclé bueno (66, 72, 78, 84). Pobre = algo más de potencia pero más calor; rico = menos potencia, más humo, motor fresco. Se lee la **bujía** (blanca, gris, marrón, oscura, negra). Se guarda en `own[id].ch` y la antitrampas lo limita a 60-90.
- **Burnout:** parado, ⬇ + GAS: la rueda patina, echa humo y se calienta (hasta +12 % de agarre). En el arrancón se puede hacer en la línea sin salida nula; se sale soltando ⬇ («¡SALIDA CON LA RUEDA CALIENTE!»). En los saltos da puntos; en la ciudad, delante de la policía, te persigue.
- **Stoppie:** frenando fuerte (⬇ sin gas) a más de unos 30 km/h se levanta la rueda de atrás (la moto gira sobre la delantera). Suelta ⬇ para bajarla; si pasa de unos 57°, sales por encima del manillar. Da dinero en la ciudad (4 €/m, máx. 60) y puntos en los saltos.
- **Tiempo:** el mismo de los coches (`G.Clima`). Con lluvia se ve llover, la rueda salpica y hay 14 % menos agarre.
- **Baches y manchas de aceite** en la ciudad (una cada ~55 m, en un carril). El bache te sacuda y frena un poco (con caballito la delantera lo salta: +15 €; a más de 65 km/h con poca suspensión te puede tirar). El aceite quita agarre un segundo: si no sueltas el gas, al suelo.
- **Fallos arreglados** (de la revisión automática):
  - el arrancón de motos no acababa nunca si no pulsabas GAS (ahora «NO SALISTE» a los 3 s de llegar el rival);
  - el cartel de ayuda tapaba el semáforo del arrancón (ahora el aviso va más abajo);
  - «SIGUIENTE ›» tras un arrancón de la ciudad perdía la vuelta a la ciudad;
  - salir de la ciudad con ‹ durante una persecución libraba de la multa.
- **Probado** en Playwright, sin errores: patadas (arranca), burnout 8 s (rueda 100 %, motor 0,68), stoppie (sube y baja), gripaje sin embrague (se para el motor), arrancón con burnout y salida (gana), arrancón sin tocar nada (acaba), bache y aceite (caída si no sueltas gas), pestaña CARBURAR con chiclé 60 (bujía blanca).
- **No probado:** en un móvil real; el equilibrio (si gripa demasiado o demasiado poco) con jugadores de verdad.

## v0.70 · CLIPS PARA TIKTOK, RETOS CON ENLACE Y BOTÓN DE DISCORD
- **🎬 Clip** (`js/share.js`, `G.Clip`):
  - mientras juegas (carrera, ciudad y motos) se guardan los últimos 15 s: fotos JPEG pequeñas (768×432) a 15 por segundo y el sonido del juego (copia de `Snd.master` en un anillo);
  - al pulsar 🎬 (arriba a la derecha en las motos; en el resultado de las carreras) se monta un vídeo vertical 720×1280: logo REDLINE RUSH, la última hazaña («¡SIN MANOS!», «¡GANADA! 9,840 s»), la partida en grande y «JUEGA GRATIS · Busca Redline Rush»;
  - se comparte con las apps del móvil (TikTok, WhatsApp, galería…). En el ordenador se descarga. Formato: MP4 si el móvil lo graba, si no WebM;
  - en Ajustes: «🎬 CLIPS: SÍ/NO» (con NO no se graba nada).
- **🔗 Retar con enlace:** en el resultado de un ¼ de milla. Tu carrera (coche, aspecto, mejoras, reacción y recorrido en centímetros, comprimido) va en el enlace (`#reto=...`, unos 900 caracteres). Quien lo abre, al llegar al menú ve «X te reta» y corre contra tu fantasma sin necesitar cuenta; luego puede devolverte el reto. Los datos del enlace se limpian (coche que exista, mejoras de 0 a 10, textos cortos, recorrido limitado). No da dinero.
- **💬 Discord:** botón en Ajustes (y en el menú nuevo). Abre `api.legendcourt.com/rr/discord`, que redirige a la invitación permanente que crea el bot (cambio en el repositorio de Legend Court).
- **App de Android:** `@capacitor/share`, `@capacitor/filesystem` y `@capacitor/browser` (sin permisos nuevos). `window.RRNative` en `mobile/scripts/native-runtime.js`: compartir archivos y textos, y abrir webs fuera de la app.
- **Probado** en Playwright, sin errores:
  - 5 s en la ciudad en moto y el botón 🎬: se descarga un vídeo de 720×1280 con sonido (5,2 s);
  - el enlace del reto se crea (943 caracteres), se abre en otra pestaña, sale la pantalla del reto y ACEPTAR lleva a la presentación de la carrera;
  - `mobile` `npm test`.
- **No probado:** compartir de verdad en un móvil (la hoja de compartir de Android e iPhone), si TikTok acepta el WebM de algunos móviles, el reto completo hasta el final y el botón de Discord en producción.

## v0.69 · MOTOS CON MARCAS Y MODELOS INVENTADOS
- **Qué:** las 17 motos ya no llevan nombres reales. Marcas: Kanzaki, Mobix, Ponzio, Zenda, Darro, Ribalta, Escorpa, Lírica, Fausto y Corsario. Modelos: Pipo, Nube, Búfalo, Arpa, Chispa RR, Rayo X, Saeta 50, Galgo, Aeris, Ruta SM, Montaraz, Dardo SM, Ruta X, Cabra RR, Dardo EN, Bala 50 y Furia GP.
- **Por qué:** Google Play puede rechazar una app que use marcas registradas sin permiso (lo mismo que se hizo con los coches en v0.47).
- **Cómo:** solo cambian los textos de `MARCAS` y de `MOTOS` en `js/motos.js`. Las claves internas (`zip`, `gpr`…) siguen igual, así que las partidas guardadas, las imágenes y la nube no cambian. También el regalo de bienvenida y el consejo de los saltos.
- **Dibujos:** revisados los 21; no llevan logotipos ni letras.
- **Probado:** en Playwright, garaje de motos y taller sin errores; los 17 nombres salen bien. **No probado:** en un móvil real.

## v0.68 · CIUDAD DE 4 CARRILES, CASCO A TU GUSTO, NEÓN Y TRUCOS SIN MANOS
- **Ciudad con 4 carriles en tu sentido** (`js/motos.js`):
  - los coches van hacia delante como tú: más deprisa por los de arriba y más despacio por el de abajo;
  - cambias de carril con ▲ ▼ (botones a la derecha) o con las teclas R y F;
  - cada carril tiene su altura y su tamaño en pantalla (`LG`, `LSC`), y se dibuja de atrás adelante;
  - los coches siguen al de delante, frenan con las luces de freno y cambian de carril con el intermitente. Si les cierras el paso, te pitan;
  - si alcanzas a uno en tu carril, chocas (a más de 16 km/h de diferencia te caes; si no, frenas detrás de él). Si te metes en un carril donde hay un coche al lado, también te caes;
  - **por los pelos:** adelantar rozando el carril de al lado da dinero en racha (x1 a x5, el doble haciendo el caballito). Se cobra si pasan 3,5 s sin otro; si te caes, la pierdes;
  - **rebufo:** detrás de un coche hay un 40 % menos de aire y corres más;
  - flechas en el borde con los metros hasta el coche que viene en cada carril (rojas si vas a alcanzarlo en el tuyo);
  - en la ciudad la cámara se adelanta más para ver lo que viene;
  - la patrulla busca tu carril, pero el tráfico la frena: zigzaguear la despista;
  - los badenes cruzan toda la calle; las rampas y las olas se ven en tu carril. Las señales y las patrullas aparcadas están en la acera de arriba.
- **Casco** (Taller → ESTILO → CASCO, con 4 apartados):
  - COLOR: el casco y el segundo color;
  - DISEÑO: liso, llamas, cuadros, estrellas, rayo, carbono, camuflaje o arcoíris;
  - VISERA: espejo oro, plata o azul, roja, verde ácido o tornasol;
  - ADORNO: cresta punk, orejas de gato, cuernos, alerón o antena.
  - `piloto.png` lleva ahora margen en cada casilla para que quepan los adornos, y `MOTOPILOTO` guarda el círculo del casco de cada postura (`tools/piloto.py`). El diseño se pinta solo donde la máscara dice que hay casco. La visera es lo oscuro de delante del casco que no es carcasa.
- **Pestaña NEÓN·HUMO:**
  - neón de bajos de color, que brilla bajo la moto;
  - humo de colores en el escape y en la rueda;
  - petardeo: llamas y estallidos al soltar el gas con el motor arriba.
- **Saltos y física:**
  - **impulso:** pulsar ⤴ justo al final de la rampa te eleva más (+200);
  - **SIN MANOS:** mantén 🙌 (o Q) en el aire. Puntúa mientras lo aguantas, dobla los mortales y te deja sin poder girar. Si caes sin soltarlo, te caes;
  - aterrizaje en la bajada de la mesa: +400;
  - un instante a cámara lenta en lo más alto de los saltos grandes;
  - la suspensión es un muelle con amortiguador: se hunde al caer, rebota y se estira.
- **Probado** en Playwright, sin errores:
  - la ciudad con un robot que cambia de carril: adelanta por los pelos y cobra la racha, choca contra un coche y vuelve, la patrulla cambia de carril y los botones ▲ ▼ funcionan;
  - las pestañas nuevas del taller compran y se guardan, y el casco se ve en el taller;
  - 20 combinaciones de casco dibujadas para revisarlas;
  - saltos con impulso y sin manos (sin caídas);
  - siguen bien el flujo de iPhone (m7), la ciudad (c4), los saltos (m4 con rr y gpr), las posturas y la patrulla (p2, p3) y la pestaña PILOTO (p1).
- **No probado:** en un iPhone de verdad (tacto de los botones ▲ ▼ y 🙌, rendimiento con el tráfico) ni el sonido del petardeo.

## v0.67 · MANOS EN EL MANILLAR Y RUEDAS EN SU EJE
- **Qué:** el piloto agarra el manillar de cada moto en todas las posturas, incluida la de pie, que es la de los saltos. Las ruedas de atrás de los scooters vuelven a caer en el centro de la llanta.
- **Ruedas:** `axles()` en `tools/piloto.py` cogía la punta del portamatrículas como eje trasero. Ahora busca el punto más bajo del 22 % izquierdo (el final del basculante) y hace la media alrededor. Se recolocaron los 20 cuerpos y el de la policía. `MOTOMETA` r y f no cambian, así que la física es la misma.
- **Manos:**
  - `piloto.png` tiene ahora 2 filas: piernas arriba y torso con brazos y casco abajo (`uy`). Se separan por los vaqueros.
  - Cada postura guarda el giro de la cintura y dónde está el guante.
  - Cada moto guarda su puño (`grip`): la pieza oscura más adelantada por encima del asiento. Sendar lleva un ajuste a mano (`GRIP_AJUSTE`).
  - `riderFit` en `js/motos.js` gira (±0,45 rad) y estira (0,86–1,14) el torso por la cintura para que el guante caiga en el puño. Si no llega, mueve al piloto un poco (±26 px adelante/atrás, ±8 px arriba/abajo). El resultado se guarda por moto y postura.
- **Probado** en Playwright, sin errores:
  - las 21 motos dibujadas en las posturas sentado, agachado, de pie, echado atrás y saludando: el guante está sobre el puño;
  - las ruedas están en su eje;
  - el flujo de iPhone (m7), la ciudad (c4), el bot de saltos (m4), las posturas, la caída y la patrulla (p2, p3) siguen bien.
- **No probado:** en un iPhone de verdad.

## v0.66 · PILOTO APARTE: 6 POSTURAS, ANIMACIONES, ROPA A ELEGIR Y MOTO DE POLICÍA PROPIA
- **Qué:** las 20 motos son dibujos nuevos sin piloto (hoja de ChatGPT), y el piloto va aparte con 6 posturas: sentado, agachado, de pie, echado atrás, saludando y celebrando.
- **Posturas automáticas** (`riderPose` en `js/motos.js`):
  - de pie en el aire;
  - echado atrás en el caballito, y agachado si la rueda de delante va abajo;
  - a fondo y con la postura normal, se agacha solo;
  - saluda al pitar (📢 / H) y en el escaparate de vez en cuando;
  - celebra al ganar (arrancón, saltos con medalla, caballitos). Si ganas, el cuadro de resultados sale 1,4 s después para que se vea.
- **Animación:** se inclina con la aceleración (atrás al acelerar, adelante al frenar) y rebota con la suspensión.
- **Caídas:** el piloto sale despedido por su cuenta, da vueltas, rebota y se queda tumbado. La moto cae por su lado.
- **Taller → ESTILO → PILOTO:**
  - postura al ir: de serie (las deportivas gpr y rs50 van agachadas), sentado, agachado o de pie;
  - color de las rayas de la chaqueta y del pantalón (60 € cada uno);
  - el casco sigue en su pestaña. Ahora pinta el casco del piloto aparte, y la visera queda oscura.
- **Patrulla:** moto propia (`assets/motos/policia.png`), con sus luces azul y roja que destellan donde están dibujadas y un agente con casco blanco, chaleco flúor y pantalón azul marino. Va agachado en la persecución y a veces saluda. Ya no es la Runner pintada.
- **Cómo se hizo** (`tools/piloto.py`; las hojas originales están en la rama `claude/piloto-originales`):
  - cada cuerpo se coloca para que la punta del basculante y la de la horquilla caigan en los ejes de siempre (`MOTOMETA` r y f no cambian: misma física, mismas ruedas y escapes);
  - el sitio del piloto sale del piloto que traía el dibujo anterior (commit c5775ac): se ajusta la postura a esa silueta y se baja hasta tocar el asiento;
  - `MOTOPILOTO` en `js/motometa.js` guarda, por postura, dónde están el culo y los pies, y, por moto, dónde va el culo y los pies;
  - máscara `piloto_m.png`: R casco (255 carcasa, 128 rayas), G rayas de la chaqueta, B vaqueros;
  - `tools/pintura.py` ya no busca piloto (`PILOTO = False`) y quita lo metálico (basculante, motor) de la pintura.
- **Probado** en Playwright, sin errores:
  - pestaña PILOTO (agachado, chaqueta, pantalón, casco: se guarda);
  - saludo al pitar, caballito echado atrás, agachado a fondo, de pie en el aire;
  - caída con el piloto suelto hasta quedar tumbado;
  - celebración al ganar el arrancón;
  - patrulla parada y entre el tráfico, con luces;
  - el flujo de iPhone (m7), la ciudad (c4) y el bot de saltos siguen bien.
- **No probado:**
  - en un móvil real;
  - las manos no siempre caen justo en el manillar (la hoja trae una sola altura de brazos);
  - las motos de los rivales llevan el piloto con la ropa de serie.

## v0.65 · CIUDAD GRANDE: CRUCES DE 4 CAMINOS, SEMÁFOROS, TRÁFICO Y GENTE
- **Qué:** la ciudad abierta es ahora una cuadrícula de 12 cruces y 17 calles, y cada calle se recorre en los dos sentidos:
  - Paseo marítimo, Puerto, Muelle del faro, Gran Vía, Avenida Neón, Ronda Este, Polígono, Calle del Óxido, La Fundición;
  - Cuesta del Mar, Calle de la Lonja, Calle del Canal, Carretera del Faro, Parque (tierra), Calle Mayor, Cantera (tierra), Autovía.
- **Cruces:** a 90 m del cruce salen botones ⬅ / ⬆ / ➡ con el nombre de cada calle (también las teclas Z, X y C). Si no eliges, sigues recto. Se ve la calle que cruza entre los edificios, con paso de cebra.
- **Semáforos:** uno en cada cruce (verde, ámbar, rojo). Saltártelo en rojo con una patrulla cerca hace que te persiga.
- **Tráfico:** los coches del juego, pintados de colores y con ruedas, circulan de frente por los dos carriles de enfrente. A veces pasa una patrulla, y si vas rápido a su lado, te persigue.
- **Gente por la acera** en las calles de ciudad: andan en los dos sentidos, hay niños y gente con perro. Con 📢 PITA se asustan, dan un salto y salen corriendo.
- **GPS:** calcula la ruta más corta por la cuadrícula y te dice qué hacer en el próximo cruce («⬅ Calle de la Lonja»). Sugiere la salida en naranja. En el minimapa vas como una flecha que apunta hacia donde vas.
- **Patrulla:** la Runner pintada de blanco y azul con el nuevo sistema de pintura.
- **Código:** `CALLES`, `tramo(e, dir)`, `salidas`, `route`, `populate`, `person`, `tinted` y `crossStreet` en `js/motos.js`.
- **Probado** en Playwright:
  - girar a la derecha en un cruce (Gran Vía → Calle Mayor);
  - recorrer una calle al revés y seguir recto;
  - la ruta del GPS;
  - pitar (la gente reacciona);
  - persecución por velocidad;
  - mapa grande;
  - tráfico y gente en pantalla;
  - sin errores;
  - el flujo de iPhone (m7) y el bot de saltos siguen bien.
- **No probado:**
  - en un móvil real (rendimiento con tráfico y gente);
  - si saltarse un semáforo con patrulla dispara siempre la persecución (no se forzó el rojo).

## v0.64 · TALLER DE ESTILO: PINTURA, VINILOS, CASCO, LLANTAS Y ESCAPES NUEVOS (BLENDER)
- **Qué:** el taller de motos tiene ahora dos pestañas, 🔧 MOTOR (lo de antes) y 🎨 ESTILO. Dentro de ESTILO hay 6 apartados:
  - **Pintura:** color principal y secundario (16 colores o el de serie). 120 € cada uno.
  - **Vinilos:** 9 diseños (rayas, llamas, cuadros, rayo, tribal, dorsal 49, camuflaje, lunares y degradado), con color a elegir. De 200 a 400 €.
  - **Casco:** color de la carcasa y de las rayas. 60 € cada uno.
  - **Llantas:** 14 modelos nuevos hechos en Blender (12 de carretera, de radios de campo y supermotard), 300–780 €. El color de llanta cuesta 150 €.
  - **Escape:** 6 escapes de expansión hechos en Blender (en v0.76 rehechos y con nombres inventados). Cada uno tiene versión de scooter y de marchas. De 620 a 1.220 €. Solo cambian el aspecto; la potencia sigue siendo la del nivel de escape.
  - **Claxon:** claxon doble, bocina o timbre de bici, con botón para oírlos.
  - El estilo se ve en el garaje, el taller, las carreras y la ciudad, y se guarda por moto (`own.st`; el antitrampas solo deja valores del juego).
- **Cómo se pinta:**
  - `tools/pintura.py` hace una máscara por dibujo (`assets/motos/<key>_m.png`): R = paneles principales (blancos o de color), G = secundarios, B = casco (carcasa / rayas).
  - Quita las zapatillas: lo claro al final de los vaqueros.
  - El casco es un círculo bajo el punto más alto del dibujo.
  - En el juego se pinta píxel a píxel conservando las sombras del dibujo, con brillos, y se guarda en caché. Las llantas se tiñen en una copia del atlas.
- **Blender:** `tools/blender/motopiezas.py ruedas|escapes <salida>` reutiliza las llantas de los coches (`accesorios.py`) con un neumático de moto (de carretera o de tacos) y un disco de freno. Los escapes llevan panza de expansión, silencioso, abrazaderas y brida, en cromo, titanio, negro, carbono o aluminio, con un entorno de estudio para que el cromo brille. `tools/motopiezas_unir.py` les pone contorno y contraste y los añade a `ruedas.png` (casillas 11–24), `escapes.png` (índices 8–19) y `js/motometa.js`.
- **Probado** en Playwright:
  - comprar pintura, vinilo, casco, llantas y color de llanta, escape y claxon en aerox y en rr;
  - se ve en el taller y en la ciudad;
  - se guarda tras recargar;
  - sin errores;
  - vista previa de las máscaras de las 20 motos (las zapatillas y la chaqueta no se pintan).
- **No probado:**
  - en un móvil real (por ejemplo, la velocidad al pintar el lienzo la primera vez);
  - algunos blancos con mucha sombra no se pintan;
  - los escapes nuevos pueden quedar algo grandes en alguna moto.

## v0.63 · SONIDOS DE MOTO REHECHOS Y CLAXON
- **Por qué:** la persona dueña dijo que los de la v0.61 sonaban feos. Allí, los 3 bucles sonaban a la vez y subían de tono hasta ×1,5, y eso los deformaba.
- **Qué:**
  - Se generaron 26 motores nuevos con ElevenLabs (varias versiones de cada régimen).
  - Con `son2/anal.py` (scratchpad) se midió el tono de cada uno y lo estable que es, y se eligieron los de tono más estable. Quedan 3 bucles de scooter (75, 125 y 241 Hz) y 4 de marchas (52, 88, 215 y 289 Hz).
  - Las versiones «supermoto» salían con sonido de moto grande y se descartaron.
- **Cómo suenan ahora:**
  - según las revoluciones se calcula el tono que toca y solo suenan los 2 bucles más cercanos, mezclados a igual potencia;
  - cada uno se reafina lo justo, casi siempre menos del 40 %;
  - sin gas, un filtro apaga el sonido.
- **Claxon:** botón «📢 PITA» en la ciudad (también con la tecla H). Hay 3 sonidos: claxon_a, claxon_b y timbre de bici. Se cambiarán en el taller (v0.64). También se generó un `arranque`, todavía sin usar.
- **Probado:** en Playwright con un analizador de audio:
  - el volumen sube al acelerar (0,022 → 0,085) y el sonido se vuelve más agudo con las revoluciones;
  - sin errores.
- **No probado:** escucharlos. Hace falta que la persona dueña los oiga en el móvil.

## v0.62 · CIUDAD ABIERTA CON MOTO
- **Qué:** nuevo modo «🏙 CIUDAD ABIERTA», el primero en el menú de motos. Es una ciudad de 9 calles conectadas: Centro → Avenida → Polígono → Carretera → Puerto → Paseo marítimo → Centro.
- **Atajos y desvíos:** al acercarte a un cruce sale un botón para desviarte, y también hay un cartel en la calle. Hay tres:
  - Autovía: sale del Centro y lleva directa al Puerto;
  - Parque: atajo de tierra con saltos desde la Avenida hasta la Carretera;
  - Cantera: desvío de tierra con saltos desde la Carretera hasta el Puerto.
- **Mapa y GPS:** el minimapa va arriba y muestra las calles, las carreras, las patrullas, la policía y tu posición. Al tocarlo se abre el mapa grande, y el juego se pausa. Si tocas una carrera, el GPS te dice por dónde ir («en 40 m, ⬆ ATAJO…»): calcula la ruta más corta.
- **Carreras en la calle:** cada carrera tiene un arco. Frena en él y sale el botón para echarla:
  - arrancón en el Polígono, contra tu siguiente rival;
  - caballitos en la Avenida;
  - saltos en el Parque, la Cantera y el Puerto (los circuitos 1, 2 y 3; cada uno necesita bronce en el anterior).
  - Al acabar, «VOLVER» (o «‹») te deja en la ciudad, justo después del arco.
- **Policía:** cada calle tiene límite de velocidad, con señales en la acera. Hay patrullas aparcadas, y si pasas junto a una por encima del límite (+8 km/h) o haciendo el caballito, sale detrás de ti con luces y sirena.
  - La patrulla va a unos 83 km/h, así que las motos rápidas se le escapan en recta.
  - Te escapas si le sacas 170 m, si aguanta 40 s sin pillarte, si te desvías con 20 m de ventaja o si te metes por un camino de tierra (allí no entra). Premio: 150 €.
  - Si se te pega 1,2 s o te caes, multa de 150 € más 10 € por CV.
  - La patrulla es la Runner con luces y el letrero «POLICÍA» hasta que llegue el dibujo de ChatGPT.
- **Código:** todo en `js/motos.js` (`TRAMOS`, `startCity`, `cityLogic`, `cityWorld`, `cityHud`, `minimap`, `route`). `build()` guarda ahora `C.len`, el largo sin la recta final.
- **Probado** en Playwright:
  - menú;
  - conducir y enlazar calles;
  - desvío a la Autovía;
  - persecución con zip, gpr y aerox (te pilla si frenas; con multa);
  - huida por tierra;
  - mapa y GPS (rutas: parque 377 m recto, puerto 810 m por la autovía);
  - arrancón desde el arco y vuelta a la ciudad;
  - sin errores.
  - También el flujo completo del iPhone (m7) y los bots de caballitos, saltos y arrancón.
- **No probado:**
  - en un móvil real;
  - si las persecuciones son divertidas o demasiado largas;
  - cómo suena la sirena.
- **Pendiente:** el dibujo de la moto de policía (ChatGPT), la personalización (colores, cascos, piezas nuevas) y mejores animaciones.

## v0.61 · SONIDOS DE MOTO GRABADOS (ELEVENLABS)
- **Qué:** 11 sonidos generados con ElevenLabs (efectos de sonido), en `assets/sonidos/motos/` (341 KB):
  - motor de scooter y de marchas a 3 regímenes (ralentí, medio y a tope);
  - cambio de marcha, caída, aterrizaje, derrape y sirena (la sirena es para la policía de la ciudad).
- **Cómo suenan:** los 3 bucles de cada tipo suben de tono juntos con las revoluciones y se mezclan: abajo manda el ralentí y arriba el chillido, que baja si sueltas el gas. El rival suena a su lado (panorámica). Si los sonidos no han cargado, suena el motor sintetizado de antes.
- **Preparación:**
  - se recortan principio y final, y el final se funde con el principio para que el bucle no salte;
  - se iguala el volumen;
  - en el juego se quita el silencio que añade el mp3.
  - Los textos que se le pidieron a ElevenLabs están en el historial de la sesión (motor 49cc de 2 tiempos a régimen constante, grabado de cerca, sin música).
- **Licencia:** la clave de ElevenLabs de este entorno no deja ver el plan de la cuenta. Con plan gratuito, ElevenLabs pide atribución y no deja usarlos en algo comercial; con plan de pago, sí. **Pendiente:** confirmar el plan.
- **Probado:** en Playwright, con un analizador de audio: el volumen sube al acelerar (0,04 → 0,09) y el sonido se vuelve más agudo con las revoluciones (centroide de 2400 a 7100 Hz). Sin errores.
- **No probado:** escucharlos. Nadie los ha oído todavía; hay que probarlos en el móvil.

## v0.60 · MOTOS POR PIEZAS: RUEDAS QUE GIRAN Y ESCAPES DEL TALLER
- **Qué:** las motos se dibujan ahora por piezas:
  - el cuerpo va sin ruedas ni escape;
  - las ruedas giran de verdad (llanta, radios y tacos), con desenfoque a mucha velocidad;
  - la pinza de freno se queda quieta;
  - en el aire, con gas, la rueda trasera se embala.
- **Escapes:** al mejorar el escape en el Taller, la moto lleva otro escape en el dibujo: de serie, deportivo, carbono o cromado grande. Hay 4 de scooter y 4 de marchas. También se ve en el garaje, en el taller, en las cartas de rivales y en carrera.
- **Por qué:** antes las ruedas eran parte del dibujo y no giraban (lo pidió la persona dueña).
- **Piezas:** 3 hojas hechas con ChatGPT (motos sin ruedas ni escape, 8 escapes y 10 ruedas). Están guardadas en la rama `claude/motos-originales` (`assets/motos/original/piezas/`), que **no se mezcla**.
- **Herramienta:** `tools/montar.py`. Se usa así: `python3 -I tools/montar.py <carpeta con las 3 hojas> . --ver <carpeta para capturas>`.
  - Recorta las piezas.
  - Quita la pinza de cada rueda y rellena el hueco con la rueda girada un radio.
  - Pone cada cuerpo en la misma escala y posición que la moto anterior. Los datos están en `tools/montar_base.json`, así que las medidas y la física no cambian.
  - Escribe `assets/motos/<id>.png`, `ruedas.png`, `escapes.png` y `js/motometa.js`.
  - La rueda que lleva cada moto está en `LLEVA` y el ajuste fino del escape en `AJUSTE`.
- **Se quitó** `tools/motos.py`, que generaba las motos antiguas.
- **Probado** (Playwright, sin errores):
  - fotogramas seguidos de Neos, RR, GPR y Sherco Enduro: los radios cambian de posición entre fotogramas;
  - en el Taller, el escape cambia del nivel 0 al 3 en el Aerox y en la RR;
  - la pantalla de rivales;
  - el recorrido completo en iPhone 13 emulado;
  - bots: saltos con mortales (oro, ninguna caída), caballitos (32 m) y arrancón (gana a Lolo).
- **No probado:** en un móvil real, ni cómo se ve la rueda trasera embalándose en el aire.

## v0.59 · MOTOS 49cc (modo propio)
- **Qué:** botón nuevo **🏍 MOTOS** en el inicio (al lado del objetivo). Todo está en `js/motos.js`:
  - **Garaje:** 17 motos de 49cc, 20 imágenes con los colores. La Zip se regala y la más cara es la GPR (7200 €). Se compran con el mismo dinero del juego.
  - **Taller:** escape, carburador, variador, suspensión y gomas, 3 niveles cada uno.
  - **🚦 Arrancón:** 1/8 de milla contra 8 rivales, de Lolo a Rayo. Tiene semáforo y salida nula; las de marchas se cambian a mano («CAMBIO PERFECTO»).
  - **🤸 Caballitos:** 60 s. Se levanta con ⤴ y se baja con ⬇; si te pasas, caes de espaldas. Hay badenes, aguja de equilibrio y récord.
  - **🛫 Saltos:** 3 circuitos (polígono, cantera y puerto) con rampas, mesas, fosos y olas. Mortales con ⤴/⬇ en el aire, aterrizaje perfecto (x2…x6), combos, cámara lenta en el mortal y medallas. Cada circuito se abre con el bronce del anterior.
  - **Animaciones:** humo, chispas y polvo al caer, la moto rebota al estrellarse, temblor de pantalla, la suspensión se aplasta al aterrizar y las ruedas giran (dibujo en la goma y desenfoque a velocidad). El sonido de 2 tiempos se genera en el navegador.
- **Marcas:** a petición, las motos llevan sus marcas reales. Todas están en un solo sitio (`MARCAS` al principio de `js/motos.js`) para poder cambiarlas de golpe si hiciera falta (riesgo de marca registrada). Se borró el logo «R» del carenado de la Rieju RR.
- **Imágenes:** `tools/motos.py` recorta, escala a 260 px/m con la batalla real, detecta las ruedas y genera `assets/motos/*.png` y `js/motometa.js`. Se usa así: `python3 -I tools/motos.py <carpeta limpias> .`. Los originales (22 MB) están en la rama `claude/motos-originales`, que **no se mezcla**.
- **Partida:** clave nueva `moto` en la partida (también va a la nube). `Motos.sanitize` la limpia contra trampas desde `Save.sanitize`.
- **Probado** (Playwright, iPhone 13 en horizontal emulado, sin errores de página):
  - comprar, mejorar, los 3 modos, volver, y que se guarde tras recargar;
  - multitáctil: gas y levantar a la vez.
- **Probado con bots:**
  - caballitos: más de 30 m sin caer;
  - saltos: oro en el polígono con mortales (18410), y los 3 circuitos sin mortales sin caídas;
  - arrancón: la Zip gana a Lolo, y la GPR mejorada gana a Rayo, que de serie pierde.
- **No probado:**
  - en un móvil real;
  - el sonido (no se oye en las pruebas);
  - mortales en la cantera y el puerto por una persona;
  - si la dificultad es la adecuada para jugadores de verdad.

## Fuera menciones visibles a GitHub (13-12-2026)
- **Qué:** el texto de compartir código de amigo y de reto en vivo (`js/online.js`, `js/vivo.js`) lleva ahora a `https://legendcourt.com/`; `privacidad.html` ya no nombra la dirección de GitHub (dice «Android y navegador» y enlaza a legendcourt.com); `probar.html` redirige a `https://legendcourt.com/#apuntate`; `mobile/GOOGLE_PLAY.md` apunta privacidad y borrado de cuenta a `legendcourt.com/redline-rush/…`.
- **No se cambia:** `mobile/capacitor.config.json` (`hostname: ghostproloco.github.io`). Es el nombre interno del origen de la app (no se ve) y cambiarlo haría perder las partidas guardadas en el móvil y rompería el inicio de sesión de Firebase.
- **La app Android** recibe el texto nuevo de compartir en el próximo AAB (1.0.6 lleva aún el enlace antiguo).
- **Pendiente en Play Console:** política de privacidad → `https://legendcourt.com/redline-rush/privacidad.html`; borrar cuenta → `https://legendcourt.com/redline-rush/borrar-cuenta.html`.
- **Probado:** `probar.html` navega a legendcourt.com en Playwright; búsqueda sin más menciones visibles. **No probado:** compartir en un móvil real.

## Página para apuntarse a la prueba de Android (`probar.html`)
- **Qué:** página nueva en https://ghostproloco.github.io/cochees/probar.html con 3 pasos y botones grandes: unirse al Grupo de Google `redline-rush-testers`, aceptar la prueba cerrada (`play.google.com/apps/testing/com.ricjuram.redlinerush`) y abrir el juego en Google Play. Explica que hay que seguir apuntado 14 días y que, si un enlace no funciona, Google aún está revisando.
- **Por qué:** para Google Play hacen falta 12 testers durante 14 días seguidos (prueba cerrada «Alpha», enviada a revisión el 13-12-2026). Se comparte un solo enlace por TikTok o WhatsApp. Va en la web de Redline Rush y no en la de Legend Court, porque es otro juego.
- **Datos:** la página no recoge correos ni nada; la inscripción la gestiona Google (grupo + Play).
- **Probado:** con Playwright como iPhone 13, sin errores; enlaces correctos. **No probado:** los enlaces de Google de verdad, porque la prueba cerrada aún está en revisión.

## v0.58 · CUENTA ATASCADA EN «LA PARTIDA CAMBIÓ EN OTRO DISPOSITIVO»
- **Qué pasaba:** en el iPhone, Safari puede cortar un guardado justo cuando la app pasa al fondo. La nube sí lo guarda, pero el móvil no se entera. Al volver, el móvil cree que hay dos copias distintas:
  - la cuenta se quedaba bloqueada con «CARGAR PARTIDA DE LA NUBE»;
  - VOLVER AL JUEGO no hacía nada;
  - salía «Piloto» en vez de tu nombre.
- **Arreglo** (`src/firebase-cloud.js`):
  - si la copia del móvil y la de la nube son iguales, no hay conflicto: se sigue jugando sin preguntar, al cargar y al guardar;
  - si son distintas, se ven las dos (dinero, diamantes, coches y carreras) y se elige **📱 USAR LA DE ESTE MÓVIL** (la sube encima de la nube) o **☁ USAR LA DE LA NUBE**;
  - la copia que no eliges se guarda aparte en el móvil (`rr.conflict.*`);
  - en conflicto se esconden los botones que no hacían nada, y sale tu nombre de piloto.
- **Probado:** `npm run test:emulators` 2/2 con los casos nuevos: nombre en conflicto, «este móvil» gana y la otra pestaña lo ve al recargar, y una copia pendiente igual a la nube no da conflicto. Captura en un iPhone 13 en horizontal (emulado). 43 pantallas sin errores.
- **No probado:** en tu iPhone real.

## v0.57 · MERCADO ENTRE JUGADORES
- SEGUNDA MANO › **🌐 JUGADORES** (`js/mercado.js`). Tres pestañas:
  - **COMPRAR:** coches de otros jugadores con su pintura y mejoras, CV y ¼ estimado; doble toque para comprar.
  - **VENDER:** eliges coche y precio (entre el 30 % y el 150 % de lo que vale nuevo con mejoras; de 100 € a 1 M €) y ves lo que recibirás (−5 %).
  - **MIS ANUNCIOS:** retirar y ver los vendidos.
- El coche sale de tu garaje mientras está a la venta (7 días). Al venderse, el dinero llega solo, como un regalo, al entrar.
- No se venden los coches de clientes ni los secretos, y hacen falta 2 coches. Las piezas sueltas y los reglajes no viajan.
- **Si se corta la red:**
  - el coche o el dinero quedan apartados en `save.mventa` y `save.mcompra`;
  - la próxima vez que abres el mercado, se mira lo que dice el servidor y se completa o se devuelve;
  - nunca se duplica ni se pierde nada.
- Lo calcula el servidor (Basketball-game, PR #107), con límites contra pasar dinero entre cuentas.
- Probado (Playwright, servidor simulado con estado):
  - comprar el Ritter preparado: se paga 52.000 € y llega con sus mejoras;
  - comprar sin red: al volver la red llega el coche;
  - vender el Tenkū a 37.700 € y retirarlo;
  - vender sin red: queda a la venta y no se duplica;
  - la compra que nunca llegó se devuelve, y el anuncio que no se publicó devuelve el coche;
  - 43 pantallas sin errores.
- **No probado:** compras reales entre dos cuentas en producción y móvil real.

## v0.56 · LIGA ONLINE POR PUNTOS
- ONLINE › la partida rápida pasa a llamarse **PARTIDA DE LIGA**. Cada victoria o derrota confirmada por el servidor da o quita puntos (ELO). Al acabar aparece «🏅 +18 puntos de liga · 1588 (Diamante)», y en el cara a cara, «· +18 liga».
- Pantalla **🏅 LIGA** (`js/liga.js`, desde ONLINE):
  - escudo de tu división (Bronce, Plata, Oro, Platino, Diamante, Leyenda), puntos, barra hasta la siguiente división, ganadas y perdidas, puesto y días que faltan para acabar la temporada;
  - clasificación del mes (top 50, por páginas; si tocas a alguien, ves su perfil);
  - botón para jugar y botón para cobrar el premio de la temporada pasada (5 a 80 ♦ según la división, con 5 partidas o más).
- El servidor (Basketball-game, PR #106) calcula todo. Las salas con código de amigo no cuentan, y una misma pareja cuenta como mucho 3 veces al día.
- Probado (Playwright, con el servidor simulado): la pantalla con 12 jugadores y 2 páginas; cobrar el premio (40 → 75 ♦); el aviso de puntos; 41 pantallas sin errores. El servidor tiene sus propias pruebas.
- **No probado:** una partida de liga real entre dos móviles.

## v0.55 · POR LAS LLAVES (antes «A cara o cruz»)
- En EVENTOS te juegas tu coche contra el de un rival, y quien gana se queda los dos.
  - **Rival igualado:** el rival busca un coche que no tengas, de precio parecido, y le pone mejoras hasta que su tiempo estimado en el ¼ queda a ±0,35 s del tuyo.
  - **Premio:** si ganas, te llevas su coche **con sus mejoras**. Se ve lo que lleva y lo que vale cada coche, incluidas las mejoras.
  - **Doble confirmación:** el botón pasa a «¿SEGURO? … TOCA OTRA VEZ».
- **Sin escapatoria:** la apuesta se guarda (`save.llaves`) cuando arranca la carrera y se resuelve en la meta (`o.onFinish`, nuevo en `race.js`), no al tocar el botón del resultado. Si sales a mitad o cierras el juego, la apuesta pendiente cuenta como perdida al volver (al menú, a EVENTOS o a esta pantalla).
- Cuenta de ganadas y perdidas en `save.llavesRec`. El tiempo (v0.54) también cuenta en estas carreras.
- Sigue sin poder apostarse un coche de cliente, y hacen falta 2 coches tuyos.
- Probado (Playwright):
  - rival con 10,37 s frente a 10,30 s tuyos;
  - el primer toque solo pide confirmar;
  - salir a mitad hace perder el coche (perdidas 1);
  - ganar da el coche del rival con sus mejoras;
  - con una apuesta pendiente y el juego recargado, se pierde el coche;
  - 41 pantallas sin errores.
- **No probado:** móvil real.

## v0.54 · EL TIEMPO CAMBIA LA CARRERA
- `js/clima.js`: cada mapa tiene un tiempo por franjas de 2 horas, igual para todos porque sale de la hora y del mapa.
  - ☀️ Despejado: sin efectos.
  - 🔥 Calor: −4 % de potencia y +3 % de agarre.
  - ❄️ Frío: +3 % de potencia y −8 % de agarre (el burnout ayuda).
  - 🌧️ Lluvia: −20 % de agarre y +20 % de premio.
  - Los mapas que ya son de lluvia siempre tienen lluvia. Los de noche no tienen calor (pasa a frío) y los de tierra tampoco.
- Pantalla del cara a cara: una franja muestra el tiempo, sus efectos y el pronóstico de las 2 franjas siguientes. Con lluvia puedes **alquilar gomas de lluvia (400 €)** para esa carrera: tu agarre queda en −3 %, mientras que el rival sigue en −20 %.
- En la carrera rápida, cada mapa muestra el icono del tiempo de ahora.
- En carrera:
  - con lluvia: gotas, cielo más gris, asfalto mojado con reflejos y spray, y sonido de lluvia;
  - con calor: tono cálido y calima;
  - con frío: tono azulado.
- Afecta a todos los coches de la carrera. Nunca en el tutorial, contra fantasmas, en el directo ni en los retos de amigos, porque así los dos corren igual.
- Probado (Playwright, tiempo forzado):
  - lluvia con gomas: agarre 1,358 (tú) frente a 1,12 (rival); el dinero baja 400; la línea «🌧️ Lluvia +20 %» sale en el resultado;
  - calor: potencia 0,96;
  - frío: potencia 1,03 y agarre −8 %;
  - capturas de lluvia y calor; 41 pantallas y las 11 regresiones sin errores.
- **No probado:** móvil real; si −20 % de agarre en lluvia es demasiado con los coches más potentes.

## v0.53 · HABILIDADES DEL PILOTO
- `js/piloto.js`: cada carrera da XP (15 por correr, +25 si ganas, +8 si quedas 2.º o 3.º en 1 contra 4, +8 por salida perfecta, +4 por cada cambio perfecto, hasta 8). Para pasar del nivel L al siguiente hacen falta 100 + 25·L XP. Cada nivel da **1 punto**.
- Seis habilidades de 5 niveles (pantalla **PILOTO**: el botón «PILOTO NV x» de arriba en el menú, con punto rojo si hay puntos):
  - Ojo de cambio: zona azul +5 % por nivel (solo la tuya).
  - Reflejos: la salida perfecta llega hasta 150 + 10 ms por nivel.
  - Pie de nitro: nitro +6 % más largo.
  - Tacto: agarre +1 %.
  - Mecánico: el motor se gasta −12 % y reparar cuesta −6 %.
  - Negociante: +3 % de dinero en cada carrera.
- «Repartir de nuevo» devuelve los puntos por 20 ♦. Nada de esto se aplica en el tutorial. Se guarda en `save.pil` ({xp, sk}).
- Probado: con 2.000 XP sale nivel 9 y 8 puntos; comprar 3 de Ojo de cambio y 2 de Negociante; en carrera la zona sale 782 rpm contra 680 del rival; al acabar +52 XP, sube a nivel 10 y +6 % de dinero. 41 pantallas y regresiones sin errores.
- **No probado**: móvil real; si el ritmo de subida de nivel se siente bien.

## v0.52 · preparado para Google Play (app de Android)
- **App Android** en `mobile/` (Capacitor 8, como Legend Court): el juego va dentro de la app (`scripts/prepare-web.mjs` copia `index.html`, `js/`, `assets/`, `icons/` y las páginas legales en `mobile/www`). Paquete `com.ricjuram.redlinerush`. Va siempre en horizontal, a pantalla completa, sin copias de seguridad y solo con permisos de red.
  - Dentro de la app el WebView se presenta como `https://ghostproloco.github.io` (`server.hostname`), así Firebase y el servidor del online la tratan igual que la web.
  - `window.RR_APP = 'android'`: se oculta «Continuar con Google» (Google no lo deja usar dentro de un WebView; se entra con correo o sin cuenta). La tienda no vende con dinero real («próximamente»). Sin service worker.
  - `scripts/native-runtime.js`: botón atrás (pulsa el «‹»/SALIR de la pantalla; en el menú, dos veces para salir), silencia el sonido y guarda al salir, y avisa si no hay conexión.
  - Se compila en GitHub, **en el repositorio de Legend Court** (`.github/workflows/redline-android.yml`), con la misma clave de subida (secretos `LC_UPLOAD_*`): así no hay que mover ningún secreto. Prueba en el emulador: instalar, abrir, jugar sin cuenta, salir y volver, y botón atrás.
  - Guía para Play Console, textos de la ficha y respuestas de seguridad de los datos: `mobile/GOOGLE_PLAY.md`. Icono, gráfico y capturas en `mobile/store/`.
- **Borrar la cuenta** (Google lo exige): Cuenta → «Borrar mi cuenta y mis datos» → contraseña y «BORRAR». Borra la partida de la nube (Firestore), los datos del online (`POST /rr/account/delete` en el servidor) y la cuenta de Firebase. Páginas web: `privacidad.html` y `borrar-cuenta.html`.
  - **Hay que publicar las reglas nuevas de Firestore** (`firestore.rules`: `allow delete: if own(uid)`). Mientras no se publiquen, el botón avisa y no borra nada.
- Icono nuevo del juego y de la app con el Vela Aquilón (el anterior parecía un coche real).
- Probado: reglas y navegador con los emuladores de Firebase (registro, nube, conflicto, importar y **borrar la cuenta**: 2/2; el de navegador ya fallaba antes porque esperaba el dinero inicial antiguo, arreglado); servidor 12/12 de Redline (borrado incluido); copia de la app 2/2; 40 pantallas sin errores.
- **No probado aquí**: compilar la app (no hay Android SDK en esta máquina: se prueba en GitHub Actions); móvil real.

## v0.51 · sonido de motor más real
- **Fallo gordo encontrado midiendo las grabaciones** (`assets/snd/motor_<tipo>_lo|hi.mp3`, autocorrelación con ffmpeg + numpy): en casi todos los motores el bucle «lo» y el «hi» tienen **la misma nota** (bóxer 4: 80/80 Hz, V8: 56/58, V10: 95/97…). El código los tocaba como si fueran de 2.700 y 6.600 rpm: a medio régimen sonaban dos motores separados más de una octava, y al subir de vueltas la nota «bajaba».
  - Ahora (`js/audio.js`): `REC_RATIO` (nota hi / nota lo medida) afina las dos capas juntas, y `REC_RPM` fija a qué vueltas suena normal cada bucle (V8 más graves; rotativo, V10 y bóxer 6 más agudos). La nota sube igual en todo el régimen.
- Carga: acelerando suena abierto; al soltar con el motor alto, apagado y sordo (filtro que se cierra), como la retención de verdad.
- Al cambiar de marcha se levanta el pie (no en coches con cambio sin levantar, `flatShift`), y en el corte de inyección el sonido cae a golpes («rebota»). Respuesta más rápida del volumen para que se oiga.
- Rival con posición: suena a la izquierda o a la derecha según vaya detrás o delante, y más apagado cuanto más lejos (`Snd.place`). Ya no desaparece del todo: queda un fondo.
- La capa sintetizada baja (0,35 → 0,22) cuando hay grabación, para que no suene a «zumbido».
- Probado (Playwright, contexto de audio funcionando): en carrera las dos capas van a la misma velocidad; en cada cambio el volumen cae de 0,74 a ~0,32 y el filtro baja; el rival se va a un lado y se apaga al quedarse atrás. 40 pantallas y regresiones sin errores.
- **No probado**: **no lo he podido escuchar** (las pruebas no tienen altavoces). Las notas medidas pueden tener errores de octava en algún motor (i4hi, V6, W16 son los más dudosos). Si alguno suena raro, se ajusta su número en `REC_RATIO`.

## v0.50 · 10 coches nuevos y originales
- Dibujos de ChatGPT hechos sin copiar ningún modelo real (prompts en el chat, basados en `IMAGENES_CHATGPT.md`). Nombres y marcas inventados. Rellenan los huecos de precio:
  - Hikari Tenkū GT (`tenku`, 38.000 €): coupé de los 90, 2.0 turbo 4x4.
  - Kronen Ritter S (`ritter`, 45.000 €): berlina de 4 puertas con V8 biturbo.
  - Nordik Vinter R (`vinter`, 58.000 €): familiar con 5 cilindros turbo.
  - Tizzo Sirena 64 (`sirena`, 110.000 €): gran turismo de los 60 con V12.
  - Stella Cuneo (`cuneo`, 125.000 €): cuña de los 80, V8 biturbo central.
  - Tora Grava R (`grava`, 140.000 €): prototipo de rally con faldillas.
  - Vela Aquilón (`aquilon`, 300.000 €): hiperdeportivo con aleta.
  - Ashford Lumen (`lumen`, 380.000 €): GT híbrido con línea de luz azul.
  - Kestrel Ráfaga (`rafaga`, 480.000 €): cola larga y alerón enorme.
  - Tizzo Spettro (`spettro`, 560.000 €): futurista con pontones abiertos.
- Sprites: `tools/sprites.py` (lista WHITE) → `assets/cars/<id>.png` y `_p.png`, `carmeta.js`. Faros con `tools/faros.py`. Punto del alerón (`accmeta.deck`) con la misma cuenta que `tools/blender/procesar.py`.
- Prestaciones ajustadas con `node tools/sim.js` para que el tiempo de serie vaya bajando con el precio (Tenkū 10,5 s … Spettro 8,5 s; el Grava es lento de serie pero muy bueno mejorado, como los de rally).
- Probado: los 10 pintados con colores distintos (ruedas en su sitio, la pintura cubre la chapa, la línea azul del Lumen se queda azul); carreras con Spettro, Grava y Tenkū con 5/5 cambios perfectos; zona azul de los 67 coches sin fallos; 40 pantallas sin errores.
- **No probado**: móvil real. Los alerones del taller en el Grava y el Ráfaga (ya traen alerón propio) pueden quedar encima del suyo.

## v0.49 · zona azul que todos los coches alcanzan (automática y cada vez más estrecha)
- Fallo: la zona azul era la misma para todos (6.900 rpm). Los diésel (corte a 5.400) y los coches flojos en marchas largas **no llegaban nunca**, y el cuentavueltas dibujaba siempre la zona de serie.
- `Phys.zones(racer, ancho)` (`js/physics.js`) calcula al empezar cada carrera, para cada marcha, hasta dónde llega de verdad el motor de ese coche con sus mejoras (`reachRpm`: empuje con turbo y agarre contra aire y rodadura). La zona acaba ahí y mide `ancho`. Cada marcha la estrecha un 7 %. En las marchas que ya no hacen ir más rápido no hay zona (cambiar ahí no da nada).
- El ancho depende del rival (`Phys.zoneW`): unas 1.150 rpm contra novatos y unas 450 contra los de élite; 1.300 en el tutorial y 560 en el online. `Phys.setZone` la cambia en cada marcha (subir, bajar, salida).
- El cuentavueltas, los LED y la ayuda del tutorial muestran la zona de **tu** coche. La IA cambia dentro de su propia zona, y el modo libre también usa zonas propias.
- Nuevo efecto: con una **racha de cambios perfectos** sale «CAMBIO PERFECTO ×N». Cada cambio perfecto lanza un anillo desde el cuentavueltas; desde ×3 el anillo es azul, más gordo y con rayas de velocidad.
- Probado: simulación de los 57 coches × (serie, mejorado, diésel) × (ancho 1.150 y 450) cambiando al entrar en la zona: 0 casos sin llegar (antes, 86). Carrera con el TD diésel: 4/4 cambios perfectos con zona 4.660–5.340. Con el Pequeño solo hay zona en 1.ª→2.ª. 40 pantallas y regresiones sin errores.
- **No probado**: móvil real; si el equilibrio de dificultad contra la IA se siente bien jugando.

## v0.48 · 27 coches retirados (se parecían demasiado a modelos reales)
- Antes probé a dibujar carrocerías nuevas con un generador propio; no quedaron bien y se descartaron (no se subió nada).
- Quitados de `js/cars.js` (y sus dibujos en `assets/cars/`, y sus datos en `carmeta.js`, `lampmeta.js` y `accmeta.js`) los de silueta muy reconocible:
  - motor trasero: gecko, rs911, geckot, p959;
  - superdeportivos: furia, tauro, testa, diablo, aventa, veyron, chiron, gt40;
  - americanos: cobra, vette, toro69, camaro;
  - pequeños: mini, bambino, abarth, lince, r32;
  - japoneses: raijin, kenzan, kenzan35, nx, r7, hachi.
- Quedan 57 coches. Los que siguen también salen de imágenes de coches reales, pero de formas menos protegidas; si una tienda pone pegas, se quitan igual.
- Coche de inicio: el Lyon Petit GTI (`p205`), en `Cars.DEF`. También es el que se usa si llega por la red un coche que ya no existe.
- Rivales cambiados (liga e historia): Rata → Ryu R; La Sombra → Furor R; Kenji y Álex Vega → Kiba 180; El Toro → GS 69; Nova → Oni GT-X; Max → Demonio; Reina → 74X; Sombra (historia) → S46; Ken y Rin Kato → RS 22 y Rally IX; Marga y Jose → Pequeño y Dado.
- El premio del pase oro (nivel 30) pasa a ser el Ashford Ligera 12. Quitados 6 coches secretos (Tauro, Crótalo, Resistencia, Pocket, Zeta, Rossa).
- Jugadores con esos coches: `Save.retirar()` (en `js/save.js`, se ejecuta al cargar y en cada `sanitize`) les quita el coche y les **devuelve su precio y el de sus mejoras** (motor, turbo, caja…; las piezas del taller no). Se guarda enseguida para que no cobre dos veces. Los coches de cliente (contratos) no se pagan: el contrato se cancela.
- `js/retirados.js`: aviso en el menú con la lista y el total devuelto; se cierra con ENTENDIDO.
- El servidor (Legend Court) sigue usando `'lince'` como coche por defecto en `server/src/redline.js`; el juego lo cambia por `Cars.DEF` al recibirlo, así que no hace falta tocarlo.
- Probado (Playwright): partida nueva empieza con el Petit GTI; partida con Lince (motor 2, nitro 1) y Furia → +9.600 € y +160.000 €, aviso en el menú, no cobra dos veces al recargar; 40 pantallas y regresiones sin errores.
- **No probado**: móvil real; cuentas con nube (el arreglo pasa por `sanitize`, que también usa la nube, pero no lo he probado con una cuenta de verdad).

## v0.47 · nombres de coches sin modelos reales (para las tiendas)
- Cambiados en `js/cars.js` (solo el nombre que se ve; los id internos no cambian, así que las partidas siguen igual). Los que copiaban un modelo, una sigla o un apodo real:
  - Hachi 86 → Kotetsu 87; 240 Turbo → Fjord Turbo; M6 Coupé → K6 Coupé; SS 69 → GS 69; NX → Senkō;
  - 19 Evo II → 21 Evo; Zeta 28 → Zeta 32; Quadra S1 → Quadra Sport; Crótalo 427 → 7.0; Áspid GTS → XR;
  - Scintilla 595 → 590; Cooper S → Pocket S; Kumo Tipo R → Tipo X; R86 → R88; Rally GR → Rally RZ4; 85 R → 87 R;
  - Superlegera 12 → Ligera 12; 72S → 74X; Quirón → Centauro; Seiscientos → Pequeño; Tornado TDI → TD;
  - Xara VTS → Kara VTX; Zéphyr VTS → VTX; Exprés → Fourgon; Recado/Corsario XR → Sport; Familia → Familiar; Cubo → Dado.
- La marca Iberia (que es una aerolínea real) pasa a llamarse Ibera.
- **Sigue pendiente**: varias carrocerías **se parecen mucho** a coches reales (las imágenes, no los nombres). Para Apple y Google, lo más seguro es retocarlas: faros, parrillas y proporciones propias.
- Probado: lista de los 84 nombres y 39 pantallas sin errores.

## v0.46 · LOGROS (medallas de bronce, plata y oro)
- `js/logros.js`: 18 logros para siempre:
  - de carrera: Ganador, Piloto, La liga, Reflejos, Manos rápidas, Humo, Nitro, Torneos;
  - de libre: Kilómetros, Por los pelos, Rey del drift, Fotogénico, Fugitivo, Buscador, Currante;
  - otros: Coleccionista, Social, Pesado.
- Cada uno tiene 3 medallas: bronce +5 ♦, plata +15 ♦, oro +40 ♦. Hay 54 medallas y 1.080 ♦ en total.
- Cuentan los mismos eventos que las misiones (`G.Metas.ev`), pero de toda la vida. La primera vez se parte de las victorias, las carreras y los km que ya tiene la partida.
- Al subir de medalla sale un aviso. Se recogen en METAS › «🏅 LOGROS» (verde, con el número pendiente).
- El contador de METAS en el menú y la tarjeta «PRÓXIMO OBJETIVO» también cuentan los logros por recoger.
- Probado (Playwright): eventos → medallas pendientes (3), pantalla de 2 páginas, botón en METAS, 39 pantallas y regresiones sin errores.
- **No probado**: móvil real.

## v0.45 · 8 llantas 3D más (Blender)
- `tools/blender/accesorios.py`: Radios clásicos (40 radios de alambre cruzados y tuerca de mariposa, en cromo), Ranuras 70, Trébol, Gemelos (7 radios dobles), Hélice (3 palas), Tuerca central (6 radios y tuerca roja de competición), Carenada (tapa lisa con respiraderos) y Lágrima. Ya hay 46 llantas.
- Precios: de 2.400 € a 9.000 €; la Tuerca central cuesta 25 ♦.
- Regenerado con `accesorios.py llantas out/acc` (solo hace las que faltan) y `procesar.py`. Solo cambian `assets/acc/llantas.png` y `js/accmeta.js`.
- Probado (Playwright): pestaña LLANTAS (página 4/5), coche con Radios clásicos dorados, Hélice, Tuerca central y Lágrima; 39 pantallas sin errores.
- **No probado**: móvil real.

## v0.44 · CALENDARIO DE 7 DÍAS (premio por entrar)
- `js/calendario.js`: al entrar en el menú el primer rato del día sale el panel «🎁 PREMIO DIARIO» con 7 casillas. Sustituye al aviso «+N diamantes».
  - Premios: día 1, 5 ♦; día 2, 3.000 €; día 3, 8 ♦; día 4, 6.000 €; día 5, 12 ♦; día 6, 10.000 €; día 7 (corona), 25 ♦ y 15.000 €. Luego vuelve a empezar.
  - Si faltas un día, vuelves al día 1, igual que la racha de antes.
  - El premio queda pendiente (`daily.pend`) hasta que tocas RECOGER, aunque cierres la app.
  - Respeta el control del reloj de la v0.43.
  - No sale encima de la bienvenida de un jugador nuevo: aparece después de su primera carrera.
- Semana completa: 50 ♦ y 34.000 € (antes, unos 56 ♦ y nada de dinero).
- Probado (Playwright): día 1 (+5 ♦), día 7 (+25 ♦ y +15.000 €), jugador nuevo, 39 pantallas y regresiones sin errores.
- **No probado**: móvil real; con cuenta en la nube.

## v0.43 · ARREGLO GRAVE: sin cuenta se perdía la partida al recargar · antitrampas en la partida y en el reloj
- **Fallo grave** (venía de antes): quien jugaba **sin cuenta** perdía todo al recargar la página o volver a abrir la app.
  - Causa: `firebase-cloud.js` carga la partida local (`guest()`) y después `main.js` volvía a llamar a `Save.load()`. En ese momento esa función ya está sustituida por «partida nueva» (`Save.fresh`), así que la machacaba.
  - Arreglo: `main.js` solo llama a `Save.load()` si todavía no hay partida.
  - Comprobado: ganar 52.777 €, recargar y siguen ahí (antes volvía a 25.000 €). Las partidas que ya se perdieron no se pueden recuperar.
- **Partida trucada o rota** (`Save.sanitize`, al cargar y cada vez que llega una partida de la nube):
  - dinero y diamantes deben ser números válidos, no negativos y con tope;
  - liga entre 0 y 15; estadísticas y km válidos;
  - mejoras hasta su máximo (motor 99 → 5);
  - reglajes dentro de los deslizadores del taller: grupo, marchas, turbo por marcha, presión, salida, corte…;
  - golpes entre 0 y 1;
  - un coche con el aspecto roto se rellena con el de fábrica (antes el menú fallaba en cada fotograma).
  - Lo corregido se cuenta en `save.fix`. No borra nada legítimo.
- **Reloj del móvil**: se guarda la hora más alta vista (`save.clk`). Si la hora va hacia atrás más de 10 minutos, el premio diario, los diamantes VIP del día y las misiones nuevas esperan a que la hora real la alcance. Así, adelantar el reloj para cobrar y luego volver a la hora real bloquea esos premios hasta esa fecha.
- Sigue igual: el servidor limita el dinero y los diamantes que puede ganar cada cuenta (cubo de fichas) y comprueba los tiempos de retos y del directo. Con la consola del navegador se puede trucar una partida local; lo que cuenta online lo vigila el servidor.
- Probado (Playwright):
  - partida trucada → corregida (`NaN` € → 0, -50 ♦ → 0, motor 99 → 5, reglajes a su rango, 12 correcciones);
  - premio diario con el reloj bien (+5) y con el reloj atrasado (0);
  - el invitado conserva el dinero tras recargar;
  - guía, burnout, patrocinadores, 39 pantallas y regresiones sin errores.
- **No probado**: móvil real; jugador con cuenta de Google o correo (no se crean usuarios de prueba en el Firebase real). Ese camino no cambia: la partida llega de la nube después.

## v0.42 · efectos de carrera: FOTO FINISH, líneas de velocidad y bordes de corte y nitro
- **FOTO FINISH**: si el primero cruza la meta con el otro a menos de 4 m, la carrera pasa a cámara lenta 1,5 s. Hay flash blanco, sonido de cámara y público, bandas negras de cine, ráfaga de flashes de fotógrafos y el rótulo «📸 FOTO FINISH» con «¡GANAS/PIERDES POR 0.0XX s!». La foto de llegada se saca antes del efecto, así que no sale tapada.
- **Líneas de velocidad**: desde unos 100 km/h, rayas que pasan por el cielo y el bordillo, más cuanto más corres. Con el nitro son azules y gruesas. En móviles de gama baja salen menos.
- **Bordes de la pantalla**: rojo latiendo cuando tocas el corte de inyección; azul mientras va el nitro.
- Arreglado: el texto «100-200» del marcador superior pisaba el RT. Ahora va debajo, en pequeño.
- Probado (Playwright): llegada ajustada forzada (rótulo, bandas, margen), líneas con nitro, 39 pantallas y regresiones sin errores.
- **No probado**: móvil real (rendimiento de las líneas con 34 a la vez en un móvil normal).

## v0.41 · PATROCINADORES (16 marcas inventadas) en el coche
- `js/patro.js`: 16 logotipos dibujados en código, con su forma, colores e icono. Son: Redline Rush, Taller Nils, Pistón Rojo, Fresko Cola, Kaiju Oil, Voltara, Halcón Frenos, Cometa Pizza, Radio 99.1 Puerto Rojo, Aurora Lubes, Nitrolux, Trueno Bujías, Los Cuernos, Ozono Racing Fuel, Noche Neón y Gold Club. Todas son inventadas; si alguna coincide con una marca real pequeña, se cambia el nombre.
- **Tres huecos** en el coche: PUERTA (grande), ALETA delantera y aleta TRASERA. Se pegan como vinilo nítido encima de la chapa, recortados a la carrocería y con sus brillos y sombras (en `Cars.sprite`).
- Se **desbloquean jugando**: victorias (3/10/25/50), carreras (10/25), liga (rival 4, 7, 11 y la liga entera), 10 km en libre o 4 coches. Noche Neón cuesta 30 ♦; Gold Club, 60 ♦ o viene con el VIP. Cuando uno se desbloquea, el menú avisa: «¡X quiere patrocinarte!».
- **Premio**: +2 % del premio de carrera por cada marca distinta puesta (máx. +6 %). Sale en el resultado como «🏷️ Patrocinadores +N %».
- Entrada: TALLER › VINILOS › botón «🏷️ PATROCINADORES». Los rivales llevan patrocinadores al azar (45 %). Poner uno cuenta para el objetivo «Dale tu estilo» de la guía.
- Los huecos se guardan en el `look` del coche (`spA`, `spB`, `spC`), así que también salen en el perfil público online.
- Probado (Playwright): pantalla, poner marcas en los 3 huecos (bono 6 %), bloqueadas con su condición, Gold Club sin diamantes lleva a la tienda; hoja de 6 carrocerías con logotipos; 39 pantallas y regresiones sin errores.
- **No probado**: móvil real; no se ha visto la línea del bono en una carrera completa (sí el cálculo).

## v0.40 · BURNOUT antes de la salida (gomas calientes = más agarre)
- **Antes del semáforo** (carrera rápida, liga, eventos; no en el tutorial ni en el online en directo) sale un panel «🔥 BURNOUT: MANTÉN ACELERAR». Mientras pisas, la rueda de atrás patina en el sitio: humo, marcas negras, chirrido, motor arriba y vibración.
- La barra de **temperatura de las gomas** va de frías (azul) a en su punto (verde, recuadro) y recalentadas (rojo). Si sueltas en la zona verde: «¡GOMAS EN SU PUNTO!» y **+6 % de agarre** en la salida (menos patinazo). Si te pasas, agarran hasta un 6 % menos. Sin burnout, todo como antes.
  - En física (`js/physics.js`): el agarre se multiplica por `s.gk`. Con un coche de 700 Nm: ET 10,43 → 10,22 s en su punto; recalentadas 10,6 s.
  - Si no tocas nada en 2,8 s, se pasa al semáforo. Si sigues pisando hasta el final, pasas directo al two-step.
- El **rival también quema rueda** (humo y motor). Los rivales de dificultad alta salen con +3 % de agarre.
- Nueva misión diaria: «Haz 2 burnouts con las gomas en su punto».
- AJUSTES: botón «🔥 BURNOUT ANTES DE SALIR: SÍ/NO» para quien no lo quiera.
- El servidor solo limita la aceleración máxima (55 m/s²); con el agarre extra se queda muy por debajo, así que los retos siguen validando.
- Probado (Playwright): burnout corto, en su punto y recalentado (agarre 1,06 / 0,93); pasar al semáforo y correr; pisar sin soltar → two-step → sale (`t33/launch.js`); 38 pantallas y regresiones sin errores.
- **No probado**: móvil real (vibración y si el gesto de mantener se nota natural).

## v0.39 · PRIMER MINUTO: bienvenida, guía de 6 objetivos con premio y «próximo objetivo»
- **Bienvenida** (`js/guia.js`): un jugador nuevo, al llegar al menú, ve a Nils retándole: «¡BIENVENIDO A PUERTO ROJO!» con el botón **¡A CORRER!**, que lanza la carrera tutorial (antes solo salía si encontraba la casilla TUTORIAL). «Más tarde» la cierra para siempre.
- **Guía** (tarjeta en el menú, debajo de RUMORES/DISTRITOS…, con 6 puntos de progreso). Cada objetivo tiene botón que te lleva a donde se hace; al cumplirlo la tarjeta brilla en verde con 🎁 y al tocarla cobras:
  1. primera carrera +5 ♦; 2. comprar una pieza +10 ♦; 3. ganar al primer rival de la LIGA +15 ♦ y +5.000 €; 4. cambiar color/llantas/neón +10 ♦; 5. 1 km en LIBRE +10 ♦; 6. segundo coche +25 ♦ (75 ♦ y 5.000 € en total).
- **Después de la guía** la tarjeta pasa a «PRÓXIMO OBJETIVO» y sugiere sola: premios pendientes en METAS, reparar el motor si está tocado, el siguiente rival de la liga, el coche más barato que aún no puedes pagar (con lo que falta) o ONLINE.
- Arreglado «racha de 1 días» → «1 día».
- Jugadores que ya tenían partida: no ven la bienvenida; la guía les aparece con lo ya hecho listo para cobrar.
- Probado (Playwright): partida nueva → bienvenida → ¡A CORRER! entra en la carrera tutorial; recoger cada uno de los 6 premios (40+5… → 120 ♦, +5.000 €); los botones IR llevan al taller y a la personalización; tarjeta final «siguiente rival»; 38 pantallas sin errores y regresiones sin errores.
- **No probado**: móvil real.

## v0.38 · TIENDA, VIP, economía más apretada y ENTREGA espectacular del coche nuevo
- **Tienda** (`js/tienda.js`, pantalla `tienda`). Se abre con el botón 🛒 TIENDA del menú o tocando el dinero o los diamantes en cualquier pantalla (llevan un «+» verde).
  - **Diamantes**: 0,99 € = 12 ♦; 4,99 = 65; 9,99 = 140 (más vendido); 19,99 = 300; 49,99 = 800; 99,99 = 1.700 (mejor precio). La primera compra de cada paquete va doble, menos el de 1.700 (la nube acepta como mucho +2.000 ♦ por guardado).
  - **Dinero por diamantes**: 10 ♦ = 15.000 €; 50 = 80.000; 150 = 260.000; 400 = 750.000. Antes era 10 ♦ = 25.000 € en COCHES › ÁLBUM; ese botón ahora lleva a la tienda. Debajo sugiere un coche que te llega con un cambio, con botón VERLO.
  - **Pack de inicio** 1,99 € (una vez): 150 ♦, 100.000 € y el **neón DORADO exclusivo**, que no se vende suelto, en NEÓN sale con 🛒 y no lo llevan los rivales.
  - **VIP** 2,99 € por 7 días u 8,99 € por 30. Da: dinero ×2 en carreras (línea «👑 VIP ×2» en el resultado) y en libre, 20 ♦ al día, gasolina y lavado gratis, y corona junto al dinero.
- **Pagos** (`G.Pagos`): todavía no hay pagos reales.
  - En la web, un jugador normal ve los precios y al tocar le sale que llegarán con la app.
  - **Modo prueba** (compras simuladas, sin cobrar): solo la cuenta administradora (la decide el servidor) o el juego abierto en el propio ordenador.
  - Para la app falta `NATIVE_IAP` (Apple/Google, p. ej. con RevenueCat) y que el **servidor compruebe cada compra** antes de dar nada.
- **Te faltan X €** en el concesionario: ya no es un botón muerto; ofrece completarlo con diamantes (1.500 €/♦) y comprar, o ir a por diamantes.
- **Rareza** de cada coche según precio: COMÚN, RARO (10.000+), ÉPICO (30.000+), LEGENDARIO (100.000+), MÍTICO (300.000+); los secretos, SECRETO. Sale en el concesionario y en la entrega.
- **ENTREGA del coche nuevo** (`G.entrega`). Al comprar en el concesionario, en segunda mano o al ganar un coche en el pase:
  - sala a oscuras, persiana que sube y focos;
  - el coche entra rugiendo con los faros, frena y suena la fanfarria;
  - destello, temblor y confeti del color de su rareza; rayos girando detrás;
  - nombre, rareza, sello «¡ES TUYO!» y datos que cuentan (CV, kg, ¼ milla);
  - botones PROBARLO, TUNEAR y GARAJE. Se puede saltar tocando.
- **Economía** (solo partidas nuevas): se empieza con 25.000 € y 40 ♦ (antes 50.000 € y 100 ♦; con el cambio antiguo se compraba un coche de 250.000 € el primer día).
- Probado (Playwright):
  - tienda (3 pestañas, confirmar, celebración), modo web sin app, lo que da cada compra;
  - comprar el Gecko con dinero de menos (10 ♦ → compra → entrega → PROBARLO) y la entrega entera de un MÍTICO;
  - VIP en carrera (+918 € en una carrera de 918) y neón dorado bloqueado;
  - recorrido por las 38 pantallas sin errores; regresiones sin errores.
- **No probado**: móvil real; pagos de verdad, que no existen aún.

## v0.37 · fuera el dinero infinito (aparcar y derrape en recta), 10 llantas 3D, 3 escapes y 3 neumáticos nuevos
- **Fallo de aparcar** (`parkTick` en `js/libre.js`): cada aparcamiento pagaba hasta 320 €, y se podía salir y volver a aparcar en la misma plaza sin límite. Ahora solo cobras si has recorrido **500 m** desde el último cobro, en una **plaza nueva**, cada vez un 20 % menos y como mucho **6 veces por partida**. Si no toca premio, el mensaje dice cuántos metros faltan.
- **Fallo del derrape** (`drift`): con freno de mano y gas a fondo en línea recta se ganaban ~50 €/s sin parar (500 € en 10 s). Ahora en recta casi no puntúa (12 %), el multiplicador solo sube si cambias de carril y cada derrape paga como mucho 250 €. Los derrapes de verdad (cambiando de carril) puntúan igual que antes.
- Revisado sin cambios (no dan dinero sin fin): compraventa de coches y segunda mano (vender siempre da menos que comprar), contratos, álbum, retos online, radares, persecuciones, «por los pelos», cofres y pase.
- **10 llantas nuevas en 3D** hechas en Blender (`tools/blender/accesorios.py`): Beadlock drag, Turbofan, Cruz, Tornado, Copa honda, Direccional, Artillería, Palas, Escalón y Satélite (1.200–7.500 €; Satélite 20 ♦). En total 38 llantas, en 4 páginas.
  - `accesorios.py llantas` ya no repite las hechas y guarda la lista entera.
  - Los discos con agujeros salen con sombreado plano (en suave salían manchas).
  - `spoke(..., fit=True)` hace que los radios muy girados acaben en el aro.
- **3 salidas de escape nuevas** (Blender): Cuádruple, Hexagonal (titanio) y Ovalada. ESTÉTICA › KIT las pone en 5 columnas.
- **3 neumáticos nuevos**: Raya verde, Letras rojas y Doble banda.
- Probado (Playwright):
  - aparcar en la misma plaza y en la de al lado no paga; 600 m después sí (260 €);
  - derrape en recta 10 s: 31 € en total;
  - tienda de llantas y neumáticos, y las 10 llantas dibujadas en el juego;
  - recorrido por las 37 pantallas tocando al azar, sin errores;
  - regresiones (libre, gasolinera, social, colección, pase, mapas, salida, banco), sin errores.
- **No probado** en móvil real.

## v0.36 · neones de los bajos más vivos
- Los neones se ven ahora como en los juegos de arrancones de referencia: una **mancha de luz plana y fuerte en el asfalto de rueda a rueda**, con halo suave alrededor, el hueco bajo el coche iluminado y un poco de color en la parte de abajo de las ruedas (`drawNeon` + `neonTint` en `js/cars.js`).
- Antes la sombra del coche se pintaba encima del neón y lo apagaba; ahora va después de la sombra.
- La luz se pinta en una capa aparte con los bordes difuminados (`neonBuf`), así arcoíris y «ola» siguen cambiando de color a lo largo del coche. Respira, latido y estrobo, igual que antes.
- Probado (Playwright): carrera y garaje con neón morado y con arcoíris + ola, sin errores; regresiones lib17, col, maps y launch sin errores. **No probado** en móvil real (rendimiento con varios coches con neón).

## v0.35 · solo en horizontal, pantalla «Gira el móvil» y detección del dispositivo
- **Se acabó el giro automático**: antes, con el móvil en vertical, el juego se giraba 90°. Ahora Redline Rush se juega **solo en horizontal**. En un móvil o tableta en vertical sale «GIRA EL MÓVIL» (`#girar` en `index.html`) y el juego **se pausa**: no avanza nada (ni carrera, ni libre, ni rivales), los motores se callan y el audio se suspende (`main.js`, inicio de `frame`). Al volver a horizontal sigue donde estaba. En el ordenador no se bloquea nada aunque la ventana sea estrecha.
- **`js/device.js`** (nuevo, `window.DEVICE`): tipo (`iphone`, `ipad`, `android`, `android-tablet`, `tablet`, `ordenador`), nombre, pantalla táctil, densidad, muesca, si es app instalada y **modo ahorro** (`low`: iPhone de 4,7″ o menos, ≤3 GB de memoria o Android de ≤4 núcleos).
  - iPhone: Safari no dice el modelo; se **deduce** por el tamaño de pantalla y la densidad (p. ej. 393×852 @3 = «iPhone 14 Pro / 15 / 15 Pro / 16»). Varios modelos comparten tamaño, por eso sale el grupo.
  - Android: el modelo sale del navegador (`userAgentData` en Chrome).
  - El aviso cambia según el sistema: iPhone/iPad → quitar el candado de rotación en el Centro de control; Android → activar «Girar automáticamente».
  - Android: al primer toque pide pantalla completa y **bloquea la orientación en horizontal** (`screen.orientation.lock`). En iPhone Safari no lo deja ninguna web: allí manda la pantalla de aviso. La app instalada ya pedía horizontal en `manifest.webmanifest`.
  - Si el diálogo de la cuenta está abierto, el aviso se mete dentro (si no, el diálogo lo taparía).
- **Modo ahorro**: resolución máxima ×2 en vez de ×3 y 45 % menos partículas de humo.
- AJUSTES muestra el dispositivo detectado, la calidad y «solo en horizontal».
- Probado (Playwright, emulando iPhone 15 Pro, Pixel 7, iPhone SE y ordenador): en vertical sale el aviso y el reloj del juego no avanza; girar en plena carrera la pausa con el audio suspendido y al volver sigue; con el diálogo de cuenta abierto el aviso queda encima; ordenador con ventana vertical juega normal; nombres detectados bien. Regresiones lib17, gas, t21, soc, col, pase, maps, launch y dyno sin errores.
- **No probado** en un iPhone ni un Android de verdad (el bloqueo de orientación de Android y el aviso de iOS solo se han visto emulados). En una carrera online en directo, girar a vertical pausa solo tu pantalla: el rival sigue.

## v0.34 · cajas de 7 y 8 marchas, radar de tráfico en libre, menos coches y caminos de tierra y barro hechos en Blender
- **Caja de cambios** (PIEZAS › Caja de cambios, `PARTS.cambio`): 7 vel. secuencial (11.000 €) y 8 vel. doble embrague (24.000 €). Las marchas se reparten entre la 1ª y la última que tengas en REGLAJES, todas igual de juntas (`Cars.tuneOf`): al cambiar caen menos las vueltas. Cambian más rápido y **sin soltar gas** (`flatShift`: el turbo no se descarga). Con turbo ganan 0,1–0,2 s en el ¼ de milla; sin turbo, casi nada. REGLAJES y CENTRALITA (turbo por marcha) se ajustan a 7 u 8 filas.
- **Radar de tráfico en libre** (`laneRadar`): debajo de la gasolina, un minimapa de los 4 carriles (60 m detrás a 220 m delante) con cada coche coloreado según el tiempo que falta para alcanzarlo. En el borde de la carretera, a la altura de cada carril: «▶ 44 m · 4,4 s» del coche de delante y «◀ 2,1 s» si te viene uno por detrás más rápido (amarillo < 6 s, naranja < 3 s, rojo < 1,5 s parpadeando). Sustituye al aviso de «⚠ 85 m ▶» que salía solo para tu carril.
- **Menos tráfico**: 6 coches en vez de 12 y más separados. Los que te alcanzan por detrás en tu carril frenan detrás de ti (o te adelantan por otro carril) en vez de embestirte.
- **Caminos de tierra hechos en Blender** (`tools/blender/camino.py`): suelo en 3D con roderas en los 4 carriles, baches, piedras y charcos que reflejan el cielo; se repite sin costura. `assets/scenes/tierra.jpg` en Sierra, Bosque de otoño y Bosque de la Niebla; `barro.jpg` (más mojado y oscuro) en el mapa nuevo. Dunas sigue con su arena.
- **Mapa nuevo: Camino del Barro** (`tools/blender/mapas.py barro todo`): campo después de la lluvia, colinas sembradas, granja con granero y silo, molinos de viento al fondo, valla de madera, balas de paja y árboles. Vale para carreras y libre. En libre, la rueda trasera lanza pegotes de barro (más si patina) y el coche se ensucia antes.
- Arreglado: en los caminos de tierra salían rayas de carril de colores (se pintaban con el último color usado). Y las partículas de choques nunca se borraban (un comentario se había comido el filtro): ahora sí.
- Probado (Chromium): piezas y reglajes con 8 marchas, ¼ de milla con 6/7/8 marchas (con y sin turbo), carrera en Camino del Barro y en Sierra, libre en autopista, sierra y barro (radar, avisos por carril y pegotes), regresiones de libre, gasolina, aparcar, vida, t21, social, colección, pase, mapas, salida y banco sin errores.
- **NO probado:** en iPhone real. No se ha medido el rendimiento en un móvil lento con el radar y las partículas.
- Lo de «cambios así de chicos» del vídeo se ha entendido como marchas cortas y juntas (caja de 8). Que el cambio sea mejor o peor según cuándo pulses ya existía (perfecto / bueno / pronto / tarde).

## v0.33 · pantalla RICJURAM STUDIOS, humo con física, sonido propio de cada coche, salida derrapando, vibración y averías
- **Pantalla de carga** (`index.html`, `#studio`): al abrir el juego sale «RICJURAM STUDIOS» con aguja, brillo y barra de carga. Se quita cuando han pasado 2,4 s y el juego ya ha cargado (8 s como mucho), o con un toque. Probado también con un archivo retrasado 5 s: espera a que cargue. Solo una vez por sesión (`sessionStorage`), no al recargar.
- **Humo con física** (`Cars.drawExhaustSmoke`, ahora partículas): cada bocanada sale de la boca del escape con su chorro, la frena el aire, sube con el calor, crece y se va deshaciendo. Entra poco a poco al acelerar (~0,6 s) y al soltar la nube se queda en el aire y se disipa sola, sin cortes. Igual en carrera, libre (derrapes), banco de potencia y tienda. En carrera, el humo de las ruedas también va creciendo según el tiempo patinando.
- **Salida de drag**: en verde la rueda trasera patina (más con mucha potencia, menos con buenas gomas; los eléctricos menos), deja goma, humo, chirrido, aplasta el neumático y levanta el morro. **Ruedas** con giro propio de la trasera, desenfoque de movimiento y neumático que se deforma.
- **Vibración** (`G.vib`): salida, cambios (perfecto/normal), nitro, choques y llegada. AJUSTES › 📳 VIBRAR para quitarla. Android usa `navigator.vibrate`; en iPhone (Safari no lo tiene) se usa el interruptor nativo de iOS 18, que da un toque corto.
- **Sonido propio de cada coche** (`Cars.voiceOf` → `Snd.voice(id, perfil, turbo, carácter)`): además del tipo de motor, cada coche tiene su tono (más par = más grave), y lo que montas cambia cómo suena: escape (volumen y graves), levas de carreras (ralentí a golpes), admisión de cono (se oye aspirar), motor y centralita (más bruto), turbo grande y downpipe (silba más). Si está averiado, falla y petardea sordo. Son las grabaciones y el sintetizador de siempre procesados por coche, **no grabaciones de coches reales**.
- **Averías del motor** (`up.mec`, de 0 a 1): suben con golpes fuertes en libre, un poco en cada carrera (más con nitro o muy preparado) y vienen de serie en los coches de segunda mano (más si está trucado). Con avería: −35 % de par como mucho, menos turbo, cambios más lentos, menos agarre y tirones (fallos de encendido en la física). Desde el 60 %: «⚠ MOTOR AVERIADO» y vapor saliendo del capó. Se arregla en TALLER › ESTÉTICA › **REPARAR** (antes CHAPA), que ahora tiene Motor y Chapa; el garaje avisa y lleva directo. Vender un coche averiado da menos.
- Probado (Chromium): pantalla de carga (capturas 0,5–3,2 s y recarga), salida con bravo preparado y diésel, humo parado y en marcha, banco, avería en el garaje (aviso y vapor), pestaña REPARAR y su cobro, compras de segunda mano (avería según daños, km y trucado), carrera con motor al 80 % (más lento, sin errores), potencia y ¼ de milla con 0/30/60/100 % de avería, voces creadas sin errores. Regresiones: libre, gasolina, aparcar, vida, t21, inicio, social, colección, pase y mapas sin errores.
- **NO probado:** en iPhone real (ni la vibración con el truco de iOS 18 ni el sonido), y el sonido no se ha escuchado: solo se comprobó que se crea y funciona sin errores.

## v0.32 · online en el servidor de verdad, administración, antitrampas, contratos del taller y 6 mapas
- **Online fuera de Claude**: todo lo social va al servidor del juego de fútbol (`api.legendcourt.com`, mismo sistema que «Legend Court»), con la cuenta de Firebase. Se quitó todo lo de «compartir con Claude / jugar en Claude»; el artefacto de Claude ya no tiene online.
  - `js/net.js` (nuevo): llamadas a `/rr/...` con el token de la cuenta, avisos, regalos y suspensiones. Sin cuenta (invitado) sale un cartel para ENTRAR CON MI CUENTA.
  - AMIGOS Y RETOS (`js/online.js`), CLUB con 💬 CHAT, garaje de amigos (con ⚠ DENUNCIAR) y OBRA (`js/social.js`) usan el servidor.
  - DIRECTO (`js/vivo.js`): PARTIDA RÁPIDA (te empareja con cualquiera online), CREAR SALA / UNIRME con código y 🏆 CLASIFICACIÓN. El servidor da la salida y decide quién gana; +1.000 € solo si él confirma la victoria.
- **Administración** (`js/admin.js`): botón 🛡 ADMIN en el inicio solo para la cuenta de la persona dueña (el servidor la reconoce por el correo verificado; no hay correo en el repositorio, solo su huella SHA-256). Jugadores (recientes, marcados, suspendidos, buscar), regalar dinero/diamantes, suspender y quitar, borrar marcas, ver el registro, MI CUENTA (darse dinero y diamantes), AVISO para todos y DENUNCIAS.
- **Antitrampas** (en el servidor): las carreras de retos y directo se comprueban con la grabación (tiempo mínimo, velocidad y aceleración posibles, que cuadre la duración); el dinero y los diamantes declarados no pueden subir más rápido de lo que se puede ganar jugando (si no, marca y, si es enorme, suspensión automática de 30 días); límites de chat y de peticiones. Firestore ya limitaba +1M € y +2000 ♦ por guardado.
- **Grabación de la carrera** (`js/race.js`): ahora se toma dentro del paso de física e interpolada. Antes, con un móvil lento, un fotograma largo repetía una muestra y la siguiente saltaba, y el servidor podía rechazar una carrera limpia. `?srv=` (servidor de pruebas) solo funciona en localhost, para que un enlace trampa no mande el token de la cuenta a otro servidor.
- **Dinero inicial** de las cuentas nuevas: 50.000 € y 100 ♦ (las cuentas que ya existen no cambian).
- **Contratos del taller** (`js/contratos.js`, EVENTOS › CONTRATOS): 3 encargos al día de clientes distintos. Aceptas, el coche del cliente entra en tu garaje (no se vende, no se apuesta ni cuenta en el álbum), lo preparas como pide (CV, tiempo en ¼ de milla, pintura o llantas; las piezas las pagas tú) y al entregarlo cobras (más que lo que cuesta) y 2–4 ♦. Plazo de 3 días; si caduca, el cliente se lo lleva sin pagar. Aviso en el taller con el progreso. EVENTOS es ahora una rejilla de 4×2.
- **6 mapas nuevos** con el generador 3D (`tools/three/mapa.html?m=<id>`): Puerto Óxido (contenedores y grúas al atardecer), Bulevar Neón (noche, edificios y rótulos de neón), Costa Coral (playa, palmeras, casetas y sombrillas), Canal Seco (canal de hormigón con grafitis y torres eléctricas), Polígono 404 (naves, palés, anochecer) y Distrito Lluvia (noche con lluvia y relámpagos). También salen en el directo.
- Probado (Chromium, con el servidor en local y base en memoria): perfiles, buscar, amistad, reto con fantasma comprobado en el servidor y respuesta, club con chat, garaje y obra, partida rápida entre dos páginas con victoria confirmada (5 veces, una con el procesador 6 veces más lento), regalo del admin a otro jugador y a sí mismo, suspensión; contratos (aceptar, preparar, entregar y cobrar, caducar, no vender); los 6 mapas dibujados; regresiones de libre, gasolina, aparcar y vida. En producción: `/rr/health` y CORS desde GitHub Pages.
- **NO probado:** con cuentas reales de Firebase en producción (no se crean cuentas de prueba en el proyecto real) ni en iPhone.

## Cuentas y guardado en Firebase Spark (sin cargos)
- Inicio obligatorio con Google o correo, apodo y edad privada. Sesión persistente y partida por UID: monedas, diamantes, coches, mejoras, historia y el resto de `G.save`.
- Guardado agrupado, copia local por cuenta, reintento al volver la conexión y transacciones con revisión para no pisar otra partida. Importación opcional del guardado antiguo. Se elimina el relleno de 20 millones de pruebas.
- Proyecto real `redline-rush-4e410`, Firestore en Madrid; Authentication habilitado. Reglas privadas por propietario publicadas y dominio de GitHub Pages autorizado. Continúa Spark, sin facturación.
- La economía sigue ejecutándose en el cliente: no se promete impedir la manipulación de la propia partida. El PR #18 de servidor queda sustituido. Detalles y límites en `FIREBASE.md`.
- Probado con Authentication/Firestore emulados y Chromium: registro, perfil, importar partida, gastar y recuperar monedas, sesión al recargar, otro dispositivo, conflicto, conexión interrumpida y cerrar sesión; reglas rechazan accesos ajenos y datos inválidos. Sin probar en iPhone físico ni con carga de muchos jugadores.

## Humo diésel muy abundante (vídeo de referencia nuevo)
- Diésel preparado: nube negra grande desde la salida, aun antes de que cargue el turbo; aumenta bajo carga. Gasolina y eléctricos mantienen su lógica anterior.
- Sale de la boca del escape montado: capó si se ha comprado/montado, o escape trasero en caso contrario. También funciona en los rivales diésel.
- 44 masas de humo superpuestas, con textura precalculada y reutilizada; estela larga y gruesa que crece y se desplaza hacia atrás con la velocidad. Los modos Discreto/Según motor/Competición conservan diferencias de volumen.
- Entrada progresiva al acelerar y disipación al soltar gas o terminar. Cada carril mantiene su propia emisión para que no se mezclen densidades de coches distintos.
- Probado: render y comprobaciones de densidad/tamaño, ambos puntos de salida, acelerador, selección de humo y separación de emisores. Sin probar en iPhone real ni con muchos rivales en un móvil.


## v0.31 · siete mapas más en 3D y selector de mapas por páginas
- Generador nuevo `tools/three/mapa.html?m=<id>` (una configuración por mapa: cielo, montañas, horizonte de fábricas o pueblo, mar, objetos del borde). Render: `GEN=1 MAP=<id> node render.js` con un servidor en 8766 y `three.module.min.js` al lado.
- Mapas: **Cumbre Fría** (nieve, pinos nevados), **Vega del Motor** (campos, canal, casas), **Dunas del Sol** (tierra con barro, banderas, carpas, cactus), **Isla del Faro** (anochecer, faro), **Aeródromo Olvidado** (hangares, torre de control, manga de viento), **Fundición Roja** (noche, fábricas y chimeneas encendidas), **Autocine Lunar** (noche, luna, pantalla, palmeras, farolas). Ya son 18 mapas.
- Carrera rápida y Libre: los mapas van en páginas de 5 con flechas.
- Probado (Chromium): libre en los 7 mapas, menús de libre y carrera rápida, regresiones. Sin probar en iPhone.

## v0.30 · rumores, distritos con jefe, club, garajes de amigos y obra entre todos
- `js/social.js`. Accesos nuevos en el inicio: 📱 RUMORES, 🏙 DISTRITOS, 👥 CLUB, 🏗 OBRA (debajo del título).
- **Rumores**: 3 mensajes que cambian cada 3 días: quedada (3 km en un mapa → 8 ♦), piezas tiradas (5 km en un mapa → llantas, o 15.000 € si ya las tienes) y pista de un coche secreto. Botón IR abre libre en ese mapa. `save.soc.rum`.
- **Distritos**: reputación por mapa (1 km en libre = 10, victoria allí = 25; `km_<mapa>`, `win_<mapa>`), 5 niveles. Al nivel 3 se reta al JEFE (coche preparado, IA difícil); ganarle da 15 ♦ y 40.000 € una vez. `save.dist`.
- **Club** (solo en la página de Claude, base compartida): crear (nombre, emblema y color; el dueño lo cambia) o unirse; miembros con km y victorias de la semana; 5 objetivos semanales sumando a todos, cada uno da diamantes. Colección nueva `clubs` (lectura view, escritura interact). La pertenencia va en el perfil (`club`).
- **Garaje de amigos**: en AMIGOS toca una fila para ver hasta 8 coches suyos con su aspecto (el perfil público ahora lleva `garaje`, `kmT`, `wk`, `ncar`).
- **Obra entre todos**: «Circuito del Puerto» en 5 etapas que se dibujan (vallas y máquinas, asfalto, gradas, luces, inauguración con fuegos) según los km en libre de todos; 10 ♦ por etapa. Sin base compartida cuentan solo tus km.
- Probado (Chromium, base compartida simulada): rumores y premio, distritos y carrera contra el jefe, club (lista, objetivos, recoger), garaje de un amigo, obra. Sin probar con varias personas reales en Claude ni en iPhone.

## v0.29 · ideas de ChatGPT: álbum, restauración, tienda ♦ estética, 8 secretos más y 2 mapas
- **ÁLBUM** (`js/coleccion.js`, COCHES › ÁLBUM): todos los coches que has tenido (aunque los vendas), siluetas de los que faltan y «?» en los secretos; premio cada 5 coches (diamantes y dinero). Se guarda en `save.album`.
- **PROYECTO DE RESTAURACIÓN** (COCHES › RESTAURAR): el «Bruma 77» (brisatd) abandonado en un granero, en 5 fases (grúa, chapa con 3 trabajos, interior con 10 km en libre, motor con 5 victorias, pintura con color a elegir). El coche se ve oxidado, sucio y abollado y mejora en cada fase. `save.resto`.
- **TIENDA ♦** (tocando los diamantes arriba a la derecha, fuera de carreras): solo estética, como pidió ChatGPT (nada de potencia ni agarre). Humo de color (6 colores, 25 ♦, por coche: `look.smokeCol`, `drawExhaustSmoke(..., tint)`), celebración al ganar (confeti, fuegos, rayos) en los resultados, cambio de 10 ♦ por 25.000 €, acceso al PASE ORO. `save.tienda`.
- **8 coches secretos más** (se añaden a `G.Secretos.SECRETS`): chaser (30 cambios perfectos), mini (20 salidas perfectas), camaro (50 victorias), samurai (100 km en libre), c10 (15 km en Salinas), alpine (15 km en Niebla), testa (25 coches en el álbum), brisatd (restauración). Los contadores son desde v0.26. Quien ya los tenía los conserva.
- **Mapas** con three.js: «Bosque de la Niebla (tierra)» (pinar al amanecer, barro) y «Salinas Blancas» (salar al mediodía, postes, letrero, bidones). Libre cuenta km por mapa (`km_<mapa>`).
- No hecho de la lista: club de amigos, garaje visitable por amigos, rumores, reputación por distritos, construcción comunitaria (necesitan servidor o mucho más trabajo).
- Probado (Chromium): álbum y premio, restauración completa con color, comprar humo rojo y confeti, cambio de diamantes, secreto chaser, libre en los dos mapas, regresiones. Sin probar en iPhone; el humo de color en carrera solo visto en la tienda.

## v0.28 · pase de temporada nuevo con PASE ORO, 7 piezas más, mapa Bosque de otoño y 7 sonidos
- **Pase** (`js/pase.js`, METAS → VER EL PASE): pantalla completa con fila GRATIS y fila ORO, tarjetas con dibujo del premio (llantas, diamantes, dinero, coche), línea de progreso, días que quedan y animación al recoger.
  - PASE ORO: 120 ♦ (se compra una vez). Premios ORO: diamantes, dinero (máx. 150.000 € por premio por el límite de +1M por guardado en la nube), 9 llantas y el coche **gt40** al nivel 30. Se guarda dentro de `save.pase` (`oro`, `got2`): no añade claves nuevas.
- **Piezas nuevas** (`js/cars.js` PARTS, taller → PIEZAS ahora por páginas): turbo grande, inyectores, combustible (E85), volante motor, diferencial (agarre `mu`), chasis (−kg) y **bloque motor**, que sube el tope de CV del coche (`capK`, hasta +28 %). Las que no tienen dibujo usan emoji.
- **Mapa «Bosque de otoño (tierra)»** renderizado en 3D (`tools/three/otono.html`; `MAP=otono node render.js`), con barro como en la Sierra.
- **Sonidos nuevos** (ElevenLabs): surtidor, lavado, grava (en tierra), fanfarria (pase), turbo grande y llave de impacto (piezas), sensor de aparcar.
- La barra de la cuenta solo se ve en inicio y ajustes (tapaba botones abajo).
- Probado (Chromium): comprar PASE ORO, recoger gratis y oro, coche del nivel 30, piezas (lince 188 → 294 CV, tope 390 → 500), mapa otoño en libre y carrera, regresiones de libre, gasolina, aparcar, vida y menús. Sin probar en iPhone ni cómo suenan los sonidos nuevos con cascos.

## v0.27 · mapa Sierra (tierra) en 3D y barro en el coche
- **Mapa nuevo «Sierra (tierra)»** (`js/scenes.js`): cielo, montañas nevadas, colinas, pinos, valla de madera y pacas de paja renderizados en 3D con three.js (`tools/three/sierra.html` + `render.js`; copia `three.module.min.js` al lado para volver a renderizar). Capas que se repiten sin costura.
- Camino de tierra (`dirtRoad`): roderas, piedras y charcos de barro; sin rayas de carril.
- **Barro**: en libre y carreras sobre tierra el coche se ensucia (`cfg.mud`); se ve en la carrocería y en ruedas/llantas. Polvo detrás del coche en libre.
- **Lavar**: 🧽 40 € en la gasolinera (libre) y en el taller, pestaña chapa («Barro X %»).
- Probado (Chromium): libre y carrera en Sierra, barro 0,94 guardado, miniatura en el menú de libre, regresiones de libre, gasolina, aparcar y vida. Sin probar en iPhone real.

## v0.26 · gasolina y gasolineras, aparcar, coches secretos, llantas y vinilos
- **Gasolina** (`js/libre.js`, solo en libre y trabajos):
  - Gastas más con el pie a fondo, a altas vueltas, con nitro y con motores potentes. El depósito dura unos 8–12 km; el nivel se guarda en cada coche (`fuel`).
  - Barra ⛽ bajo el cuadro con la distancia a la próxima gasolinera. Aviso de reserva por debajo del 18 %. Sin gasolina el coche no acelera: GRÚA por 300 € (te deja un 20 %).
  - Eléctricos: «batería» y cargador.
- **Gasolineras**: una cada 1.600 m (desde los 700 m), en la acera de enfrente, con marquesina, surtidores, poste de precios y luz de noche. En esos tramos no hay coches aparcados.
  - Para repostar: carril de arriba y parado. Sale el surtidor con LLENAR o +10 L (gasolina 2,50 €/L, gasóleo 2,30 €/L, carga 0,90 €/kWh).
- **Aparcar**: por el carril de arriba y despacio, la plaza libre más cercana se marca (amarilla; verde si estás alineado). 🅿 APARCAR AQUÍ mete el coche en la plaza con animación. Paga 60, 160 o 320 € según lo centrado que quede, cuenta para metas (`aparcar`) y luego tienes SALIR DEL SITIO. Aparcado no te chocan ni puedes cambiar de carril.
- **Coches secretos** (`js/secretos.js`): 8 coches que no se compran. En el concesionario salen como silueta negra con «?» que brilla, nombre «? ? ?», la pista y una barra de progreso.
  - Delta: 3 torneos.
  - Yaris: 15 trabajos.
  - Cuda: 10 huidas de la policía.
  - Tauro: 5 usados comprados.
  - Quattro: 5 victorias online en directo.
  - Cobra: todas las estrellas de un mapa.
  - GT40: terminar la historia.
  - LMP: nivel 30.
  - Al cumplir el reto llega a tu garaje con aviso. `Save.buy` los rechaza y no salen en segunda mano.
  - `G.save.cnt` cuenta cada evento de METAS (envoltorio de `G.Metas.ev`).
- **Llantas**: 14 diseños nuevos dibujados (28 en total). Se compran una vez, con dinero (800–6.500 €) o diamantes (Carbono 30, Malla doble 15), y valen para todos los coches (`unlocks['wheel:x']`). Rejilla nueva con el dibujo de cada llanta, por páginas.
  - Tamaños 19" y 20". Neumáticos: letras amarillas, raya roja y raya azul.
- **Vinilos**: 10 nuevos (28), en rejilla de 6 columnas para que quepa todo.
- La pastilla de la nube se oculta también en ESTÉTICA (tapaba botones).
- Probado (Playwright):
  - Repostar y grúa.
  - Aparcar perfecto (+320 €) y salir.
  - Secreto: comprar → rechazado; con 3 torneos → desbloqueado.
  - Comprar llanta (−2.500 €).
  - Capturas de llantas, vinilos, silueta y gasolinera.
  - Regresiones de menús, carrera, libre y vida.
- Sin probar: cuánto dura el depósito jugando a mano, iPhone real.

## v0.25 · online en directo, música del menú y app instalable
- **Online en directo** (`js/vivo.js`, botón ONLINE del inicio):
  - Crear sala da un código de 4 letras, con botón COMPARTIR (WhatsApp, etc.). El amigo entra con UNIRME.
  - Cara a cara con los dos coches, caras de piloto y marcador. El anfitrión da la salida y luego la REVANCHA.
  - Cada uno simula su coche y manda su posición cada 0,05 s; el otro lo ve en directo en su carril (`liveStep` en `js/race.js`, adelanta con la velocidad si llega tarde).
  - Gana el menor tiempo de reacción + ¼ de milla. Ganar da 1.000 € y XP de amigo. Si el otro se va o se corta, se avisa; hay reconexión de 18 s, como en el fútbol.
  - Servidor: el mismo del fútbol (`wss://api.legendcourt.com`, sala `futbol` de Colyseus, que solo reenvía mensajes). El dominio `ghostproloco.github.io` ya estaba permitido. Los códigos van con «RR» delante para no cruzarse con salas del fútbol. **No se ha tocado el servidor.** Cliente: `js/colyseus.js` (colyseus.js 0.16.11, MIT, copiado del fútbol). `?srv=ws://...` usa otro servidor.
  - Todo lo que llega del otro se limpia (`safeCar`): colores hex, textos cortos y piezas numéricas.
  - Dentro del artefacto de Claude el directo no conecta (dominio no permitido): AMIGOS Y RETOS sigue allí.
- **Música del menú**: «Nocturnal Gear» (la pasó la persona dueña), en `assets/music/menu.mp3` (128 kbps, volumen normalizado). Va por `<audio>` enganchado al contexto de audio para que el volumen funcione en iPhone. Suena en menús, se apaga en carrera y en libre, y arranca con el primer toque. AJUSTES › Sonido: TODO / SIN MÚSICA / NADA.
- **App**: `manifest.webmanifest`, `sw.js` (red primero; sin red usa la copia guardada) e iconos provisionales en `icons/` (recorte de la portada). En Safari: Compartir › Añadir a pantalla de inicio; se abre a pantalla completa. AJUSTES lo explica.
- Probado:
  - Directo con dos navegadores y el servidor del fútbol en local: emparejar, coches, carrera, mismo resultado en los dos, marcador, revancha y aviso al irse.
  - Música: suena y se quita.
  - Regresiones: menús, carrera, foto y vida.
- Sin probar: contra el servidor de producción real, dos móviles reales, la app instalada en un iPhone y la música en un iPhone.

## v0.24 · vida de piloto: segunda mano, trabajos y tu piloto
- **Segunda mano** (`js/vida.js`, botón 🔑 en el CONCESIONARIO y tarjeta en EVENTOS): 6 coches usados al día, los mismos para todos ese día porque se sacan con una semilla de la fecha. Cada uno trae vendedor y frase, km, golpes y a veces mejoras y llantas. El 20 % son **trucados**: enseñan pocos km y cero golpes, y al comprarlos aparece un aviso con los km y daños reales. La pestaña VENDER pide confirmación y paga según precio, km, golpes y mejoras; siempre por debajo de lo que costaría de segunda mano, así que comprar y revender no da dinero. No deja vender el único coche y guarda en la nube tras cada venta.
- **Trabajos** (tarjeta en EVENTOS, `opts.job` en `js/libre.js`):
  - Reparto: 2,2 km en 95 s; cada golpe quita un 15 % del pago.
  - Taxi: 2,6 km. Ir a más de 140 km/h o chocar baja la propina.
  - Traslado: 1,8 km; con un solo golpe no se cobra.
  - Durante el trabajo hay un cuadro con tiempo, metros y pago, y meta a cuadros. Al terminar sale el resumen con OTRA VEZ y TRABAJOS. Mientras dura un trabajo no aparece la policía al azar.
- **Tu piloto** (AJUSTES): eliges cara (25) y color de casco (8). Se ve en la foto de llegada y en la cabecera de AMIGOS. No se ha añadido al perfil online publicado: cambiaría las reglas de la base de datos del artefacto.
- EVENTOS ahora en 3×2 tarjetas. Metas: XP por `usado` (25) y `trabajo` (50). La pastilla de la nube se oculta en SEGUNDA MANO, donde tapaba precios.
- Arreglado un fallo antiguo poco frecuente: con una semilla baja, una plaza de aparcamiento justo detrás de la salida daba un índice negativo y fallaba el dibujo.
- Probado (Playwright, sin cuenta):
  - Comprar un usado y venderlo: se cobra menos de lo pagado.
  - Reparto completo: cobra y suma a `jobs`.
  - Traslado con golpe: no cobra.
  - Cambiar cara y casco; foto de llegada con la cara.
  - Regresiones: menús, libre, carrera, foto y online.
- Sin probar: iPhone real, el límite de 140 km/h del taxi en una partida real y el trucado visto en pantalla (solo por código).

## v0.23 · repetición de la carrera y más realismo
- **Repetición** (`js/race.js`, botón ▶ REPETIR en el resultado): se graban los últimos ~9 s de cada coche (posición, velocidad, rpm, marcha, nitro, patinar, cabeceo…) y se repiten los 3,6 s antes de la meta y la frenada, en bucle, con bandas de cine. Tres cámaras (que sigue, en la meta y la del rival), velocidad x0,25 / x0,5 / x1, petardeo al cambiar de marcha y sonido del motor con las rpm grabadas. 📷 FOTO hace la foto de llegada desde la repetición (sin marcadores). Al volver, todo queda como estaba (`replayStart`/`replayStop`).
- **Goma en el asfalto**: marcas viejas oscuras en la zona de salida de cada carril y marcas nuevas por donde patina cada rueda trasera.
- **Golpe de cámara** al meter marcha (más fuerte si el cambio no es perfecto) y **viento** a más de ~190 km/h.
- Mi coche se dibuja en su posición real (`sx(R.me.d)`), para que la cámara pueda moverse.
- Probado (Playwright): carrera completa con un diésel, repetición con las tres cámaras, cambio de velocidad, foto desde la repetición, volver al resultado; regresiones de carrera, historia, taller y eventos sin errores. **Sin probar** en iPhone real.

## v0.22 · pantalla de cuenta nueva, jugar sin cuenta y 14 coches de barrio
- **Pantalla de cuenta rediseñada** (`index.html` + `src/firebase-cloud.js`, recompilado en `js/firebase-cloud.js`): ocupa toda la pantalla con la portada del juego al fondo (zoom lento y rayas de velocidad), logo REDLINE RUSH con brillo, ventajas de la cuenta y una tarjeta con **Continuar con Google** (botón blanco con su G), correo y contraseña en una fila, ENTRAR / CREAR CUENTA y «¿Olvidaste la contraseña?». Se adapta a móvil en horizontal (sin scroll), en vertical y a ordenador. El perfil pide apodo y edad en una fila y el botón es «¡A CORRER!». Con sesión abierta muestra la ficha del piloto (inicial, nombre) y los botones. Mismos `id` que antes, así que la lógica de Firebase y sus pruebas no cambian.
- **Jugar sin cuenta** (nuevo): botón en la tarjeta. Guarda como antes, solo en el dispositivo (`rr.save`), y lo recuerda (`rr.guest`) para entrar directo la próxima vez. El botón de abajo a la derecha pasa a decir «Entrar»; al crear una cuenta se ofrece conservar esa partida (la importación que ya existía). Al cerrar sesión se olvida el modo sin cuenta. Así el juego también funciona donde Firebase no está autorizado (la versión publicada en Claude).
- La pastilla de la nube y el botón de cuenta se ocultan en carrera y en libre (tapaban el pedal de GAS).
- **14 coches nuevos de barrio** (dibujos de ChatGPT de coches que se ven por España; nombres y marcas inventados, marcas nuevas **Duca** (Italia) y **Rhein** (Alemania)): Iberia Seiscientos (1.500 €, el más barato), Duca Bambino, Iberia Cubo, Duca Monte 4x4, Iberia Furgo (diésel), Iberia Familia, Iberia Brisa 1.9 TD (diésel), Lince Tornado TDI (diésel), Rhein Viva 16V, Lyon Félin XS, Lyon Zéphyr VTS, Albion Corsario XR, Iberia Brisa GTi y Lyon Xara VTS (8.500 €). Potencias de serie ajustadas con `tools/ajustar.js` (de 25 a 121 CV). Los TDI son **diésel de serie** (`tdi: true`: sonido diésel, corte a 5.400 rpm, humo negro y sin petardazos); si se cambia el motor y luego se vuelve al de serie, vuelve a ser diésel.
- `tools/sprites.py`: listas con los 14 ids; ruedas a mano para Familia y Xara (pasos rellenos de negro). `tools/faros.py` vuelto a pasar (solo añade los nuevos). Recortes limpios en la carpeta de trabajo, no en el repositorio.
- Para recompilar Firebase sin `npm ci` completo: instalar `firebase@13.5.0` y `esbuild@0.28.2` en otra carpeta y ejecutar `NODE_PATH=<carpeta>/node_modules REDLINE_NODE_PATH=<carpeta>/node_modules node tools/build-firebase.cjs`.
- Probado (Playwright): pantalla de cuenta en 844×390, 390×844 y 1280×720 sin errores; jugar sin cuenta (entra al juego, guarda, al recargar entra directo); abrir la cuenta desde el modo sin cuenta; hoja con los 14 coches; regresiones de menús, libre, carreras, eventos, taller, online (imitación) y grafo de la historia. **Sin probar**: el inicio de sesión real con Google/correo tras el cambio (no hay emuladores de Firebase aquí; los `id` no cambian) ni en iPhone real.

## v0.21 · libre: moverte arriba y abajo con el dedo y aviso de coche delante
- **Cambiar de carril con el dedo** (`js/libre.js` `move`, `js/main.js` reenvía `pointermove` a libre): desliza arriba o abajo por la carretera (un carril cada 24 px, puedes cruzar varios de un deslizamiento) o toca encima o debajo de tu coche. Siguen el selector de la izquierda y las flechas ↑/↓ del teclado (y J para bajar).
- **Aviso de coche delante** (`threat`/`warnDraw`): calcula cuánto falta para alcanzar al coche de tu carril. Si son menos de 3,2 s sale un triángulo ⚠ encima de él (o un cartel con los metros si aún no se ve). Por debajo de 1,5 s se pone rojo, parpadea y pita dos veces. Una **flecha verde SUBE/BAJA** junto a tu coche señala el carril libre (el que tiene el siguiente coche más lejos); si no hay ninguno, sale **¡FRENA!**. En el selector de carril, tu carril se pinta de rojo y el libre de verde.
- Probado (Playwright): aviso con el coche lejos y cerca, flecha al carril libre, deslizar hacia abajo (baja un carril), tocar encima del coche (sube uno); regresiones de libre, eventos, taller y carrera sin errores. **Sin probar** en iPhone real: el deslizamiento con el dedo de verdad.

## v0.20 · chapa (daños y reparación), matrículas propias, foto de llegada y viento
- **Daños**: cada golpe en conducción libre abolla y raya tu coche (`look.dmg`, 0–1). Se ve en todas partes (taller, carreras, libre): rayones de metal, abolladuras, masilla y algo de óxido, pintados solo sobre la carrocería (`dmgLayer` en `js/cars.js`, 3 niveles, guardado en caché). Al acabar el paseo avisa del % de daños.
- **TALLER › CHAPA** (pestaña nueva): barra de daños y botón REPARAR (precio según el coche y el daño). Debajo, la **matrícula**: 5 estilos (clásica, negra, dorada, neón, carbono) + 1 por mapa (se gana cogiendo sus 10 estrellas en LIBRE); dorada, neón y carbono salen en la temporada de METAS. Texto propio de hasta 8 letras o números (`look.plate`, `look.plateTxt`). Diseño propio, no imita las de ningún país.
- La matrícula se ve en el taller, en la lista de AMIGOS (online) y en la **foto de llegada**.
- **Foto de llegada** (`js/race.js`): al cruzar la meta se hace una foto de la pantalla (sin marcadores) con tu tiempo, velocidad, coche, fecha y matrícula. Botón FOTO en el resultado → se ve en grande y se puede GUARDAR (PNG).
- **Viento** a más de ~190 km/h en libre.
- Pestañas del taller con letra más pequeña (ya no se pisan).
- Probado (Playwright): pestaña CHAPA con 55 % y 90 % de daños, reparar (cobra y deja a 0), choque en libre que sube el daño y aviso en el resumen, carrera completa con foto de llegada y vista grande; regresiones (grafo de la historia, menús, libre, carrera, eventos, online con base de datos de imitación) sin errores. **Sin probar**: guardar la foto en un iPhone real (Safari puede abrirla en otra pestaña en vez de descargarla) y el sonido del viento con altavoces.

## v0.19 · aparcamiento, metas y temporada, eventos (torneo, cara o cruz, tráfico, drift), coleccionables, noche y tormentas, ONLINE con amigos y retos
- **Aparcamiento** en conducción libre (`parking()` en `js/libre.js`): banda de aparcar con plazas pintadas (en perspectiva), bloques de 14 plazas con entrada (paso de cebra y señal P), parquímetros con luz y coches dentro de su plaza (72 % ocupadas, siempre los mismos en el mismo sitio).
- **METAS** (`js/metas.js`, botón en el inicio con punto rojo si hay premios): 3 misiones diarias iguales para todos ese día (15 posibles), cofre al completar las 3, y **Temporada 1 · Verano de neón** con 30 niveles (250 XP cada uno): diamantes, dinero, relojes, 5 **bocinas exclusivas** (timbre, patito, tren, barco, fanfarria) y **matrículas** (dorada, neón, carbono). Todo el juego avisa con `G.Metas.ev(clave, n)`.
- **EVENTOS** (`js/eventos.js`): **torneo** de 8 pilotos (cuartos, semifinal, final, cada ronda más dura; campeón 25.000 € + 15 ♦), **a cara o cruz** (te juegas el coche contra uno de potencia parecida; hace falta tener 2 coches), **entre el tráfico** (2 km contra un rival que esquiva solo, cuenta atrás y meta) y **drift**.
- **Conducción libre**: **freno de mano** (botón (P) MANO, tecla B): a más de 60 km/h derrapa, humo de ruedas, marcas en el suelo, puntos que suben con la velocidad, al cambiar de carril y con el multiplicador (x6 máx.; se encadena si vuelves a derrapar en 1,6 s; un golpe los pierde). **Coleccionables**: 10 estrellas por mapa en sitios fijos (+1 ♦ cada una, +10 ♦ con las 10). **Anochece** poco a poco en los mapas de día y llegan **tormentas** (lluvia, rayos, truenos).
- **Carreras**: botón CONTINUAR genérico (`o.after`) para torneo, cara o cruz y retos; grabación de tu carrera cada 0,05 s (`R.rec`) y **fantasma** (`o.ghost`) que repite una carrera grabada (semitransparente).
- **ONLINE** (`js/online.js`, botón AMIGOS): usa la base de datos de la página publicada en Claude (`claude.use('db')` + `claude.use('user')`). Eliges apodo, tienes un código de 6 letras, buscas por apodo o código, añades amigos (si alguien te añade te sale la petición), clasificación de amigos por ¼ estimado y **retos**: corres tu ¼ y se guarda tu carrera; tu amigo corre contra tu fantasma y gana el menor tiempo total (reacción + ¼). Premio al ganador: 1.500 € + 2 ♦. Datos en `perfiles/<id>`, `amigos/<id>` (cada uno escribe solo lo suyo) y `retos/<id>`. Fuera de Claude (o sin sesión) la pantalla explica cómo jugar online. **Para que tus amigos jueguen, compárteles el enlace del juego con permiso de Colaborador** (o a toda tu organización).
- Caja para escribir texto (`G.ask` en `js/ui.js`) para el apodo y la búsqueda.
- **Sonidos nuevos** (ElevenLabs): 5 bocinas, cofre, subida de nivel, trueno, golpe y viento.
- Probado (Playwright): inicio, METAS (misiones, cofre, niveles), EVENTOS, cuadro del torneo, cara o cruz, carrera entre el tráfico ganada, drift con tormenta y anochecer, aparcamiento; ONLINE con una base de datos de imitación (apodo, petición de amistad, añadir, recibir reto, correr contra el fantasma, guardar el resultado, enviar un reto); grafo de la historia, partida automática, carrera de historia y menús. **Sin probar**: el online de verdad dentro de Claude con dos cuentas reales, iPhone real y los sonidos nuevos con altavoces.

## v0.18 · ruedas, bocina, cámara, salpicadero de libre, radares y policía, sonidos nuevos
- **Ruedas traseras** (`js/cars.js`): antes, si el paso de rueda trasero del dibujo estaba más alto, se agrandaba esa rueda para llenarlo (por eso algunos coches llevaban la de atrás enorme). Ahora las dos ruedas son iguales (radio del paso más grande) y la carrocería se inclina un poco sobre la rueda delantera (`b.rake`, máx. ±0,045 rad) para que las dos pisen. Revisados los 70+ coches en grande. `Cars.roofAt` nuevo (altura del techo).
- **Cámara en carrera** (`js/race.js`): se aleja con la velocidad (hasta ~0,76 de zoom, algo más con nitro), igual que en libre. La viñeta y los efectos de pantalla se pintan sin zoom.
- **Bocina**: botón redondo en carrera (arriba a la derecha, el rival a veces contesta) y en libre (el coche de delante en tu carril se aparta si puede y pone el intermitente). Tecla H. 4 bocinas para elegir en el menú de LIBRE (`save.horn`, `Snd.horn`).
- **Salpicadero nuevo de conducción libre** (`js/libre.js`), diseño propio: selector de carril de 4 muescas con mando deslizante (tocas el carril al que quieres ir), palanca secuencial (+/−) con interruptor A/M (**cambio manual**, se guarda en `save.free.manual`; en manual solo reduce sola para no calarse), pedales de GAS y FRENO con goma que se hunden, botón de warnings, y cuadro de instrumentos arriba con tu cuentavueltas, velocímetro de aguja, turbo y testigos (MAN, NOS, ⚠, POLI).
- **Más realismo**: suspensión con muelle (baches según la velocidad, golpe al meter marcha y al chocar), cabeceo al meter marcha en carrera, el tráfico pone intermitentes al cambiar de carril y rebota al golpearlo, petardeo al soltar el gas alto, válvula de descarga del turbo al cambiar.
- **Radares**: cada ~1,4 km. A más de 160 km/h te hacen foto (flash) y cobras según la velocidad; récord en `save.free.radar`. A más de 240 km/h puede salir la **policía**: coche con sirena y luces que te persigue; si le sacas 260 m o aguantas 35 s, +1500 €; si te alcanza, multa. No sale en los retos de la historia.
- **Retos nuevos** de libre: radar a 220, escapar de la policía, apartar 5 coches con la bocina, 2 km en manual.
- **Sonidos nuevos** (ElevenLabs, `tools/sonidos_extra.py`, `assets/snd/fx_*.mp3`): 3 bocinas más, válvula del turbo, petardeo, arranque (al empezar carrera y libre), sirena, flash del radar, palanca de cambios y derrape (frenazo fuerte en libre). Volúmenes igualados con ffmpeg.
- Probado (Playwright): libre en autopista (pedales, carril por toque, bocina, warnings, radar con foto, persecución, cambio manual), carrera con coche preparado (zoom de cámara a 0,89 a ~140 km/h, bocina, sin errores), menú de libre, hoja con todos los coches, grafo de la historia (98 escenas, 5 finales), partida automática semilla 3, carrera de historia y menús. **Sin probar** en iPhone, ni cómo suenan los sonidos nuevos con altavoces de verdad (solo se midió el volumen).
## v0.17 · escape por el capó, diésel, humo bajo carga y petardazos azul/naranja
- Taller → Estética → **ESCAPE**: comprar salida por el capó (4.500 €, una vez por coche), volver al trasero gratis y elegir humo según motor, discreto o competición. No se ofrece escape de combustión a eléctricos.
- Motor turbodiésel preparado (12.500 €), 510 Nm base, turbo 1,8 bar y corte a 5.400 rpm. Suena más grave y genera humo negro bajo carga, sin petardazos de gasolina. IA adaptada al corte de cada motor.
- Tubo metálico visible sobre el capó. Humo y llamaradas salen de la boca elegida, también en libre y banco. El humo crece, sube, se desplaza hacia atrás y se disipa según acelerador, turbo, motor y configuración.
- Petardazos originales por capas: núcleo blanco/cian, chorro azul y lenguas naranjas; crecen y desaparecen en cada golpe. Dos golpes de sonido recortados de los vídeos aportados por la persona dueña, con ataque corto y grave contenido.
- Se conservan el dinero de prueba y el guardado local del juego actual. Las cuentas Firebase y la economía verificada se preparan en otra rama y requieren configurar el proyecto y el servidor antes de activarse.
- Probado: todas las pestañas de estética, compra única y persistencia de salida/motor, límite diésel, simulación de los coches; navegador Chromium con dibujo real del tubo y humo. También probados con Firebase emulado en la rama de nube. Sin probar: iPhone real y escucha con altavoces reales.


## v0.16 · más realismo, humo negro, cuentavueltas, efectos, botones animados, 2 mapas y más historia
- **Menús**: los coches aparcados ya no giran las ruedas (inicio, estética, concesionario y conversación). Botones con relieve, sombra, brillo que los recorre, entrada escalonada al cambiar de pantalla, se hunden al tocarlos, onda en el dedo y clic doble. Cambio de pantalla con un corte en diagonal y franja naranja (`G.snapshot` / `G.transition` en `js/ui.js`).
- **Carrera** (`js/race.js`): cada coche tiene un nivel de preparación (`R.tl`, según CV contra los de serie). Con mucho tuning echa **humo negro** a todo gas, en la salida y en cada cambio; el morro se levanta al salir; aire caliente detrás del escape y **paracaídas** que frena tras la meta. **Two-step**: mantener ACELERAR antes del verde sube el motor al limitador con petardeo; si lo mantienes en el verde sale solo (~0,3 s de reacción, para la perfecta hay que pulsar en el verde). Cámara que se queda atrás al acelerar y con nitro, viñeta a mucha velocidad, rayas de zoom en la salida y el nitro, destello verde en el cambio perfecto y dorado en la salida perfecta, cámara lenta al cruzar la meta, flashes de fotos, luces de freno y confeti al ganar.
- **Cuentavueltas que se compran** (`js/hud.js`, pestaña RELOJ en Estética): de serie, carbono, clásico, neón, competición (luces de cambio en el aro), digital y oro. Se guardan en `save.gauge` y `save.gauges`.
- **Sonido**: el motor suena más (capa grabada y sintetizada más altas, turbo más audible), compresor más fuerte con ganancia, golpe de caja al cambiar (`Snd.shift`).
- **Mapas nuevos en Blender** (`tools/blender/mapas.py costa|autopista todo out/mapas`): paseo marítimo al atardecer (mar, cabo con faro, veleros, palmeras y chiringuitos) y autopista elevada de noche (rascacielos con pantallas y neones, pórtico, farolas de sodio). Arreglado el lector de argumentos de `mapas.py` (cogía siempre vacío). Los selectores de mapa ponen todos en una fila.
- **Historia**: «Interludio · Noches de verano» (21 escenas, entre los Kato y la Reina): Marta Ruiz, fiesta en la playa con DJ Voltio, reto de conducción libre en la costa, apuesta con Valeria, carrera contra Ryo (costa), Álex Vega en la autopista o el aeródromo (decisión), Vidal y Pixel si corres en la autopista, y Dani el novato. Lugares nuevos en el mapa: Paseo marítimo y Autopista elevada.
- Probado (Playwright): grafo de la historia (98 escenas, 5 finales, sin errores), 4 partidas automáticas (pasan por el interludio nuevo), carrera de historia real, menús, carreras en los mapas nuevos con coche preparado (two-step, humo, paracaídas, confeti, cuentavueltas neón/digital/competición), conducción libre en los mapas nuevos, tienda de relojes. Sin probar en iPhone ni el sonido con altavoces de verdad.

## v0.15 · 20 caras nuevas
- 20 retratos nuevos en `assets/ui/cara_*.png` (recortados al contorno y escalados a 240 px de alto, como los de antes). Mecánica, abuelo, drifter y rica venían solo en un collage con fondo: recortados con un quitafondos casero (bordes suaves + mayor mancha), quedan bordes rectos abajo/lados.
- Historia: Vidal, Kato, Lupe y Sombra ya tienen cara (antes silueta). Personajes nuevos en `PJ` con frases nuevas: DJ Voltio y Las Neón (azotea), Bulldog (polígono), Pixel (Sombra), Tomás y Rosa (Copa del Desguace), Don Ramón (antes de la montaña), la foto de la Reina de joven (bote rojo), Ryo (montaña), Paco el del camión (desierto), Dani (final leyenda), Marta Ruiz y Álex Vega (final neón), Valeria (final corona). Chispa y El Rubio corren con su propia cara.
- Liga: los 15 rivales tienen cara. Carrera rápida: el rival sale con nombre y cara de un grupo de 12.
- Probado: grafo de la historia (79 escenas, 5 finales, sin errores), 3 partidas automáticas, capturas de cada cara en conversación, liga y VS. Sin probar en iPhone.

## v0.14 · modo historia, conducción libre, Mi garaje, diamantes, 24 coches nuevos, kits, neones, fuego y nitro en Blender
Qué se hizo:
- **Fuera alerones** (no encajaban con los coches): se quitaron del garaje, del dibujo y de los archivos; las partidas guardadas se limpian solas.
- **24 coches nuevos** de las hojas que mandó la persona dueña, con marcas inventadas (Vela, Voltra, Kestrel, Ashford, Tizzo, Pinta…). Su ¼ de milla se ajustó con `tools/ajustar.js` para que los que corren mucho en la vida real corran mucho aquí (el hiper eléctrico Voltra Tormenta es el más rápido).
- **Ruedas traseras**: cada rueda tiene su propio radio y se apoya en el suelo (antes algunas quedaban pequeñas o flotando). La furgoneta Recado se corrigió a mano.
- **Tope de potencia por coche** (`Cars.capOf`): las mejoras no pasan de un máximo que depende del precio del coche; en el garaje se ve la barra «Tope X CV».
- **Faros reales**: el haz sale de donde el coche tiene el faro (`js/lampmeta.js`, `tools/faros.py`), con charco de luz en el suelo; el piloto trasero se enciende al frenar.
- **Kits de carrocería** (calle, carreras, ensanches con remaches, rally, drift), color del kit, **faldones**, labio y difusor. **Neones** nuevos con 9 colores y 5 efectos (fijo, respira, pulso, estrobo, ola). 17 colores de pintura más (40) y acabados satinado, cromo y camaleón.
- **Diamantes** (moneda nueva): premio diario (5-12 según la racha), retos de conducción libre, carreras y finales de la historia. Desbloquean cromo, camaleón, neón arcoíris, efectos de neón, kit drift y decoración del garaje.
- **Modo historia** «Puerto Rojo» (`js/historia_datos.js`, `js/historia.js`): mapa de la ciudad hecho en Blender (`tools/blender/mapa_historia.py`), 79 escenas, 187 líneas de diálogo, 9 personajes, decisiones que cambian relaciones, honor y fama, carreras (1 contra 1, 1 contra 4, amañada, de práctica), retos de conducción libre, requisito de 600 CV y **5 finales** (uno secreto). Capítulo nuevo «Interludio · Favores» con Lupe, la Inspectora Vidal, Sombra y la Copa del Desguace.
- **Conducción libre** (`js/libre.js`): 4 carriles, cambias de carril cuando quieras, tráfico, coches aparcados, choques, adelantamientos «por los pelos» con combos y dinero, retos con diamantes, cámara que se aleja con la velocidad. Se elige el mapa en LIBRE.
- **Mi garaje** (`js/nave.js`): tus coches aparcados (toca uno para llevarlo), decoración comprable (pared, suelo, luces, cartel de neón, pósters, extras), trofeos de los finales. **COMPARTIR** crea un enlace `#garaje=…` que abre tu garaje (de solo mirar) en el móvil de otro; **VER OTRO** pega un enlace o código.
- **Tutorial**: carrera guiada a cámara lenta (semáforo → acelerar → zona azul → nitro). Botón TUTORIAL en el inicio (parpadea hasta que lo haces) y primera carrera de la historia.
- **Menú de inicio nuevo**: HISTORIA arriba y LIGA, RÁPIDA, LIBRE, MI GARAJE, TALLER, COCHES, TUTORIAL y AJUSTES.
- **Fuego y nitro en Blender** (`tools/blender/fuego.py` + `fx_unir.py`): volumen con ruido y temperatura de cuerpo negro; el petardazo va de chispazo a bola de fuego y a humo, el nitro es un dardo azul con diamantes de choque. Se dibujan más grandes y con brillo.
- **Sonidos nuevos** (ElevenLabs, clave solo en el proxy del entorno): motor W16 y motor eléctrico; choque, roce al adelantar, claxon, frenazo, público al ganar, persiana del garaje, nitro, monedas, turbo y lluvia en bucle (`tools/sonidos_extra.py`, `assets/snd/fx_*.mp3`).
- Los eléctricos no petardean, no echan llamas y no se les puede cambiar el motor.

Probado (Playwright en escritorio, servidor local):
- Inicio, LIBRE (menú y conducción), MI GARAJE (decorar, código de compartir y leerlo), TUTORIAL, ESTÉTICA con coche eléctrico, carrera con fuego y nitro: sin errores en la consola.
- Historia: script que comprueba que todas las escenas existen y se alcanzan y que los 5 finales son posibles; 8 partidas automáticas con decisiones al azar (llegaron a leyenda, neón y secreto) sin errores; una carrera real de la historia ganada con «CONTINUAR LA HISTORIA».
No probado: iPhone real; cómo suenan los sonidos nuevos (solo que se generan y se cargan); el enlace de compartir en otro móvil; el final «esposas» y «corona» jugados en el navegador (solo comprobado que se pueden alcanzar).
Pendiente: más mapas en Blender; más retratos (Vidal, Kato, Lupe y Sombra se dibujan como silueta); el garaje de otra persona no se ve en línea (va por enlace, sin servidor).

## v0.13 · todo en 3D con Blender: mapas nuevos, llantas, alerones, escapes, menú; ½ y 1 milla, 1 contra 4, petardazos más fuertes
Qué se hizo:
- **Mapas**: se quitaron los antiguos (puerto, desierto, neón, nieve y costa dibujados por código; centro, barrio y polígono de ChatGPT). Ahora hay 4 nuevos hechos en Blender (`tools/blender/mapas.py`) más la pista: **ciudad** (de noche, lloviendo, charcos y relámpagos), **puerto** (atardecer, grúas, barcos y contenedores; suelo mojado con charcos), **desierto** (mesetas, cactus, valla, cartel sin texto) y **montaña** (cumbres nevadas, pinos, bionda). Cada uno tiene cielo (nubes y sol hechos con nodos), capa lejana y capa media; se repiten sin cortes (cada objeto se construye también desplazado ±el ancho de la imagen). Los rivales de la carrera y las partidas guardadas con mapas antiguos pasan a los nuevos.
- **Llantas en 3D**: 14 diseños (los 10 de antes rehechos en Blender + Y doble, Forjada, Panal y Aero). Se renderizan de frente en 4 fotogramas por sector de simetría (`tools/blender/accesorios.py llantas`); el juego elige el fotograma, gira el resto y tiñe la llanta con su color (modo superposición). Neumático, disco y pinza siguen dibujados por código.
- **Alerones en 3D** (labio, cola de pato, GT, cuello de cisne, doble plano, drag), de lado, en gris: se tiñen del color del coche, de un color o de fibra de carbono. Se ponen en la tapa del maletero: el punto de apoyo de cada coche se calcula con la transparencia de su imagen (`procesar.py` → `js/accmeta.js`, campo `deck`). Solo estética.
- **Salidas de escape en 3D** (redonda, doble, cuadrada, titanio quemado, cañón con bisel y doble de titanio). Van detrás de la carrocería y asoma la boca; la llamarada sale de la boca.
- **Vinilos y pegatinas**: 10 vinilos nuevos (tribal, píxeles, ondas, camuflaje, dientes, hockey, sol naciente, triángulos, resistencia con número y manchas) y pegatinas pequeñas en la aleta (Redline, calavera, estrella, tres franjas, diana, rayo). Nueva pestaña **AERO** en ESTÉTICA para alerón, color del alerón, escape y pegatina.
- **Carreras más largas y 1 contra 4**: en CARRERA RÁPIDA se elige modo (1 contra 1 / 1 contra 4) y distancia (¼, ½ o 1 milla). `Phys.DISTS` define la meta y las marcas; `makeRacer(car, perf, dist)`. En 1 contra 4 los otros tres van en carriles de atrás, más pequeños; arriba se ve tu posición en directo y al final la clasificación de los cinco. Premio: 1º el total, 2º 35 %, 3º 15 %… Más premio cuanto más larga y en 1 contra 4. En la milla cuenta la velocidad punta: los desarrollos y el corte de la centralita importan mucho más.
- **Menú nuevo**: fondo 3D (azotea de un aparcamiento de noche con suelo mojado, columnas, tiras de luz y la ciudad detrás, `tools/blender/menu.py`), el coche sobre un anillo de luz que late y botones nuevos a la derecha con subtítulo.
- **Petardazos nuevos**: 6 grabaciones nuevas de ElevenLabs (antilag, drag, V8…), recortadas en 16 golpes con `tools/cortar_sonidos.py` (ahora admite lista de archivos), con graves reforzados (+filtro paso bajo sumado) y saturación suave. Suenan más fuerte (×1,35) y con un golpe grave sintetizado debajo.
- Proceso: `tools/blender/LEEME.md`. `procesar.py` pixela los mapas (½) y el menú, hace la hoja de llantas (64 px por fotograma, 256 colores) y recorta alerones y escapes a la densidad de los coches (90 px por metro).

Probado (Playwright en escritorio, servidor local):
- Inicio, ESTÉTICA → AERO/LLANTAS/VINILOS, carrera rápida 1 contra 4 en ½ milla (ciudad) y en 1 milla (montaña), clasificación final y los 5 mapas: sin errores en la consola.
- 1 milla con el Lince de serie: ganó a 4 rivales con 31,85 s y 247 km/h; ½ milla: ~20,3 s a ~215 km/h.
- `tools/sim.js` sigue funcionando.
No probado: iPhone real; cómo suenan los petardazos nuevos (solo se comprobó que se cargan y se cortan bien); los 46 coches uno a uno con cada alerón (el punto de apoyo es automático y en algún coche puede quedar un poco alto o bajo).

## v0.12 · taller en 3D (Blender), piezas del motor, centralita, reglajes, banco de potencia y motores grabados
- La persona dueña mandó capturas de otro juego de arrancones como **idea**, y pidió expresamente que el diseño fuera **propio y distinto**. Solo se tomaron las mecánicas (piezas internas, reglajes y banco); los dibujos, nombres, colores y la distribución son nuestros.
- **Blender** como módulo de Python (`bpy` 5.0 de PyPI, Python 3.11, Cycles en la CPU). Los scripts están en `tools/blender/` (ver `LEEME.md`):
  - `taller.py` → `assets/ui/taller3d.jpg`: nave de ladrillo de noche con puerta enrollable, lámparas colgantes, un rayo de neón naranja y una plataforma con aro naranja.
  - `dyno.py` → `assets/ui/dyno.jpg`: sala del banco en azul noche, con manguera de gases naranja, ventilador y franjas de peligro.
  - `piezas.py` → 9 iconos 3D en `assets/parts/`: culata, pistón, levas, colector, downpipe, intercooler, filtro, embrague y tracción.
  - `pista.py` → mapa nuevo **Pista (de noche)**: gradas con público, torres de luz y marcador (`pista_far.png`) y muro con franjas y valla (`pista_mid.png`). El cielo (`pista_sky.jpg`) se genera con PIL. Junto a la pista hay carteles con los metros.
  - Las imágenes se reducen a 1/3 (las capas de la pista a 1/2) y se vuelven a ampliar sin suavizado, para que se vean pixeladas como los coches.
- **Garaje nuevo** (`js/taller.js`): el coche sobre la plataforma del taller 3D, con una ficha (CV, par, peso, turbo, tracción, ¼ de milla) y una barra con PIEZAS · CENTRALITA · REGLAJES · BANCO · ESTÉTICA · ¡A CORRER!. El garaje de antes ahora se llama **ESTÉTICA Y MEJORAS** (`S.custom`); su pestaña PIEZAS se llama EXTRAS.
- **PIEZAS** (`Cars.PARTS`, se compran una vez por coche con `Save.piece`): admisión, culata, levas, pistones forjados (aguantan más turbo y vueltas), colector, downpipe, intercooler, embrague cerámico, conversión a 4x4 y centralita (fase 1, fase 2 y programable). Cada opción enseña cuántos CV y décimas da con tu coche.
- **CENTRALITA** (solo con la programable): presión del turbo en cada marcha, antilag en la salida, vueltas de salida (con un medidor de si va a patinar), corte de revoluciones (hasta lo que dejen las piezas) por combustible o por encendido, petardeo (activado o apagado, tamaño de la llama, llamarada al cambiar, con botón para probarlo) y luz de cambio.
- **REGLAJES** (gratis): grupo final y las 6 marchas (con la velocidad máxima de cada una), altura de la suspensión (también baja el coche en el dibujo) y presión de los neumáticos.
- **BANCO**: el coche sobre los rodillos; «¡A FONDO!» sube el motor hasta el corte con sonido, dibuja las curvas de CV y Nm y termina con petardazos y llama.
- Física (`js/physics.js`): forma de la curva de par (`tqLo`/`tqHi`), turbo por marcha (`boostGear`), antilag, curva hasta 9.800 rpm; tracción 4x4 con `rearWeight` 0,95. Los reglajes se guardan en `up.tune` y las piezas en `up.parts`, así que los rivales (sin esos datos) no cambian.
- **Deslizadores** que se arrastran (`G.slider`, con `pointermove` en `js/main.js`).
- **Motores grabados**: con ElevenLabs, 2 bucles (vueltas bajas y altas) para cada uno de los 12 tipos de motor (`tools/motores/`), en `assets/snd/motor_<tipo>_lo|hi.mp3` (484 KB en total). Se cargan solo los del coche que corre, se suben y bajan de tono con las rpm y se funden entre sí; el sintetizado sigue debajo, más bajo. Abriendo el juego como archivo (`file://`) no cargan y suena solo el sintetizado. ElevenLabs no siempre hizo caso a «vueltas altas/bajas», así que el tono exacto de cada bucle no está medido.
- Probado (Playwright, escritorio, servidor local): garaje, PIEZAS (compra de piezas), las 5 pestañas de CENTRALITA, arrastrar deslizadores (vueltas de salida y grupo final), REGLAJES, el banco midiendo y al terminar, los bucles del 4 cilindros cargados, y una carrera completa en la pista con la centralita programable (corte por encendido, llama grande). Sin errores en consola. Rally IX: de serie 432 CV y 10,71 s; con piezas y reglajes 728 CV y 9,03 s.
- **No probado**: en un iPhone real (arrastrar los deslizadores con el dedo, rendimiento) y **cómo suenan los motores grabados** (no se pueden escuchar en las pruebas).

## v0.11 · 18 coches europeos y americanos
- Dos hojas de ChatGPT (11 europeos, 7 americanos), recortadas con relleno desde el borde (los de fondo muy oscuro, con umbral de negro). Recortes en la carpeta de trabajo, no en el repositorio.
- **Logos y letras borrados**: letras del lateral del Quattro, pájaro y letras del Cuda, insignias del Corvette y del Viper, pájaro del pilar y del capó del Trans Am.
- `tools/sprites.py`: modos nuevos `BLACK` (coches negros, sin pintar el cristal ni dentro de los pasos), `SOFT` (azul celeste del GT40) y `WHEELS_FIX` (ruedas a mano para el 190, el 205 y el Cobra, cuyos pasos vienen rellenos de negro).
- Marcas nuevas inventadas: Kronen, Aurel, Ardena, Albion, Lyon, Iberia, Pilgrim y Crótalo. Sonido nuevo de 5 cilindros (`i5`) para el Aurel Quadra.
- Coches (de 6.500 € a 170.000 €): Lyon Petit GTI (205), Kronen 19 Evo II (190E), Bravo Fénix 78 (Trans Am), Lyon Cinq Turbo (R5 Turbo), Iberia Furor R (León Cupra), Falke S46 (M3 E46), Bravo Zeta 28 (Camaro), Pilgrim Picuda 70 (Cuda), Ardena Evoluzione (Delta), Aurel Quadra (Quattro), Albion RS Turbo 4x4 (Escort Cosworth), Bravo Raya 63 (Corvette), Stella Rossa 12 (Testarossa), Crótalo 427 (Cobra), Toro Áspid GTS (Viper), Stella Inferno V12 (Diablo), Gecko 59 Rally (959), Toro Resistencia 40 (GT40, el más caro y rápido).
- Probado (Playwright, escritorio): los 18 dibujados con ruedas y con otro color de pintura; tiempos de ¼ de milla acordes al precio; salida del Cobra contra el Trans Am. Sin errores.
- **No probado**: iPhone real; cómo suena el 5 cilindros (no se puede oír en las pruebas).

## v0.10 · llamas, nitro, humo y chispas de imagen; árbol de luces, trofeos, rivales con cara y 8 coches japoneses
- **Efectos** (`tools/efectos.py` → `assets/fx/*.png` y `js/fxmeta.js` con fotogramas y punto de anclaje): se quitó el tubo de escape que traían los dibujos y cada fotograma se alinea en la boca del escape.
  - Petardazo: 6 fotogramas (llama → humo) en 0,2-0,35 s, más el resplandor naranja. Nitro: llama azul de 4 fotogramas en bucle con resplandor.
  - Humo de rueda quemando (8 fotogramas): nubes que se quedan en la carretera; ya no son círculos. Humo negro del escape al salir y en cada cambio. Chispas de los bajos al salir si el coche está bajado (y a veces en los cambios con altura "muy bajo").
  - Si una imagen no carga, se dibuja el efecto antiguo.
- **Árbol de luces** junto a la salida, con lámparas que se encienden con la cuenta atrás (imagen apagada + filas encendidas recortadas de la imagen encendida).
- **Trofeos**: al ganar sale la copa (oro si es un jefe, plata en el modo carrera, bronce en carrera rápida); en el modo carrera, copa junto a cada rival ganado.
- **Rivales con cara**: Rata, Abuelo Nils, El Toro, Nova y Reina (`FACES` en `js/save.js`); se ven en la lista de carrera y en la pantalla VS. Los demás siguen sin retrato.
- **Segunda portada** (coche quemando rueda bajo la lluvia): sale una de las dos al azar.
- **8 coches nuevos** (hoja de ChatGPT, sin logos; nombres inventados): Hikari Hana (5.000 €), Hikari Ryu R, Hikari Sora 9, Shogun Tsubasa 35, Tora Rally VI, Kaido Seika GT4, Shogun Kenzan 32 y Shogun Kenzan 35 (120.000 €). Marca nueva: Shogun. `tools/sprites.py` admite gris medio (`GREY`). Los recortes están en la carpeta de trabajo, no en el repositorio.
- Probado (Playwright, escritorio): todas las imágenes cargan; carrera con el Kenzan 35 bajado, escape directo y nitro: árbol encendiéndose, chispas y humo en la salida, llamas en los cambios, nitro azul; carrera ganada contra un jefe con copas de oro; lista de carrera con caras y copas; VS con la cara de Abuelo Nils; los 8 coches nuevos con ruedas bien puestas; tiempos de ¼ de milla de 13,5 s a 9,7 s acordes al precio. Sin errores en consola.
- **No probado**: en un iPhone real (rendimiento con muchas nubes de humo).

## v0.9 · petardazos grabados (ElevenLabs) y dinero de prueba
- A la persona dueña no le gustaron los petardazos sintetizados. Ahora se usan sonidos generados con **ElevenLabs** (`POST https://api.elevenlabs.io/v1/sound-generation`). La clave **no** está en el repositorio: está guardada como secreto de red del entorno, en la cabecera `xi-api-key`.
- `tools/cortar_sonidos.py` encuentra cada golpe en las grabaciones, lo recorta, lo normaliza y se queda con los 14 más contundentes. Además se recortaron el soplido del turbo (`bov`) y el nitro (`nos`). Todo va en base64 en `js/sfx.js` (118 KB), para que funcione también abriendo el archivo directamente.
- `Snd.bang` reproduce un golpe al azar con algo de variación de tono, más un poco de eco de calle. Si las grabaciones no cargan, usa la síntesis de antes. `Snd.pssh` y `Snd.nos` también usan las grabaciones.
- **Dinero de prueba**: `DINERO_PRUEBA = 20000000` en `js/save.js`. Las partidas nuevas empiezan con 20.000.000 € y las que tienen menos se rellenan al cargar. **Poner 0 para quitarlo** cuando ya no haga falta.
- Probado con Playwright: se cargan los 14 golpes, el turbo y el nitro; en una carrera sonaron 30 grabaciones; el dinero sale a 20.000.000 €. Sin errores. **No escuchado por una persona ni probado en iPhone.**

## v0.8 · petardazos
- `Snd.bang(k, pan, wet, at)` en `js/audio.js` junta tres capas: un chasquido de ruido muy corto y saturado, un golpe grave (un seno que baja de tono) y la resonancia del tubo (ruido en banda). Todo pasa por un eco de calle: reverberación generada con rebotes a 38, 71, 118 y 190 ms. Sale en estéreo según dónde esté el coche.
- Arreglado `curve()`, la curva de saturación: no era simétrica y metía continua. Cada petardazo dejaba un desplazamiento que, sumado, llegaba a −0,38.
- `js/race.js` programa los petardazos con el reloj del juego (`R.popQ`), así suenan a la vez que la llamarada (`fireK` en `Cars.draw`: resplandor, llama en 3 capas y chispas):
  - Al cambiar de marcha.
  - Al soltar el acelerador con el motor alto: una ráfaga de ~1 s.
  - Al tocar el corte de inyección: un «bang».
  - Al cruzar la meta.
  - En los cambios del rival.
- Cuántos y lo fuertes que suenan depende del escape (serie < deportivo < directo) y del tipo de motor (`Snd.popsOf`).
- Probado con Playwright: en una carrera en el centro con el escape directo sonaron 54 petardazos, se ve la llamarada y no hubo errores. El sonido se comprobó con una grabación sin conexión (`OfflineAudioContext` → WAV): sin continua y sin saturar. **No escuchado por una persona ni probado en iPhone.**

## v0.7 · portada y últimos iconos
- **Portada** (`S.title` en `js/screens.js`, `assets/ui/inicio.jpg`): es lo primero que sale al abrir el juego. Lleva el título y «TOCA PARA EMPEZAR», y al tocar pasa al menú. En la imagen se borró a mano el emblema que el coche llevaba en el morro. Si la imagen no carga, pasa sola al menú a los 3 s.
- Iconos `v10`, `v12bt` y `peso`: ya tienen dibujo los 9 motores y las 6 mejoras.
- Probado con Playwright: la portada en horizontal y girada en vertical (toque → menú), MOTOR (V10 y V12 biturbo) y MEJORAS. Sin errores. **No probado en iPhone real.**

## v0.6.2 · iconos nuevos de escapes, nitro y turbo
- Iconos nuevos de los 3 escapes, el nitro y el turbo: `python3 -I tools/iconos.py - . clave=imagen.png ...`.
- La imagen para la pantalla de inicio **no se usó**: es un coche real reconocible y en estilo foto, no pixel art. Se pidió otra con un coche inventado.
- Probado con Playwright: pestañas MOTOR y MEJORAS, sin errores.

## v0.6.1 · iconos de motores y piezas
- `tools/iconos.py` (`python3 -I tools/iconos.py <carpeta_con_01..16.png> .`) recorta y deja a 200 px los iconos en `assets/parts/`:
  - Motores: `i4t`, `rot`, `i6t`, `f6t`, `v8`, `v8sc`, `v12`.
  - Escapes: `escape_serie`, `escape_deportivo`, `escape_directo`.
  - Piezas: `nitro`, `caja`, `turbo`.
  - De la hoja con fondo gris: `gomas`, `centralita`, `freno`, `amortiguador`. El fondo se quita creciendo desde el borde. No se usó el icono de nitro de la hoja porque lleva escritas las letras de una marca real.
- Pestaña MOTOR: tocar un motor o un escape enseña su dibujo arriba a la derecha de la vitrina.
- Pestaña MEJORAS: icono en cada fila (centralita, turbo, caja, neumático y nitro).
- Faltan iconos de **V10**, **V12 biturbo** y **peso**. La imagen 3 (motor ancho) se usó como V12. Las imágenes 7, 8 y 9 eran repetidas (4 cilindros, 6 en línea y rotativo) y no se usan.
- Probado con Playwright: pestañas MOTOR (todos los motores y un escape) y MEJORAS, sin errores en consola. **No probado en iPhone real.**

## v0.6 · imágenes de ChatGPT en calles, taller y concesionario
- La persona dueña mandó 16 imágenes. `tools/fondos.py` las prepara (`python3 -I tools/fondos.py <carpeta_con_01..16.png> .`; los originales no están en el repositorio):
  - **Calles** `centro`, `barrio`, `poligono`: cielo (`*_sky.jpg`), lejos (`*_far.png`) y fachadas (`*_mid.png`) en `assets/scenes/`. Recorta por debajo de la acera (el reflejo de la calle lo pinta el juego), quita el cielo pintado detrás de las fachadas del centro, funde los bordes para que se repitan sin costura y guarda al doble del tamaño lógico.
  - **Asfalto mojado** (`asfalto.jpg`): sin la raya blanca (el juego pinta la suya) y repetible; se mueve con la pista.
  - **Charcos** (`charco0..5.png`, aplastados para vista lateral) y **salpicadura** de 6 fotogramas (`salpicadura.png`): sale en cada rueda que pisa un charco, de los dos coches.
  - **Taller** y **concesionario** (`assets/ui/`) como fondo de la vitrina. Del concesionario se recortaron los coches del lado derecho (parecían modelos reales).
  - **Icono de motor** `assets/parts/i6t.png` (6 en línea biturbo): en la pestaña MOTOR, tocar el nombre de un motor lo enseña arriba a la derecha de la vitrina (solo los que ya tienen dibujo).
- `Scenes.loadImages()` / `Scenes.img(clave)`; si una imagen no carga se usa el dibujo por código de antes. La imagen del polígono "lejos" con grúas sin barco (08) no se usa.
- Probado con Playwright (640×360): inicio con las 3 calles, garaje (pestaña MOTOR con icono), concesionario, carrera rápida, carrera completa en las 3 calles con salpicaduras. Sin errores en consola. **No probado en iPhone real.**
- Pendiente: iconos de los otros motores y piezas, pantalla de inicio, más coches.

## v0.5 · horizontal, calles mojadas, ruedas y motores
- **Horizontal**: lienzo lógico de 640×360. Si el móvil está en vertical, el lienzo se gira 90° con CSS (`js/main.js`, variable `rot`) y los toques se traducen; así se juega en horizontal aunque el giro de pantalla esté bloqueado.
- **Ruedas**: `tools/sprites.py` ahora mide el paso de rueda entero (la cuerda de abajo) y supone que es un semicírculo con centro en el eje: radio de rueda = 0,9 × radio del arco, el mismo para las dos ruedas (manda el paso más limpio). La rueda puede sobresalir por debajo de la imagen; `ground` en `js/carmeta.js` es donde va el suelo. Las ruedas se dibujan a ×3 de resolución.
- **Calles**: escenarios `centro` (lluvia y relámpagos), `barrio` (atardecer tras la lluvia) y `poligono` (noche, llovizna y niebla) en `js/scenes.js`: fachadas con tiendas, toldos, balcones y grafitis; asfalto mojado con reflejo de las fachadas, de las farolas y de los coches; charcos fijos en la pista (`puddleList`) que salpican al pisarlos (partículas y sonido); spray de agua tras las ruedas; lluvia en pantalla y sonido de lluvia.
- **Taller**: pestaña MOTOR con 9 cambios de motor (cambian par, turbo, peso y sonido; se compran una vez por coche) y 3 escapes (más par, más volumen y petardeo). En LLANTAS: 10 diseños, color de pinzas de freno y neumático (normal, letras blancas, banda blanca). 23 colores + el de fábrica.
- Carrera: coches a ×1,5 (PPM 48), mandos a los lados, cuentavueltas abajo a la derecha.
- `IMAGENES_CHATGPT.md`: qué imágenes pedirle a ChatGPT y cómo.
- Probado con Playwright (640×360 y 360×640 girado): todas las pantallas, compra de motor V8 y escape directo, carrera rápida en el centro con lluvia, resultados, toque con la pantalla girada. Sin errores. **No probado en iPhone real.**

## Estado (v0.4 · juego completo con coches de imagen)
- **46 coches** (desde v0.11) de 20 marcas inventadas (Kaido, Raijin, Hikari, Tora, Falke, Lince, Gecko, Toro, Bravo, Stella, Nordik), con logos propios dibujados en código. Sin nombres ni logos reales: los modelos se llaman p. ej. "Lince GT 16V", "Kaido Oni GT-X", "Stella Furia 40". Datos en `js/cars.js`.
- **Sprites de imagen** (desde v0.4): la persona dueña generó los coches en pixel art con ChatGPT (de perfil, mirando a la derecha, sin ruedas, fondo transparente). `tools/sprites.py` los procesa:
  - quita logos que venían pintados (letras de la franja del "73 RS" y el escudo de la puerta del "Furia 40"),
  - reescala a 400 px de largo,
  - saca la **chapa en gris** con su máscara (`assets/cars/<id>_p.png`) para poder repintar, y deja el coche tal cual en `assets/cars/<id>.png`,
  - detecta los **pasos de rueda** (tramos oscuros desde abajo) y guarda tamaño, ruedas y color de fábrica en `js/carmeta.js`.
  - Para regenerar hacen falta los recortes originales (`python3 -I tools/sprites.py <carpeta_recortes> .`); no están en el repositorio.
- En el juego (`Cars.draw`): la chapa se repinta con el modo de mezcla *overlay* (gris de la imagen + color elegido), así se conservan sombras y brillos. Vinilos encima, recortados a la chapa. Acabados: mate (menos contraste), metal (destellos), perla (cambia de tono). Las ruedas (6 diseños, 16 posiciones de giro) se dibujan encima de los pasos de rueda. No hace falta leer píxeles, así que funciona también abriendo el archivo directamente.
- Taller: pintura (color de fábrica + 15 colores, 4 acabados), llantas (diseño, color, tamaño), vinilos (7 + color + número), piezas (altura, faros, neón) y mejoras de motor, turbo, caja, neumáticos, peso y nitro. Se quitaron techo, alerón y lunas porque ya vienen en la imagen.
- Juego: menú, garaje, concesionario, modo carrera (15 rivales en 3 zonas con jefes), carrera rápida, ajustes (sonido, km/h o mph, reinicio). Dinero, compras y récords en `localStorage` (`rr.save`).
- Física (`js/physics.js`): curva de par, 6 marchas, turbo con retardo, límite de agarre, corte, nitro, cabeceo de la carrocería. **El acelerador no hace nada hasta el verde.**
- Sonido sintetizado por tipo de motor (4 cilindros, 6 en línea, V8, bóxer, rotativo, V12…), turbo, válvula, petardeo, chirrido, nitro.
- Tiempos de serie de 12,4 s (Lince GT 16V) a 9,6 s (Stella Furia 40): `node tools/sim.js`.

## Cómo se probó (v0.4)
- Playwright (Chromium de escritorio, ventana de 360×640): hoja con los 20 coches con colores, acabados, vinilos y llantas distintos; menú, garaje (5 pestañas), concesionario, compra de un coche, mejoras de motor y nitro, cambio a mph, carrera rápida completa con nitro y 5/5 cambios perfectos, resultados. Sin errores en consola.
- Antes (v0.4 sin imágenes): pulsar el acelerador antes del verde no arranca; carrera del modo carrera ganada y cobrada.
- **No probado**: en un iPhone real (toques, rendimiento, sonido con el modo silencio); el sonido no se puede oír en las pruebas automáticas.

## Pendiente / ideas
1. Probar en el iPhone y ajustar tamaños si hace falta.
2. Más coches: pedir más imágenes a ChatGPT con la misma plantilla y pasarlas por `tools/sprites.py`.
3. Carreras 1 contra 1 en línea y ranking.
