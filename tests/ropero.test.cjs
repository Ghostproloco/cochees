// v2.0 · ROPERO: lo comprado es tuyo para siempre en todas las motos, probar es gratis y las 72 cosas se pueden ganar.
const test=require('node:test'),assert=require('node:assert/strict'),{taller}=require('./pilotos.cjs');
for(const partida of ['nueva','media','llena']) test('partida '+partida+': nada se pierde y todo lo puesto pasa a ser tuyo',{timeout:60000},async()=>{
  const T=await taller({partida}),V=require('./navegador.cjs').partida(partida);
  try{
    const o=await T.p.evaluate(()=>{const d=G.save.moto,S=JSON.stringify;const a=S([d.own,d.rop.t]);Motos.sanitize(G.save);Motos.sanitize(G.save);return {igual:a===S([d.own,d.rop.t]),own:d.own,t:d.rop.t,money:G.save.money,gems:G.save.gems,total:G.Ropero.total(),z:G.Ropero.ZITEMS.length};});
    assert.ok(o.igual);assert.equal(o.z,136);assert.ok(o.total>160);assert.ok(o.money>=V.money);assert.ok(o.gems>=V.gems);
    for(const id in V.moto.own){assert.ok(o.own[id],id);const s=V.moto.own[id].st||{};for(const k in s)assert.deepEqual(o.own[id].st[k],s[k],id+'.'+k);for(const v of s.vins||[])assert.ok(o.t['vinilo:'+v]);if(s.vinilo)assert.ok(o.t['vinilo:'+s.vinilo]);if(s.c1)assert.ok(o.t['col:'+s.c1]);if(s.rueda>10)assert.ok(o.t['rueda:'+s.rueda]);}
    assert.deepEqual(T.errores,[]);
  }finally{await T.cerrar();}
});
test('se paga una vez, vale en todas; probar no cobra ni guarda; lo ganado no se compra',{timeout:60000},async()=>{
  const T=await taller({partida:'media'});
  try{
    const o=await T.p.evaluate(async()=>{const R=G.Ropero,d=Motos.data(),esp=()=>new Promise(k=>setTimeout(k,90)),toca=t=>{const b=G.ui.find(b=>b.label&&t.test(b.label));if(!b)throw new Error('no hay '+t);b.go();};G.toast=()=>{};G.save.guia=Object.assign(G.save.guia||{},{});G.Guia.regalo=()=>false;const pinta=()=>{G.ui=[];R.pantalla();},r={};
      const it=R.tienda().find(i=>i.id==='fin:perla'),ids=Object.keys(d.own);G.save.money=2000;R.abre('moto','pin');pinta();const antes=JSON.stringify(d.own[d.cur].st);
      R.ui.pr=it;pinta();r.probar=[G.save.money,JSON.stringify(d.own[d.cur].st)===antes,!!d.rop.t['fin:perla']];
      const n=G.ui.length;let com=null;const B=G.button;G.button=(...a)=>{if(/^COMPRAR/.test(a[4]))com=a;return B(...a)};pinta();G.button=B;com[6]();r.compra=[G.save.money,d.own[d.cur].st.fin,!!d.rop.t['fin:perla']];
      d.cur=ids.find(i=>i!==d.cur);r.otra=[R.precio('fin','perla',500),R.tengo('fin:perla')];
      r.ganado=R.ZITEMS.filter(i=>!i.t).every(i=>i.q&&i.n&&i.m>0&&!i.p);G.save.money=0;const q=R.ZITEMS.find(i=>i.v==='tigre');R.ui.pr=q;com=null;G.button=(...a)=>{if(/^COMPRAR/.test(a[4]))com=a;return B(...a)};pinta();G.button=B;r.sinCompra=!com;
      R.pon(d.own[d.cur],'fin','tigre',1);Motos.sanitize(G.save);r.trampa=!d.own[d.cur].st.z;return r;});
    assert.deepEqual(o.probar,[2000,true,false]);assert.deepEqual(o.compra,[1500,'perla',true]);assert.deepEqual(o.otra,[0,true]);assert.ok(o.ganado&&o.sinCompra&&o.trampa);assert.deepEqual(T.errores,[]);
  }finally{await T.cerrar();}
});
test('las 72 cosas se ganan con lo que dicen, y las cuentas suben jugando',{timeout:90000},async()=>{
  const T=await taller({partida:'nueva'});
  try{
    const o=await T.p.evaluate(()=>{const R=G.Ropero,d=G.save.moto,r={};G.toast=()=>{};
      const calles=new Set();for(const L of [Motos.RIVALES,Motos.BANDAS,Motos.CALLES])for(const q of L||[])if(q.scene)calles.add(q.scene);r.sinCalle=R.ZITEMS.filter(i=>i.c.startsWith('e_')&&!calles.has(i.c.slice(2))).map(i=>i.c+' de '+[...calles]);
      PILOTO.corre({moto:'zip',modo:'arr',opt:{rival:0},piloto:'bueno',semilla:3});G.Moto.update(1/60);r.n=JSON.parse(JSON.stringify(G.save.moto.rop.n));r.saludo=R.tengo('z:gesto:saludo');
      const m=G.save.moto;m.liga=16;m.banda=6;m.jobs=3;m.jef={};for(const j of G.Jefes.IDS)m.jef[j]={g:1,p:0};m.elim={w:1};m.copas={x:1};m.best=Object.assign(m.best,{cab:300,tot:5000,placa:10,salt:{a:{fin:1,med:1},b:{fin:1,med:1},c:{fin:1,med:1},d:{fin:1,med:1},e:{fin:1,med:1}},crono:{a:{med:3},b:{med:3},c:{med:3}}});m.pen={v:99,f:9};if(R.revisa)R.revisa();m.rop.n.sc={};for(let i=0;i<10;i++)m.rop.n.sc['c'+i]=1;
      for(const i of R.ZITEMS)if(!i.t)R.ev(i.c,i.m);r.faltan=R.ZITEMS.filter(i=>!i.t&&!R.tengo(i.id)).map(i=>i.id);return r;});
    assert.deepEqual(o.sinCalle,[]);assert.equal(o.n.carr,1);assert.ok(o.n.az>0);assert.ok(o.saludo);assert.deepEqual(o.faltan,[]);assert.deepEqual(T.errores,[]);
  }finally{await T.cerrar();}
});
test('?ropero=0 devuelve la pestaña ESTILO y no estropea la partida',{timeout:60000},async()=>{
  const T=await taller({partida:'llena',query:'?ropero=0'});
  try{const o=await T.p.evaluate(()=>{G.screens.motoTaller.ui=Object.assign(G.screens.motoTaller.ui||{},{tab:'estilo'});G.mode='motoTaller';G.ui=[];G.screens.motoTaller();return [G.mode,!!G.screens.ropero,G.ui.length>10];});assert.deepEqual(o,['motoTaller',false,true]);assert.deepEqual(T.errores,[]);}finally{await T.cerrar();}
});
