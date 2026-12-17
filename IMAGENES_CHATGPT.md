# Imágenes para pedir a ChatGPT

Reglas para TODAS las imágenes (pégalas al principio de cada petición):

> Pixel art detallado de 16 bits, estilo de juego de carreras retro, colores vivos con sombras suaves.
> SIN texto, SIN letras, SIN logotipos, SIN marcas reales, SIN marcas de agua.
> Formato PNG con fondo transparente (salvo los fondos de escenario).

Mándamelas por el chat. Yo las recorto, quito lo que sobre y las meto en el juego.

---

## 1. Fondos de escenario en horizontal (lo que más se nota)
Cada escenario va en **3 capas separadas** que se mueven a distinta velocidad. Pide las 3 de cada sitio por separado.

**Capa A · cielo** (sin transparencia):
> Fondo de cielo para un juego en horizontal, 1920×600 px, [CIELO]. Solo cielo y nubes, sin edificios ni suelo.

**Capa B · edificios lejanos** (fondo transparente):
> Silueta de [CIUDAD/PAISAJE] lejano visto de lado, 2400×400 px, fondo transparente, que se pueda repetir en horizontal sin que se note la unión (el borde izquierdo encaja con el derecho).

**Capa C · fachadas junto a la calle** (fondo transparente):
> Fachadas de [CALLE] vistas de frente y de lado, a pie de calle: tiendas, portales, escaparates, farolas. 2400×500 px, fondo transparente, repetible en horizontal sin costura, la parte de abajo es la acera.

Escenarios que quiero (cambia lo que va entre corchetes):
1. **Centro con lluvia, de noche**: cielo nublado oscuro y azulado; rascacielos con ventanas encendidas; tiendas con rótulos de neón (sin letras), toldos y escaparates mojados.
2. **Barrio tras la lluvia, al atardecer**: cielo morado y naranja; tejados y antenas; casas de ladrillo con balcones, grafitis de colores (sin palabras), un bar con luz cálida.
3. **Polígono industrial de noche**: cielo negro con niebla; grúas y chimeneas; naves con persianas metálicas, contenedores, vallas, farolas naranjas.
4. **Puerto al atardecer**, 5. **Autopista de noche**, 6. **Carretera de montaña con nieve**, 7. **Paseo marítimo de día**.

## 2. Fondo del menú y del garaje
> Interior de un taller de coches de tuning visto de frente, 1920×1080 px: suelo de hormigón pulido con reflejos, herramientas en la pared, elevador, neones azules y naranjas, cajas de herramientas rojas, ambiente nocturno. Deja el centro de abajo despejado (ahí va el coche).

> Concesionario de coches de noche, cristaleras, focos en el techo, suelo brillante. 1920×1080 px. Centro despejado.

## 3. Piezas para el taller (iconos)
Una imagen por pieza, **512×512 px, fondo transparente, vista 3/4, centrada**:
> Icono de [PIEZA] para el taller de un juego de coches.

Lista de piezas:
- **Motores**: motor de 4 cilindros con turbo · motor rotativo con dos turbos · motor de 6 cilindros en línea con dos turbos · motor bóxer · V8 con tapas de válvulas cromadas · V8 con compresor encima · V10 · V12 · V12 de carreras con dos turbos.
- **Turbos**: turbo pequeño · turbo grande · dos turbos.
- **Escapes**: escape de serie · escape deportivo de doble salida · escape directo de una salida gorda.
- **Otras piezas**: botella de nitro azul · caja de cambios · neumático de calle · neumático slick · pinza de freno con disco · centralita (ECU) · filtro de aire · intercooler · suspensión (amortiguador con muelle) · asiento baquet · volante deportivo.

## 4. Más coches (misma plantilla que los 20 que hay)
> Coche [MODELO] de perfil lateral exacto, mirando a la DERECHA, pixel art detallado, SIN RUEDAS (los pasos de rueda vacíos y negros), sin logotipos ni letras, fondo transparente, coche de color [COLOR], 2000 px de ancho.

## 5. Extras (si te apetece)
- Pantalla de título: “Coche deportivo en una calle mojada de noche con luces de neón, vista lateral baja, 1920×1080, SIN texto”.
- Personajes rivales: “Retrato pixel art de un piloto callejero [descripción], 256×256, fondo transparente” (uno por rival del modo carrera: 15).

## 6. Lote de diciembre de 2026: 4 coches y 4 motos nuevos (v0.85)
Una imagen por mensaje. Si sale con fondo blanco en vez de transparente, vale igual (lo quito yo). Todo inventado: que no se parezca a ningún modelo real.

