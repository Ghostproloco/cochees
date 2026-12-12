// Comprobaciones del paquete: solo permisos de red, sin copias de seguridad, horizontal, icono propio y el juego dentro.
import { readFile, access } from 'node:fs/promises';
import assert from 'node:assert/strict';
const manifest = await readFile('android/app/src/main/AndroidManifest.xml', 'utf8');
const permissions = [...manifest.matchAll(/<uses-permission android:name="([^"]+)"/g)].map(m => m[1]).sort();
assert.deepEqual(permissions, ['android.permission.ACCESS_NETWORK_STATE', 'android.permission.INTERNET']);
const merged = await readFile('android/app/build/intermediates/merged_manifests/release/processReleaseManifest/AndroidManifest.xml', 'utf8').catch(() => null);
if (merged) { const all = [...merged.matchAll(/<uses-permission(?:-sdk-23)? android:name="([^"]+)"/g)].map(m => m[1]).sort(); console.log('Permisos finales:', all.join(', ')); assert(!all.some(p => /LOCATION|CAMERA|RECORD_AUDIO|CONTACTS|READ_PHONE|SMS|STORAGE|AD_ID/.test(p)), 'permiso no esperado'); }
assert.match(manifest, /android:allowBackup="false"/); assert.match(manifest, /sensorLandscape/); assert.match(manifest, /usesCleartextTraffic="false"/);
for (const p of ['android/app/src/main/res/drawable/rr_foreground.png', 'android/app/src/main/res/mipmap-anydpi-v26/ic_launcher.xml', 'www/borrar-cuenta.html', 'www/privacidad.html', 'www/js/android-app.js']) await access(p);
const config = JSON.parse(await readFile('capacitor.config.json', 'utf8'));
assert.equal(config.appId, 'com.ricjuram.redlinerush'); assert.equal(config.server.hostname, 'ghostproloco.github.io'); assert.equal(config.server.androidScheme, 'https'); assert(!config.server.url);
console.log('Paquete correcto: solo red, horizontal, sin copias de seguridad, icono propio y el juego dentro.');
