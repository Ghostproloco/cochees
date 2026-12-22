> Encargo del dueño del juego para la versión 2.0 (diciembre de 2026). Se relee al empezar cada fase. Falta a propósito un punto de la fase 6, que no se publica.

# ZONA AZUL 2.0 · «LA CALLE ES TUYA»

Eres mi estudio entero: director creativo, artista, diseñador de juego, programador, músico y probador. Convierte mi juego de motos en un juegazo. Quien lo abra tiene que decir «hala, ¿esto qué es?» en 10 segundos y, al acabar cada carrera, querer darle a OTRA. No quiero un informe ni un parche: constrúyelo, pruébalo jugando y publícalo por fases, una detrás de otra, sin esperar a que yo diga «sigue». Háblame en español, corto y claro: lo hago todo desde el iPhone.

## 1. DÓNDE TRABAJAS
- Juego: repositorio `Ghostproloco/cochees`, rama `main`, v1.18 (commit `bb1e016`, el punto de vuelta atrás). HTML, JS y Canvas 2D de 640×360 lógicos, sin compilación, solo horizontal, 7 idiomas. `main` se publica sola en https://legendcourt.com/zona-azul/jugar/ y https://ghostproloco.github.io/cochees/
- Lee primero CLAUDE.md, NOTAS.md (lo nuevo está arriba), MASTER_PLAN.md y KNOWN_ISSUES.md. Si chocan con este encargo, manda este encargo. Si `main` ya no es la v1.18, comprueba estos datos.
- Antes de tocar nada guarda 3 partidas de la v1.18 (nueva, a medias y llena) y el coste por fotograma de cada modo: son tu vara de medir.

## 2. LO QUE YA HAY (hazlo brillar, no lo borres)
- 32 motos inventadas, taller de motor y de estilo, carnets AM/A1/A2, muy buena física (caballito, matrícula, stoppie, mortales) y motores grabados.
- Modos: arrancón (16 rivales), 4 contra 4 (6 bandas, 3 copas), caballitos (5 variantes), saltos (5 circuitos), contrarreloj (3, con fantasmas y clasificación), eliminación y ciudad abierta (17 calles, tráfico, policía, pizzas).
- Retos, pase, logros, fama, dominio por moto, habilidades, repetición y clip vertical.
- TESORO DORMIDO, hecho para coches y sin usar en motos: 25 personajes ilustrados (`assets/ui/cara_*.png`), mapa de la ciudad con 11 lugares y motor de historia con diálogos (`js/historia.js`, `js/historia_datos.js`), distritos con jefe (`js/social.js`), torneo (`js/eventos.js`), amigos por código (`js/online.js`), 16 escenarios sin estrenar (`assets/scenes`), y farolas con luz, charcos, humo, llama y chispas (`Scenes.poles`, `puddles`, `splash`, `fx`).

## 3. DE HOY A LA 2.0 (medido en la v1.18)
Primera impresión
1. Portada: un formulario de cuenta sobre un COCHE; el icono es un coche y el título dice «Drag Racing» → motos, y JUGAR lo primero.
2. Inicio: 89 palabras, 19 zonas que se pulsan y solo se mueve el 1,9 % de la imagen → 30 palabras, 7 zonas y una calle viva (más del 25 % en movimiento).
3. 24 de 25 pantallas son la misma plantilla negra con filo amarillo → cada sitio con su color y su escenario.
4. El 86 % de los botones mide menos de 44 px → 44 px en todo lo que se usa siempre.
5. En un móvil de 844×390 se usa el 82 % del ancho → 100 %.
6. Todos los pilotos son el mismo muñeco, y los 16 arrancones y las 6 bandas se corren en la misma recta → cada uno con su ropa, su cara y su calle.

