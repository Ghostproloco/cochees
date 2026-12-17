# GAME_DESIGN.md · Diseño del juego (estado real)

Zona Azul es un juego de motos de barrio en 2D, de lado. Se juega en horizontal en el móvil y en el navegador. Todo es inventado: marcas, modelos, barrio y personajes.

## El jugador
- Empieza con una 49 cc y va sacando el carnet: AM → A1 (125 cc) → A2 (hasta 400 cc). El carnet A está en el plan (P5).
- Paco es el mecánico del barrio: arregla daños, sube piezas y da consejos.
- Lleva un piloto propio (casco, colores, pose) y puede llevar mascota (perro, gato o loro).

## Modos
| Modo | Qué es | Archivo |
|---|---|---|
| Arrancón | ⅛ de milla contra un rival. 16 rivales en 3 categorías (49 cc, A1, A2), cada uno con perfil (Salidas, Cambios, Constante, Agresivo, Nervioso, Técnico, Veterano) y sus errores. Verde a tiempo variable; el que se adelanta pierde | `js/motos.js` |
| 4 contra 4 | Liga de 49 cc: tú y 3 compañeros (de 6, cada uno con especialidad; se cambian en MI PEÑA) contra una banda. Puntos por puesto 10-8-6-5-4-3-2-1 y +4 a quien gane la carrera; gana el equipo que sume más (43 en total, sin empates). 6 bandas | `js/motos.js` |
| Caballitos | 3 modos: distancia (60 s), control lento (solo cuenta por debajo de 20 km/h) y precisión (levantar y bajar en zonas). Puntos = metros + control (aguja en la zona ★) + estabilidad + trucos (alto, lento, una mano, de pie, cambio de postura, a matrícula) + aterrizaje limpio, por el combo (hasta x3). Repetir truco vale menos; caerse pierde el caballito y el combo | `js/motos.js` |
| Saltos | Circuitos con rampas y medallas | `js/motos.js` |
| Ciudad | Calles con cruces, tráfico, peatones, policía, repartos de pizza, palomas | `js/motos.js` |
| Autoescuela | Examen teórico y prácticas para cada carnet | `js/motos.js` |

## Categorías de moto (v1.04)
Scooter, Ciclomotor, Supermotard, Enduro, Trail, Deportiva, Naked, Custom y Café racer. Cada una cambia el caballito, el recorrido de la suspensión y el aguante en baches y caídas; la velocidad en recta la dan la potencia, el peso y la aerodinámica de cada moto. La ficha enseña su ventaja y su pega.

## Taller
- **Motor:** escape, carburador, variador, gomas, suspensión, cilindro, encendido. Cada nivel cuesta dinero del juego.
- **Estilo:** pintura en dos colores, acabados, 18 vinilos, casco, llantas, escape de diseño (solo 49 cc de 2 tiempos), neón y humo, extras y claxon.

## Progreso y premios
- Dinero (€) por carreras, repartos y retos. Diamantes (♦) por premio diario, metas, logros y pase.
- Metas diarias de moto, 12 logros de moto con bronce, plata y oro, pase de temporada de 30 niveles.
- Nada de lo que se paga da ventaja en carrera contra otros jugadores. No hay cajas de botín.

## Principios
- Poco texto mientras se juega (v0.95): un consejo corto la primera vez y avisos breves.
- Mandos semitransparentes; la carretera siempre se ve.
- Realismo con humor de barrio. Apto para menores.

## Contenido de coches
El juego empezó con coches. Ese contenido sigue en el código, apagado en el modo motos: no se descarga ni aparece. `?coches=1` lo enseña (pruebas).
