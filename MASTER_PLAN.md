# MASTER_PLAN.md · Zona Azul · actualización «Leyendas del Barrio»

Plan maestro de la actualización grande del juego de motos. Viene del documento de diseño que la persona dueña preparó con ChatGPT (diciembre de 2026). Aquí se apunta el **estado real**: lo que se dice hecho se ha probado. Lo que falta probar en un móvil de verdad se dice.

**Estados:** Pendiente · En desarrollo · Implementada · Probada · Bloqueada · Necesita prueba en dispositivo real.

**Punto de vuelta atrás:** `main` en `83c81f0` (v0.95) es la última versión antes de esta actualización. Para volver: revertir los PR posteriores desde GitHub.

## Reglas que no se rompen
- Sin marcas, logotipos ni modelos reales en el juego ni en el repositorio público.
- Sin pagar para ganar ni cajas de botín. Apto para menores, sin violencia gráfica.
- No se borran sistemas ni el contenido de coches: se aíslan y se apagan (`?coches=1` los enseña).
- Sin servicios de pago (tampoco Firebase Blaze).
- No se publica en producción de Google Play. No se cambian el paquete `com.ricjuram.redlinerush` ni la clave de firma.
- No se suben secretos. No se finge que algo funciona ni resultados de pruebas.
- Se mantienen los 7 idiomas (es, es-419, en, pt, fr, de, it).
- Se conservan cuentas, garajes, monedas y progreso.
- Por ahora **no se compila Android** (lo pidió la persona dueña).

## P0 · Fase cero: estabilidad y base — v0.96
| Tarea | Estado | Notas |
|---|---|---|
| Auditoría del estado real | Implementada | `KNOWN_ISSUES.md`, este plan, `AUDIT.md` (Fase 1, v0.85) |
| Copia de seguridad / punto de vuelta | Implementada | `83c81f0`; cada cambio va en su PR |
| Separar el contenido de coches | Probada | En modo motos no se descargan coches ni sus escenarios; logros y pase propios de motos |
| Carga más ligera | Probada (navegador) | 13,5 MB → 8,4 MB al abrir; **necesita prueba en dispositivo real** |
| Banda 6 del 4 contra 4 injusta | Probada (simulación) | También la banda 4 era imposible. Ver `ECONOMY_BALANCE.md` |
| Escapes que no se ven en 10 motos | Probada | Esas motos llevan su escape de 4 tiempos dibujado: ya no se vende el diseño de 2 tiempos y se devuelve si se pagó |
| Emojis sueltos | Probada | Avisos, títulos y textos usan los iconos dibujados del juego |
| Referencias a coches en menús de motos | Probada | Logros, pase, aviso del cambio de nombre |
| Panel de diagnóstico (solo desarrollo) | Probada | `?diag=1` lo enciende, `?diag=0` lo apaga |
| Perfiles gráficos Bajo / Medio / Alto | Probada (navegador) | AJUSTES › Gráficos; AUTO por defecto. **Necesita prueba en dispositivo real** |
| Online sin consultas cada 20 s en motos | Implementada | Cada 5 min solo se publica el perfil |
| Botones atascados / pantallas sin salida | Probada | Prueba del mono: 0 pantallas sin salida |
| Audio al minimizar | Probada (v0.74) | Ya estaba resuelto |
| Eventos duplicados | Pendiente | No se ha encontrado ninguno; falta una prueba específica |
| Prueba en iPhone y Android barato reales | Necesita prueba en dispositivo real | Lo hace la persona dueña o testers |

