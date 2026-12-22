// Pruebas del juego local como invitado. Ninguna petición llega a servicios externos.
const {test}=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium}=require('@playwright/test'),portable=require('@sparticuz/chromium').default;
const root=path.resolve(__dirname,'..');

test('contenido móvil: nuevas motos, tuneo, mandos, rampas y mortales', {timeout:180000},async t=>{
  const server=http.createServer((req,res)=>{
    const file=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));
    if(file!==root&&!file.startsWith(root+path.sep)){res.writeHead(403).end();return;}
    const target=fs.existsSync(file)&&fs.statSync(file).isDirectory()?path.join(file,'index.html'):file;
    if(!fs.existsSync(target)){res.writeHead(404).end();return;}
    res.setHeader('content-type',({'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg','.svg':'image/svg+xml','.woff2':'font/woff2'})[path.extname(target)]||'application/octet-stream');
    fs.createReadStream(target).pipe(res);
  });
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||await portable.executablePath(),args:portable.args.filter(a=>!/angle|swiftshader|use-gl|webgl|ignore-gpu/.test(a)&&(!a.includes('disable-web-security')&&!a.startsWith('--disable-features')&&!a.includes('disable-site-isolation'))).concat('--disable-gpu','--disable-accelerated-2d-canvas')});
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


  const shot=async name=>{if(process.env.QA_SCREENSHOTS){fs.mkdirSync(process.env.QA_SCREENSHOTS,{recursive:true});await page.waitForFunction(()=>G.clock-G.modeAt>.8);const png=await page.evaluate(()=>document.getElementById('game').toDataURL('image/png').split(',')[1]);fs.writeFileSync(path.join(process.env.QA_SCREENSHOTS,name+'.png'),Buffer.from(png,'base64'));}};
  await page.waitForFunction(()=>G.save.daily.pend!=null);await page.evaluate(()=>G.Calendario.recoger());
  await page.evaluate(()=>{G.save.money=150000;Motos.data().lic=0;G.mode='motos';});await frame();await tap(245,21);
  assert.equal(await page.evaluate(()=>G.mode),'motoCatalog');await page.waitForTimeout(500);await shot('catalogo-nuevas');
  assert.equal(await page.evaluate(()=>Motos.IDS.length),32);
  await page.evaluate(()=>Motos.view('pulga'));await frame();const lockedMoney=await page.evaluate(()=>G.save.money);await tap(315,282);assert.equal(await page.evaluate(()=>G.mode),'motoCarnet');assert.equal(await page.evaluate(()=>!!Motos.data().own.pulga),false);assert.equal(await page.evaluate(()=>G.save.money),lockedMoney);await page.evaluate(()=>{Motos.data().lic=2;});
  for(const [id,index] of [['brisa',0],['pulga',1],['fenix',2]]){
    await page.evaluate(()=>G.MotoWorkshop.catalog());await frame();await tap(110+207*index,142);
    const before=await page.evaluate(()=>G.save.money);const price=await page.evaluate(id=>Motos.MOTOS[id].price,id);
    await shot('compra-'+id);await tap(315,282);
    assert.equal(await page.evaluate(()=>Motos.data().cur),id);assert.equal(await page.evaluate(()=>G.save.money),before-price);
    const stats=await page.evaluate(id=>{const b=Motos.MOTOS[id],m=MOTOMETA[b.imgs[0]];return {finite:Object.values(Motos.spec(id,{})).filter(x=>typeof x==='number').every(Number.isFinite),anchors:m.r[0]>=0&&m.f[0]<m.w&&m.g<=m.h,t4:Motos.spec(id,{}).t4};},id);
    assert.ok(stats.finite);assert.ok(stats.anchors);assert.equal(stats.t4,id==='pulga');
  }
  await page.evaluate(()=>{Motos.data().cur='brisa';G.mode='motoTaller';});await frame();await shot('taller-movil');await tap(205,116);
  assert.equal(await page.evaluate(()=>G.mode),'motoBuilds');await shot('configuracion-calle');
  const purchase=await page.evaluate(()=>({money:G.save.money,p:G.MotoWorkshop.plan('calle').price}));
  await tap(480,287);assert.equal(await page.evaluate(()=>G.save.money),purchase.money-purchase.p);
  assert.equal(await page.evaluate(()=>G.MotoWorkshop.plan('calle').price),0);
  const money=await page.evaluate(()=>G.save.money);await tap(480,287);assert.equal(await page.evaluate(()=>G.save.money),money);
  await page.evaluate(()=>{const o=Motos.data().own.brisa;o.up.escape=3;G.MotoWorkshop.apply('cab');});assert.equal(await page.evaluate(()=>Motos.data().own.brisa.up.escape),3,'conserva las mejoras superiores');
  // Intento sin saldo: no modifica pintura, piezas ni dinero.
  const insufficient=await page.evaluate(()=>{const real=G.save.money;G.save.money=0;const before=JSON.stringify(Motos.data().own.brisa),ok=G.MotoWorkshop.apply('salto'),after=JSON.stringify(Motos.data().own.brisa);G.save.money=real;return {ok,before,after};});assert.equal(insufficient.ok,false);assert.equal(insufficient.after,insufficient.before);
  await page.evaluate(()=>{G.mode='motoTaller';G.screens.motoTaller.ui.tab='motor';});await frame();await tap(545,337);await shot('taller-motor-pagina2');
  assert.equal(await page.evaluate(()=>G.screens.motoTaller.ui.motorPage),1);
  await page.evaluate(()=>{G.screens.motoTaller.ui.tab='estilo';});await frame();assert.equal(await page.evaluate(()=>G.mode),'ropero');await page.evaluate(()=>{G.Ropero.ui.sec='pil';G.Ropero.ui.g.pil='pos';});await frame();const wardrobeMoney=await page.evaluate(()=>G.save.money);await tap(474,287);assert.equal(await page.evaluate(()=>Motos.data().own.brisa.st.riding),1);assert.equal(await page.evaluate(()=>G.save.money),wardrobeMoney);await shot('piloto-posturas');
  await page.evaluate(()=>{G.mode='mezcla';});await frame();await tap(550,291);assert.equal(await page.evaluate(()=>MotoSound.source()),'generated');await tap(480,324);assert.equal(await page.evaluate(()=>MotoSound.source()),'recorded');await shot('mezclador-audio');
  // Mandos simultáneos y margen entre LEVANTAR/FRENAR: gana el más cercano.
  const controls=await page.evaluate(()=>{Motos.hud.set('sz',1);Motos.start('cab',{v:'libre'});G.Moto.press(50,271,901);const down=G.Moto.input.down,up=G.Moto.input.up;G.Moto.release(901);G.Moto.press(560,300,902);G.Moto.press(50,210,903);const both=G.Moto.input.gas&&G.Moto.input.up;G.Moto.release(903);const gas=G.Moto.input.gas;G.Moto.release(902);return {down,up,both,gas};});assert.ok(controls.down);assert.equal(controls.up,0);assert.ok(controls.both);assert.ok(controls.gas);
  // El patio siempre está accesible, incluso sin ninguna medalla anterior.
  await page.evaluate(()=>{Motos.data().best.salt={};G.mode='motoSaltos';});await frame();await shot("patio-accesible");await tap(320,270);
  assert.equal(await page.evaluate(()=>G.Moto.state.opt.circ),4);
  // El contador real no concede un mortal de 324°, sí uno completo y no vuelve a pagarlo.
  const flips=await page.evaluate(()=>{const r=G.Moto.state;r.hint=false;r.me.cold=0;r.me.eng=true;r.me.air=true;r.me.y=10;r.me.vx=8;r.me.vy=1;r.me.a=Math.PI*1.8;r.me.rot=Math.PI*1.8;r.me.w=0;r.me.airT=.6;G.Moto.update(1/60);const partial=r.me.flips||0;r.me.a=Math.PI*2+.01;r.me.rot=Math.PI*2+.01;r.me.w=0;G.Moto.update(1/60);const full=r.me.flips,once=r.combo;G.Moto.update(1/60);return {partial,full,once,after:r.combo};});assert.equal(flips.partial,0);assert.equal(flips.full,1);assert.equal(flips.once,flips.after);
  await shot('salto-control-aire');
  // Simulación de los tres vehículos nuevos sobre el patio y modos existentes, sin NaN.
  const runs=await page.evaluate(()=>{const out=[];for(const id of ['brisa','pulga','fenix']){Motos.data().cur=id;Motos.start('salto',{circ:4});const r=G.Moto.state;r.hint=false;r.me.cold=0;r.me.eng=true;G.Moto.key('ArrowRight',true);let air=0;for(let i=0;i<1800&&!r.res;i++){G.Moto.update(1/60);if(r.me.air)air++;}G.Moto.key('ArrowRight',false);out.push({id,air,x:r.me.x,finite:[r.me.x,r.me.y,r.me.a,r.me.vx,r.me.w].every(Number.isFinite),finished:!!r.res,crashes:r.crashes});}return out;});console.log('Patio (gas sin corregir):',JSON.stringify(runs));for(const r of runs){assert.ok(r.finite);assert.ok(r.air>0);}
  for(const lang of ['es','es-419','en','de','pt','fr','it']){await page.evaluate(lang=>{ZA.lang=lang;G.MotoWorkshop.open();},lang);await frame();if(['en','de'].includes(lang))await shot('configuraciones-'+lang);await page.evaluate(()=>G.MotoWorkshop.catalog());await frame();}
  await page.evaluate(()=>{ZA.lang='es';Motos.data().cur='pulga';G.mode='home';Save.sanitize(G.save);Save.write();});await frame();await shot('inicio-pulga');
  const before=await page.evaluate(()=>({money:G.save.money,moto:JSON.parse(JSON.stringify(Motos.data()))}));await page.reload({waitUntil:'domcontentloaded'});await page.waitForFunction(()=>window.RR&&AccountCloud.ready);await page.locator('#studio').waitFor({state:'hidden'});await frame();
  assert.equal(await page.evaluate(()=>G.save.money),before.money);assert.deepEqual(await page.evaluate(()=>Motos.data()),before.moto);
  await page.setViewportSize({width:568,height:320});await page.evaluate(()=>G.MotoWorkshop.catalog());await frame();await shot('catalogo-pequeno');
  await page.setViewportSize({width:390,height:844});await frame();assert.equal(await page.evaluate(()=>DEVICE.portrait()),true);
  assert.deepEqual(errors,[]);
});
