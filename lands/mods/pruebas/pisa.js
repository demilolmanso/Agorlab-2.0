// que las pisadas y las estelas se vean igual que antes: caminar, nadar y sacar fotos. RAIZ=… node pisa.js tag
const B=require('./base');const tag=process.argv[2];(async()=>{const P=8300+Math.floor(Math.random()*400);await B.server(P);const b=await B.abrir();const p=await B.pagina(b,{port:P});await p.ir();await p.boton('Nueva partida');await p.waitForTimeout(500);await p.boton('Empezar');await p.waitForTimeout(3500);await p.evaluate(()=>MOTOR.cambiar('gra',2));
await p.evaluate(()=>{setHour(11);window.MM=null;MOTOR.mandos.push({orden:99,fn:(i,o)=>{if(!i&&MM){o.f=MM[0];o.s=MM[1]}}});const c=CONSTRUIR.muebles().find(m=>m.mueble==='progresion:carpa');let x=c.x;while(AGUA.costa(x,c.z)<0)x++;window.X=x;window.Z=c.z;
window.IR=(s,yaw,pit)=>{const j=JUG[0];j.P.x=X-s-j.WR.x;j.P.z=Z-j.WR.z;j.P.yaw=yaw;j.P.pitch=pit;j.CAM.fp=true};MOTOR.vista(c=>{if(window.AL){c.lejos=.05;c.mover=[0,AL,0]}})});
const f=async n=>p.screenshot({path:'/tmp/pi-'+tag+'-'+n+'.png'});const W=ms=>p.waitForTimeout(ms);
await p.evaluate(()=>{IR(13,Math.PI,-.1);MM=[1,0]});await W(16000);await p.evaluate(()=>{MM=null;JUG[0].P.yaw=0;JUG[0].P.pitch=-.5;AL=1.5});await W(1500);await f(1);
await p.evaluate(()=>{AL=0;IR(20,Math.PI/2,-.1);MM=[1,0]});await W(16000);await p.evaluate(()=>{MM=null;JUG[0].P.yaw=-Math.PI/2;JUG[0].P.pitch=-.5;AL=2});await W(1500);await f(2);
await p.evaluate(()=>{AL=0;IR(-24,Math.PI,0);MM=[1,0]});await W(9000);await p.evaluate(()=>{JUG[0].P.pitch=-.05;AL=7});await p.evaluate(()=>{MM=null;JUG[0].P.yaw=0;JUG[0].P.pitch=-.6});await W(600);await f(3);
await p.evaluate(()=>AGUA.chapuzon(JUG[0].P.x+JUG[0].WR.x,JUG[0].P.z+JUG[0].WR.z-6,.8));await W(2500);await f(4);await W(5000);await f(5);
console.log(tag,await p.evaluate(()=>gl.getError()),p.E.slice(0,3));await b.close();process.exit()})().catch(e=>{console.log(String(e).slice(0,400));process.exit()})
