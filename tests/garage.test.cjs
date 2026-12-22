// Pruebas del juego local como invitado. Ninguna petición llega a servicios externos.
const {test}=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium}=require('@playwright/test'),portable=require('@sparticuz/chromium').default;
const root=path.resolve(__dirname,'..');

test('retos de garaje, física de matrícula y decoraciones persistentes', {timeout:120000},async t=>{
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

  const shot=async name=>{if(process.env.QA_SCREENSHOTS){fs.mkdirSync(process.env.QA_SCREENSHOTS,{recursive:true});await page.waitForFunction(()=>DEVICE.portrait()||G.clock-G.modeAt>.8);const png=await page.evaluate(()=>document.getElementById('game').toDataURL('image/png').split(',')[1]);fs.writeFileSync(path.join(process.env.QA_SCREENSHOTS,name+'.png'),Buffer.from(png,'base64'));}};
  await page.waitForFunction(()=>G.save.daily.pend!=null);await tap(320,294);await page.waitForTimeout(1000);await shot('inicio-nuevo');
  await tap(398,333);await page.waitForTimeout(450);await tap(380,110);assert.equal(await page.evaluate(()=>G.mode),'motoGarage');
  await shot('retos-bloqueados');
  assert.equal(await page.evaluate(()=>G.MotoGarage.claim('scrape')),false);
  assert.equal(await page.evaluate(()=>G.MotoGarage.select('plaza')),false);
  // El botón JUGAR abre práctica libre; allí el roce solo cuenta al recuperarlo sin caída.
  await tap(561,129);assert.equal(await page.evaluate(()=>G.Moto.state.cv),'libre');
  const plate=await page.evaluate(()=>{
    const r=G.Moto.state;r.hint=false;r.me.cold=0;r.me.plD=5.1;r.me.a=0;r.me.w=0;
    G.Moto.update(1/60);
    return G.MotoGarage.state().progress.scrape;
  });assert.equal(plate,5);
  const wheelie=await page.evaluate(()=>{
    Motos.start('cab',{v:'libre'});const r=G.Moto.state;r.hint=false;r.me.cold=0;r.offT=.3;
    r.cs.run={d:31,t:4,n:60,s1:30,s2:15,slow:0,high:0,one:0,pie:0,chg:0,pl:0,t0:0,opt:2};
    r.me.a=0;r.me.w=0;r.me.landW=-.2;G.Moto.update(1/60);
    return G.MotoGarage.state().progress.wheelie;
  });assert.equal(wheelie,30);
  const wins=await page.evaluate(()=>{
    G.save.tut.lec=1;const out=[];for(let i=0;i<3;i++){
      Motos.start('arr',{rival:0});const r=G.Moto.state;r.hint=false;r.phase='go';r.goAt=0;r.me.cold=0;r.me.x=r.course.len+1;r.me.fin=8;r.rival.fin=12;
      G.Moto.update(1/60);const n=G.MotoGarage.state().progress.wins;
      for(let j=0;j<60;j++)G.Moto.update(1/60);
      out.push([n,G.MotoGarage.state().progress.wins]);
    }return out;
  });assert.deepEqual(wins,[[1,1],[2,2],[3,3]]);
  // Prueba integrada con la física real: sostener LEVANTAR en el contacto acaba en caída; frenar salva.
  const handling=await page.evaluate(()=>{
    function run(brake){
      Motos.start('cab',{v:'libre'});const r=G.Moto.state;r.hint=false;r.me.cold=0;r.me.eng=true;r.me.vx=15;r.me.a=r.course.slope(r.me.x)+1.195;r.me.w=0;
      G.Moto.key('ArrowRight',true);G.Moto.key('ArrowUp',true);let max=0;
      for(let j=0;j<100&&!r.me.crash;j++){
        if(brake&&j===20){G.Moto.key('ArrowRight',false);G.Moto.key('ArrowUp',false);G.Moto.key('ArrowDown',true);}
        G.Moto.update(1/60);max=Math.max(max,r.me.plateLoad||0);
      }
      const out={crash:!!r.me.crash,max,angle:r.me.a,load:r.me.plateLoad||0};
      for(const k of ['ArrowRight','ArrowUp','ArrowDown'])G.Moto.key(k,false);return out;
    }
    return {held:run(false),saved:run(true)};
  });
  assert.equal(handling.held.crash,true,JSON.stringify(handling));assert.equal(handling.saved.crash,false,JSON.stringify(handling));assert.equal(handling.saved.load,0);
  await page.evaluate(()=>G.MotoGarage.open());await frame();await shot('retos-listos');
  const money=await page.evaluate(()=>G.save.money);
  for(const y of [129,207,285])await tap(561,y);
  const got=await page.evaluate(()=>({...G.MotoGarage.state().got}));assert.deepEqual(got,{scrape:1,wheelie:1,wins:1});
  assert.equal(await page.evaluate(()=>G.MotoGarage.claim('wins')),false);assert.equal(await page.evaluate(()=>G.save.money),money);
  await tap(165,293);assert.equal(await page.evaluate(()=>G.MotoGarage.state().theme),'plaza');await shot('garaje-plaza');
  await tap(260,293);assert.equal(await page.evaluate(()=>G.MotoGarage.state().theme),'taller');await shot('garaje-campeon');
  await tap(165,333);assert.equal(await page.evaluate(()=>G.MotoGarage.state().neon),false);await tap(165,333);
  // Los seis textos propios cubren los siete idiomas; la pantalla no falla al cambiar.
  for(const lang of ['es','es-419','en','de','pt','fr','it']){
    await page.evaluate(lang=>{ZA.lang=lang;G.mode='motoGarage';},lang);await frame();
    if(['en','de'].includes(lang))await shot('retos-'+lang);
  }
  await page.evaluate(()=>{ZA.lang='es';G.mode='home';Save.write();});await frame();
  const before=await page.evaluate(()=>JSON.parse(JSON.stringify(G.MotoGarage.state())));
  await page.reload({waitUntil:'domcontentloaded'});await page.waitForFunction(()=>window.RR&&AccountCloud.ready);await page.locator('#studio').waitFor({state:'hidden'});await frame();
  assert.deepEqual(await page.evaluate(()=>G.MotoGarage.state()),before);
  await page.evaluate(()=>{G.mode='home';});await frame();await shot('inicio-campeon');
  await page.setViewportSize({width:568,height:320});await frame();await shot('inicio-pequeno');
  await page.evaluate(()=>G.MotoGarage.open());await frame();await shot('retos-pequeno');
  await page.setViewportSize({width:390,height:844});await frame();assert.equal(await page.evaluate(()=>DEVICE.portrait()),true);
  assert.deepEqual(errors,[]);
});
