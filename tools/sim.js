// Afinar la física sin navegador: node tools/sim.js
const vm = require('vm'), fs = require('fs'), path = require('path');
const ctx = { Math, JSON, Object, String, Map }; ctx.globalThis = ctx; vm.createContext(ctx);
for (const f of ['physics.js', 'cars.js']) vm.runInContext(fs.readFileSync(path.join(__dirname, '../js', f), 'utf8'), ctx);
const { Phys, Cars } = ctx;
function run(car, shiftAt) {
  const s = Phys.makeRacer(car, 1); s.launched = true; s.throttle = true; const dt = 1 / 240;
  while (!s.finished && s.t < 30) { if (s.shifting <= 0 && s.rpm >= shiftAt && s.gear < 6) Phys.shiftUp(s); Phys.step(s, dt); }
  return s;
}
for (const k of Object.keys(Cars.BODIES)) {
  const car = Cars.spec(k), a = run(car, 7300), b = run(car, 6000);
  console.log(`${car.name.padEnd(10)} ${String(Cars.power(k)).padStart(4)} CV  perfecto ${a.finishT.toFixed(2)} s ${(a.finishV * 3.6).toFixed(0)} km/h 0-100 ${a.t100.toFixed(2)}  |  cambiando a 6000: ${b.finishT.toFixed(2)} s`);
}