Carrera
7. Con scooter tomas una decisión cada 6-20 s → una cada 2-3 s.
8. El rival se ve el 20 % del tiempo → siempre sabes dónde está.
9. A 130 km/h ves 9 m por delante y 8 rayitas → unos 15 m, y la velocidad se siente.
10. No hay música al correr y la meta casi no se nota → banda sonora viva y llegadas que levantan del asiento.
11. Contrarreloj: ORO en los 3 recorridos con la moto inicial y solo GAS → el oro pide manos.
12. Con motos de marchas (2 de las 3 iniciales), si solo mantienes GAS te caes siempre y nadie te lo explica → se aprende jugando en 15 s.
13. Supervivencia se acaba sola en 4-8 s, en el primer o segundo badén → dura lo que tú aguantes.
14. Caerte 14 veces en un minuto paga casi igual (890-1.470 €) que hacerlo bien (1.170-1.390 €) → solo pagan los metros sin caída.

Enganche
15. Empiezas con 25.000 € y la mejor 49 cuesta 7.200 €; un piloto automático tuvo las 32 motos en 2 h → partidas nuevas con 0 €, 2.ª moto a los 10 min, 5.ª a la hora y las 32 en 15-20 h.
16. Repetir al último rival da 3.600 € cada 19 s → al repetir, 1.300 €/min como mucho y cada vez menos.
17. Los premios no se ven (0 de las 60 casillas del pase) y regalan demasiado: 130.500 € por semana sin contar el pase → al menos 12 de las 30 casillas gratis se lucen, y mucho menos dinero.
18. Primera hora: hasta 21 min sin nada nuevo a la vista → nunca más de 8.
19. «Temporada 1 · quedan N días» no es verdad: ningún código la cambia → temporadas de verdad.
20. Si faltas un día, el calendario vuelve al día 1 → se queda donde estaba.

Técnica
21. 8,8 MB al abrir → 5,5 MB como mucho (atlas y capas a WebP, máscaras en PNG).
22. El fondo se repinta entero en cada fotograma (65-72 % del coste en 4 de 5 modos) → tiras en caché dibujadas en píxel entero: de 7 ms a 1 ms, ya probado. Con eso se pagan los efectos nuevos.

## 4. LA IDEA: TODO SE VUELVE AZUL
Un color cuenta el juego. AZUL eléctrico = perfecto y tuyo. AMARILLO = acción y dinero. ROJO = peligro.
1. ACIERTO AZUL. La zona buena del cambio, del caballito y de la caída es siempre azul, con la misma forma, sonido y golpe.
2. ZONA AZUL. Encadenas aciertos, se llena la barra y ENTRAS: el mundo se apaga y se tiñe de azul, solo brillan tu moto y tu estela, la música se hunde medio segundo y revienta, el público ruge, la cámara se te pega y el dinero vale doble. Dura 6 s, +1 s por acierto, tope 12. Es el momento que se comparte: se marca solo para el clip.
   - Valores de partida (barra de 100): salida perfecta 50 (buena 25), cambio o acople perfecto 40 (bueno 20), aterrizaje perfecto 30, mortal 30, truco 15, por los pelos 15, caballito en la zona 10/s, rebufo 5/s. Tras 5 s sin acertar baja 6/s; un fallo quita 15; una caída la vacía.
   - Calíbralo: en arrancón, un jugador normal entra 2 de cada 3 carreras y uno bueno siempre; en caballitos y saltos, el normal 1 vez por partida y el bueno 2 o 3 por minuto.
   - No da potencia, no toca el reloj y no suma en récords ni medallas: fantasmas y clasificaciones siguen limpios.
3. BARRIO AZUL. Cada barrio que conquistas enciende sus luces en azul en el mapa. El final del juego es la ciudad entera azul.

## 5. FASES

