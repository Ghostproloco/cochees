// v2.0 · Las reglas, medidas con los dos pilotos: solo GAS no gana medallas de oro ni se cae en la primera carrera,
// las buenas manos sí llegan, y caerse sin parar no paga.
const test=require('node:test'),assert=require('node:assert/strict'),{taller}=require('./pilotos.cjs'),R=require('../js/reglas.js');
test('medallas del contrarreloj: tiempo y limpias',()=>{
 for(const id in R.CRONO)for(let c=0;c<3;c++){const L=R.tiempos(id,c);assert.ok(L[0]>L[1]&&L[1]>L[2]&&L[2]>L[3],id);if(c)assert.ok(L[2]<R.tiempos(id,c-1)[2],'más clase, más exigente');}
 const L=[30,26,24,18];assert.equal(R.medalla(17,4,4,L),4);assert.equal(R.medalla(17,3,4,L),3);assert.equal(R.medalla(17,2,4,L),2);assert.equal(R.medalla(25,4,4,L),2);assert.equal(R.medalla(31,4,4,L),0);
});
test('los pilotos: torpe, loco y bueno',{timeout:110000},async()=>{
 const T=await taller();
 try{
  const FULL={escape:3,carbu:3,vari:3,gomas:3,cilindro:2,encendido:1},L=[],pon=o=>L.push(o);
  const ini=['zip','rodada','smrodada'];
  // solo GAS: ni un oro en contrarreloj ni en saltos, con motos de serie y a tope, de las tres clases
  for(const m of [...ini,'gpr','pulga','pistera','naked400'])for(const up of [{},FULL]){for(const tr of [0,1,2])pon({q:'gasOro',moto:m,up,modo:'crono',opt:{tr},piloto:'gas'});for(const circ of [0,1,2,3])pon({q:'gasOro',moto:m,up,modo:'salto',opt:{circ},piloto:'gas'});}
  // buenas manos: oro a tiro en los tres recorridos con la moto inicial algo mejorada
  for(const tr of [0,1,2])for(let s=1;s<=6;s++)pon({q:'oro'+tr,moto:'zip',up:{escape:1,carbu:1,vari:1},modo:'crono',opt:{tr},piloto:'bueno',semilla:s});
  // primera carrera: solo GAS con cada moto inicial, partida nueva (con marchas, la ayuda va puesta)
  for(const m of ini)for(const s of [1,2,3])pon({q:'primera',moto:m,modo:'arr',opt:{rival:0},piloto:'gas',semilla:s,novato:1});
  for(const m of ini){for(const v of ['dist','prec','lento','superv'])pon({q:'loco',moto:m,modo:'cab',opt:{v},piloto:'loco'});for(let s=1;s<=4;s++)pon({q:'sv',moto:m,modo:'cab',opt:{v:'superv'},piloto:'bueno',semilla:s,max:300});
   pon({q:'dist',moto:m,modo:'cab',opt:{v:'dist'},piloto:'bueno'});pon({q:'prec',moto:m,modo:'cab',opt:{v:'prec'},piloto:'bueno'});}
  // rivales: con su misma moto, unas buenas manos ganan más de la mitad y el que solo da GAS casi nunca; siempre se ve al rival y hay algo que hacer
  const RV=[['neos',{},1],['jogrr',{escape:1,carbu:1},3],['speedfight',{escape:2,carbu:1,vari:1},4],['aerox',{escape:2,carbu:2,vari:2},5]];
  for(const [m,up,i] of RV)for(let s=1;s<=10;s++)for(const p of ['gas','bueno'])pon({q:'rv'+p,moto:m,up,modo:'arr',opt:{rival:i},piloto:p,semilla:s*7+i});
  const S=await T.corre(L),de=q=>S.filter((_,i)=>L[i].q===q);
  de('gasOro').forEach((r,i)=>assert.ok(!(r.med>=3),'solo GAS saca oro: '+JSON.stringify(L.filter(o=>o.q==='gasOro')[i])));
  for(const tr of [0,1,2])assert.ok(de('oro'+tr).some(r=>r.med>=3),'el oro del recorrido '+tr+' se puede sacar');
  de('primera').forEach(r=>{assert.equal(r.caidas,0);assert.equal(r.why,'fin');});
  de('loco').forEach(r=>assert.ok((r.money||0)<=200,'caerse sin parar paga '+r.money));
  const sv=de('sv').map(r=>r.arriba).sort((a,b)=>a-b);assert.ok(sv[0]>12&&sv[sv.length>>1]>25,'supervivencia dura lo que aguantas: '+sv);
  de('dist').forEach(r=>assert.ok(r.money>600&&r.best>300,JSON.stringify(r)));de('prec').forEach(r=>assert.ok(r.up>=6&&r.dn>=1&&r.pts>1200,JSON.stringify(r)));
  const pct=q=>de(q).filter(r=>r.win).length/de(q).length;assert.ok(pct('rvbueno')>=0.6,'buenas manos ganan '+pct('rvbueno'));assert.ok(pct('rvgas')<=0.25,'solo GAS gana '+pct('rvgas'));
  const ritmo=de('rvbueno').map(r=>r.me/r.dec).sort((a,b)=>a-b);assert.ok(ritmo[ritmo.length>>1]<=3,'una decisión cada '+ritmo[ritmo.length>>1]+' s');
  if(process.env.MIDE)console.log(L.map((o,i)=>[o.q,o.moto,JSON.stringify(o.opt),S[i].t,S[i].med,S[i].money,S[i].caidas,S[i].arriba].join(' ')).join('\n'));
  assert.deepEqual(T.errores,[]);
 }finally{await T.cerrar()}
});

test('la primera lección: se acaba en menos de 15 s, sin caerse, y no vuelve a salir',{timeout:60000},async()=>{
  const T=await taller();
  try{
    const out=await T.p.evaluate(()=>['zip','rodada','smrodada'].map(m=>{
      const d=Motos.data();d.own={[m]:{up:{},col:0}};d.cur=m;G.save.tut={};G.save.stats.races=0;Motos.start('arr',{rival:0});
      const I=G.Moto.input,ini=G.Moto.state.mode;let t=0,f=-1,ph=0,caidas=0;
      while(G.Moto.state.mode==='lec'&&t<40){const r=G.Moto.state,L=r.lec;caidas=Math.max(caidas,r.crashes||0);if(L&&L.f!==f){f=L.f;ph=t;}I.gas=1;I.down=L&&(L.f===3||L.f===2&&t-ph>1)?1:0;G.Moto.update(1/60);t+=1/60;}
      I.down=I.gas=0;const luego=G.Moto.state.mode;Motos.start('arr',{rival:0});return {m,ini,t,caidas,luego,otra:G.Moto.state.mode};}));
    for(const o of out){assert.equal(o.ini,'lec',o.m);assert.ok(o.t<15,o.m+' '+o.t);assert.equal(o.caidas,0,o.m);assert.equal(o.luego,'arr');assert.equal(o.otra,'arr');}
    assert.deepEqual(T.errores,[]);
  }finally{await T.cerrar();}
});
