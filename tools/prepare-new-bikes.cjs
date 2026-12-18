// Empaqueta dibujos originales transparentes a escala 260 px/m y crea máscaras de tuneo.
// Uso: node tools/prepare-new-bikes.cjs <carpeta de originales>
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),crypto=require('node:crypto'),sharp=require('sharp');
const src=process.argv[2];if(!src)throw Error('Falta carpeta de originales');
const root=path.resolve(__dirname,'..'),cfg={
 brisa:{file:'exec-afc892be-2576-4256-afeb-d94649c2f10b.png',r:[260,817],f:[1329,817],wb:1.26,rr:.235,rf:.235,wr:1,wf:1,seat:[520,300],grip:[959,200],foot:[830,720],plate:[80,505,60,590],main:['105,530 285,420 750,421 630,700 200,690','1020,220 1190,230 1230,450 1150,600 1055,770 990,760','1240,495 1490,585 1450,620 1240,580'],second:['425,707 995,685 1005,735 425,765']},
 pulga:{file:'exec-d2f2d681-0888-4cac-bec1-589713fbe6af.png',r:[244,770],f:[1494,770],wb:1.21,rr:.265,rf:.285,wr:7,wf:6,seat:[640,275],grip:[1090,70],foot:[810,787],plate:[112,243,92,305],main:['115,235 340,225 440,290 520,320 640,492 480,520 325,330','780,315 1020,230 1250,302 1260,375 1100,420 1000,378','1330,334 1560,330 1690,445 1580,422 1400,375'],second:['1290,150 1340,145 1390,295 1360,315']},
 fenix:{file:'exec-57c28823-31f5-4e93-88d6-7d6fd81af5d0.png',r:[222,746],f:[1603,746],wb:1.40,rr:.30,rf:.30,wr:4,wf:4,seat:[690,282],grip:[1220,85],foot:[900,780],plate:[100,185,72,270],main:['830,240 1000,172 1170,180 1310,250 1250,336 1000,375 810,360','108,175 220,172 375,340 260,333','1460,425 1610,430 1715,470 1600,480 1500,535'],second:['486,378 804,389 771,470 693,500 540,440']}
};
(async()=>{
const metaFile=path.join(root,'js/motometa.js');let js=fs.readFileSync(metaFile,'utf8');const box={window:{}};vm.runInNewContext(js,box);
const M=box.window.MOTOMETA,P=box.window.MOTOPILOTO,plates={};const log=[];
for(const [id,q] of Object.entries(cfg)){
 const raw=fs.readFileSync(path.join(src,q.file)),im=await sharp(raw).metadata();const k=q.wb*260/(q.f[0]-q.r[0]);
 const w=Math.round(im.width*k),bodyH=Math.round(im.height*k),ground=Math.max(q.r[1]*k+q.rr*260,q.f[1]*k+q.rf*260),h=Math.max(bodyH,Math.ceil(ground)+2);
 const resize=sharp(raw).resize(w,bodyH).extend({bottom:h-bodyH,top:0,left:0,right:0,background:{r:0,g:0,b:0,alpha:0}});
 await resize.png({palette:true,colours:256,dither:0}).toFile(path.join(root,'assets/motos',id+'.png'));
 const svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+im.width+'" height="'+im.height+'">'+q.main.map(p=>'<polygon points="'+p+'" fill="#ff0000"/>').join('')+q.second.map(p=>'<polygon points="'+p+'" fill="#00ff00"/>').join('')+'</svg>';
 await sharp(Buffer.from(svg)).resize(w,bodyH).extend({bottom:h-bodyH,top:0,left:0,right:0,background:{r:0,g:0,b:0,alpha:0}}).png().toFile(path.join(root,'assets/motos',id+'_m.png'));
 const xy=p=>p.map(x=>Math.round(x*k*10)/10);
 M[id]={w,h,g:ground,r:[...xy(q.r),q.rr*260],f:[...xy(q.f),q.rf*260],wr:q.wr,wf:q.wf,et:id==='brisa'?'s':'m',e:null};
 P.motos[id]={seat:xy(q.seat),foot:xy(q.foot),grip:xy(q.grip),p:0};
 const pl=q.plate.map(v=>Math.round(v*k));pl.push(+Math.atan2(ground-pl[3],M[id].r[0]-pl[2]).toFixed(3));plates[id]=pl;
 log.push({id,source:q.file,sourceSha256:crypto.createHash('sha256').update(raw).digest('hex'),width:w,height:h,wheelbase:q.wb,generation:require('./new-bike-prompts.json')[id],origin:'Original generado para Zona Azul con image_gen; sin logos. Empaquetado y máscara por polígonos medidos.',anchors:q});
}
js=js.replace(/^window.MOTOMETA = .*;$/m,'window.MOTOMETA = '+JSON.stringify(M)+';').replace(/^window.MOTOPILOTO = .*;$/m,'window.MOTOPILOTO = '+JSON.stringify(P)+';');fs.writeFileSync(metaFile,js);
const file=path.join(root,'js/motos.js');let moto=fs.readFileSync(file,'utf8');const match=moto.match(/const PLACA = (\{[^\n]+?\});/);const old=JSON.parse(match[1]);Object.assign(old,plates);moto=moto.replace(match[0],'const PLACA = '+JSON.stringify(old)+';');fs.writeFileSync(file,moto);
fs.writeFileSync(path.join(root,'assets/motos/originales-v118.json'),JSON.stringify(log,null,2)+'\n');console.log(log.map(x=>({id:x.id,width:x.width,height:x.height})));
})().catch(e=>{console.error(e);process.exitCode=1;});