### FASE 1 · ENTRA POR LOS OJOS
- PORTADA: calle de noche en marcha, una moto a una rueda, lluvia y neón. JUGAR enorme; «Ya tengo cuenta», pequeño. La cuenta se ofrece tras la primera victoria («guarda tu garaje»); quien ya tiene sesión entra directo. Cambia textos, título, manifest, iconos y `mobile/branding`.
- INICIO VIVO: tu moto 1,5 veces más grande, al ralentí y con el faro encendido, sobre una plaza pintada de azul en una calle mojada que respira: reflejos, farolas con halo, humo, gente y tráfico que pasan, el cielo de tu hora y la lluvia de hoy. Las ventanas se van encendiendo según avanzas. Si dejas el dedo en la moto, da gas. A la derecha, la ficha del siguiente rival (busto, nombre y pique) y debajo un CORRER gigante: 2 toques y estás en la salida. Abajo, cuatro puertas: BARRIO, LA NOCHE, GARAJE y PEÑA (hasta que existan, abren lo de hoy). El resto, dentro. (Boceto ya probado: con las capas en caché, un inicio así gasta menos que el de hoy.)
- DISEÑO «PEGATINA DE BARRIO 2.0»: evoluciona las placas inclinadas y el amarillo y azul que ya hay (`G.plate`, `G.slant`, `G.cutBox`) con tinta negra gruesa como la de las motos, pintadas y semitono. Máximo 45 palabras por pantalla principal. Lo bloqueado apetece: silueta iluminada y «te faltan 2 victorias», no gris. Letra Saira Condensed dentro del repositorio (hoy sin red sale otra), mínimo 12 px lógicos. Transiciones de menos de 350 ms con humo de goma o persiana.
- GENTE: rivales, bandas y peña con casco, ropa, colores y calle fijos (el código ya sabe pintarlos: 5.º parámetro de `newBike`) y presentación VS de 1,5 s que se salta con un toque. Quien te ganó te pica la próxima vez. Guarda las 12 caras de jefe para la fase 4; los demás, con busto y casco por código, sin repetir caras.
- PANTALLA COMPLETA: el mundo llega a los bordes en cualquier móvil; los mandos se van a los lados y dejan de tapar (hoy cubren el 17 %). Respeta la muesca y no cambies `G.W`.
- MISMO DIBUJO: motos y caras son ilustradas y los fondos son 3D liso. Pasa los escenarios por un acabado común (tinta, menos tonos, luces cálidas, grano) y rehaz el público de la pista, que son cuadritos.
HECHO CUANDO: jugador nuevo corriendo en 3 toques y 20 s; quien vuelve, en 2 toques; ni un coche en portada, icono, textos o garaje; puntos 1-6, 21 y 22 cumplidos.

### FASE 2 · SE SIENTE EN LAS MANOS
- PRIMERO, ARREGLA LAS REGLAS: puntos 11-14 y tres fallos: Precisión da el máximo sin pisar las zonas, el récord de Distancia se llena desde otras variantes y sale «Ganas a X por 0.000 s» (`js/motos.js:1398` y `:2143`). El oro exige más según la clase de moto y encima va PLATINO. Lo ya ganado se queda, y los récords que ya no se puedan batir pasan a «histórico». Crea en `tests/` dos pilotos automáticos (torpe y bueno) para calibrar con números.
- MÁS DECISIONES, solo en arrancón y 4 contra 4 (los demás modos conservan su física, por récords y fantasmas): scooter = acople del variador (3-4 toques en el azul), agacharse en la recta y rebufo; en 4 contra 4, cambiar de carril para chupar rueda. Recalibra a los rivales.
- CÁMARA: cerca en la salida (moto 1,4 veces más grande que hoy) y se abre con la velocidad; empujón al verde y en cada acierto. Llegada apretada: zoom antes de la meta y cámara lenta solo DESPUÉS de cruzarla (`r.slow` frena la moto, pero no el reloj). Si el rival sale de plano, su casco en el borde con los metros. Farolas, vallas y gente pasan por delante y la luz barre la moto.
- IMPACTO en 3 niveles y en una sola tabla: 1 (cambio) destello, sonido y toque; 2 (aterrizaje, por los pelos) más temblor y partículas; 3 (mortal doble, foto-finish, ZONA AZUL) más 50-80 ms de imagen congelada y público en pie. Congela el dibujo, nunca el reloj. Respeta NORMAL/SUAVE/QUIETA.
- ZONA AZUL completa. En tu primera carrera entras sí o sí, guiado.
- MÚSICA ORIGINAL: 4 temas de carrera y 1 de jefe, en capas sincronizadas (base, bajo, percusión, melodía) que entran con la velocidad, la posición y la ZONA AZUL. Manda el motor. Tú no puedes oírla: publica una base sobria, mándame 20 s de cada tema y mete el resto cuando yo diga que sí. No te pares a esperarme.
- RESULTADO en 2 s: UNA razón («perdiste 0,18 s en la salida»), lo que te falta para lo siguiente y OTRA siempre en el mismo sitio, que reinicia en menos de 1 s.
- PRIMERA LECCIÓN jugable de 15 s: bajar la rueda antes de caer. Con marchas, ayuda activada las 3 primeras carreras.
HECHO CUANDO: el piloto de solo GAS no saca ningún oro ni se cae en la primera carrera; puntos 7-14 cumplidos y medidos.

