// Afinar la física sin navegador: node tools/sim.js
const vm = require('vm'), fs = require('fs'), path = require('path');
const ctx = { Math, JSON, Object, String, Map }; ctx.globalThis = ctx; vm.createContext(ctx);
for (const f of ['physics.js', 'cars.js']) vm.runInContext(fs.readFileSync(path.join(__dirname, '../js', f), 'utf8'), ctx);
const { Cars } = ctx;
const full = { motor: 5, turbo: 5, caja: 3, gomas: 4, peso: 4, nitro: 3 };
for (const k of Object.keys(Cars.BODIES)) {
  console.log(`${Cars.fullName(k).padEnd(20)} ${String(Cars.BODIES[k].price).padStart(6)} €  ${String(Cars.power(k)).padStart(4)} CV  serie ${Cars.estimate(k).toFixed(2)} s   al máximo ${Cars.estimate(k, full).toFixed(2)} s`);
}
