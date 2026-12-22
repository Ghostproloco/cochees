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
  const S=await T.corre(L),de=q=>S.filter((_,i)=>L[i].q===q);
  de('gasOro').forEach((r,i)=>assert.ok(!(r.med>=3),'solo GAS saca oro: '+JSON.stringify(L.filter(o=>o.q==='gasOro')[i])));
  for(const tr of [0,1,2])assert.ok(de('oro'+tr).some(r=>r.med>=3),'el oro del recorrido '+tr+' se puede sacar');
  de('primera').forEach(r=>{assert.equal(r.caidas,0);assert.equal(r.why,'fin');});
  de('loco').forEach(r=>assert.ok((r.money||0)<=200,'caerse sin parar paga '+r.money));
  const sv=de('sv').map(r=>r.arriba).sort((a,b)=>a-b);assert.ok(sv[0]>12&&sv[sv.length>>1]>25,'supervivencia dura lo que aguantas: '+sv);
  de('dist').forEach(r=>assert.ok(r.money>600&&r.best>300,JSON.stringify(r)));de('prec').forEach(r=>assert.ok(r.up>=6&&r.dn>=1&&r.pts>1200,JSON.stringify(r)));
  if(process.env.MIDE)console.log(L.map((o,i)=>[o.q,o.moto,JSON.stringify(o.opt),S[i].t,S[i].med,S[i].money,S[i].caidas,S[i].arriba].join(' ')).join('\n'));
  assert.deepEqual(T.errores,[]);
 }finally{await T.cerrar()}
});
