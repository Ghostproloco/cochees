// Guion del modo historia (v0.14): "Puerto Rojo". Personajes, escenas, decisiones, carreras y finales.
// Cada escena: { cap, lugar, titulo, pasos: [...] }. Pasos:
//   ['quien', 'texto']                       diálogo ({apodo} = tu apodo, {coche} = tu coche)
//   { elige: [{ t, fx, ir }] }               decisión: fx cambia relaciones / honor / marcas
//   { carrera: {...}, gana: 'id', pierde: 'id' }   carrera (si no hay "pierde", toca repetirla)
//   { libre: { reto }, ok: 'id' }            reto en conducción libre
//   { premio: { dinero, gemas } }            premio
//   { requiere: { cv }, texto }              no se sigue hasta tener un coche con esa potencia
//   { si: [[cond, 'id'], ..., [null, 'id']] } salto según cómo vas (cond = función con el estado)
//   { ir: 'id' }  ·  { fin: 'clave' }
(function (root) {
  'use strict';
  // Personajes: cara = imagen en assets/ui (si no hay, se dibuja una silueta del color)
  const PJ = {
    nils:  { n: 'Nils', cara: 'cara_nils', col: '#3d8bff', rol: 'Mecánico · Taller Nils' },
    rata:  { n: 'Rata', cara: 'cara_rata', col: '#ff7a2f', rol: 'Piloto callejero' },
    nova:  { n: 'Nova', cara: 'cara_nova', col: '#ff4fd8', rol: 'Organiza la Noche Neón' },
    toro:  { n: 'El Toro', cara: 'cara_toro', col: '#ffc53d', rol: 'Jefe de Los Cuernos' },
    reina: { n: 'Reina', cara: 'cara_reina', col: '#e63946', rol: 'La Reina del Asfalto' },
    vidal: { n: 'Inspectora Vidal', cara: 'cara_vidal', col: '#8fb8ff', rol: 'Policía de tráfico', gorra: 1 },
    kato:  { n: 'Gemelos Kato', cara: 'cara_kato', col: '#9be15d', rol: 'Reyes del puerto de montaña', dos: 1 },
    lupe:  { n: 'Lupe', cara: 'cara_lupe', col: '#ffb020', rol: 'Pintora de coches' },
    sombra:{ n: 'Sombra', cara: 'cara_sombra', col: '#9a7bff', rol: 'Nadie le ha visto la cara' },
    chispa:{ n: 'Chispa', cara: 'cara_chispa', col: '#ff5fa8', rol: 'Corre en la Noche Neón' },
    rubio: { n: 'El Rubio', cara: 'cara_rubio', col: '#ffc53d', rol: 'Sobrino de El Toro' },
    dj:    { n: 'DJ Voltio', cara: 'cara_dj', col: '#4fd8ff', rol: 'Pone la música en la azotea' },
    gemela:{ n: 'Las Neón', cara: 'cara_gemela', col: '#ff4fd8', rol: 'Lo graban todo' },
    maton: { n: 'Bulldog', cara: 'cara_maton', col: '#c9ced6', rol: 'Seguridad de Los Cuernos' },
    hacker:{ n: 'Pixel', cara: 'cara_hacker', col: '#9be15d', rol: 'Hacker que ayuda a la policía' },
    desguace:{ n: 'Tomás', cara: 'cara_desguace', col: '#d4a93a', rol: 'Dueño del desguace' },
    mecanica:{ n: 'Rosa', cara: 'cara_mecanica', col: '#3d8bff', rol: 'Revisa los coches de la Copa' },
    abuelo:{ n: 'Don Ramón', cara: 'cara_abuelo', col: '#ff7a2f', rol: 'Viejo amigo de Nils' },
    drifter:{ n: 'Ryo', cara: 'cara_drifter', col: '#e63946', rol: 'Derrapa en la montaña' },
    camionero:{ n: 'Paco el del camión', cara: 'cara_camionero', col: '#b8bfc8', rol: 'Treinta años en el desierto' },
    reinajoven:{ n: 'R.', cara: 'cara_reinajoven', col: '#e63946', rol: 'Foto de hace veinte años' },
    novato:{ n: 'Dani', cara: 'cara_novato', col: '#7fd4ff', rol: 'Quiere ser como tú' },
    periodista:{ n: 'Marta Ruiz', cara: 'cara_periodista', col: '#ffd36b', rol: 'Periodista de motor' },
    piloto:{ n: 'Álex Vega', cara: 'cara_piloto', col: '#eef1f4', rol: 'Piloto de circuito' },
    rica:  { n: 'Valeria', cara: 'cara_rica', col: '#ffd36b', rol: 'Pone el dinero de las apuestas' },
    tu:    { n: '{apodo}', col: '#ff7a2f', rol: 'Tú' },
    narr:  { n: '', col: '#7f90a3' },
  };
  // Lugares del mapa (x, y en el mapa de 640×360) y el escenario que se ve detrás al hablar
  const LUGARES = {
    taller:  { n: 'Taller Nils', x: 157, y: 263, fondo: 'taller3d' },
    muelle:  { n: 'El Muelle', x: 102, y: 176, fondo: 'puerto' },
    centro:  { n: 'Centro', x: 335, y: 170, fondo: 'ciudad' },
    azotea:  { n: 'Azotea Neón', x: 417, y: 126, fondo: 'menu3d' },
    poligono:{ n: 'Polígono', x: 488, y: 233, fondo: 'puerto' },
    comisaria:{ n: 'Comisaría', x: 273, y: 239, fondo: 'ciudad' },
    montana: { n: 'Puerto de montaña', x: 579, y: 108, fondo: 'montana' },
    desierto:{ n: 'Recta del desierto', x: 584, y: 307, fondo: 'desierto' },
    pista:   { n: 'Aeródromo', x: 340, y: 296, fondo: 'pista' },
    costa:   { n: 'Paseo marítimo', x: 46, y: 292, fondo: 'costa' },
    autopista:{ n: 'Autopista elevada', x: 548, y: 178, fondo: 'autopista' },
  };
  const CAPS = ['Prólogo · Llegada', 'Capítulo 1 · El chico de la gorra', 'Capítulo 2 · Noche Neón', 'Capítulo 3 · Los Cuernos',
    'Capítulo 4 · La montaña', 'Capítulo 5 · La Reina', 'Final · La última noche', 'Interludio · Favores', 'Interludio · Noches de verano'];
  // Rivales de la historia
  const RV = (name, who, body, look, up, skill, map, dist, reward, gems, extra) => Object.assign({ name, who, body, look, up, skill, map, dist, reward, gems }, extra || {});
  const relOk = (s, k, v) => (s.rel[k] || 0) >= v;

  const E = {
    // ===================== PRÓLOGO =====================
    p1: { cap: 0, lugar: 'taller', titulo: 'Un taller en el puerto', pasos: [
      ['narr', 'Puerto Rojo. Una ciudad que no duerme y que, de noche, huele a gasolina y a lluvia.'],
      ['narr', 'Llegas con una mochila, cuatro duros y un coche que hace más ruido que lo que corre.'],
      ['nils', '¿Tú eres el que llamó por lo del trabajo? Pasa, pasa, que se moja el suelo.'],
      ['nils', 'Me llamo Nils. Este taller lo levanté con estas manos hace treinta años. Antes de eso... corría.'],
      ['nils', 'Aquí nadie usa su nombre de verdad. En la calle te ponen un apodo. ¿Cómo quieres que te llamen?'],
      { apodo: ['Chispa', 'Fantasma', 'Lobo', 'Neón', 'Rayo', 'Turbo'] },
      ['nils', '{apodo}... Me gusta. Suena a alguien que llega primero.'],
      ['nils', 'Bonito trasto, ese {coche}. Mañana le metemos mano. Pero antes quiero ver cómo conduces.'],
      { elige: [
        { t: 'Enséñame, abuelo. Quiero aprender bien.', fx: { rel: { nils: 1 } }, ir: 'p2' },
        { t: 'Sé conducir de sobra. Vamos a la pista.', fx: { rep: 1 }, ir: 'p2b' },
      ] },
    ] },
    p2: { cap: 0, lugar: 'taller', titulo: 'Lección uno', pasos: [
      ['nils', '¿Abuelo? Ja. Bueno, por lo menos escuchas. Eso ya es más que la mitad de los niñatos de esta ciudad.'],
      ['nils', 'Un arrancón es sencillo: semáforo, verde, pie a fondo y cambios en su punto. Lo difícil es hacerlo perfecto.'],
      ['nils', 'Vamos al aeródromo viejo. Yo te voy diciendo.'],
      { ir: 'p3' },
    ] },
    p2b: { cap: 0, lugar: 'taller', titulo: 'Lección uno', pasos: [
      ['nils', 'De sobra, dice. Todos dicen lo mismo hasta que la primera salida se les va de las manos.'],
      ['nils', 'Venga, al aeródromo. Y si te digo algo, me haces caso.'],
      { ir: 'p3' },
    ] },
    p3: { cap: 0, lugar: 'pista', titulo: 'El aeródromo', pasos: [
      ['nils', 'Esto es una recta de un cuarto de milla. 402 metros. Ni una curva: solo tú, el coche y el reloj.'],
      ['nils', 'Mira las luces. Ámbar, ámbar, ámbar... y en verde, ¡a fondo! Ni antes ni después.'],
      ['nils', 'Cuando la aguja llegue a la zona azul, subes de marcha. Si esperas al rojo, cortas y pierdes.'],
      { carrera: { tutorial: true, rival: RV('Nils', 'nils', 'nordik', { paint: '#7a1f2b', wheel: 'disco' }, {}, 'novato', 'pista', 'cuarto', 800, 2) }, gana: 'p4', pierde: 'p4b' },
    ] },
    p4: { cap: 0, lugar: 'pista', titulo: 'Tienes madera', pasos: [
      ['nils', 'Vaya, vaya. Me has ganado con el familiar de mi mujer. No está mal, {apodo}.'],
      ['nils', 'Tienes buenas manos. Lo que te falta es coche... y saber dónde te metes.'],
      { premio: { dinero: 1500, gemas: 5 } },
      { ir: 'p5' },
    ] },
    p4b: { cap: 0, lugar: 'pista', titulo: 'Hay que pulir', pasos: [
      ['nils', 'Te ha ganado un viejo con un familiar de los 80. Tranquilo, a todos nos ha pasado.'],
      ['nils', 'Lo importante es que has visto cómo va. Practica en carrera rápida o en conducción libre cuando quieras.'],
      { premio: { dinero: 600 } },
      { ir: 'p5' },
    ] },
    p5: { cap: 0, lugar: 'taller', titulo: 'Las reglas de la calle', pasos: [
      ['nils', 'Escucha bien, que esto no te lo cuenta nadie. En Puerto Rojo mandan tres.'],
      ['nils', 'Nova lleva la Noche Neón: carreras en azoteas y aparcamientos, todo grabado, todo con música. Fama.'],
      ['nils', 'El Toro manda en el polígono. Apuestas, dinero rápido... y problemas. No te fíes de sus regalos.'],
      ['nils', 'Y por encima de todos, la Reina. Nadie le ha ganado en cinco años. Nadie.'],
      ['tu', '¿Y tú la conoces?'],
      ['nils', '...Más de lo que me gustaría. Otro día te lo cuento. Ahora a trabajar: el taller no se barre solo.'],
      ['narr', 'Consejo: en el TALLER puedes mejorar tu coche. Cada coche tiene un tope de potencia: para las carreras grandes necesitarás uno mejor.'],
      { ir: 'c1a' },
    ] },
    // ===================== CAPÍTULO 1 =====================
    c1a: { cap: 1, lugar: 'muelle', titulo: 'Gorra y cadenas', pasos: [
      ['narr', 'Una semana después. Llevas una pieza al muelle cuando un coche te cierra el paso.'],
      ['rata', 'Eh, tú. ¿Eres el nuevo de Nils? Llevas toda la semana paseando ese cacharro por MI muelle.'],
      ['rata', 'Me llaman Rata. Aquí el que quiere pasar, corre conmigo. Y el que pierde, paga.'],
      { elige: [
        { t: 'Vale. Corremos. Y que gane el mejor.', fx: { rel: { rata: 1 }, rep: 1 }, ir: 'c1b' },
        { t: '¿Tu muelle? Si no tienes ni para unas ruedas nuevas.', fx: { rel: { rata: -1 }, rep: 2 }, ir: 'c1b' },
        { t: 'No quiero líos. Solo llevo una pieza.', fx: { honor: 1 }, ir: 'c1c' },
      ] },
    ] },
    c1c: { cap: 1, lugar: 'muelle', titulo: 'No hay escapatoria', pasos: [
      ['rata', 'Ja. "No quiero líos." En Puerto Rojo los líos te buscan a ti.'],
      ['rata', 'Si no corres, mañana todo el puerto sabrá que el chaval de Nils es un gallina.'],
      ['tu', 'Está bien. Una carrera. Y luego me dejas en paz.'],
      { ir: 'c1b' },
    ] },
    c1b: { cap: 1, lugar: 'muelle', titulo: 'Carrera en el muelle', pasos: [
      ['rata', 'Un cuarto de milla, hasta la grúa roja. Sin trampas. Bueno... sin muchas.'],
      { carrera: { rival: RV('Rata', 'rata', 'hachi', { paint: '#f4f4f4', wheel: 'acero', rim: '#2b2e33' }, { motor: 1 }, 'novato', 'puerto', 'cuarto', 1600, 3) }, gana: 'c1d', pierde: 'c1e' },
    ] },
    c1d: { cap: 1, lugar: 'muelle', titulo: 'El muelle es tuyo', pasos: [
      ['rata', '¡Venga ya! ¿Con eso me has ganado? Ese coche tiene truco.'],
      { si: [[s => (s.rel.rata || 0) >= 1, 'c1f'], [null, 'c1g']] },
    ] },
    c1e: { cap: 1, lugar: 'muelle', titulo: 'Primera derrota', pasos: [
      ['rata', '¡Ja! ¿Eso es todo lo que enseña Nils? Paga, nuevo.'],
      { premio: { dinero: -300 } },
      ['rata', 'Vuelve cuando tengas algo que corra. Y tráete pañuelos.'],
      ['nils', '(por teléfono) Te he oído desde aquí. Ven al taller. Vamos a darle una lección a ese mocoso.'],
      { ir: 'c1h' },
    ] },
    c1f: { cap: 1, lugar: 'muelle', titulo: 'Respeto', pasos: [
      ['rata', '...Vale, vale. Reconozco que conduces bien. Lo de la salida ha sido de cine.'],
      ['rata', 'Oye, si algún día necesitas a alguien que sepa de piezas baratas, búscame. Conozco a todo el mundo en el desguace.'],
      { premio: { dinero: 800, gemas: 3 }, fx: { rel: { rata: 1 }, marcas: { rataAmigo: 1 } } },
      { ir: 'c1h' },
    ] },
    c1g: { cap: 1, lugar: 'muelle', titulo: 'Un enemigo', pasos: [
      ['rata', 'Esto no se queda así, nuevo. Te lo juro por mi madre que no se queda así.'],
      ['narr', 'Rata se va quemando rueda. Tienes la sensación de que lo volverás a ver.'],
      { premio: { dinero: 800 }, fx: { marcas: { rataEnemigo: 1 } } },
      { ir: 'c1h' },
    ] },
    c1h: { cap: 1, lugar: 'taller', titulo: 'Manos a la obra', pasos: [
      ['nils', 'Bueno, ya te has estrenado. Ahora ya saben quién eres. Eso es bueno... y malo.'],
      ['lupe', '¡Hola! Soy Lupe, pinto los coches de medio Puerto Rojo. Nils dice que eres su nueva estrella.'],
      ['lupe', 'Pásate por el TALLER: tengo kits de carrocería, neones y unos acabados en cromo y camaleón que quitan el hipo.'],
      ['nils', 'Lupe, no le líes, que no tiene un duro. Bueno... ahora algo tiene.'],
      { elige: [
        { t: 'Lupe, me encanta tu trabajo. Algún día me haces algo especial.', fx: { rel: { lupe: 1 } }, ir: 'c1i' },
        { t: 'Primero motor, luego pintura.', fx: { rel: { nils: 1 } }, ir: 'c1i' },
      ] },
    ] },
    c1i: { cap: 1, lugar: 'taller', titulo: 'Una invitación', pasos: [
      ['narr', 'Esa noche te llega un mensaje a un número que no conocías. Una foto de una azotea llena de neones.'],
      ['nova', '"Me han dicho que el chico nuevo de Nils corre bonito. Sábado, azotea del Centro. Trae tu mejor cara. — N."'],
      ['nils', 'Nova... Esa chica sabe hacer famosa a la gente. Y también sabe olvidarla rápido. Ve con cuidado.'],
      { premio: { gemas: 2 } },
      { ir: 'c2a' },
    ] },
    // ===================== CAPÍTULO 2 =====================
    c2a: { cap: 2, lugar: 'azotea', titulo: 'Noche Neón', pasos: [
      ['narr', 'Música a todo volumen, móviles grabando, coches con más luces que un árbol de Navidad.'],
      ['dj', '¡PUERTO ROJO! ¡Arriba esas manos! ¡Esta noche la azotea es vuestra!'],
      ['gemela', '(con el móvil grabando) Sonríe, que estás en directo. Aquí arriba lo grabamos todo.'],
      ['nova', '¡Por fin! {apodo}, ¿verdad? Me encanta. Mira, aquí la gente no viene a ver carreras. Viene a ver historias.'],
      ['nova', 'Tú eres una historia: el chaval que llega de la nada y gana a Rata en su muelle. A la gente le encanta.'],
      ['nova', 'Esta noche hay una carrera de cinco coches. Si quedas primero, te pongo en la portada de todo.'],
      { elige: [
        { t: 'Me apunto. Que graben todo.', fx: { rel: { nova: 1 }, rep: 1 }, ir: 'c2b' },
        { t: 'Yo vengo a correr, no a salir en vídeos.', fx: { honor: 1 }, ir: 'c2b' },
      ] },
    ] },
    c2b: { cap: 2, lugar: 'azotea', titulo: 'Uno contra cuatro', pasos: [
      ['nova', 'Cinco coches, media milla, calle mojada. Las cámaras están listas. ¡Que empiece el espectáculo!'],
      { carrera: { rival: RV('Chispa', 'chispa', 'kaze', { paint: '#ff5fa8', wheel: 'malla', rim: '#d4a93a', height: 2, neon: 'rosa' }, { turbo: 1 }, 'medio', 'ciudad', 'media', 3000, 4,
        { pack: [['Dani', 'cupra', { paint: '#1fb5c9' }], ['Sol', 'gr86', { paint: '#ffc53d' }], ['Iker', 'civic', { paint: '#3d8bff' }]] }) }, gana: 'c2c', pierde: 'c2d' },
    ] },
    c2c: { cap: 2, lugar: 'azotea', titulo: 'Viral', pasos: [
      ['nova', '¡Lo sabía! Mira esto: ochenta mil visitas en diez minutos. Eres oficialmente alguien.'],
      ['nova', 'Te propongo algo. Grabemos un vídeo de verdad: tú en la autopista de noche, adelantando por los pelos. Arte puro.'],
      { elige: [
        { t: 'Hecho. Vamos a grabarlo.', fx: { rel: { nova: 1 }, marcas: { video: 1 } }, ir: 'c2e' },
        { t: 'Paso. Eso es jugársela con gente que no corre.', fx: { honor: 1, rel: { nova: -1 } }, ir: 'c2f' },
      ] },
    ] },
    c2d: { cap: 2, lugar: 'azotea', titulo: 'Mal día para salir en vídeo', pasos: [
      ['nova', 'Bueno... Perder delante de cien móviles no es lo ideal. Pero ¿sabes qué vende más que ganar? Volver.'],
      ['nova', 'Te doy otra oportunidad: un vídeo en la autopista, adelantando por los pelos. Si queda bien, nadie se acordará de esto.'],
      { elige: [
        { t: 'Vale. Lo grabamos.', fx: { rel: { nova: 1 }, marcas: { video: 1 } }, ir: 'c2e' },
        { t: 'No. Ya volveré cuando gane.', fx: { honor: 1 }, ir: 'c2f' },
      ] },
    ] },
    c2e: { cap: 2, lugar: 'centro', titulo: 'Rodaje en la autopista', pasos: [
      ['nova', 'Conducción libre. Necesito 6 adelantamientos por los pelos en un paseo. Sin chocar mucho, ¿eh? Que el coche es tuyo.'],
      { libre: { mapa: 'ciudad', pelos: 6 }, ok: 'c2g' },
    ] },
    c2g: { cap: 2, lugar: 'azotea', titulo: 'Estrella', pasos: [
      ['nova', '¡Brutal! Esto lo va a ver media ciudad. Ya tienes patrocinadores llamando, {apodo}.'],
      { premio: { dinero: 4000, gemas: 8 }, fx: { rep: 2 } },
      ['vidal', '(en las noticias) "La policía investiga un vídeo viral de conducción temeraria en la autopista del Centro..."'],
      ['nils', 'Muy bonito todo. Ya tienes a la Inspectora Vidal mirando. Esa no se rinde nunca.'],
      { fx: { marcas: { vidalMira: 1 } } },
      { ir: 'c3a' },
    ] },
    c2f: { cap: 2, lugar: 'taller', titulo: 'Cabeza fría', pasos: [
      ['nils', 'Has dicho que no a Nova. Poca gente lo hace. Bien hecho.'],
      ['nils', 'La fama está bien, pero la calle tiene memoria. Y la policía, más.'],
      { premio: { dinero: 1500, gemas: 3 }, fx: { rel: { nils: 1 } } },
      { ir: 'c3a' },
    ] },
    // ===================== CAPÍTULO 3 =====================
    c3a: { cap: 3, lugar: 'poligono', titulo: 'Los Cuernos', pasos: [
      ['narr', 'Naves industriales, perros que ladran y un círculo de coches con los faros apuntándote.'],
      ['maton', 'Quieto ahí. Las manos donde las vea. El jefe quiere hablar contigo.'],
      ['toro', 'Así que tú eres {apodo}. El de los vídeos, el del muelle... Todo el mundo habla de ti.'],
      ['toro', 'Me llaman El Toro. Aquí, en el polígono, cada carrera tiene apuestas. Y yo siempre gano las apuestas.'],
      ['toro', 'Te propongo un negocio. Mañana corres contra mi sobrino, el Rubio. Pierdes por poco. Muy poco. Que no se note.'],
      ['toro', 'A cambio, 15.000 euros limpios. Y mi amistad, que en esta ciudad vale más que el dinero.'],
      { elige: [
        { t: 'Trato hecho. 15.000 son 15.000.', fx: { honor: -2, rel: { toro: 2 }, marcas: { trato: 1 } }, ir: 'c3b' },
        { t: 'Yo no pierdo a propósito. Ni por ti ni por nadie.', fx: { honor: 2, rel: { toro: -2 } }, ir: 'c3c' },
        { t: 'Déjame pensarlo... (y llamar a la Inspectora Vidal)', fx: { honor: 1, marcas: { soplo: 1 } }, ir: 'c3d' },
      ] },
    ] },
    c3b: { cap: 3, lugar: 'poligono', titulo: 'La carrera amañada', pasos: [
      ['toro', 'Sabía que eras listo. Solo tienes que levantar el pie antes de la meta. Fácil.'],
      ['narr', 'Esta carrera tienes que PERDERLA. Si ganas, El Toro no te lo perdonará.'],
      { carrera: { amanyo: true, rival: RV('El Rubio', 'rubio', 'bravo', { paint: '#ffc53d', sticker: 'llamas', stickerColor: '#e63946', wheel: 'dish' }, { motor: 2 }, 'medio', 'puerto', 'cuarto', 0, 0) }, gana: 'c3e', pierde: 'c3f' },
    ] },
    c3f: { cap: 3, lugar: 'poligono', titulo: 'Dinero sucio', pasos: [
      ['toro', 'Perfecto. Ni se ha notado. Aquí tienes lo tuyo. Bienvenido a la familia, {apodo}.'],
      { premio: { dinero: 15000, gemas: 2 } },
      ['rata', '(en voz baja) ¿Has perdido contra el Rubio? Venga ya... Tú no eres así.'],
      { fx: { rel: { rata: -1, nils: -1 } } },
      ['nils', 'Me han contado lo del polígono. No te voy a decir nada. Solo que el dinero del Toro siempre se cobra dos veces.'],
      { ir: 'c4a' },
    ] },
    c3e: { cap: 3, lugar: 'poligono', titulo: 'Has ganado... y eso es un problema', pasos: [
      ['toro', '...Te he dicho que perdieras. Me has hecho perder mucho dinero, {apodo}.'],
      ['toro', 'Ahora me debes una. Y yo siempre cobro.'],
      { fx: { rel: { toro: -3 }, honor: 1, marcas: { toroEnfadado: 1 } } },
      { ir: 'c3g' },
    ] },
    c3c: { cap: 3, lugar: 'poligono', titulo: 'Con orgullo', pasos: [
      ['toro', '¿Ah, sí? Pues entonces corre de verdad. Contra mí. Si ganas, te dejo en paz. Si pierdes, tu coche es mío.'],
      { elige: [
        { t: 'Acepto. Y no me voy a dejar.', fx: { rep: 2 }, ir: 'c3h' },
        { t: 'Mi coche no se apuesta. Corro por dinero.', fx: { honor: 1 }, ir: 'c3h' },
      ] },
    ] },
    c3h: { cap: 3, lugar: 'poligono', titulo: 'Contra El Toro', pasos: [
      ['toro', 'Media milla. Mi Demonio contra tu {coche}. Reza lo que sepas.'],
      { carrera: { rival: RV('El Toro', 'toro', 'demonio', { paint: '#1b1e23', sticker: 'franjas', stickerColor: '#e63946', wheel: 'r5', rim: '#2b2e33' }, { motor: 2, gomas: 2, nitro: 1, exhaust: 'directo' }, 'bueno', 'puerto', 'media', 9000, 8) }, gana: 'c3i', pierde: 'c3j' },
    ] },
    c3i: { cap: 3, lugar: 'poligono', titulo: 'El Toro, derrotado', pasos: [
      ['toro', '...Nadie me gana en mi polígono. Nadie. Hasta hoy.'],
      ['toro', 'Tienes agallas, {apodo}. Vete antes de que cambie de opinión.'],
      { fx: { rep: 3, rel: { toro: -1, rata: 1 }, marcas: { toroVencido: 1 } } },
      { ir: 'c3g' },
    ] },
    c3j: { cap: 3, lugar: 'poligono', titulo: 'Una lección cara', pasos: [
      ['toro', 'Ya ves. El polígono es mío. Vuelve cuando seas alguien.'],
      ['narr', 'Te vas con el orgullo tocado, pero con tu coche. Al menos eso.'],
      { ir: 'c3g' },
    ] },
    c3d: { cap: 3, lugar: 'comisaria', titulo: 'La Inspectora', pasos: [
      ['vidal', 'Así que El Toro amaña carreras. Lo sabía. Lo que no tenía era a alguien dispuesto a decirlo.'],
      ['vidal', 'No te voy a pedir que corras para mí. Solo que, si ves algo raro, me lo cuentes. Y que tú no hagas nada raro, ¿entendido?'],
      { elige: [
        { t: 'Entendido, inspectora. Yo corro limpio.', fx: { honor: 2, rel: { vidal: 2 } }, ir: 'c3h' },
        { t: 'Yo no soy chivato. Esto queda entre usted y yo.', fx: { rel: { vidal: 1 } }, ir: 'c3h' },
      ] },
    ] },
    c3g: { cap: 3, lugar: 'taller', titulo: 'El pasado de Nils', pasos: [
      ['nils', 'Siéntate. Te debo una historia.'],
      ['nils', 'Hace veinte años yo corría. Era bueno. El mejor del puerto. Y tenía una aprendiz. Más rápida que yo, más lista que yo.'],
      ['nils', 'Un día me pidió que la dejara correr en la montaña, de noche, contra los Kato. Le dije que no. Corrió igual.'],
      ['nils', 'Ganó. Y nunca volvió a entrar en este taller. Ahora la llaman la Reina.'],
      { elige: [
        { t: 'Y tú nunca le pediste perdón, ¿verdad?', fx: { rel: { nils: 1 } }, ir: 'i1a' },
        { t: 'Pues le ganaremos. Por los dos.', fx: { rel: { nils: 2 }, rep: 1 }, ir: 'i1a' },
      ] },
    ] },
    // ===================== INTERLUDIO · FAVORES =====================
    i1a: { cap: 7, lugar: 'taller', titulo: 'Pintura fresca', pasos: [
      ['narr', 'Unos días tranquilos. Demasiado tranquilos. El taller huele a pintura y a café quemado.'],
      ['lupe', '¡{apodo}! Justo a ti te buscaba. Tengo un problema, y tú tienes un coche rápido.'],
      ['lupe', 'Un cliente del desierto quiere ver cómo luce su pintura nueva "en movimiento". Me ha pedido un vídeo en la recta.'],
      ['lupe', 'Yo no sé conducir rápido sin rezar. Tú sí. Ocho adelantamientos por los pelos y el vídeo queda perfecto.'],
      ['nils', 'Lupe, no me lo lleves por ahí a hacer el tonto... Bueno. Si es por trabajo, vale.'],
      { elige: [
        { t: 'Claro, Lupe. Para eso están los amigos.', fx: { rel: { lupe: 2 } }, ir: 'i1b' },
        { t: 'Vale, pero quiero algo a cambio: un acabado especial.', fx: { rel: { lupe: 1 }, marcas: { lupeTrato: 1 } }, ir: 'i1b' },
        { t: 'Ahora no puedo, tengo que preparar el coche.', fx: { rel: { lupe: -1 } }, ir: 'i1d' },
      ] },
    ] },
    i1b: { cap: 7, lugar: 'desierto', titulo: 'Vídeo en la recta', pasos: [
      ['lupe', '(por el manos libres) Ya estoy grabando desde la colina. Tú ve tranquilo... bueno, tranquilo no. Rápido.'],
      { libre: { mapa: 'desierto', pelos: 8 }, ok: 'i1c' },
    ] },
    i1c: { cap: 7, lugar: 'taller', titulo: 'Arte en movimiento', pasos: [
      ['lupe', '¡Mira cómo brilla el sol en esa pintura! El cliente va a llorar. Yo casi lloro.'],
      { si: [[s => s.marcas.lupeTrato, 'i1c2'], [null, 'i1c3']] },
    ] },
    i1c2: { cap: 7, lugar: 'taller', titulo: 'Un trato es un trato', pasos: [
      ['lupe', 'Y lo prometido: te regalo diamantes para el acabado que quieras. Cromo, camaleón... lo que te pida el cuerpo.'],
      { premio: { dinero: 2500, gemas: 15 } },
      ['lupe', 'Por cierto... La Reina también venía a pintar aquí, hace años. Siempre rojo. Siempre el mismo rojo.'],
      ['lupe', 'Nils guarda todavía un bote de ese rojo en la estantería de arriba. No lo ha abierto nunca.'],
      { ir: 'i1d' },
    ] },
    i1c3: { cap: 7, lugar: 'taller', titulo: 'Para eso están los amigos', pasos: [
      ['lupe', 'No me pediste nada, y por eso te voy a dar algo. Toma, para que pongas guapo ese coche.'],
      { premio: { dinero: 2000, gemas: 10 }, fx: { rel: { lupe: 1 } } },
      ['lupe', 'Oye... La Reina también venía a pintar aquí, hace años. Nils guarda todavía un bote de su rojo. No lo ha abierto nunca.'],
      ['tu', '¿Por qué me cuentas eso?'],
      ['lupe', 'Porque tú vas a correr contra ella. Y porque a lo mejor eres el único que consigue que ese bote se abra.'],
      { fx: { marcas: { boteRojo: 1 } } },
      { ir: 'i1d' },
    ] },
    i1d: { cap: 7, lugar: 'comisaria', titulo: 'Una visita incómoda', pasos: [
      ['narr', 'Una mañana te paran en un control. La Inspectora Vidal se acerca a tu ventanilla.'],
      { si: [[s => s.marcas.vidalMira, 'i1d2'], [null, 'i1d3']] },
    ] },
    i1d2: { cap: 7, lugar: 'comisaria', titulo: 'El del vídeo', pasos: [
      ['vidal', 'Vaya, vaya. La estrella de la autopista. ¿Sabes cuántas multas te podría poner por ese vídeo?'],
      ['vidal', 'Pero hoy no vengo por ti. Vengo por alguien peor. Y tú me vas a ayudar... o me acuerdo de tu vídeo.'],
      { ir: 'i1e' },
    ] },
    i1d3: { cap: 7, lugar: 'comisaria', titulo: 'Una propuesta', pasos: [
      ['vidal', 'Tranquilo, no te voy a multar. Dicen que corres limpio. Eso en esta ciudad es raro.'],
      ['vidal', 'Te necesito. Alguien está corriendo de noche por el Centro y ya ha mandado a dos chicos al hospital.'],
      { ir: 'i1e' },
    ] },
    i1e: { cap: 7, lugar: 'comisaria', titulo: 'Sombra', pasos: [
      ['vidal', 'Le llaman Sombra. Coche negro, sin matrícula, sin luces. Reta a cualquiera y, si pierdes, te echa de la carretera.'],
      ['hacker', '(por el altavoz del móvil de Vidal) He rastreado sus vídeos. Siempre sale del Centro, siempre a medianoche.'],
      ['vidal', 'Nuestros coches patrulla no le alcanzan. Tú sí podrías. Si le ganas, tendrá que parar donde yo le espero.'],
      { elige: [
        { t: 'Lo haré. Nadie debería acabar en el hospital por una carrera.', fx: { honor: 2, rel: { vidal: 2 } }, ir: 'i1f' },
        { t: 'Lo haré, pero quiero que se olvide del vídeo.', fx: { rel: { vidal: 1 }, marcas: { vidalMira: 0, perdon: 1 } }, ir: 'i1f' },
        { t: 'Yo no trabajo para la policía.', fx: { rel: { vidal: -2 }, rep: 1 }, ir: 'i1h' },
      ] },
    ] },
    i1f: { cap: 7, lugar: 'centro', titulo: 'A la caza de Sombra', pasos: [
      ['narr', 'Medianoche en el Centro. Lluvia fina. Un coche negro aparece en el retrovisor sin hacer ruido.'],
      ['sombra', '...'],
      ['sombra', 'Media milla. Si pierdes, tu coche acaba en el río.'],
      { carrera: { rival: RV('Sombra', 'sombra', 'gecko', { paint: '#0b0c10', finish: 'mate', wheel: 'malla', rim: '#111318', lights: 'azul', neon: 'morado' }, { motor: 2, turbo: 2, gomas: 2, nitro: 1 }, 'bueno', 'ciudad', 'media', 8000, 8) }, gana: 'i1g', pierde: 'i1g2' },
    ] },
    i1g: { cap: 7, lugar: 'comisaria', titulo: 'Caso cerrado', pasos: [
      ['narr', 'Sombra frena demasiado tarde y acaba justo donde esperaban las luces azules.'],
      ['vidal', 'Buen trabajo, {apodo}. Debajo del casco había un niño de buena familia con un coche de su padre. Increíble.'],
      ['vidal', 'Te debo una. Y yo pago mis deudas, aunque no lo parezca.'],
      { premio: { gemas: 6 }, fx: { rel: { vidal: 1 }, marcas: { sombra: 1 } } },
      { ir: 'i1h' },
    ] },
    i1g2: { cap: 7, lugar: 'comisaria', titulo: 'Se escapa', pasos: [
      ['vidal', 'Se nos ha escapado. Otra vez. Pero has visto su coche de cerca: eso ya es más de lo que teníamos.'],
      ['vidal', 'Si mejoras el coche y quieres intentarlo otra vez, ya sabes dónde encontrarme.'],
      { elige: [
        { t: 'Otra vez. Ahora mismo.', ir: 'i1f' },
        { t: 'Lo dejamos aquí, inspectora.', ir: 'i1h' },
      ] },
    ] },
    i1h: { cap: 7, lugar: 'muelle', titulo: 'La Copa del Desguace', pasos: [
      { si: [[s => s.marcas.rataEnemigo && !s.marcas.paces, 'i1h2'], [null, 'i1h3']] },
    ] },
    i1h2: { cap: 7, lugar: 'muelle', titulo: 'Rata no olvida', pasos: [
      ['rata', 'Mira quién viene por mi muelle. El que me humilló delante de todos.'],
      ['rata', 'Este sábado es la Copa del Desguace: coches de menos de diez mil, todo el puerto mirando. Te reto. Delante de todos.'],
      { elige: [
        { t: 'Acepto. Y después, si quieres, nos tomamos algo.', fx: { rel: { rata: 1 } }, ir: 'i1i' },
        { t: 'Acepto. Prepara los pañuelos.', fx: { rep: 1, rel: { rata: -1 } }, ir: 'i1i' },
      ] },
    ] },
    i1h3: { cap: 7, lugar: 'muelle', titulo: 'Una fiesta en el puerto', pasos: [
      ['rata', '¡{apodo}! Este sábado es la Copa del Desguace. Coches de menos de diez mil euros, chatarra pura, diversión pura.'],
      ['rata', 'Nils te puede dejar el familiar viejo, el Nordik. Bueno, eso o el tuyo, si te atreves a ensuciarlo.'],
      ['nils', 'Mi Nordik no se toca. ...Bueno, vale. Pero me lo traes entero.'],
      { ir: 'i1i' },
    ] },
    i1i: { cap: 7, lugar: 'muelle', titulo: 'Chatarra contra chatarra', pasos: [
      ['narr', 'Cinco coches viejos, un cuarto de milla y medio puerto haciendo ruido con bocinas y latas.'],
      ['desguace', 'Bienvenidos a mi desguace, chatarreros. Normas: menos de diez mil euros y nada de llorar si se os cae el parachoques.'],
      ['mecanica', 'Yo reviso los coches antes de salir. Como encuentre un turbo escondido, te vas a casa andando.'],
      { carrera: { rival: RV('Rata', 'rata', 'hachi', { paint: '#f4f4f4', wheel: 'acero', rim: '#2b2e33', sticker: 'numero', num: 13 }, { motor: 2, turbo: 1 }, 'medio', 'puerto', 'cuarto', 4000, 5,
        { pack: [['Paco', 'express', { paint: '#c9ced6' }], ['Marga', 'abarth', { paint: '#e63946' }], ['Jose', 'mini', { paint: '#1fbf75' }]] }) }, gana: 'i1j', pierde: 'i1j2' },
    ] },
    i1j: { cap: 7, lugar: 'muelle', titulo: 'Campeón de la chatarra', pasos: [
      ['rata', 'Otra vez tú. Siempre tú. ...Vale, lo admito: eres el mejor de este puerto.'],
      ['rata', 'Pero que sepas que la Copa del año que viene es mía. Llevo un motor escondido que te vas a morir.'],
      { premio: { dinero: 3000, gemas: 4 }, fx: { rel: { rata: 1 }, rep: 1, marcas: { copa: 1 } } },
      { ir: 'i1k' },
    ] },
    i1j2: { cap: 7, lugar: 'muelle', titulo: 'La chatarra tiene sus días', pasos: [
      ['rata', '¡JA! ¡Por fin! ¡Por fin te gano! Esto lo enmarco. Lo enmarco y lo cuelgo en el desguace.'],
      ['narr', 'Rata da vueltas alrededor de su coche gritando. Por primera vez lo ves feliz de verdad.'],
      { fx: { rel: { rata: 2 } } },
      { ir: 'i1k' },
    ] },
    i1k: { cap: 7, lugar: 'taller', titulo: 'Antes de la montaña', pasos: [
      ['nils', 'Siéntate. Mañana subes a la montaña. Los Kato son otra cosa: no son Rata, ni el Toro.'],
      ['nils', 'La milla no se gana en la salida. Se gana en las marchas largas. Si tu coche se queda corto arriba, pierdes.'],
      ['abuelo', '(entra sin llamar) ¡Nils, viejo cascarrabias! Me han dicho que tu chaval sube mañana a la montaña.'],
      ['abuelo', 'Un consejo de quien corrió allí cuando no había ni quitamiedos: en la niebla, escucha el motor. No mires el cuentavueltas.'],
      ['nils', 'Don Ramón... Ni caso, {apodo}. Bueno. Un poco de caso.'],
      { si: [[s => s.marcas.boteRojo, 'i1l'], [null, 'c4a']] },
    ] },
    i1l: { cap: 7, lugar: 'taller', titulo: 'El bote rojo', pasos: [
      ['tu', 'Nils... Lupe me ha contado lo del bote de pintura roja.'],
      ['nils', '...Esa Lupe no sabe estarse callada.'],
      ['narr', 'Nils abre un cajón y te enseña una foto vieja: una chica con el pelo rojo, sentada en el capó de un coche.'],
      ['reinajoven', '(escrito a boli detrás de la foto) «Para Nils. Algún día te gano. —R.»'],
      ['nils', 'Ese rojo lo mezclé yo. Para su primer coche. Lo guardo porque... porque algunas cosas no se tiran, y ya está.'],
      { elige: [
        { t: 'A lo mejor un día lo abrís juntos.', fx: { rel: { nils: 2 }, marcas: { puente: 1 } }, ir: 'c4a' },
        { t: 'Perdona, no era asunto mío.', fx: { rel: { nils: 1 } }, ir: 'c4a' },
      ] },
    ] },
    // ===================== CAPÍTULO 4 =====================
    c4a: { cap: 4, lugar: 'montana', titulo: 'Los Kato', pasos: [
      ['narr', 'Curvas, niebla y una recta de una milla al final del puerto de montaña. Aquí corren los Kato.'],
      ['drifter', 'Eh, novato. Aquí arriba las curvas se toman de lado. La recta del final ya es otra historia... a ver si llegas.'],
      ['kato', 'Dos hermanos. Dos coches. Uno siempre gana. ¿Quieres llegar a la Reina? Primero, nosotros.'],
      ['kato', 'Una milla. Tú contra los dos y dos amigos nuestros. Si quedas primero, te damos su número.'],
      { si: [[s => s.marcas.rataAmigo, 'c4b'], [s => s.marcas.rataEnemigo, 'c4c'], [null, 'c4d']] },
    ] },
    c4b: { cap: 4, lugar: 'montana', titulo: 'Un amigo en el desguace', pasos: [
      ['rata', '¡Eh, {apodo}! Me he enterado de que subías. Te traigo algo del desguace: un intercooler gordo. Te lo pongo gratis.'],
      ['rata', 'Por lo del muelle. Por ganar limpio. Que aquí eso escasea.'],
      { premio: { gemas: 5 }, fx: { marcas: { ayudaRata: 1 }, rel: { rata: 1 } } },
      ['narr', 'Con la ayuda de Rata tu coche rinde un 3 % más en esta carrera.'],
      { ir: 'c4e' },
    ] },
    c4c: { cap: 4, lugar: 'montana', titulo: 'Sabotaje', pasos: [
      ['rata', 'Hola, nuevo. Bonito coche. Sería una pena que alguien le hubiera tocado el filtro del aire, ¿verdad?'],
      ['narr', 'Rata te ha saboteado: en esta carrera tu coche rinde un 4 % menos.'],
      { elige: [
        { t: 'Rata, esto no va a acabar bien para ninguno.', fx: { rel: { rata: -1 } }, ir: 'c4f' },
        { t: 'Lo del muelle fue un error mío. ¿Hacemos las paces?', fx: { rel: { rata: 2 }, honor: 1, marcas: { rataEnemigo: 0, paces: 1 } }, ir: 'c4g' },
      ] },
    ] },
    c4g: { cap: 4, lugar: 'montana', titulo: 'Las paces', pasos: [
      ['rata', '...Vale. Te arreglo el filtro. Pero que conste que me caes mal. Un poco menos que antes.'],
      { ir: 'c4d' },
    ] },
    c4f: { cap: 4, lugar: 'montana', titulo: 'A pelo', pasos: [
      ['narr', 'Sin tiempo para arreglarlo. Toca correr con el coche tocado.'],
      { fx: { marcas: { sabotaje: 1 } } },
      { ir: 'c4e' },
    ] },
    c4d: { cap: 4, lugar: 'montana', titulo: 'La subida', pasos: [
      ['nils', '(por radio) La milla es larga. Aquí manda la velocidad punta. Si puedes, alarga los desarrollos en REGLAJES.'],
      { ir: 'c4e' },
    ] },
    c4e: { cap: 4, lugar: 'montana', titulo: 'Una milla en la niebla', pasos: [
      { carrera: { rival: RV('Ken Kato', 'kato', 'kenzan', { paint: '#5b636e', wheel: 'turbina', rim: '#2b2e33' }, { motor: 2, turbo: 2, gomas: 2 }, 'pro', 'montana', 'milla', 14000, 10,
        { pack: [['Rin Kato', 'kenzan35', { paint: '#9be15d' }], ['Shin', 'rally6', { paint: '#e63946' }], ['Mika', 'yaris', { paint: '#f4f4f4' }]] }) }, gana: 'c4h', pierde: 'c4i' },
    ] },
    c4h: { cap: 4, lugar: 'montana', titulo: 'El número de la Reina', pasos: [
      ['kato', 'Nadie nos había ganado en esta montaña desde... ella.'],
      ['kato', 'Aquí tienes. Pero un consejo: la Reina no corre contra cualquier coche. Necesitarás algo que pase de 600 CV.'],
      { premio: { gemas: 6 }, fx: { rep: 2 } },
      { ir: 'v1a' },
    ] },
    c4i: { cap: 4, lugar: 'montana', titulo: 'La niebla gana', pasos: [
      ['kato', 'Buen intento. La montaña no perdona. Vuelve cuando tu coche tenga más pulmón.'],
      ['nils', 'Mejora el coche. Más potencia, desarrollos largos, nitro. Y vuelve a subir.'],
      { ir: 'c4e' },
    ] },
    // ===================== INTERLUDIO 2 · NOCHES DE VERANO (v0.16) =====================
    v1a: { cap: 8, lugar: 'taller', titulo: 'Dos semanas', pasos: [
      ['nils', 'La Reina no corre con nadie hasta dentro de dos semanas. Así que tienes dos semanas para ponerte a su altura.'],
      ['nils', 'Y eso no se hace en el taller. Se hace corriendo. Verano, playa, autopista... la ciudad entera sale de noche.'],
      ['narr', 'Suena la puerta. Una mujer con una grabadora y una sonrisa de las que saben cosas.'],
      ['periodista', 'Marta Ruiz, revista Motor y Asfalto. Estoy haciendo un reportaje: "El verano más rápido de Puerto Rojo". Y tú sales en todas las conversaciones.'],
      ['periodista', '¿Me dejas seguirte estas dos semanas? Fotos, carreras, la verdad. Sin trucos.'],
      { elige: [
        { t: 'Vale. Pero escribe lo que pase, sin inventar.', fx: { rep: 1, marcas: { marta: 1 } }, ir: 'v1b' },
        { t: 'Prefiero que hable el coche, no las revistas.', fx: { honor: 1 }, ir: 'v1b' },
      ] },
    ] },
    v1b: { cap: 8, lugar: 'costa', titulo: 'Fiesta en la playa', pasos: [
      ['narr', 'El paseo marítimo al atardecer. Palmeras, chiringuitos y una fila de coches con las ventanillas bajadas.'],
      ['dj', '¡Bienvenidos a la Noche de la Costa! Hoy la música la pongo yo... y las carreras, el que más corra.'],
      ['gemela', '(grabando) ¡Mirad quién ha venido! El de la montaña. Saluda a los seguidores, {apodo}.'],
      ['dj', 'Antes de correr, calienta: el paseo está lleno de coches. Seis adelantamientos por los pelos y te ganas un sitio en la parrilla.'],
      { libre: { mapa: 'costa', pelos: 6 }, ok: 'v1c' },
    ] },
    v1c: { cap: 8, lugar: 'costa', titulo: 'Una apuesta', pasos: [
      ['rica', 'Bonito. Me gusta cómo conduces. Soy Valeria, y aquí las apuestas las cubro yo.'],
      ['rica', 'Ryo, el chico de la montaña, quiere revancha por los Kato. Media milla. Si apuestas conmigo, doblo tu premio... si ganas.'],
      ['drifter', 'No es nada personal, {apodo}. Los Kato son mi familia. Bueno, casi.'],
      { elige: [
        { t: 'Apuesto. Dobla el premio.', fx: { rep: 1, marcas: { apuesta: 1 } }, ir: 'v1d' },
        { t: 'Sin apuestas. Corremos por correr.', fx: { honor: 1, rel: { nils: 1 } }, ir: 'v1d' },
      ] },
    ] },
    v1d: { cap: 8, lugar: 'costa', titulo: 'Media milla junto al mar', pasos: [
      ['narr', 'El sol toca el agua. Ryo enciende las luces de su coche y el paseo entero se calla.'],
      { carrera: { rival: RV('Ryo', 'drifter', 'kaze', { paint: '#e63946', wheel: 'r5', rim: '#2b2e33', sticker: 'franjas', stickerColor: '#f4f4f4', neon: 'rojo' }, { motor: 2, turbo: 2, gomas: 2, nitro: 1 }, 'bueno', 'costa', 'media', 9000, 5) }, gana: 'v1e', pierde: 'v1e2' },
    ] },
    v1e: { cap: 8, lugar: 'costa', titulo: 'El rey de la playa', pasos: [
      ['drifter', 'Rápido. Muy rápido. Ahora entiendo por qué los Kato te dieron el número.'],
      { si: [[s => s.marcas.apuesta, 'v1e3'], [null, 'v1e4']] },
    ] },
    v1e3: { cap: 8, lugar: 'costa', titulo: 'Valeria paga', pasos: [
      ['rica', 'Un trato es un trato. Aquí tienes. Y guarda mi número: los que ganan dinero conmigo... siempre vuelven.'],
      { premio: { dinero: 9000, gemas: 2 }, fx: { rel: { toro: 1 }, marcas: { valeria: 1 } } },
      { ir: 'v1f' },
    ] },
    v1e4: { cap: 8, lugar: 'costa', titulo: 'Aplausos', pasos: [
      ['dj', '¡QUÉ CARRERA! ¡Un aplauso para los dos! Esta canción va por {apodo}.'],
      { premio: { gemas: 4 }, fx: { rep: 1 } },
      { ir: 'v1f' },
    ] },
    v1e2: { cap: 8, lugar: 'costa', titulo: 'Ryo se lleva la playa', pasos: [
      ['drifter', 'Hoy no era tu día. Pero me has hecho sudar, y eso no lo consigue cualquiera.'],
      { si: [[s => s.marcas.apuesta, 'v1e5'], [null, 'v1f']] },
    ] },
    v1e5: { cap: 8, lugar: 'costa', titulo: 'La deuda', pasos: [
      ['rica', 'Qué pena. Las apuestas son apuestas: me debes un favor. Ya te avisaré.'],
      { fx: { honor: -1, marcas: { deuda: 1 } } },
      { ir: 'v1f' },
    ] },
    v1f: { cap: 8, lugar: 'autopista', titulo: 'Medianoche en la autopista', pasos: [
      ['narr', 'La autopista elevada, de noche. Rascacielos llenos de pantallas y un pórtico verde que marca la milla.'],
      ['piloto', 'Así que tú eres {apodo}. Álex Vega. Corro en circuito, pero de vez en cuando bajo a ver quién viene detrás.'],
      ['piloto', 'Una milla. Tú y yo. Si me ganas, le hablo de ti a mi equipo.'],
      ['gemela', '¿Aquí? ¿En la autopista abierta? Esto revienta las redes...'],
      { elige: [
        { t: 'Aquí y ahora. La autopista es nuestra.', fx: { rep: 2, honor: -1, marcas: { autopista: 1, vidalMira: 1 } }, ir: 'v1g' },
        { t: 'Mejor en el aeródromo cerrado. Nadie sale herido.', fx: { honor: 2, rel: { vidal: 1 } }, ir: 'v1g2' },
      ] },
    ] },
    v1g: { cap: 8, lugar: 'autopista', titulo: 'Una milla entre rascacielos', pasos: [
      { carrera: { rival: RV('Álex Vega', 'piloto', 'r7', { paint: '#eef1f4', finish: 'perla', wheel: 'turbina', rim: '#e63946', sticker: 'numero', num: 7 }, { motor: 3, turbo: 2, caja: 2, gomas: 3, nitro: 1 }, 'pro', 'autopista', 'milla', 16000, 8) }, gana: 'v1h', pierde: 'v1h2' },
    ] },
    v1g2: { cap: 8, lugar: 'pista', titulo: 'Una milla en el aeródromo', pasos: [
      ['piloto', 'Me gusta. Así se hace en serio. Te espero en la línea.'],
      { carrera: { rival: RV('Álex Vega', 'piloto', 'r7', { paint: '#eef1f4', finish: 'perla', wheel: 'turbina', rim: '#e63946', sticker: 'numero', num: 7 }, { motor: 3, turbo: 2, caja: 2, gomas: 3, nitro: 1 }, 'pro', 'pista', 'milla', 16000, 8) }, gana: 'v1h', pierde: 'v1h2' },
    ] },
    v1h: { cap: 8, lugar: 'taller', titulo: 'Una puerta abierta', pasos: [
      ['piloto', 'Increíble. Te lo digo en serio: si algún día quieres correr en circuitos, llámame.'],
      { si: [[s => s.marcas.marta, 'v1h3'], [null, 'v1i']] },
    ] },
    v1h3: { cap: 8, lugar: 'taller', titulo: 'Portada', pasos: [
      ['periodista', 'Ya tengo titular: "El chico del taller que ganó a Álex Vega". Sales en portada, {apodo}.'],
      { premio: { gemas: 5 }, fx: { rep: 1, rel: { nova: 1 } } },
      { ir: 'v1i' },
    ] },
    v1h2: { cap: 8, lugar: 'taller', titulo: 'Lección de un profesional', pasos: [
      ['piloto', 'Bien corrido. Te falta coche, no corazón. Mejora la caja y la salida, y vuelve a llamarme.'],
      { elige: [
        { t: 'Otra vez. Ahora.', ir: 'v1f' },
        { t: 'Lo dejamos para otro día.', ir: 'v1i' },
      ] },
    ] },
    v1i: { cap: 8, lugar: 'taller', titulo: 'El novato', pasos: [
      { si: [[s => s.marcas.autopista, 'v1i2'], [null, 'v1i3']] },
    ] },
    v1i2: { cap: 8, lugar: 'comisaria', titulo: 'Las redes lo ven todo', pasos: [
      ['vidal', 'Un millón de visitas. Una carrera en la autopista abierta. ¿Sabes lo que me ha costado que no te detengan?'],
      ['hacker', '(desde el ordenador) Ya he borrado la matrícula del vídeo. La próxima vez no habrá suerte.'],
      ['vidal', 'Te tengo vigilado, {apodo}. No me hagas arrepentirme.'],
      { ir: 'v1i3' },
    ] },
    v1i3: { cap: 8, lugar: 'taller', titulo: 'El novato', pasos: [
      ['narr', 'Al volver al taller hay un chaval sentado en la acera, junto a un coche viejo que pierde aceite.'],
      ['novato', '¿Eres {apodo}? Me llamo Dani. He visto todos tus vídeos. ¿Me... me enseñas a salir del semáforo?'],
      ['nils', '(desde dentro) Ya empezamos. Primero te recogen a ti de la calle, y ahora tú recoges a otros. Así es esto.'],
      { elige: [
        { t: 'Ven el sábado. Te enseño lo que me enseñó Nils.', fx: { honor: 1, rel: { nils: 2 }, marcas: { dani: 1 } }, ir: 'v1j' },
        { t: 'Ahora no tengo tiempo, chaval. Después de la Reina.', fx: { rep: 1 }, ir: 'v1j' },
      ] },
    ] },
    v1j: { cap: 8, lugar: 'taller', titulo: 'La hora de la Reina', pasos: [
      ['nils', 'Dos semanas. Ni una más. Mañana, al amanecer, el desierto.'],
      ['nils', 'Revisa el coche. Neumáticos, nitro, desarrollos. Y duerme, que con sueño no se gana a nadie.'],
      { premio: { gemas: 3 } },
      { ir: 'c5a' },
    ] },
    // ===================== CAPÍTULO 5 =====================
    c5a: { cap: 5, lugar: 'desierto', titulo: 'La Reina del Asfalto', pasos: [
      ['narr', 'Una recta de asfalto que corta el desierto en dos. Un solo coche rojo esperando con el motor en marcha.'],
      ['camionero', '(asomado a la cabina del camión) Treinta años cruzando este desierto, chaval. Nunca la he visto perder.'],
      ['reina', 'Así que tú eres el famoso {apodo}. El chico de Nils.'],
      ['reina', '¿Sigue con ese taller lleno de goteras? ¿Sigue diciendo que el que corre de noche es un inconsciente?'],
      { elige: [
        { t: 'Sigue hablando de ti. Te echa de menos.', fx: { rel: { reina: 1, nils: 1 }, marcas: { puente: 1 } }, ir: 'c5b' },
        { t: 'He venido a correr, no a hablar de Nils.', fx: { rep: 1 }, ir: 'c5b' },
        { t: 'Dice que eres la mejor que ha visto nunca.', fx: { rel: { reina: 2 }, marcas: { puente: 1 } }, ir: 'c5b' },
      ] },
    ] },
    c5b: { cap: 5, lugar: 'desierto', titulo: 'Las condiciones', pasos: [
      ['reina', 'Yo no corro contra cualquiera. Tráeme un coche que pase de 600 caballos y hablamos.'],
      { requiere: { cv: 600 }, texto: 'Necesitas un coche de 600 CV o más (mira en el TALLER y en el CONCESIONARIO).' },
      ['reina', 'Vaya. Por fin alguien que se lo toma en serio.'],
      { si: [[s => s.marcas.trato, 'c5c'], [null, 'c5d']] },
    ] },
    c5c: { cap: 5, lugar: 'desierto', titulo: 'El Toro llama', pasos: [
      ['toro', '(por teléfono) {apodo}, amigo. Me han dicho que corres contra la Reina. Tengo mucho dinero apostado contra ella.'],
      ['toro', 'Si ganas, te llevas 50.000. Y si no... bueno, ya sabes que yo siempre cobro.'],
      { elige: [
        { t: 'Esta carrera es mía, Toro. No tuya.', fx: { honor: 2, rel: { toro: -2 } }, ir: 'c5d' },
        { t: 'Tranquilo, jefe. Ganaré para los dos.', fx: { rel: { toro: 2 }, marcas: { toroSocio: 1 } }, ir: 'c5d' },
      ] },
    ] },
    c5d: { cap: 5, lugar: 'desierto', titulo: 'Una milla contra la Reina', pasos: [
      ['reina', 'Una milla. Sin nitro de mentira, sin trampas. Solo tú y yo.'],
      { carrera: { rival: RV('Reina', 'reina', 'furia', { paint: '#e63946', wheel: 'r5', rim: '#d4a93a' }, { motor: 3, turbo: 3, caja: 3, gomas: 3, nitro: 2 }, 'elite', 'desierto', 'milla', 40000, 20) }, gana: 'c5e', pierde: 'c5f' },
    ] },
    c5f: { cap: 5, lugar: 'desierto', titulo: 'Todavía no', pasos: [
      ['reina', 'Cerca. Más cerca que nadie en años. Pero no.'],
      ['reina', 'Vuelve cuando estés listo. Aquí estaré. Siempre estoy aquí.'],
      { ir: 'c5d' },
    ] },
    c5e: { cap: 5, lugar: 'desierto', titulo: 'Una nueva corona', pasos: [
      ['narr', 'Silencio. Solo el viento y los motores enfriándose. La Reina se baja del coche.'],
      ['reina', 'Cinco años. Cinco años sin perder. Y me gana el chico de Nils. Qué ironía.'],
      { si: [[s => s.marcas.puente, 'c5g'], [null, 'c6a']] },
    ] },
    c5g: { cap: 5, lugar: 'desierto', titulo: 'Un mensaje', pasos: [
      ['reina', 'Dile a ese viejo cabezota... que su aprendiz no se ha olvidado de él.'],
      ['reina', 'Y que, si quiere, el sábado paso por el taller. Si es que sigue teniendo café malo.'],
      { fx: { rel: { reina: 1, nils: 1 }, marcas: { reencuentro: 1 } } },
      { ir: 'c6a' },
    ] },
    // ===================== FINAL =====================
    c6a: { cap: 6, lugar: 'taller', titulo: 'La última noche', pasos: [
      ['narr', 'Toda la ciudad habla de ti. Has ganado a la Reina. Ahora te toca decidir quién quieres ser.'],
      { si: [
        [s => s.marcas.soplo && s.marcas.trato, 'f_vidal'],
        [s => s.marcas.trato && (s.honor || 0) < 0 && !relOk(s, 'nils', 2), 'f_vidal'],
        [s => s.marcas.reencuentro && relOk(s, 'nils', 5) && (s.honor || 0) >= 2 && s.marcas.boteRojo, 'f_nils'],
        [null, 'c6b'],
      ] },
    ] },
    c6b: { cap: 6, lugar: 'taller', titulo: 'Tres puertas', pasos: [
      ['nils', 'Tienes tres caminos, {apodo}. Y ninguno es malo del todo. Ni bueno del todo.'],
      { si: [[s => relOk(s, 'nova', 2), 'c6c'], [null, 'c6d']] },
    ] },
    c6c: { cap: 6, lugar: 'azotea', titulo: 'La oferta de Nova', pasos: [
      ['nova', 'Tengo un equipo profesional interesado. Circuitos de verdad, televisión, viajes. Te quieren a ti.'],
      ['nova', 'Dejarías la calle. Para siempre. ¿Qué me dices?'],
      { elige: [
        { t: 'Me voy contigo. Quiero correr en circuitos de verdad.', ir: 'f_nova' },
        { t: 'Mi sitio está aquí, en Puerto Rojo.', fx: { honor: 1 }, ir: 'c6d' },
      ] },
    ] },
    c6d: { cap: 6, lugar: 'poligono', titulo: 'La calle llama', pasos: [
      { si: [[s => s.marcas.toroSocio || relOk(s, 'toro', 2), 'c6e'], [null, 'f_leyenda']] },
    ] },
    c6e: { cap: 6, lugar: 'poligono', titulo: 'El trono del polígono', pasos: [
      ['toro', 'Me retiro, {apodo}. Estoy mayor. Y tú tienes lo que hace falta. Quédate con Los Cuernos.'],
      ['toro', 'Dinero, coches, respeto. Todo tuyo. Solo tienes que decir que sí.'],
      { elige: [
        { t: 'Sí. A partir de hoy, el polígono es mío.', ir: 'f_corona' },
        { t: 'No. Yo corro limpio a partir de ahora.', fx: { honor: 2 }, ir: 'f_leyenda' },
      ] },
    ] },
    // ----- Finales -----
    f_leyenda: { cap: 6, lugar: 'taller', titulo: 'FINAL: Leyenda del puerto', pasos: [
      ['narr', 'Pasan los meses. El Taller Nils tiene cola en la puerta: todos quieren que les prepare el coche "el de la Reina".'],
      ['rata', '(con un mono de trabajo) ¡Oye, que yo también trabajo aquí ahora! ¿Dónde dejo esta caja de cambios?'],
      ['nils', 'Mira esto, {apodo}. El taller lleno. Hacía veinte años que no lo veía así.'],
      ['novato', '¿Tú eres {apodo}? ¿El de verdad? Me he comprado un coche viejo... ¿me enseñas a salir del semáforo?'],
      ['narr', 'No eres rico. No eres famoso en la tele. Pero en Puerto Rojo, cuando alguien pregunta quién es el más rápido, todos dicen tu nombre.'],
      { fin: 'leyenda' },
    ] },
    f_nova: { cap: 6, lugar: 'azotea', titulo: 'FINAL: Estrella de neón', pasos: [
      ['narr', 'Un año después. Circuitos, cámaras, pósteres con tu cara en las paradas de autobús.'],
      ['nova', '¿Ves? Te lo dije. Las historias venden. Y la tuya es la mejor.'],
      ['periodista', 'Última pregunta: ¿de dónde sale alguien como tú? ¿De qué escuela de pilotos?'],
      ['piloto', '(riéndose) De ninguna, Marta. Sale de un muelle con charcos. Por eso nos gana a todos.'],
      ['narr', 'A veces, de noche, pones vídeos viejos del muelle. Echas de menos el olor a lluvia y gasolina.'],
      ['nils', '(en un mensaje) Te veo en la tele, {apodo}. Sigues saliendo tarde del semáforo. Ja. Estoy orgulloso.'],
      { fin: 'neon' },
    ] },
    f_corona: { cap: 6, lugar: 'poligono', titulo: 'FINAL: El nuevo Toro', pasos: [
      ['narr', 'Las apuestas, el dinero, las naves del polígono. Todo es tuyo. Todos te tienen miedo.'],
      ['rica', 'Me encantan los nuevos jefes. Duran poco, pero se gastan mucho. Brindemos por ti, {apodo}.'],
      ['rata', 'Antes corrías por correr. Ahora... ni te reconozco.'],
      ['narr', 'Nils ya no te coge el teléfono. Y cada noche, al cerrar los ojos, oyes una sirena a lo lejos.'],
      ['vidal', 'Disfruta mientras puedas, {apodo}. Yo tengo paciencia. Mucha paciencia.'],
      { fin: 'corona' },
    ] },
    f_vidal: { cap: 6, lugar: 'comisaria', titulo: 'FINAL: Esposas', pasos: [
      ['narr', 'Luces azules en el retrovisor. Esta vez no hay forma de escapar.'],
      ['vidal', 'Carreras amañadas, apuestas ilegales y un vídeo en la autopista. Te avisé, {apodo}.'],
      ['vidal', 'Tu coche se queda en el depósito una temporada. Y tú, en la comisaría hasta que venga alguien a buscarte.'],
      ['nils', '(en la puerta de la comisaría) ...He venido. Claro que he venido. Venga, a casa. Mañana empezamos de cero.'],
      { fin: 'esposas' },
    ] },
    f_nils: { cap: 6, lugar: 'pista', titulo: 'FINAL SECRETO: El último arrancón', pasos: [
      ['narr', 'Sábado por la mañana. En el aeródromo viejo hay dos coches. Uno es el tuyo. El otro es el de la Reina.'],
      ['reina', 'No he venido a correr contra ti, {apodo}. He venido a correr contra él.'],
      ['nils', 'Veinte años... ¿Me dejas tu coche, {apodo}? Una última vez.'],
      ['narr', 'Le das las llaves. Nils sonríe como un niño. El semáforo se pone verde.'],
      ['narr', 'Nadie sabe quién ganó. Nadie lo pregunta. Esa tarde, en el Taller Nils, hubo café malo para tres.'],
      { fin: 'nils' },
    ] },
  };
  const FINALES = {
    leyenda: { t: 'Leyenda del puerto', d: 'Ganaste limpio y te quedaste con los tuyos.', gemas: 40 },
    neon: { t: 'Estrella de neón', d: 'Te fuiste a los circuitos con Nova.', gemas: 40 },
    corona: { t: 'El nuevo Toro', d: 'Te quedaste con el polígono... y con sus problemas.', gemas: 40 },
    esposas: { t: 'Esposas', d: 'Las trampas se pagan. Nils fue a buscarte.', gemas: 25 },
    nils: { t: 'El último arrancón (secreto)', d: 'Juntaste otra vez a Nils y a la Reina.', gemas: 60 },
  };
  root.HISTORIA = { PJ, LUGARES, CAPS, E, FINALES, INICIO: 'p1' };
})(window);
