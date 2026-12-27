// cosas para encontrar y el cartel de vender. node hallar.js
const B=require('./basev');(async()=>{const P=8250+Math.floor(Math.random()*400);await B.server(P);const b=await B.abrir();const p=await B.pagina(b,{port:P});await p.setViewportSize({width:1000,height:600});await p.ir();await p.boton('Nueva partida');await p.waitForTimeout(500);await p.boton('Empezar');await p.waitForTimeout(6000);
await p.evaluate(()=>{setHour(9.5);PESCA.taller().cambiarManos(JUG[0],[0,0])});
const L=()=>p.evaluate(()=>{const j=JUG[0],X=j.P.x+j.WR.x,Z=j.P.z+j.WR.z;return CONSTRUIR.muebles().filter(m=>/hallado/.test(m.mueble)).map(m=>({k:m.clave,s:TALAR.cuenta.tro[m.clave],x:m.x,y:m.y,z:m.z,d:Math.round(Math.hypot(m.x-X,m.z-Z)),piso:+(m.y-AGUA.piso(m.x,m.z)).toFixed(2),costa:+AGUA.costa(m.x,m.z).toFixed(1)}))});
const l=await L();console.log(l.length);l.sort((a,b)=>a.d-b.d).forEach(m=>console.log(m.s,m.d+'m','alto',m.y.toFixed(1),'dif',m.piso,'costa',m.costa));
const hecho={};let n=0;
for(const m of l){if(hecho[m.s])continue;hecho[m.s]=1;await p.mirar(m.x,.05,m.z,m.x-.75,m.z+.1);await p.waitForTimeout(m.d>150?6000:2500);await p.screenshot({path:`/tmp/h_${m.s}.png`});console.log(m.s,'|',await p.us())}
// juntar tres de la playa y venderlas
const pl=l.filter(m=>'KEDOT'.includes(m.s)).slice(0,3);
for(const m of pl){await p.mirar(m.x,.05,m.z,m.x-.75,m.z);await p.waitForTimeout(3000);console.log(await p.E1());await p.waitForTimeout(700)}
const bau=()=>p.evaluate(()=>{const m=CONSTRUIR.muebles().find(m=>/:baul/.test(m.mueble)),j=JUG[0];const x=m.x+1.6*Math.sin(m.giro),z=m.z+1.6*Math.cos(m.giro);j.P.x=x-j.WR.x;j.P.z=z-j.WR.z;j.P.yaw=Math.atan2(m.x-x,z-m.z);j.P.pitch=-.5;j.CAM.fp=true;j.CAM.c=0});
await bau();await p.waitForTimeout(2500);await p.screenshot({path:'/tmp/h_vender.png'});console.log('BAUL',await p.E1());await p.waitForTimeout(900);
// pescados: uno suelto y un balde
await p.evaluate(()=>{const T=PESCA.taller();T.cambiarManos(JUG[0],[0,['pez','',['lubina',2,-.5,.5,2,0,0,0,1]]])});await p.waitForTimeout(1200);console.log('PEZ',await p.us());await p.E1();await p.waitForTimeout(900);
await p.evaluate(()=>{const T=PESCA.taller();PESCA.poner('zz9',[['lubina',2],['corvina',3],['pejerrey',.4]]);T.cambiarManos(JUG[0],[0,['balde','zz9']])});await p.waitForTimeout(1200);console.log('BALDE',await p.us());await p.screenshot({path:'/tmp/h_balde.png'});await p.E1();await p.waitForTimeout(900);
console.log('balde vacio →',await p.us());await p.E1();await p.waitForTimeout(900);await p.screenshot({path:'/tmp/h_ventana.png'});await p.keyboard.press('Escape');await p.waitForTimeout(500);
console.log('CUENTA',await p.evaluate(()=>JSON.stringify([Object.values(TALAR.cuenta.tro).filter(s=>s.length>1),TALAR.cuenta.gana])));
await p.evaluate(()=>setHour(11.97));for(let i=0;i<40;i++){await p.waitForTimeout(2500);if(await p.evaluate(()=>TALAR.cuenta.gana>0))break}
console.log('vendido',await p.evaluate(()=>JSON.stringify([TALAR.cuenta.gana,TALAR.cuenta.ventas])));console.log('errores',p.E.slice(0,4));process.exit()})().catch(e=>{console.log(String(e).slice(0,700));process.exit()})
