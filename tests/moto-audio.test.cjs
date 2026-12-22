// Audio real en Chromium: mide PCM, no sustituye WebAudio con mocks.
const {test}=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium}=require('@playwright/test'),portable=require('@sparticuz/chromium').default;
const root=path.resolve(__dirname,'..');
test('motores: PCM audible, carga fallida, cinco familias, silencio y recuperación', {timeout:120000},async t=>{
  const attempts={};
  const server=http.createServer((req,res)=>{
    const url=new URL(req.url,'http://localhost');
    if(url.pathname==='/audio-harness'){res.setHeader('content-type','text/html');res.end('<button onclick="Snd.init()">Audio</button><script src="/js/audio.js"></script><script src="/js/moto-audio.js"></script>');return;}
    if(url.pathname.endsWith('/el_s2_lo.wav')){attempts.low=(attempts.low||0)+1;if(attempts.low===1){res.writeHead(503).end();return;}}
    const file=path.resolve(root,'.'+decodeURIComponent(url.pathname));
    if(file!==root&&!file.startsWith(root+path.sep)){res.writeHead(403).end();return;}
    const target=fs.existsSync(file)&&fs.statSync(file).isDirectory()?path.join(file,'index.html'):file;
    if(!fs.existsSync(target)){res.writeHead(404).end();return;}
    res.setHeader('content-type',({'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.wav':'audio/wav','.mp3':'audio/mpeg'})[path.extname(target)]||'application/octet-stream');fs.createReadStream(target).pipe(res);
  });
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||await portable.executablePath(),args:portable.args.filter(a=>!/angle|swiftshader|use-gl|webgl|ignore-gpu/.test(a)&&(!a.includes('disable-web-security')&&!a.startsWith('--disable-features')&&!a.includes('disable-site-isolation'))).concat('--disable-gpu','--disable-accelerated-2d-canvas')});
  t.after(async()=>{await browser.close();await new Promise(r=>server.close(r));});
  const origin='http://127.0.0.1:'+server.address().port;
  const context=await browser.newContext({viewport:{width:1000,height:562}});
  await context.route('**/*',r=>new URL(r.request().url()).origin===origin?r.continue():r.abort());
  const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error'&&!/net::|Failed to load resource/.test(m.text()))errors.push(m.text());});
  await page.goto(origin+'/audio-harness');await page.getByRole('button',{name:'Audio'}).click();
  await page.evaluate(()=>{
    MotoSound.setSource('generated');
    window.meter=Snd.ctx.createAnalyser();meter.fftSize=2048;meter.smoothingTimeConstant=0;Snd.master.connect(meter);
    window.measure=async()=>{let sum=0,peak=0;const a=new Float32Array(meter.fftSize);for(let n=0;n<12;n++){await new Promise(r=>setTimeout(r,25));meter.getFloatTimeDomainData(a);for(const v of a){sum+=v*v;peak=Math.max(peak,Math.abs(v));}}const spectrum=new Float32Array(meter.frequencyBinCount);meter.getFloatFrequencyData(spectrum);let energy=0,weighted=0;for(let i=1;i<spectrum.length;i++){const w=10**(spectrum[i]/20);energy+=w;weighted+=w*i*Snd.ctx.sampleRate/meter.fftSize;}return {rms:Math.sqrt(sum/(12*a.length)),peak,centroid:weighted/(energy||1)};};
    window.play=(rpm=1800,gas=0,kind='s',t4=false,bike='zip')=>MotoSound.step('qa',rpm,gas,true,1,0,kind,0,t4,bike);
    play();
  });
  await page.waitForTimeout(300);
  const fallback=await page.evaluate(()=>measure());assert.ok(fallback.rms>.005,'reserva audible mientras falla la grabación');
  await page.waitForTimeout(2100);await page.evaluate(()=>play());
  await page.waitForFunction(()=>{play();return MotoSound.state().some(v=>v.sampled);});
  assert.equal(attempts.low,2,'reintenta el HTTP fallido sin recargar');
  const results=[];
  for(const [kind,t4,bike,key] of [['s',false,'zip','scooter2t'],['m',false,'rodada','marchas2t'],['s',true,'motoneta','scooter4t'],['m',true,'grau','mono4t'],['m',true,'sport300','twin4t']]){
    await page.evaluate(a=>play(1800,0,...a),[kind,t4,bike]);
    // La carga es asíncrona; en la carrera step se llama cada paso de física.
    await page.waitForFunction(a=>{play(1800,0,...a);return MotoSound.state()[0].sampled;},[kind,t4,bike]);
    await page.waitForTimeout(300);const idle=await page.evaluate(()=>measure());
    await page.evaluate(a=>play(5500,.5,...a),[kind,t4,bike]);await page.waitForTimeout(300);const mid=await page.evaluate(()=>measure());
    assert.ok(mid.rms>.008,`${key}: régimen medio sin huecos`);
    await page.evaluate(a=>play(10500,1,...a),[kind,t4,bike]);await page.waitForTimeout(400);const gas=await page.evaluate(()=>measure());
    const state=await page.evaluate(()=>MotoSound.state());assert.equal(state.length,1);assert.equal(state[0].profile,key);assert.equal(state[0].layers,3);
    assert.ok(gas.rms>idle.rms*1.05,`${key}: gas más presente que ralentí`);assert.ok(idle.rms>.003&&gas.rms>.008,`${key}: ralentí y gas audibles`);assert.ok(gas.peak<.95,`${key}: margen de pico`);
    assert.ok(gas.centroid>idle.centroid*1.1,`${key}: timbre asciende al acelerar (${idle.centroid} → ${gas.centroid})`);
    results.push({key,idle:idle.rms,mid:mid.rms,gas:gas.rms,peak:gas.peak,centroid:[idle.centroid,mid.centroid,gas.centroid]});
  }
  await page.evaluate(()=>{MotoSound.setSource('recorded');play();});
  for(const [kind,t4,bike] of [['s',false,'zip'],['m',false,'fenix'],['s',true,'motoneta'],['m',true,'pulga'],['m',true,'sport300']]){
    await page.evaluate(a=>play(1800,0,...a),[kind,t4,bike]);
    await page.waitForFunction(a=>{play(1800,0,...a);return MotoSound.state()[0].sampled;},[kind,t4,bike]);
    await page.waitForTimeout(300);const low=await page.evaluate(()=>measure());
    await page.evaluate(a=>play(11000,1,...a),[kind,t4,bike]);await page.waitForTimeout(400);const high=await page.evaluate(()=>measure());
    assert.ok(low.rms>.005);assert.ok(high.rms>low.rms);assert.ok(high.peak<.95);assert.equal((await page.evaluate(()=>MotoSound.state()))[0].layers,2);
  }
  await page.evaluate(()=>Snd.setMix('motor',0));await page.waitForTimeout(700);assert.ok((await page.evaluate(()=>measure())).rms<.0001);
  await page.evaluate(()=>Snd.setMix('motor',1));await page.waitForTimeout(300);
  await page.evaluate(()=>Snd.setOn(false));await page.waitForTimeout(700);assert.ok((await page.evaluate(()=>measure())).rms<.0001);
  await page.evaluate(()=>Snd.setOn(true));await page.waitForTimeout(300);
  await page.evaluate(()=>Snd.ctx.suspend());assert.equal(await page.evaluate(()=>Snd.ctx.state),'suspended');
  await page.getByRole('button',{name:'Audio'}).click();await page.waitForFunction(()=>Snd.ctx.state==='running');assert.ok((await page.evaluate(()=>measure())).rms>.005);
  await page.evaluate(()=>MotoSound.step('qa',1500,0,false));await page.waitForTimeout(350);assert.deepEqual(await page.evaluate(()=>MotoSound.state()),[]);assert.ok((await page.evaluate(()=>measure())).rms<.0001,'apagado sin bucle residual');
  await page.evaluate(()=>Snd.music(true));await page.waitForFunction(()=>Snd.musEl&&!Snd.musEl.paused);await page.waitForTimeout(900);
  assert.ok((await page.evaluate(()=>measure())).rms>.002,'la música pasa por el volumen general');
  await page.evaluate(()=>Snd.setOn(false));await page.waitForTimeout(700);assert.ok((await page.evaluate(()=>measure())).rms<.0001,'silencio general también silencia música');
  await page.evaluate(()=>{Snd.setOn(true);Snd.music(false);});await page.waitForTimeout(1600);
  console.log('PCM motores:',JSON.stringify(results));
  // Integración del juego: no depende de la cuenta ni de proveedores externos.
  await page.goto(origin);await page.waitForFunction(()=>window.AccountCloud&&AccountCloud.fuera&&window.RR&&RR.Inicio,null,{timeout:15000});await page.evaluate(()=>{AccountCloud.jugar();RR.mode='home';});await page.waitForFunction(()=>window.RR&&AccountCloud.ready);await page.locator('#studio').waitFor({state:'hidden'});
  await page.evaluate(()=>{G.save.guia={intro:1,got:{}};G.save.tut={moto_arr:1};Snd.init();Snd.setMix('motor',1);Motos.start('arr',{rival:0});});
  await page.waitForFunction(()=>MotoSound.state().some(v=>v.id==='me'&&v.sampled));
  assert.ok(await page.evaluate(()=>G.Moto.state.me.eng));
  await page.waitForFunction(()=>G.Moto.state.phase==='go');
  await page.keyboard.down('ArrowRight');await page.waitForTimeout(700);await page.keyboard.up('ArrowRight');
  assert.ok(await page.evaluate(()=>G.Moto.state.me.rpm>1600));
  await page.evaluate(()=>{G.mode='home';});await page.waitForTimeout(400);assert.deepEqual(await page.evaluate(()=>MotoSound.state()),[]);
  // ESCUCHAR por botón real; la preescucha no se corta por el silencio general del menú.
  await page.evaluate(()=>{G.mode='motoTaller';});await page.waitForTimeout(250);
  const box=await page.locator('#game').boundingBox();await page.mouse.click(box.x+68*box.width/640,box.y+116*box.height/360);
  await page.waitForFunction(()=>MotoSound.state().some(v=>v.id==='rev'&&v.sampled));
  await page.waitForTimeout(900);assert.ok(await page.evaluate(()=>MotoSound.state().some(v=>v.id==='rev')));
  await page.waitForFunction(()=>MotoSound.state().length===0,null,{timeout:10000});
  // La deportiva recibe su familia por la moto real seleccionada, también en carrera.
  await page.evaluate(()=>{const d=Motos.data();d.own.sport300={up:{},col:0};d.cur='sport300';Motos.start('arr',{rival:0});});
  await page.waitForFunction(()=>MotoSound.state().some(v=>v.id==='me'&&v.profile==='twin4t'&&v.sampled&&v.layers===2));
  await page.waitForFunction(()=>G.Moto.state.phase==='go');await page.keyboard.down('ArrowRight');await page.waitForTimeout(500);await page.keyboard.up('ArrowRight');
  assert.ok(await page.evaluate(()=>G.Moto.state.me.rpm>1600));
  await page.evaluate(()=>{G.mode='home';});await page.waitForTimeout(400);assert.deepEqual(await page.evaluate(()=>MotoSound.state()),[]);
  assert.deepEqual(errors,[]);
});
