// las cosas para encontrar de a dos: Beto (invitado) junta, vende y Ana ve lo mismo. node hallados.js
const B=require('./basev');const {PeerServer}=require('/home/claude/peer/node_modules/peer');
(async()=>{PeerServer({port:9896,path:'/',host:'127.0.0.1'});const P=8300+Math.floor(Math.random()*400);await B.server(P);const b=await B.abrir();
const A=await B.pagina(b,{port:P,peer:9896,nom:'Ana'});await A.ir();await A.boton('Nueva partida');await A.waitForTimeout(400);await A.boton('Empezar');await A.waitForTimeout(6000);await A.evaluate(()=>{setHour(9);crear()});await A.waitForFunction(()=>NET.cod);const cod=await A.evaluate(()=>NET.cod);
const C=await B.pagina(b,{port:P,peer:9896,nom:'Beto',cel:{width:844,height:390}});await C.goto('http://127.0.0.1:'+P+'/lands/#'+cod);await C.waitForFunction(()=>typeof NET!=='undefined'&&NET.on&&JUG.length>1&&window.TALAR,null,{timeout:60000});await C.waitForTimeout(5000);
const est=p=>p.evaluate(()=>JSON.stringify([CONSTRUIR.muebles().filter(m=>/hallado/.test(m.mueble)).length,CONSTRUIR.muebles().filter(m=>/hallado/.test(m.mueble)).map(m=>m.clave+TALAR.cuenta.tro[m.clave]).sort().join().length]));
console.log('Ana',await est(A),'Beto',await est(C));
await C.evaluate(()=>PESCA.taller().cambiarManos(JUG[0],[0,0]));
const l=await C.evaluate(()=>CONSTRUIR.muebles().filter(m=>/hallado/.test(m.mueble)&&AGUA.costa(m.x,m.z)>-15).slice(0,2).map(m=>[m.x,m.z,TALAR.cuenta.tro[m.clave]]));
for(const [x,z,s] of l){await C.evaluate(([x,z])=>{const j=JUG[0];j.P.x=x-.75-j.WR.x;j.P.z=z-j.WR.z;j.P.yaw=Math.PI/2;j.P.pitch=-1.1;j.CAM.fp=true;j.CAM.c=0},[x,z]);await C.waitForTimeout(4000);console.log(s,await C.us());await C.evaluate(()=>document.getElementById('coUsa').click());await C.waitForTimeout(1500)}
console.log('Ana',await est(A),'Beto',await est(C),'manos',await C.evaluate(()=>JSON.stringify(PESCA.taller().MANOS?.get(JUG[0])||0)));
await C.evaluate(()=>{const m=CONSTRUIR.muebles().find(m=>/:baul/.test(m.mueble)),j=JUG[0];const x=m.x+1.6*Math.sin(m.giro),z=m.z+1.6*Math.cos(m.giro);j.P.x=x-j.WR.x;j.P.z=z-j.WR.z;j.P.yaw=Math.atan2(m.x-x,z-m.z);j.P.pitch=-.5});
await A.evaluate(()=>{const m=CONSTRUIR.muebles().find(m=>/:baul/.test(m.mueble)),j=JUG[0];j.P.x=m.x+3-j.WR.x;j.P.z=m.z+2.6-j.WR.z;j.P.yaw=Math.atan2(-2.2,1.3);j.P.pitch=-.2;j.CAM.fp=true;j.CAM.c=0});await A.waitForTimeout(3500);console.log(await C.us());await C.screenshot({path:'/tmp/hd-c.png'});await A.screenshot({path:'/tmp/hd-a.png'});
await C.evaluate(()=>document.getElementById('coUsa').click());await A.waitForTimeout(2000);console.log('Ana',await est(A),'Beto',await est(C));console.log(await A.evaluate(()=>JSON.stringify(Object.values(TALAR.cuenta.tro).filter(s=>s.length>1))));
await A.screenshot({path:'/tmp/hd-a2.png'});console.log(A.E.slice(0,3),C.E.slice(0,3));process.exit()})().catch(e=>{console.log(String(e).slice(0,700));process.exit()})