**Coches** (el juego los pinta luego del color que elija cada uno):
1. `kei` · **Kei roadster** (el más barato): «Pixel art detallado de 16 bits, estilo juego de carreras retro. Coche deportivo diminuto japonés de los 90, descapotable de 2 plazas tipo kei car, faros redondos, morro corto, inventado (que no se parezca a ningún modelo real). Perfil lateral exacto mirando a la DERECHA, SIN RUEDAS (pasos de rueda vacíos y negros), color BLANCO, sin letras, sin logotipos, sin marcas, fondo transparente, 2000 px de ancho.»
2. `sleeper` · **Berlina caja de los 80 que engaña**: «Pixel art detallado de 16 bits, estilo juego de carreras retro. Berlina cuadrada de 4 puertas de los años 80, aspecto de coche de abuelo, con un detalle que delata potencia: salida de escape doble enorme y entrada de aire pequeña en el capó. Inventada, que no se parezca a ningún modelo real. Perfil lateral exacto mirando a la DERECHA, SIN RUEDAS (pasos de rueda vacíos y negros), color BLANCO, sin letras, sin logotipos, sin marcas, fondo transparente, 2000 px de ancho.»
3. `trophy` · **Pick-up de desierto**: «Pixel art detallado de 16 bits, estilo juego de carreras retro. Pick-up de carreras de desierto (trophy truck) con suspensión muy alta, pasos de rueda enormes, jaula antivuelco a la vista, focos en el techo y caja trasera abierta con rueda de repuesto. Inventada, que no se parezca a ningún modelo real. Perfil lateral exacto mirando a la DERECHA, SIN RUEDAS (pasos de rueda vacíos y negros), color BLANCO, sin letras, sin logotipos, sin marcas, fondo transparente, 2000 px de ancho.»
4. `promod` · **Pro-mod de arrancones** (el rey de la recta): «Pixel art detallado de 16 bits, estilo juego de carreras retro. Coche de arrancones pro-mod: carrocería de coupé americano rebajada, compresor enorme saliendo del capó, paracaídas plegado detrás, barra antiwheelie larga con ruedecitas saliendo por detrás, alerón trasero. Inventado, que no se parezca a ningún modelo real. Perfil lateral exacto mirando a la DERECHA, SIN RUEDAS (pasos de rueda vacíos y negros; el trasero más grande que el delantero), color BLANCO, sin letras, sin logotipos, sin marcas, fondo transparente, 2000 px de ancho.»

**Motos de 49cc** (mismo estilo que las que hay: dibujo con contorno, sin piloto):
5. `pedales` · **Ciclomotor clásico con pedales**: «Ilustración estilo videojuego con contorno negro y sombreado suave. Ciclomotor clásico de 49cc de los años 70-80 con pedales de bicicleta, depósito en el cuadro, sillín alargado, guardabarros cromados y portabultos atrás. Inventado, que no se parezca a ningún modelo real. Vista lateral exacta mirando a la DERECHA, SIN RUEDAS (sin neumáticos ni llantas), SIN piloto, color BLANCO, sin letras, sin logotipos, sin marcas, fondo transparente, 1500 px de ancho.»
6. `retro` · **Scooter retro de chapa**: «Ilustración estilo videojuego con contorno negro y sombreado suave. Scooter de 49cc de estilo retro italiano de los 60, carrocería redondeada de chapa, faro redondo en el manillar, sillín de dos plazas, cromados. Inventada, que no se parezca a ningún modelo real. Vista lateral exacta mirando a la DERECHA, SIN RUEDAS (sin neumáticos ni llantas), SIN piloto, color BLANCO, sin letras, sin logotipos, sin marcas, fondo transparente, 1500 px de ancho.»
7. `trial` · **Moto de trial**: «Ilustración estilo videojuego con contorno negro y sombreado suave. Moto de trial de 49cc: cuadro fino a la vista, casi sin asiento, depósito pequeño, guardabarros cortos, horquilla larga. Inventada, que no se parezca a ningún modelo real. Vista lateral exacta mirando a la DERECHA, SIN RUEDAS (sin neumáticos ni llantas), SIN piloto, color BLANCO, sin letras, sin logotipos, sin marcas, fondo transparente, 1500 px de ancho.»
8. `minimoto` · **Minimoto de carreras**: «Ilustración estilo videojuego con contorno negro y sombreado suave. Minimoto de carreras (pocket bike) de 49cc, carenado deportivo completo en miniatura, cúpula, colín afilado, muy bajita. Inventada, que no se parezca a ningún modelo real. Vista lateral exacta mirando a la DERECHA, SIN RUEDAS (sin neumáticos ni llantas), SIN piloto, color BLANCO, sin letras, sin logotipos, sin marcas, fondo transparente, 1500 px de ancho.»

