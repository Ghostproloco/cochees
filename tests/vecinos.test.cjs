// v2.0 · LOS VECINOS y el ENCARGO: cada uno sale cuando toca, dos derrotas dan ayuda de verdad y el encargo paga justo la mejora.
const test = require('node:test'), assert = require('node:assert/strict'), { abrir, limpia } = require('./navegador.cjs');
test('dos derrotas → encargo → mejora puesta → revancha', { timeout: 90000 }, async () => {
  const { p, errores, cerrar } = await abrir({ partida: 'media', w: 640, h: 360, q: 0 });
  try { await limpia(p);
    const o = await p.evaluate(() => { const V = G.Vecinos, d = Motos.data(), R = {}; Save.earn = n => { G.save.money += n; }; d.vec = { v: {}, enc: {} }; d.cur = 'zip'; d.own.zip = { up: {}, col: 0 }; d.jef = { chispa: { g: 0, p: 1 } }; G.save.money = 40; R.una = V.ofrece('chispa'); d.jef.chispa.p = 2; const q = V.ofrece('chispa'); R.q = q; R.sale = V.nuevo(); d.jef.lupe = { g: 0, p: 5 }; R.lupe = V.ofrece('lupe'); V.encargo('chispa'); const r = G.Moto.state; R.job = !!r.job && r.job.enc.pago; R.dist = r.job.d;
      for (let k = 0; k < 2; k++) { const j = r.job; Object.assign(j, { e: r.tr.e, at: r.tr.dir > 0 ? r.me.x : r.tr.len - r.me.x, pz: 10 }); r.me.vx = 0; r.me.crash = null; G.Moto.update(1 / 60); } for (let i = 0; i < 200 && G.mode === 'moto'; i++) G.Moto.update(1 / 60);
      R.modo = G.mode; R.dinero = G.save.money; R.otra = V.ofrece('chispa'); V.pon(V.ui.e, () => {}); R.up = d.own.zip.up[q.k]; return R; });
    assert.equal(o.una, null); assert.ok(o.q.enc && o.q.pago >= o.q.falta && o.q.pago < o.q.falta + 10); assert.equal(o.sale.k, 'enc'); assert.equal(o.lupe, null); assert.equal(o.job, o.q.pago); assert.ok(o.dist > 400 && o.dist < 1600, 'distancia ' + o.dist); assert.equal(o.modo, 'vecino'); assert.ok(o.dinero >= o.q.p); assert.equal(o.otra.enc, false); assert.equal(o.up, 1); assert.deepEqual(errores, []);
  } finally { await cerrar(); }
});
test('una mejora siempre acerca al jefe (nunca le sube a él lo mismo)', { timeout: 60000 }, async () => {
  const { p, cerrar } = await abrir({ partida: 'media', w: 640, h: 360, q: 0 });
  try { await limpia(p); const o = await p.evaluate(() => { const d = Motos.data(), out = []; for (const id of ['rubio', 'chispa', 'bulldog', 'rata', 'kato', 'reina']) { const v = l => { d.cur = 'zip'; d.own.zip = { up: { escape: l, encendido: Math.min(2, l) }, col: 0 }; d.jef = {}; Motos.sanitize(G.save); G.Jefes.corre(id, 0); const r = G.Moto.state, q = r.jf; return r.rival ? r.me.sp.W / r.rival.sp.W : q.meta ? (id === 'kato' ? r.me.sp.vtop * q.meta : r.me.sp.vtop / q.meta) : r.me.sp.vtop / (q.vt * q.L); }; const L = [v(0), v(1), v(2), v(3)]; out.push([id, L[1] > L[0], L[3] >= L[1] * 0.999, L]); } return o2(out); function o2(x) { return x; } }); for (const [id, a, b] of o) assert.ok(a && b, id + ' ' + JSON.stringify(o)); } finally { await cerrar(); }
});
test('guardado limpio y todas las pantallas de vecino se dibujan con las tres partidas', { timeout: 120000 }, async () => {
  for (const partida of ['nueva', 'media', 'llena']) { const { p, errores, cerrar } = await abrir({ partida, w: 568, h: 320, q: 0, lang: partida === 'llena' ? 'de' : 'es' });
    try { await limpia(p); const s = await p.evaluate(() => { const m = G.save.moto; m.vec = { v: { t_dani: 7, 'mal<': 1, x: 1 }, enc: { dani: 'x', rata: 5, zz: 3 } }; Motos.sanitize(G.save); return G.save.moto.vec; }); assert.deepEqual(s, { v: { t_dani: 1 }, enc: { rata: 5 } });
      const L = await p.evaluate(() => [...G.Jefes.IDS.map(id => ({ q: 'marta', k: 'tit', id })), { q: 'marta', k: 'far', n: 25 }, ...G.Barrio.ZONAS.map(Z => ({ q: 'ramon', k: 'his', id: Z.id })), ...G.Vecinos.CONSEJO.map((_, i) => ({ q: 'rosa', k: 'con', i })), { q: 'paco', k: 'mej', m: { n: 'Escape de expansión', niv: 1, p: 260, k: 'escape', kmh: 3, cv: 1 } }]);
      for (const x of L) { await p.evaluate(x => G.Vecinos.abre(x), x); await p.waitForTimeout(60); assert.equal(await p.evaluate(() => G.mode), 'vecino', JSON.stringify(x)); assert.ok(await p.evaluate(() => G.ui.length) > 0); } assert.deepEqual(errores, []); } finally { await cerrar(); } }
});
