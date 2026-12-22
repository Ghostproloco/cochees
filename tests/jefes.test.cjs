// v2.0 · LOS 12 JEFES: se ganan con moto normal y buenas manos, solo con GAS no (salvo Dani), se guardan bien y dan su premio.
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('fs'), path = require('path'), { taller } = require('./pilotos.cjs');
const JP = fs.readFileSync(path.join(__dirname, 'pilotos-jefes.js'), 'utf8');
const abre = async (o = {}) => { const T = await taller(o); await T.p.evaluate(JP); return T; };
const juega = (T, id, moto, piloto, n) => T.p.evaluate(([id, moto, piloto, n]) => { const o = { g: 0, err: [], t: 0 }; for (let s = 1; s <= n; s++) { const r = PILOTO.jefe({ id, moto, piloto, semilla: s * 7 }); if (r.err) { o.err.push(r.err); continue; } o.g += r.win ? 1 : 0; o.t = Math.max(o.t, r.t); } return o; }, [id, moto, piloto, n]);
test('los 12 se ganan con buenas manos en una 49 de serie; solo con GAS, no', { timeout: 240000 }, async () => {
  const T = await abre({ partida: 'media' });
  try { const ids = await T.p.evaluate(() => G.Jefes.IDS); assert.equal(ids.length, 12);
    for (const id of ids) { const b = await juega(T, id, 'zip', 'bueno', 4); assert.deepEqual(b.err, [], id); assert.ok(b.g >= 3, id + ' con buenas manos: ' + b.g + '/4'); assert.ok(b.t < 100, id + ' dura ' + b.t); const g = await juega(T, id, 'zip', 'gas', 4); assert.deepEqual(g.err, [], id); if (id === 'dani') assert.ok(g.g >= 3); else assert.ok(g.g <= 2, id + ' solo con GAS: ' + g.g + '/4'); }
    assert.deepEqual(T.errores, []); } finally { await T.cerrar(); }
});
test('con marchas, con 125 y con moto grande siguen siendo ganables', { timeout: 240000 }, async () => {
  const T = await abre({ partida: 'media' });
  try { for (const m of ['gpr', 'pulga', 'fenix']) for (const id of ['rubio', 'chispa', 'lupe', 'rata', 'vidal', 'toro', 'reina', 'sombra']) { if (id === 'sombra' && m === 'gpr' ) continue; const b = await juega(T, id, m, 'bueno', 3); assert.deepEqual(b.err, [], id + ' ' + m); assert.ok(b.g >= 1, id + ' ' + m + ': ' + b.g + '/3'); } } finally { await T.cerrar(); }
});
test('guardado limpio, premio una vez, puertas y ventaja', { timeout: 60000 }, async () => {
  const T = await abre({ partida: 'media' });
  try {
    const o = await T.p.evaluate(() => {
      const d = Motos.data(), J = G.Jefes, R = {}; d.jef = { dani: { g: 'x', p: -3 }, rubio: { g: 2.7, p: 1e9 }, malo: { g: 1 }, reina: 5 }; Motos.sanitize(G.save); R.limpio = Motos.data().jef; const m = G.save.moto; m.jef = {};
      R.puerta = [J.abierto('dani'), J.abierto('rubio'), J.abierto('reina')]; m.jef.dani = { g: 1, p: 0 }; R.rubio = J.abierto('rubio'); R.der = G.Ropero.ZITEMS.filter(i => J.IDS.some(k => i.id === 'z:' + J.J[k].pz[0] + ':' + J.J[k].pz[1])).length; m.jef = {};
      const a = G.save.money; const r1 = PILOTO.jefe({ id: 'dani', moto: 'zip', piloto: 'bueno', semilla: 7 }); R.pago = [r1.win, G.save.money - a >= J.J.dani.eur, G.save.moto.jef.dani.g]; R.premio = G.Ropero.tengo('z:humo:dani');
      const L = p => { PILOTO.jefe({ id: 'chispa', moto: 'zip', piloto: 'gas', semilla: 7, p, hasta: 1 }); return G.Moto.state.jf.meta; }; R.v = [L(0), L(3), L(50)]; return R; });
    assert.deepEqual(o.limpio, { rubio: { g: 2, p: 99 } }); assert.deepEqual(o.puerta, [true, false, false]); assert.equal(o.der, 12); assert.deepEqual(o.pago, [true, true, 1]); assert.equal(o.premio, true); assert.ok(o.v[1] < o.v[0] && o.v[2] > o.v[0] * 0.9, 'la ventaja existe y tiene tope'); assert.deepEqual(T.errores, []);
  } finally { await T.cerrar(); }
});
test('se dibujan de verdad: presentación, carrera, resultado y premio, sin volver al inicio por error', { timeout: 180000 }, async () => {
  const { abrir, limpia } = require('./navegador.cjs'), { p, errores, cerrar } = await abrir({ partida: 'media', w: 568, h: 320, q: 2, lang: 'de' });
  try { await limpia(p); const ids = await p.evaluate(() => G.Jefes.IDS);
    for (const id of ids) { await p.evaluate(i => G.Jefes.corre(i), id); await p.waitForTimeout(500); assert.equal(await p.evaluate(() => G.mode), 'moto', id); await p.evaluate(() => { const r = G.Moto.state; r.vs = null; G.Moto.input.gas = 1; }); await p.waitForTimeout(900); assert.equal(await p.evaluate(() => G.mode), 'moto', id + ' en carrera');
      await p.evaluate(() => { G.Moto.input.gas = 0; const r = G.Moto.state; G.Jefes.fin(r, { win: true, why: 'fin', t: 1, pts: [22, 21] }); }); await p.waitForTimeout(1300); assert.equal(await p.evaluate(() => G.mode), 'moto', id + ' resultado'); assert.ok(await p.evaluate(() => G.ui.length) > 0, id); }
    assert.deepEqual(errores, []); } finally { await cerrar(); }
});
