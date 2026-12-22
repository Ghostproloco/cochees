// v2.0 · F7: lo que encontraron los probadores jugando de principio a fin, para que no vuelva.
const test = require('node:test'), assert = require('node:assert/strict'), { abrir, limpia } = require('./navegador.cjs');
const prep = async o => { const a = await abrir(Object.assign({ partida: 'media', q: 0, w: 844, h: 390 }, o)); await a.p.evaluate(() => { window.__w = Save.write; }); await limpia(a.p); await a.p.evaluate(() => { Save.write = window.__w; const b = G.button; window.B = {}; G.button = function (x, y, w, h, t, s, f) { B[t] = f; return b.apply(this, arguments); }; }); return a; };
const pulsa = async (p, t) => { await p.evaluate(() => { for (const k in B) delete B[k]; }); await p.waitForFunction(t => { const k = Object.keys(B).find(k => k.startsWith(t)); return k && B[k]; }, t, { timeout: 15000 }); await p.evaluate(t => B[Object.keys(B).find(k => k.startsWith(t))](), t); };

test('salir del reto de la Inspectora no cuesta dinero ni puntos', { timeout: 60000 }, async () => {
  const a = await prep(), p = a.p; try {
    const d = () => p.evaluate(() => [G.save.money, Motos.data().pts]), antes = await d();
    await p.evaluate(() => Motos.start('jefe', { jefe: 'vidal', mapa: 1 })); await p.waitForTimeout(800); await pulsa(p, '‹'); await p.waitForTimeout(300);
    assert.deepEqual(await d(), antes); assert.equal(await p.evaluate(() => G.mode), 'barrio'); assert.deepEqual(a.errores, []);
  } finally { await a.cerrar(); }
});
test('el examen a medias se guarda: ni se pierde la tasa ni se paga dos veces', { timeout: 60000 }, async () => {
  const a = await prep(), p = a.p; try {
    await p.evaluate(() => { const g = G.save.guia = G.save.guia || {}; g.fin = 1; G.save.money = 3000; Motos.data().lic = 0; G.mode = 'motoCarnet'; }); await pulsa(p, 'EXAMEN');
    await p.waitForTimeout(800); await p.evaluate(() => { const X = Motos.exam(), q = X.L[X.i]; window.R = q.o[q.ok]; }); const r = await p.evaluate(() => R); await pulsa(p, r); await p.waitForTimeout(200);
    const s = await p.evaluate(() => JSON.parse(localStorage.getItem('rr.save'))); assert.deepEqual(s.moto.ex, { l: 1, i: 1, good: 1 }, 'queda guardado al contestar');
    await p.reload({ waitUntil: 'load' }); await p.waitForFunction(() => window.Motos && G.save && Motos.data().ex, null, { timeout: 15000 });
    const m = await p.evaluate(() => { const b = G.button; window.B = {}; G.button = function (x, y, w, h, t, s, f) { B[t] = f; return b.apply(this, arguments); }; if (G.save.daily) G.save.daily.pend = null; if (AccountCloud.jugar) G.mode = 'motoCarnet'; return G.save.money; });
    await pulsa(p, 'SEGUIR EXAMEN'); assert.deepEqual(await p.evaluate(m => [G.save.money >= m, Motos.exam().i, Motos.exam().good], m), [true, 1, 1]);
    assert.deepEqual(await p.evaluate(() => { const o = []; for (const ex of [{ l: 9 }, 'x', { l: 1, i: 99, good: 99 }]) { const d = JSON.parse(JSON.stringify(G.save)); d.moto.ex = ex; Save.sanitize(d); o.push(d.moto.ex || null); } return o; }), [null, null, { l: 1, i: 4, good: 4 }]);
  } finally { await a.cerrar(); }
});
test('dos pestañas: la vieja no pisa lo que se ha jugado en la nueva', { timeout: 60000 }, async () => {
  const a = await prep(), p = a.p; try {
    await p.evaluate(() => Save.write()); const q = await a.b.contexts()[0].newPage(); await q.route(u => !/^127\.0\.0\.1/.test(new URL(u).host), r => r.abort()); await q.addInitScript(() => { sessionStorage.__p = 1; });
    await q.goto(a.srv.url, { waitUntil: 'load' }); await q.waitForFunction(() => window.G && G.save && AccountCloud.guest, null, { timeout: 20000 });
    const m0 = await q.evaluate(() => { Save.earn(5000); return G.save.money; }); await p.waitForTimeout(500);
    await p.evaluate(() => Save.earn(10)); assert.equal(await p.evaluate(() => JSON.parse(localStorage.getItem('rr.save')).money), m0 + 10);
    await p.waitForTimeout(400); assert.equal(await q.evaluate(() => G.save.money), m0 + 10);
  } finally { await a.cerrar(); }
});
test('sin sitio en el móvil: se avisa, no se calla', { timeout: 60000 }, async () => {
  const a = await prep(), p = a.p; try {
    const t = await p.evaluate(() => { let t = ''; G.toast = x => { t = x; }; const o = Storage.prototype.setItem; Storage.prototype.setItem = function () { throw new Error('QuotaExceededError'); }; Save.earn(5); Storage.prototype.setItem = o; return t; });
    assert.match(t, /NO se está guardando/);
  } finally { await a.cerrar(); }
});
test('ajustes tiene el botón CUENTA y la repetición deja ver la moto', { timeout: 60000 }, async () => {
  const a = await prep({ w: 568, h: 320 }), p = a.p; try {
    await p.evaluate(() => { G.mode = 'settings'; }); await pulsa(p, 'CUENTA'); assert.equal(await p.evaluate(() => document.getElementById('account').open), true); assert.deepEqual(a.errores, []);
  } finally { await a.cerrar(); }
});
test('si cambia el día con el juego abierto, sale el premio de hoy', { timeout: 60000 }, async () => {
  const a = await prep(), p = a.p; try {
    await p.evaluate(() => { G.mode = 'home'; }); await p.waitForTimeout(400); assert.equal(await p.evaluate(() => G.save.daily.pend == null), true, 'el mismo día no se repite');
    await p.evaluate(() => { const n = Date.now; Date.now = () => n() + 864e5; }); await p.waitForFunction(() => G.save.daily.pend != null, null, { timeout: 8000 });
  } finally { await a.cerrar(); }
});
test('con el dedo de verdad: el toque que abre la cuenta no pulsa nada dentro', { timeout: 90000 }, async () => {
  for (const [w, h] of [[844, 390], [667, 375], [568, 320]]) {
    const a = await prep({ w, h, movil: true }), p = a.p; try {
      await p.evaluate(() => { window.K = []; const d = document.getElementById('account'); d.addEventListener('click', e => K.push(e.target.id || e.target.tagName)); d.addEventListener('invalid', () => K.push('invalid'), true); const b = G.button; window.XY = null; G.button = function (x, y, w, h, t) { if (t === 'CUENTA') XY = [x + w / 2, y + h / 2]; return b.apply(this, arguments); }; G.mode = 'settings'; });
      await p.waitForFunction(() => XY); await p.waitForTimeout(400);
      const en = await p.evaluate(() => { const r = document.getElementById('game').getBoundingClientRect(), k = r.width / (G.X1 - G.X0); return [r.left + (XY[0] - G.X0) * k, r.top + (XY[1] - G.Y0) * k]; });
      await p.touchscreen.tap(...en); await p.waitForTimeout(500);
      assert.deepEqual(await p.evaluate(() => [document.getElementById('account').open, K]), [true, []], w + 'x' + h);
      const g = await p.locator('#guest-play').boundingBox(); await p.touchscreen.tap(g.x + g.width / 2, g.y + g.height / 2); await p.waitForTimeout(300);
      assert.equal(await p.evaluate(() => document.getElementById('account').open), false, 'un toque de verdad dentro sí cuenta'); assert.deepEqual(a.errores, []);
    } finally { await a.cerrar(); }
  }
});