## 7. Lote de motos para el juego de motos (v0.91)
**Idea:** que cada moto **recuerde** a las que se ven por la calle (la gente la reconoce: «esa es como la de mi primo»), pero que **no sea copia** de ningún modelo concreto y lleve **nombre nuestro**. Es lo mismo que ya hacemos: la Kanzaki Aeris recuerda a un scooter deportivo de los de siempre, sin serlo.

Una imagen por mensaje. Cada mensaje: «Ilustración estilo videojuego con contorno negro y sombreado suave, proporciones y piezas realistas.» + la descripción + «Que recuerde a las motos de este tipo que se ven por la calle, pero que NO sea copia de ningún modelo concreto: cambia a tu manera la forma del faro, del depósito, de los plásticos y del colín. Vista lateral exacta mirando a la DERECHA, SIN RUEDAS (sin neumáticos ni llantas), SIN piloto, color BLANCO, sin letras, sin logotipos, sin marcas, fondo transparente, 1500 px de ancho.»

No pongas en el prompt nombres de marcas ni de modelos reales (ChatGPT la copiaría o se negaría). El nombre que sale en el juego es el de la lista, con nuestras marcas inventadas (Kanzaki, Darro, Ponzio, Mobix, Ribalta, Escorpa, Fausto, Lírica, Zenda, Corsario).

**Latinoamérica y barrio**
1. `pistera` · **Darro Pique 115** (pistera de piques, Colombia/Venezuela): Moto de 110-125cc preparada para piques (arrancones de calle): basculante muy alargado, chasis muy bajo, sin guardabarros, depósito pequeño, asiento fino de una plaza, manillar bajo y recto, escape de expansión cromado.
2. `grau` · **Kanzaki Faena 160** (la de trabajo de todo el barrio, Brasil): Moto naked urbana de 160cc de las de trabajo, depósito con tapas laterales, faro redondo, manillar alto, colín corto, cubrecadena.
3. `motoneta` · **Ponzio Urbana 150** (motoneta, México): Scooter urbano de 150cc, carenado completo, plataforma plana para los pies, baúl trasero, faro grande en el frontal, parabrisas pequeño.
4. `semiauto` · **Mobix Hormiga 110** (semiautomática de reparto): Moto semiautomática de 110cc: cuadro bajo en forma de U, escudo para las piernas, sin depósito entre las piernas, portabultos trasero, guardabarros delantero grande.
5. `chopera` · **Corsario Coyote 150** (chopera): Moto custom chopper de 150cc: horquilla larga e inclinada, manillar alto, asiento bajo de dos alturas con respaldo, depósito en forma de gota, mucho cromo, alforjas de cuero.
6. `doble` · **Ribalta Sierra 250** (doble propósito): Moto trail de 250cc: depósito alto, guardabarros delantero alto, cubrecárter, asiento largo, faro con protector, defensas y portaequipajes.

**Carnet A1 y A2**
7. `smoto125` · **Escorpa Dardo SM 125** (supermotard): plásticos de motocross afilados, asiento plano largo, guardabarros delantero bajo de carretera, escape alto, placa lateral de dorsal sin número.
8. `cafe125` · **Fausto Café 125** (café racer): depósito largo, asiento de una plaza con colín redondeado, semimanillares, faro redondo con rejilla.
9. `sport300` · **Lírica Saeta 300** (deportiva): carenado completo afilado, cúpula, semimanillares, colín levantado, escape corto.
10. `naked400` · **Zenda Lobo 400** (naked): faro pequeño y afilado, depósito musculoso, chasis tubular a la vista, colín corto y levantado, escape corto bajo el motor.

**Pegatinas** (mensaje entero): «Hoja de 12 pegatinas de patrocinadores INVENTADOS para motos de barrio, estilo motocross y carreras de calle latinoamericanas, colores vivos, contorno blanco grueso de pegatina, separadas entre sí, fondo transparente. Nombres: «Taller El Primo», «Llantas Lolo», «Gasolinera La 49», «Pizzería Rayo», «Turbo Arepa», «Escapes Chispa», «Repuestos Don Ramón», «Lavado El Charco», «Radio Barrio FM», «Tacos El Piston», «Pinturas Neón», «Grúas Rocío». Sin ninguna marca real.»
