// Busca el par de serie que da el tiempo de ¼ de milla deseado: node tools/ajustar.js id=tiempo ...
// Imprime el par a poner en js/cars.js (stats.peakTorque).
const vm = require('vm'), fs = require('fs'), path = require('path');
const ctx = { Math, JSON, Object, String, Map }; ctx.globalThis = ctx; vm.createContext(ctx);
for (const f of ['physics.js', 'cars.js']) vm.runInContext(fs.readFileSync(path.join(__dirname, '../js', f), 'utf8'), ctx);
const { Cars } = ctx;
for (const a of process.argv.slice(2)) {
  const [id, t] = a.split('='), b = Cars.BODIES[id], want = +t;
  let lo = 30, hi = 3000;
  for (let i = 0; i < 40; i++) {
    const m = (lo + hi) / 2; b.stats.peakTorque = m;
    const et = Cars.estimate(id, { _k: m });
    if (et > want) lo = m; else hi = m;
  }
  b.stats.peakTorque = Math.round((lo + hi) / 2);
  console.log(`${id} peakTorque: ${b.stats.peakTorque}  → ${Cars.estimate(id, { _z: 1 }).toFixed(2)} s, ${Cars.power(id)} CV, tope ${Cars.capOf(id)} CV`);
}
