// v0.96: PANEL DE DIAGNÓSTICO (solo desarrollo). No lo ven los jugadores: se enciende abriendo el juego con ?diag=1
// (se recuerda en este navegador) y se apaga con ?diag=0. Muestra FPS, tiempo de fotograma, fotogramas lentos,
// objetos activos, partículas, imágenes cargadas, tiempo de carga, conexión, pantalla, calidad y versión.
(function (root) {
  'use strict';
  const G = root.G; if (!G) return;
  try {
    const q = (root.location && root.location.search) || '';
    if (/[?&]diag=1\b/.test(q)) localStorage.setItem('rr.diag', '1');
    if (/[?&]diag=0\b/.test(q)) localStorage.removeItem('rr.diag');
    if (localStorage.getItem('rr.diag') !== '1') return;
  } catch (e) { return; }
  const S = { n: 0, sum: 0, avg: 16.7, fps: 60, slow: [], imgs: 0, kb: 0, at: 0, load: 0 };
  function scanImgs() {
    try {
      const r = performance.getEntriesByType('resource').filter(e => /\.(png|jpe?g|webp)(\?|$)/.test(e.name));
      S.imgs = r.length; S.kb = Math.round(r.reduce((a, e) => a + (e.encodedBodySize || e.transferSize || 0), 0) / 1024);
      const nav = performance.getEntriesByType('navigation')[0]; if (nav && nav.loadEventEnd) S.load = Math.round(nav.loadEventEnd);
    } catch (e) {}
  }
  G.Diag = {
    frame(ms) {
      S.n++; S.sum += ms; if (ms > 50) S.slow.push(G.clock);
      if (S.sum >= 1000) { S.avg = S.sum / S.n; S.fps = Math.round(1000 * S.n / S.sum); S.n = 0; S.sum = 0; }
      while (S.slow.length && G.clock - S.slow[0] > 10) S.slow.shift();
      if (G.clock - S.at > 2) { S.at = G.clock; scanImgs(); }
      const c = G.ctx, M = G.Moto && G.Moto.state, N = G.Net && G.Net.N;
      const rows = [
        S.fps + ' fps · ' + S.avg.toFixed(1) + ' ms · lentos(10 s) ' + S.slow.length,
        'calidad ' + ['mínima', 'ahorro', 'alta'][G.calidad ? G.calidad() : 2] + ' · pantalla ' + G.mode + (G.mode === 'moto' && M ? ' · ' + M.mode + '/' + (M.scene || '') : ''),
        M && G.mode === 'moto' ? 'partículas ' + (M.parts || []).length + ' · tráfico ' + (M.traffic || []).length + ' · gente ' + (M.peds || []).length + ' · avisos ' + (M.pops || []).length : 'botones ' + (G.ui || []).length,
        'imágenes ' + S.imgs + ' (' + S.kb + ' KB) · carga ' + (S.load ? S.load + ' ms' : '…'),
        'red ' + (N ? N.st : '—') + ' · ' + (navigator.onLine ? 'online' : 'sin conexión') + ' · v' + (G.VERSION || '?'),
      ];
      c.save(); c.globalAlpha = 0.85; c.fillStyle = '#000'; c.fillRect(G.W - 322, G.H - 12 - rows.length * 11, 320, rows.length * 11 + 6);
      c.globalAlpha = 1; c.font = '700 8.5px monospace'; c.textAlign = 'left'; c.textBaseline = 'alphabetic';
      rows.forEach((t, i) => { c.fillStyle = i === 0 ? (S.fps < 30 ? '#ff5a6e' : S.fps < 50 ? '#ffd21f' : '#6dffa8') : '#e6edf3'; c.fillText(t, G.W - 318, G.H - 10 - (rows.length - 1 - i) * 11); });
      c.restore();
    },
  };
})(window);