## P1 · Lo que se nota al jugar
| Tarea | Estado |
|---|---|
| Menú nuevo: MOTOS / TALLER / RETOS / MI PEÑA / MI PILOTO / AJUSTES | Probada (navegador, v0.97). **Necesita prueba en móvil real** |
| MI PILOTO de motos: 6 habilidades y XP en cada carrera de moto | Probada (navegador, v0.97) |
| MI PEÑA: peña, 6 bandas y récords | Probada (navegador, v0.97). Amigos online: con los fantasmas (P3) |
| HUD mínimo con 3 niveles; tamaño y transparencia de los mandos | Probada (navegador, v0.98). **Necesita prueba en móvil real** (tamaño del dedo) |
| Primeros 5 minutos: 3 motos de inicio y Paco | Probada (navegador, v0.99). **Necesita jugadores nuevos de verdad** |
| Física 2.0 y suspensión: 9 categorías con ventaja y pega, suspensión delantera y trasera, baches, ruedas ancladas, agua y polvo | Probada (navegador y simulación, v1.04). **Necesita prueba en móvil real**. Cambio con ayuda en el arrancón: v1.06 |
| Sonido y animaciones: mezclador (motor, efectos, ambiente, música, botones), cámara NORMAL/SUAVE/QUIETA, más vibración, recepción del salto y piloto parado | Probado en navegador (v1.05). **Necesita prueba en móvil real y de oído** |
| Caballitos 2.0: indicador de equilibrio, puntos con combo, 3 modos (distancia, lento, precisión), posturas, récords | Probada (navegador y piloto automático, v1.02). Supervivencia y estilo libre: v1.06. Falta: duelo contra fantasma, copa semanal, repetición, validación online |
| Arrancones 2.0: semáforo, 7 perfiles de rival, parcial, resultados completos, récords | Probada (navegador y simulación, v1.01). Ficha previa con comparación, ayudas (cambio y salida) y desarrollo: v1.06 |
| 4 contra 4 2.0 · Guerras de peñas: liga de 49, +4 al ganador, 6 compañeros con especialidad | Probada (navegador y simulación, v1.00). Estrategia de peña y 3 copas: v1.06. Falta: revisar con jugadores |

## P2 · Volver cada día
| Tarea | Estado |
|---|---|
| Reputación con 8 rangos, dominio de cada moto (5 niveles), títulos | Probada (navegador, v1.07). **Necesita jugadores de verdad** para el equilibrio |
| Retos de la semana (3, iguales para todos) y racha del cofre diario | Probada (navegador, v1.07) |
| Logros de motos ampliados (7 nuevos: contrarreloj, eliminación, saltos, copas, caballito más largo, dominio, fama) | Probada (navegador, v1.11) |
| Pase de temporada con premios propios de motos | Pendiente: hoy los premios de coche se pagan en dinero o diamantes; para premios propios hacen falta vinilos o piezas dibujadas nuevas |

## P3 · Online sin servidor caro
| Tarea | Estado |
|---|---|
| Contrarreloj: clasificación mundial y de amigos, subir tu mejor vuelta, correr contra el fantasma de otro jugador | Probada (navegador contra servidor local, v1.10). El servidor comprueba cada vuelta (tiempo, grabación, velocidad, meta) |
| Clasificaciones de otros modos (arrancón ⅛, caballitos, saltos) | Pendiente |

## P4 · Compartir
| Tarea | Estado |
|---|---|
| Clips y retos por enlace | Ya existían (v0.70) |
| Repetición con cámara lenta y momentos marcados | Probada (navegador, v1.08). **Necesita prueba en Android barato** |
| Tarjetas de récord para compartir | Probada (navegador, v1.08) |

## P5 · Contenido
| Tarea | Estado |
|---|---|
| Contrarreloj: 3 recorridos, parciales, fantasma personal, medallas | Probada (navegador, v1.09). Fantasmas de otros jugadores y clasificación: v1.10 |
| Eliminación (caballitos) | Probada (navegador, v1.09). Variantes de saltos, precisión y arrancón: pendientes |
| Trial, gymkhana, motocross, resistencia, exhibición, desguace | Pendiente: necesitan obstáculos dibujados o física nueva |
| Carnet A y 6 motos grandes inventadas | Pendiente. Necesita imágenes (`ASSET_REQUIREMENTS.md`) |

## P6 · Futuro
Lo que quede del documento maestro. — Pendiente.

## Informe por fase
Cada fase termina con: qué se hizo, problemas, archivos, pruebas, rendimiento, seguridad, imágenes que faltan, estado, siguiente fase y versión jugable. El de la fase cero está en `NOTAS.md` (v0.96).
