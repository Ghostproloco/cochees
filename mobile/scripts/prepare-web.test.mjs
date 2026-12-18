import test from 'node:test'; import assert from 'node:assert/strict';
import { readFile, access } from 'node:fs/promises'; import { join } from 'node:path';
import { transformHtml, build, root, out } from './prepare-web.mjs';
test('el index de la app: modo app, sin service worker, sin Google, con el código nativo', async () => {
  const s = transformHtml(await readFile(join(root, 'index.html'), 'utf8'));
  assert.ok(s.indexOf('RR_APP') < s.indexOf('js/physics.js'));
  assert.ok(!/serviceWorker\.register/.test(s)); assert.match(s, /#google-login/); assert.ok(s.indexOf('js/android-app.js') > s.indexOf('js/main.js'));
});
test('la copia lleva el juego y las páginas legales, y nada privado', async () => {
  await build();
  for (const f of ['index.html', 'privacidad.html', 'borrar-cuenta.html', 'js/android-app.js', 'js/main.js', 'js/moto-audio.js', 'assets/cars/spettro.png', ...['s2_lo','s2_hi','m2_lo','m2_hi','mono_lo','mono_hi','twin_lo','twin_hi', ...['s2','m2','mono','twin'].flatMap(f => ['lo','mid','hi'].map(r => 'el_'+f+'_'+r))].map(n => 'assets/sonidos/motos/motores/' + n + '.wav')]) await access(join(out, f));
  await assert.rejects(access(join(out, 'tools'))); await assert.rejects(access(join(out, 'mobile'))); await assert.rejects(access(join(out, 'src')));
  assert.match(await readFile(join(out, 'js/android-app.js'), 'utf8'), /backButton/);
});
