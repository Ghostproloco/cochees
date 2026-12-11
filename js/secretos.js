// v0.26: COCHES SECRETOS · no se compran: se consiguen jugando. Mientras no los tengas salen en negro con una «?» y una pista.
// También cuenta cada evento de METAS en G.save.cnt (escapes, trabajos, usados…), para las condiciones.
(function (root) {
  'use strict';
  const G = root.G;
  const cnt = k => ((G.save && G.save.cnt) || {})[k] || 0;
  const SECRETS = {
    delta:   { how: 'Gana 3 torneos en EVENTOS', ok: () => ((G.save.torneo || {}).wins || 0) >= 3, prog: () => [((G.save.torneo || {}).wins || 0), 3] },
    yaris:   { how: 'Haz 15 trabajos (EVENTOS › TRABAJOS)', ok: () => Object.values(G.save.jobs || {}).reduce((a, b) => a + b, 0) >= 15, prog: () => [Object.values(G.save.jobs || {}).reduce((a, b) => a + b, 0), 15] },
    cuda:    { how: 'Escápate de la policía 10 veces en LIBRE', ok: () => cnt('escape') >= 10, prog: () => [cnt('escape'), 10] },
    tauro:   { how: 'Compra 5 coches de segunda mano', ok: () => cnt('usado') >= 5, prog: () => [cnt('usado'), 5] },
    quattro: { how: 'Gana 5 carreras ONLINE en directo', ok: () => (G.save.vivoWins || 0) >= 5, prog: () => [G.save.vivoWins || 0, 5] },
    cobra:   { how: 'Recoge todas las estrellas de un mapa en LIBRE', ok: () => Object.keys(G.save.unlocks || {}).some(k => k.indexOf('plate_mapa_') === 0), prog: () => [Object.keys(G.save.unlocks || {}).some(k => k.indexOf('plate_mapa_') === 0) ? 1 : 0, 1] },
    gt40:    { how: 'Termina la HISTORIA', ok: () => !!(G.save.story && G.save.story.fin), prog: () => [G.save.story && G.save.story.fin ? 1 : 0, 1] },
    lmp919:  { how: 'Llega al nivel 30 en METAS', ok: () => !!G.Metas && G.Metas.lvl() >= 30, prog: () => [G.Metas ? G.Metas.lvl() : 0, 30] },
  };
  const locked = id => !!SECRETS[id] && !(G.save && G.save.cars[id]);
  function check() {
    if (!G.save || !G.save.cars) return;
    for (const id in SECRETS) {
      if (G.save.cars[id] || !Cars.BODIES[id]) continue;
      let ok = false; try { ok = SECRETS[id].ok(); } catch (e) {}
      if (!ok) continue;
      G.save.cars[id] = { look: Cars.defaultCfg(id), up: {} }; Save.write();
      Snd.cash && Snd.cash(); setTimeout(() => Snd.fx && Snd.fx('publico', 0.6), 300);
      G.toast('🔓 ¡COCHE SECRETO! ' + Cars.fullName(id) + ' ya está en tu garaje', '#ffd36b');
    }
  }
  // silueta negra del coche (offscreen: Safari antiguo no tiene ctx.filter)
  let off = null;
  function silhouette(c, cfg, x, gy, P) {
    const b = Cars.BODIES[cfg.body], w = Math.ceil(b.L * Cars.K * P + 40), h = Math.ceil(b.L * Cars.K * P * 0.6 + 40);
    if (!off) off = document.createElement('canvas');
    off.width = w; off.height = h; const g = off.getContext('2d');
    g.clearRect(0, 0, w, h); Cars.draw(g, cfg, w - 20, h - 20, P, 0, {});
    g.globalCompositeOperation = 'source-atop'; g.fillStyle = '#06080c'; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'source-over';
    c.save(); c.shadowColor = 'rgba(127,232,255,.55)'; c.shadowBlur = 14; c.drawImage(off, x - w + 20, gy - h + 20); c.restore();
  }
  // contador de eventos para las condiciones
  function hook() {
    if (!G.Metas || G.Metas._cnt) return; G.Metas._cnt = 1;
    const ev = G.Metas.ev;
    G.Metas.ev = function (k, n) { if (G.save) { const C = G.save.cnt = G.save.cnt || {}; C[k] = (C[k] || 0) + (n === undefined ? 1 : n); } const r = ev.apply(this, arguments); setTimeout(check, 50); return r; };
  }
  hook(); setTimeout(hook, 0);
  G.Secretos = { SECRETS, locked, check, silhouette };
})(window);
