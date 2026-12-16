# ECONOMY.md · Economía (estado real del código)

## Entradas de dinero (€)
- Carreras de carrera/rivales: premio fijo por rival (repetir ganado: 30 %).
- Carrera rápida: 300/700/1.500 según dificultad + 2 % del precio del coche, ×1,6 en 1 contra 4, ×distancia (`js/screens.js`).
- Motos en ciudad: hasta 90 € por rozar matrícula.
- Mercado: venta de coches a otros jugadores (100 € – 1 M€, comisión 5 %), llega como regalo del servidor.
- Tienda «dinero» (Fajo 15.000 € … Furgón 750.000 €) se paga con diamantes.

## Diamantes (♦)
- Premio diario: 5 ♦ (+1 por día seguido, hasta 12). Exige hora del móvil correcta.
- Objetivos de la guía y logros.
- Packs con dinero real (12 … 1.700 ♦): **no se cobran**. En producción la tienda dice «próximamente».

## Límites de seguridad
- Por guardado en la nube: +1 M€ y +2.000 ♦ (si hay más, se sube por escalones desde v0.85).
- Máximos: 1.000 M€ y 1 M♦.

## Pendiente
- Medir cuánto se gana por hora jugando normal y ajustar precios (Fase 2).
- Economía en el servidor para lo online (Fase 3, AUDIT G-1).
- No vender ventajas injustas: los packs dan dinero/diamantes para estética y coches, no ventaja en el online. Revisar antes de activar cobros.
