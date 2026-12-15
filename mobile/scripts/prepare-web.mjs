// Copia el juego (la web) dentro de la app: mobile/www. Solo archivos del juego; nunca claves ni herramientas.
import { build as bundle } from 'esbuild';
import { cp, mkdir, readFile, writeFile, rm } from 'node:fs/promises';
import { resolve, dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const here = dirname(fileURLToPath(import.meta.url));
export const root = resolve(here, '../..');
export const out = resolve(here, '../www');
export function transformHtml(html) {
  let s = html;
  // sin service worker dentro de la app (los archivos ya van dentro)
  s = s.replace(/^.*navigator\.serviceWorker\.register.*$/m, '/* Android: sin service worker */</script>');
  // modo app antes de cualquier script del juego
  if (!s.includes('<script src="js/physics.js"></script>')) throw Error('Falta el primer script del juego');
  s = s.replace('<script src="js/physics.js"></script>', '<script>window.RR_APP = "android";</script>\n<script src="js/physics.js"></script>');
  // sin acceso con Google dentro de la app (Google no lo permite en un WebView): correo o sin cuenta
  s = s.replace('</head>', '<style>#google-login,.acc-or{display:none!important}.acc-appnote{display:block!important}</style>\n</head>');
  s = s.replace(/<\/body>/i, '<script src="js/android-app.js"></script>\n</body>');
  if (!s.includes('js/android-app.js') || !s.includes('RR_APP') || /serviceWorker\.register/.test(s)) throw Error('Transformación incompleta');
  return s;
}
export async function build(source = root, target = out) {
  if (resolve(source) === resolve(target) || !resolve(target).endsWith('/www')) throw Error('Carpeta de salida no segura');
  await rm(target, { recursive: true, force: true }); await mkdir(target, { recursive: true });
  const bad = p => /(^|[\\/])(?:\.git|\.env[^\\/]*|node_modules|service-account[^\\/]*)([\\/]|$)|\.(?:jks|keystore|pem|p12)$/i.test(p);
  for (const d of ['assets', 'js', 'icons']) await cp(join(source, d), join(target, d), { recursive: true, filter: p => !bad(p) });
  for (const f of ['index.html', 'manifest.webmanifest', 'privacidad.html', 'borrar-cuenta.html']) await cp(join(source, f), join(target, f));
  const html = await readFile(join(target, 'index.html'), 'utf8');
  await writeFile(join(target, 'index.html'), transformHtml(html));
  const js = await bundle({ entryPoints: [join(here, 'native-runtime.js')], bundle: true, format: 'iife', write: false, target: 'chrome110' });
  await writeFile(join(target, 'js', 'android-app.js'), js.outputFiles[0].text);
  const refs = [...transformHtml(html).matchAll(/src="(js\/[^"]+)"/g)].map(m => m[1]);
  for (const r of refs) await readFile(join(target, r));
  console.log('Juego copiado en la app:', refs.length, 'scripts comprobados');
}
if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) await build();
