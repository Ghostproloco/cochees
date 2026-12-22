// Pruebas del juego local como invitado. Ninguna petición llega a servicios externos.
const {test}=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium}=require('@playwright/test'),portable=require('@sparticuz/chromium').default;
const root=path.resolve(__dirname,'..');

test('idiomas: todas las pantallas se pintan en los siete idiomas sin errores', {timeout:120000},async t=>{
  const server=http.createServer((req,res)=>{
    const file=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));
    if(file!==root&&!file.startsWith(root+path.sep)){res.writeHead(403).end();return;}
    const target=fs.existsSync(file)&&fs.statSync(file).isDirectory()?path.join(file,'index.html'):file;
    if(!fs.existsSync(target)){res.writeHead(404).end();return;}
    res.setHeader('content-type',({'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg','.svg':'image/svg+xml','.woff2':'font/woff2'})[path.extname(target)]||'application/octet-stream');
    fs.createReadStream(target).pipe(res);
  });
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||await portable.executablePath(),args:portable.args.filter(a=>!a.includes('disable-web-security')&&!a.startsWith('--disable-features')&&!a.includes('disable-site-isolation'))});
  t.after(async()=>{await browser.close();await new Promise(r=>server.close(r));});
  const context=await browser.newContext({viewport:{width:1000,height:562},isMobile:true,hasTouch:true});
  const origin='http://127.0.0.1:'+server.address().port;
  await context.route('**/*',r=>new URL(r.request().url()).origin===origin?r.continue():r.abort());
  await context.addInitScript(()=>localStorage.setItem('rr.lang',localStorage.getItem('rr.lang')||'es'));
  const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  // El bucle captura errores; también comprobamos los registrados en consola.
  page.on('console',m=>{if(m.type()==='error'&&!/net::|Failed to load resource/.test(m.text()))errors.push(m.text());});
  await page.goto(origin,{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>window.AccountCloud&&AccountCloud.fuera&&window.RR&&RR.Inicio,null,{timeout:15000});await page.evaluate(()=>{AccountCloud.jugar();RR.mode='home';});
  await page.waitForFunction(()=>window.RR&&AccountCloud.ready);await page.locator('#studio').waitFor({state:'hidden'});
  await page.evaluate(()=>{G.save.guia={intro:1,got:{}};Save.write();G.mode='home';});
  const frame=()=>page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
  await page.waitForTimeout(600);await frame();
  async function tap(x,y){const box=await page.locator('#game').boundingBox();await page.mouse.click(box.x+x*box.width/640,box.y+y*box.height/360);await frame();}
  const shot=async name=>{if(process.env.QA_SCREENSHOTS){fs.mkdirSync(process.env.QA_SCREENSHOTS,{recursive:true});await page.waitForFunction(()=>DEVICE.portrait()||G.clock-G.modeAt>1);await page.screenshot({path:path.join(process.env.QA_SCREENSHOTS,name+'.png')});}};
  // Todas las pantallas principales dibujan en los siete idiomas sin excepciones.
  for(const lang of ['es','es-419','en','pt','fr','de','it']){
    await page.evaluate(lang=>{localStorage.setItem('rr.lang',lang);Save.write();},lang);
    await page.reload({waitUntil:'domcontentloaded'});await page.waitForFunction(()=>window.RR&&AccountCloud.ready);await page.locator('#studio').waitFor({state:'hidden'});await frame();
    for(const mode of ['home','title','barrio','noche','garaje','motoArr','motoCab','motoSaltos','motoBanda','motoModos','motoTaller','metas','pena','piloto','settings']){
      await page.evaluate(mode=>{G.mode=mode;},mode);await frame();
      assert.equal(await page.evaluate(()=>G.mode),mode,`${lang}/${mode}`);
    }
    await page.evaluate(()=>{G.mode='home';});await frame();
    if(['en','de'].includes(lang))await shot('garaje-'+lang);
  }
  assert.deepEqual(errors,[]);
});