### FASE 3 · LO TUYO SE VE
- ROPERO: lo comprado o ganado es tuyo para siempre y vale en todas las motos (hoy se vuelve a cobrar todo menos los vinilos, guardados en `st.vins`). Probar es gratis. Contador tipo 34/145.
- 60 cosas nuevas que se lucen, pintadas por código: estelas de ZONA AZUL, humos, cascos, chupas, pinturas, llantas, cláxones, gestos de victoria, luces y fondos de garaje. Cada una se gana haciendo algo que sabes de antemano («3 mortales seguidos»), nunca por suerte. Las de jefe llegan con la fase 4.
- ECONOMÍA: puntos 15-17; en cada etapa todos los modos pagan parecido (±30 %), ciudad incluida. Quien ya juega conserva todo. Diamantes para estética; retira el cambio de diamantes por dinero. Repite la simulación al cerrar las fases 4 y 5.
- TEMPORADAS de 6-8 semanas que cambian solas por fecha, pase en 12-15 h, premio grande en 10, 20 y 30, y lo pasado vuelve. Al cambiar se entrega lo no recogido, y quien ya cobró una casilla recibe también su premio nuevo. La fila ORO, solo estética. Fuera de la tienda las prisas («SOLO UNA VEZ −85 %») y lo que sea de coches. Los pagos reales siguen apagados.
- MOMENTAZOS: moto nueva, carnet o premio de jefe = sube la persiana, luces, arranca y foto. Un aviso grande por carrera; lo demás, en resultados.
- GARAJE: tus motos aparcadas, trofeos, tu peña y mejoras que se ven.
HECHO CUANDO: puntos 15-20 cumplidos con la simulación de la primera hora; las 3 partidas antiguas se abren sin perder nada.

### FASE 4 · EL BARRIO
- MAPA de noche con 6 zonas (usa de base `assets/ui/mapa_historia.jpg`). Los 16 rivales, 6 bandas, 5 circuitos y 3 recorridos que ya hay pasan a ser luces del mapa. Ganas al jefe y la zona se vuelve azul, con tu firma en la pared.
- 51 FAROLAS: cada una de las 17 calles tiene 3 que se quedan azules para siempre: pasarla sin caerte, con 3 aciertos azules y con 5 (cada segundo de caballito en la zona cuenta como uno). También se encienden en LA NOCHE: aunque pierdas, siempre dejas algo azul.
- 12 JEFES con retrato, moto, ropa, calle, 3 o 4 frases cortas, REGLA PROPIA y un premio que se ve:
  Dani: el novato, te enseña a salir · El Rubio: sale antes que tú · Chispa: duelo de caballitos · Lupe: arriba y abajo justo en sus marcas · Rata: que no se te escape entre el tráfico · DJ Voltio: acierta al ritmo de las luces (y de la música, si suena) · Gemelos Kato: dos contra ti en la montaña · Bulldog: eliminación a cinco rondas · Inspectora Vidal: aguanta la persecución · El Toro: 4 contra 4 con los mejores de cada banda · Sombra: contrarreloj contra TU mejor fantasma · La Reina: arrancón, caballito y salto seguidos.
  Chispa, El Rubio y Dani ya salen en la peña, la eliminación o las bandas: que sean la misma persona. La máquina no sabe hacer caballitos: dale metros simulados, como en Eliminación. Sin fantasma propio, Sombra usa uno de la casa.
- Dan vida al barrio: Paco (taller), Rosa (consejos), Marta (titulares de tus hazañas), Don Ramón (historias) y Las Neón (te graban).
- Si pierdes dos veces, te dice qué te falta y te ofrece un encargo de 3 minutos que lo paga.
HECHO CUANDO: los 12 se ganan con moto normal y buenas manos, ningún muro pasa de 10 min y todo diálogo se salta.

