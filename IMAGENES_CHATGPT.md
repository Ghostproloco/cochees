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
