// v2.0 · Junta la física del juego en UN archivo para el juez del servidor: node tools/sim-servidor.cjs [carpeta] (por defecto ../Basketball-game/server/src/zona)
// Nada copiado a mano: si cambia algo que mueva las motos, tests/graba.test.cjs lo dice; entonces se sube F en js/graba.js y se genera otra vez (el servidor guarda también la anterior).
const fs = require('node:fs'), path = require('node:path'), es = require('esbuild'), R = path.join(__dirname, '..');
const L = 'mates ui cars gente audio save motometa moto-audio graba semana moto-air moto-balance reglas camara impacto zona musica economia motos jefes noche noche-vista pique'.split(' ').map(f => 'js/' + f + '.js');
function archivos() { return L.map(f => [f, fs.readFileSync(path.join(R, f), 'utf8')]); }
const pilotos = () => ['(' + require('../tests/pilotos.cjs').dentro + ')()', fs.readFileSync(path.join(R, 'tests/pilotos-noche.js'), 'utf8')];
module.exports = { L, archivos, pilotos, nuevo: () => require('./sim-entorno.cjs')(archivos(), pilotos()) };
if (require.main === module) {
  const F = +/\bF = (\d+)/.exec(fs.readFileSync(path.join(R, 'js/graba.js'), 'utf8'))[1], dir = process.argv[2] || path.join(R, '../Basketball-game/server/src/zona'), min = s => es.transformSync(s, { minifyWhitespace: true, charset: 'utf8', legalComments: 'none' }).code;
  const t = `// GENERADO por cochees/tools/sim-servidor.cjs: no tocar a mano. Física ${F} de Zona Azul para el juez (juez.js).\nconst L = ${JSON.stringify(archivos().map(([n, s]) => [n, min(s)]))};\nconst P = ${JSON.stringify(pilotos().map(min))};\nconst entorno = ${require('./sim-entorno.cjs').toString()};\nmodule.exports = { F: ${F}, nuevo: () => entorno(L, P) };\n`;
  fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(path.join(dir, `fisica-${F}.js`), t); console.log(`fisica-${F}.js`, Math.round(t.length / 1024) + ' KB');
}