### FASE 5 · LA NOCHE (el modo que vicia)
- Sales a las 22:00 y tienes que ver amanecer sin parar: las calles de la ciudad encadenadas, sin menús ni cargas. EL RELOJ ES TU VIDA: hacerlo bien te da segundos y caerte te los quita. Se entiende en 5 segundos y siempre te quedas a una calle.
- Valores de partida, calculados con la física real del juego: 50 s al salir, +7 por calle, +1,5 por cada segundo de caballito en la zona (5 como mucho por calle), +2 por caída limpia, −4 por caerte, tope de 75, y cada 3 calles se gana un 10 % menos. Cada calle son 20 minutos de noche: 24 calles y son las 6:00. Así el torpe aguanta 2 min y medio, y el bueno casi 5 y ve amanecer 1 de cada 3 noches.
- En cada cruce eliges calle sin soltar el gas (los cruces ya existen) y ves lo que trae: lluvia, policía, obras, apagón con solo tu faro, o un reto con premio. Cada 3 calles, semáforo en rojo: el reloj se para y eliges 1 de 3 APAÑOS DE PACO que duran esa noche. Al menos 24 que se combinan, 8 con truco («los caballitos dan el doble, pero llueve hasta el amanecer»). A las 2:00 y a las 5:00 te espera un jefe en el semáforo: si le ganas, más segundos.
- NOCHE DE HOY: mismas calles (salen de la fecha), mismos apaños y misma moto prestada para todos. Gana la mano, no la cartera. Intentos sin límite y gratis; su clasificación llega en la fase 6. NOCHE LIBRE: con tu moto. Si ves amanecer, sigue: NOCHE SIN FIN.
- Al acabar: la hora a la que llegaste, qué te faltó y OTRA NOCHE en menos de 1 s. Premios: dinero con tope y sellos para una colección propia que se ve desde el principio.
HECHO CUANDO: 200 noches simuladas sin error y con esos tiempos ya con apaños; no hay un apaño que gane siempre; ni una carga entre calles.

### FASE 6 · PIQUES
- DOS EN UN MÓVIL: arrancón a pantalla partida, cada uno con sus dedos (`step()` ya recibe los mandos de cada moto por separado). Sin internet: para picarse en el parque.
- PICAR A UN COLEGA: al acabar un arrancón, contrarreloj o caballito, un enlace con tu fantasma dentro (un arrancón cabe en unas 450 letras, probado) abre el juego directo contra ti, sin cuenta. Al terminar, DEVUÉLVESELA crea otro. Si los dos tenéis cuenta, además lo ves al entrar: «te ha ganado por 0,12 s».
- CLASIFICACIÓN semanal por modo y carnet, y la de la NOCHE DE HOY: tú, tus amigos y los 5 de arriba y de abajo. Solo cuenta lo que el servidor pueda comprobar con la grabación, no puntos declarados. Con poca gente, fantasmas de la casa marcados como tales. Antes de abrirla: filtro de apodos (insultos, teléfonos, webs) y botones de bloquear y denunciar.
- PEÑA: amigos por código, peñas de hasta 8 con meta semanal juntos y solo gestos cerrados, sin chat. Evento de finde con una regla para todos. Premios online solo de estética.
HECHO CUANDO: las trampas de prueba se rechazan, las vueltas buenas entran y dos navegadores separados, sin cuenta, se pican por enlace.

### FASE 7 · REMATE Y APP
- La calidad BAJO/MEDIO/ALTO escala de verdad los efectos (hoy en motos solo cambia la resolución). Juégalo entero de principio a fin y deja a cero los fallos graves.
- Clip a 30 fps donde el móvil pueda, un vídeo vertical de 20-30 s grabado del juego real y capturas nuevas para la tienda.
- Compila la app de Android con esta versión (`redline-android.yml`, en Basketball-game; la instalada lleva la v1.12). Dame AAB y APK. No los subas a Google Play.
HECHO CUANDO: partida entera sin fallos graves en las 3 calidades, y AAB y APK compilados con la 2.0 dentro.

