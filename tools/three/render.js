const { chromium } = require('playwright'); const fs = require('fs');
(async () => { const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
 const p = await b.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
 const jobs = (process.argv[2] || 'sky:1280:400,far:1400:300,mid:1200:300').split(',');
 for (const j of jobs) { const [layer, w, h] = j.split(':');
   await p.goto('http://localhost:8766/' + (process.env.GEN ? 'mapa.html?m=' + process.env.MAP + '&layer=' : (process.env.MAP || 'sierra') + '.html?layer=') + layer + '&w=' + w + '&h=' + h); await p.waitForFunction(() => window.DONE, null, { timeout: 120000 });
   const d = await p.evaluate(() => window.DONE); fs.writeFileSync('raw_' + layer + '.png', Buffer.from(d.split(',')[1], 'base64')); console.log('ok', layer); }
 console.log(errs.join('\n')); await b.close(); })();
