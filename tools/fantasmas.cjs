// Graba los fantasmas de la casa (js/fantasmas.js): la vuelta limpia más rápida del piloto automático en cada contrarreloj.
// Los usan Sombra (si aún no tienes tu fantasma) y los Gemelos Kato. Uso: node tools/fantasmas.cjs
const fs = require('fs'), path = require('path'), { taller } = require('../tests/pilotos.cjs');
(async () => {
  const t = await taller(), out = {};
  for (let tr = 0; tr < 3; tr++) {
    const id = ['cr_barrio', 'cr_canal', 'cr_sierra'][tr]; let mejor = null;
    for (let s = 1; s < 25; s++) { const moto = ['gpr', 'mrt', 'sendasm', 'aerox'][s % 4], [r] = await t.corre([{ moto, up: { escape: 2, carbu: 2 }, modo: 'crono', opt: { tr }, piloto: 'bueno', semilla: s, max: 120 }]); const f = await t.p.evaluate(() => G.Moto.state.cr.gh); if (r.k === 'crono' && !r.caidas && (!mejor || r.ok > mejor.ok || r.ok === mejor.ok && r.t < mejor.t)) mejor = { t: Math.round(await t.p.evaluate(() => G.Moto.state.res.t) * 1000) / 1000, ok: r.ok, f }; }
    const f = mejor.f, d = []; for (let i = 0; i < f.length; i += 8) d.push(f[i], f[i + 1], f[i + 2]); // uno de cada dos, sin la marca de caída
    out[id] = { t: mejor.t, d }; console.log(id, mejor.t, 'limpias', mejor.ok, d.length);
  }
  fs.writeFileSync(path.join(__dirname, '../js/fantasmas.js'), `// v2.0 · FANTASMAS DE LA CASA (hecho con tools/fantasmas.cjs, no tocar a mano): [x·100, y·100, ángulo·100] a 7,5 por segundo.
(function (root) {
  const G = root.G || (root.G = {}), Q = ${JSON.stringify(out)}, F = {};
  for (const id in Q) Object.defineProperty(F, id, { enumerable: true, get() { const q = Q[id]; if (!q.f) { const d = q.d, f = [], n = d.length / 3; for (let i = 0; i < n; i++) { const a = i * 3, b = Math.min(n - 1, i + 1) * 3; f.push(d[a], d[a + 1], d[a + 2], 0, (d[a] + d[b]) / 2, (d[a + 1] + d[b + 1]) / 2, (d[a + 2] + d[b + 2]) / 2, 0); } q.f = f; } return q; } });
  G.Fantasmas = F;
})(typeof window !== 'undefined' ? window : globalThis);
`); await t.cerrar();
})();