## 6. ARTE Y SONIDO
- Si puedes generar imágenes, en este orden: portada con moto, mapa del barrio, público, retrato de Paco, 2 pilotos más (uno, chica) con los mismos anclajes, y 6 motos grandes inventadas para el carnet A. Mismo estilo que lo que hay, sin ruedas ni piloto en las motos (`ASSET_REQUIREMENTS.md`).
- Si no puedes, hazlo con código, Blender (`tools/blender`) y lo dormido, y dime qué falta. No finjas arte que no tienes.
- No gastes créditos de voz, música o imagen sin preguntarme.

## 7. LÍNEAS ROJAS
- Nada de pagar por ganar, azar de pago, apuestas, energía, anuncios que cortan, prisas falsas ni castigos por no entrar. Apto para menores y sin chat libre.
- Nadie pierde cuenta, garaje, dinero, récords ni medallas. No toques contraseñas, reglas de Firebase, paquete ni firma de Android.
- Sin marcas ni modelos reales, sin copiar otro juego, sin servicios de pago y sin secretos en el repositorio, que es público. Que el jugador no vea nada de GitHub.
- Lo de coches sigue escondido, no borrado. Todo texto nuevo, en los 7 idiomas.
- Máximo 3 destellos por segundo, opción de quitar efectos, y el azul se distingue también por forma y sonido.

## 8. TRAMPAS DEL CÓDIGO
- La app instalada (v1.12) comparte la partida de la nube y borra motos, estilos y medallas que no conoce. Guarda lo nuevo en claves nuevas dentro de `save.moto` y límpialo en `sanitize()` y `sanStyle()` de `js/motos.js`: lo que no esté ahí se borra al cargar.
- `Save.fresh()` se mezcla con las partidas antiguas: no sirve para marcar «partida nueva». `js/firebase-cloud.js` se genera desde `src/` con `npm run build`.
- Prueba con servidor local, no con `file://`: ahí las motos salen sin pintura.
- Un error al dibujar te devuelve al inicio sin avisar: mira la consola.
- Los botones existen porque se dibujan en cada fotograma; gana el último. Ojo al cachear pantallas.
- La física va a 60 Hz fijos; los efectos no tocan `R0` ni usan su azar. Por fotograma, nada de `ctx.filter`, `getImageData`, crear lienzos ni escalar el fondo con suavizado.
- Las traducciones reconocen la frase española entera (`tools/i18n/LEEME.md`). Varios guiones de `tools/` escriben encima de `assets/` y `js/`.

## 9. CÓMO TRABAJAS
- Cada fase, en varios PR pequeños que dejen el juego entero: rama, jugarlo en navegador a 844×390 y 568×320, abrir las 3 partidas, `npm test` (y `npm run test:emulators` si tocas cuenta o guardado: sin emuladores esas pruebas se saltan solas), mezclar a `main` (sale en la web en minutos), mirar la web y anotar en NOTAS.md y CHANGELOG.md. Si la web falla, revierte al momento.
- Para la portada, el inicio y la ZONA AZUL haz 3 versiones distintas, compáralas en captura y quédate la mejor.
- Si te atascas, menos cantidad y mejor acabado: 6 jefes redondos antes que 12 a medias.
- Sistemas nuevos en archivos nuevos (`js/zona.js`, `js/impacto.js`, `js/ropero.js`, `js/barrio.js`, `js/noche.js`), cada uno con un interruptor para apagarlo.
- Al cerrar cada fase, mándame 4-6 capturas de antes y después, lo nuevo en 5 líneas, qué has probado, qué NO (un navegador no es un móvil real) y 3 cosas para probar en mi iPhone.
- Guarda este encargo en `ENCARGO_2.0.md` (sin el punto SERVIDOR de la fase 6: el repositorio es público) y reléelo al empezar cada fase. Si se corta la sesión, deja «POR DÓNDE VOY» en NOTAS.md; si te digo «sigue», continúa ahí.
- Pregúntame solo por dinero o créditos, borrar cosas, Google Play o cuentas. Lo demás lo decides tú.

## 10. TERMINADO ES
Las 7 fases en la web con sus «hecho cuando» medidos, un jugador nuevo simulado 30 minutos sin errores, las 3 partidas antiguas intactas, igual de fluido o más que la v1.18, y la app compilada. Empieza ya por la FASE 1.
