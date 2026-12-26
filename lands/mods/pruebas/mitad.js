// cuánto cuestan la arena y el mar en Liviano. node mitad.js antes|ahora [cel]   (antes: el playa.js de VIEJO)
const B=require('./base'),fs=require('fs');const [,,V,cel]=process.argv;(async()=>{const P=V=='antes'?8191:8192;await B.server(P);const b=await B.abrir();const p=await B.pagina(b,{port:P,...(cel?{cel:{width:844,height:390}}:{})});
if(V=='antes')await p.route('**/mundo/playa.js*',r=>r.fulfill({contentType:'text/javascript',body:fs.readFileSync('/tmp/playa-viejo.js','utf8')}));
await p.ir();await p.boton('Nueva partida');await p.waitForTimeout(500);await p.boton('Empezar');await p.waitForTimeout(3000);await p.evaluate(()=>MOTOR.cambiar('gra',0));await p.waitForTimeout(2000);
for(const [n,s,pit,h,al] of [['orilla',4,-.12,17,0],['agua',-14,-.12,12,0],['arena',30,-.35,12,0],['mar',10,-.02,9,0],['noche',8,-.1,23,0],['campo',130,-.05,15,0],['alto',20,-.35,15,14]]){
const info=await p.evaluate(([s,pit,h,al])=>{setHour(h);const c=CONSTRUIR.muebles().find(m=>m.mueble==='progresion:carpa'),j=JUG[0],[mx,mz]=AGUA.haciaElMar(c.x,c.z);
 let x=c.x,z=c.z,k=0;while(k++<400&&!(AGUA.hondo?AGUA.hondo(x,z)>0.05:AGUA.costa(x,z)>0)){x+=mx;z+=mz}
 x-=mx*s;z-=mz*s;j.P.x=x-j.WR.x;j.P.z=z-j.WR.z;j.P.y=Math.max(0,j.P.y);j.P.yaw=Math.atan2(mx,-mz)+.35;j.P.pitch=pit;j.CAM.fp=true;window.AL=al;if(!window.ALP){window.ALP=1;MOTOR.vista(c=>{if(AL){c.lejos=.05;c.mover=[0,AL,0]}})}return [k,bw,bh]},[s,pit,h,al]);
await p.waitForTimeout(4000);
console.log(V,n,JSON.stringify(info),await p.evaluate(()=>{const px=new Uint8Array(4),m=['playa arena','playa mar'].map(n=>MOTOR.pases.find(q=>q.nombre===n));const una=()=>{const t=performance.now();draw(performance.now());gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);return performance.now()-t};const med=()=>{const l=Array.from({length:15},una).sort((a,b)=>a-b);return l[7]};const c=med(),r=[c];for(const q of m){const f=q.fn;q.fn=()=>{};r.push(c-med());q.fn=f}return 'cuadro '+r[0].toFixed(0)+' arena '+r[1].toFixed(1)+' mar '+r[2].toFixed(1)+' err '+gl.getError()}));await p.screenshot({path:'/tmp/mi-'+V+'-'+n+'.png'})}
console.log(p.E.slice(0,4));await b.close();process.exit()})().catch(e=>{console.log(e);process.exit(1)})
