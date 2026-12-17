# SECURITY.md · Seguridad de Zona Azul

Ningún sistema es imposible de hackear. Esto describe lo que hay y lo que falta.

## Secretos
- El repositorio es **público**. Nunca se suben claves, tokens, contraseñas ni webhooks.
- La configuración pública de Firebase (apiKey web) sí va en el código: es pública por diseño; la protección está en las reglas.
- Los secretos del servidor viven en `/etc/legendcourt/*.env` en el servidor (guardados con `read -rs`).
- El firmado de Android usa secretos de GitHub Actions; la firma y el paquete `com.ricjuram.redlinerush` no se cambian.

## Partida en la nube (Firestore `cloudSaves/{uid}`)
- Solo el dueño lee y escribe su documento; listar está prohibido.
- Reglas: ≤ 100 claves, 1–100 coches, dinero ≤ 1e9, diamantes ≤ 1e6; por guardado **+1 M€ y +2.000 ♦ como máximo**, 1 s entre guardados, `rev` +1; al crear, ≤ 20 M€ y ≤ 100.000 ♦.
- v0.85: el cliente sube por escalones cuando hay más de eso pendiente (no se relajan las reglas).

## Servidor `/rr` (api.legendcourt.com)
- Identidad con el token de Firebase. Admin por hash sha256 del correo.
- Antitrampas: cubo de fichas sobre dinero/diamantes declarados, `trust`, contador `sus` y suspensión automática por umbrales. Debe revisarse a mano antes de castigar (no castigar por fallos de conexión).
- Mercado: compra atómica, comisión 5 %, 10 compras/día, 2 por pareja/día, 5 anuncios.
- v0.86: el servidor lee la partida real de cada jugador en Firestore con **su propio token** (las reglas solo dejan leer la suya). La usa en el antitrampas y para comprobar compras, ventas y retiradas del mercado. `/rr/health` muestra cuántas lecturas van bien y cuántas fallan (sin datos personales).

## Riesgos conocidos (ver AUDIT.md)
- **G-1** Economía decidida por el cliente: un cliente modificado puede sumar dinero dentro de los límites; el mercado no comprueba el pago del comprador.
- Plan: economía en el servidor para lo que tiene valor online (mercado, liga, compras reales) — ROADMAP Fase 3.

## Panel de diagnóstico (v0.96)
- `?diag=1` enseña FPS, calidad, pantalla, imágenes cargadas y estado de la red. No enseña datos personales ni secretos. Es para desarrollo; queda apagado salvo que se pida en la dirección.

## Devoluciones automáticas (v0.96)
- El escape de diseño pagado en una moto de 4 tiempos se devuelve una vez (620–1.220 €) y se quita de la moto. Cabe de sobra en los límites del servidor y de la nube.

## Pagos
- No hay cobros reales activos. En producción la tienda dice «próximamente». No se guardan datos bancarios. Google Play Billing con verificación en el servidor queda pendiente de autorización.

## Cómo informar de un fallo de seguridad
Por mensaje privado al equipo en Discord (no en canales públicos).

## v1.13 · Validación local de importes
- `Save.spend/earn/gemsSpend/gemsEarn` rechazan negativos, decimales, cadenas, valores no finitos y desbordamientos de enteros seguros antes de modificar o guardar saldos.
- Esto evita errores accidentales del cliente. No resuelve G-1: el servidor todavía acepta progresión declarada y aplica límites de crecimiento; hace falta trasladar las transacciones online al servidor. En esta versión no se modifican el servidor, sus datos ni las reglas de Firebase.
