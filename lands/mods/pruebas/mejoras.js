// paneles y mini molino: se compran, llegan en caja, se ponen en el barco, cargan (jugando y durmiendo), se sacan y quedan guardados
const B=require('./base.js'),fs=require('fs');const r=fs.readFileSync;const cel=process.argv[2]==='cel'?{width:844,height:390}:null;
fs.readFileSync=(f,...a)=>{if(!/progresion\.landsmod$/.test(String(f)))return r(f,...a);let t=r(f,'utf8');t=t.replace('function viajesDormido(','window.__D={c:CUENTA,pedir,get B(){return BARCOS},get E(){return ESTOY}};function viajesDormido(');return a[0]?t:Buffer.from(t)};
(async()=>{const P=cel?8152:8151;await B.server(P);const b=await B.abrir();const p=await B.pagina(b,{port:P,cel});const W=ms=>p.waitForTimeout(ms);const foto=n=>p.screenshot({path:'/tmp/m'+n+'.png'});
await p.ir();console.log((await p.fallas()).filter(q=>q[2]!=='ok'));await p.boton('Nueva partida');await W(800);await p.boton('Empezar');await W(3500);
await p.evaluate(()=>{__D.c.cred=9999;PANELES.tienda.abrir()});await W(4500);console.log('tienda',await p.evaluate(()=>[...document.querySelectorAll('#tiL button')].map(b=>b.textContent).filter(t=>/barco|Mini/i.test(t))));await foto(1);
await p.evaluate(()=>{[...document.querySelectorAll('#tiL button')].find(b=>/Mini/.test(b.textContent)).click()});await W(900);await foto(2);
await p.evaluate(()=>{MOTOR.menu(true);__D.c.pide.push('progresion:barco','progresion:panelbarco')});
const cama=()=>p.evaluate(()=>{const c=CONSTRUIR.muebles().find(m=>m.mueble==='progresion:carpa'),j=JUG[0];const s=Math.sin(c.giro),k=Math.cos(c.giro);const x=c.x+2.6*s,z=c.z+2.6*k;j.P.x=x-j.WR.x;j.P.z=z-j.WR.z;j.P.yaw=Math.atan2(c.x-x,z-c.z);j.P.pitch=-.2;j.CAM.fp=true;j.AC.cro=false});
await p.evaluate(()=>setHour(21));await cama();await W(1500);console.log('dormir:',await p.E1());await W(8000);
// abrir la caja
await p.evaluate(()=>{const m=CONSTRUIR.muebles().find(m=>m.mueble==='progresion:caja'),j=JUG[0];j.P.x=m.x-j.WR.x;j.P.z=m.z-1.25-j.WR.z;j.P.yaw=Math.PI;j.P.pitch=-.85;j.CAM.fp=true});await W(1500);console.log('caja:',await p.E1());await W(700);console.log(await p.evaluate(()=>JSON.stringify(PESCA.taller().MANOS.get(JUG[0]))));await p.evaluate(()=>{JUG[0].P.pitch=-.1});await W(700);await foto(3);
await p.evaluate(()=>{JUG[0].P.pitch=-.95});await W(1200);await p.evaluate(()=>{const e=c=>dispatchEvent(new KeyboardEvent(c,{code:'KeyE'}));e('keydown');e('keyup')});await W(1200);await foto(4);console.log('en el piso',await p.evaluate(()=>CONSTRUIR.muebles().filter(m=>/panelb/.test(m.mueble)).length),'agarrar',await p.E1());
const alBarco=(lx,lz,yaw,pit)=>p.evaluate(([lx,lz,yaw,pit])=>{const B=[...__D.B.values()][0],j=JUG[0],s=Math.sin(B.giro),c=Math.cos(B.giro);j.P.x=B.x+lx*c+lz*s-j.WR.x;j.P.z=B.z-lx*s+lz*c-j.WR.z;j.P.y=0;j.P.vy=0;CONSTRUIR.apoyar(B.y+.6);j.P.yaw=Math.PI-B.giro+yaw;j.P.pitch=pit;j.CAM.fp=true},[lx,lz,yaw,pit]);
const est=()=>p.evaluate(()=>{const k=[...__D.B.keys()][0];return JSON.stringify([__D.c.mb[k],__D.c.bb[k].map(q=>q[1]),PESCA.taller().MANOS.get(JUG[0])])});
await p.evaluate(()=>setHour(12));await alBarco(.3,-1.7,0,.18);await W(2000);await foto(5);console.log('techo:',await p.E1(),await est());
await p.evaluate(()=>PESCA.taller().cambiarManos(JUG[0],[['panelbarco','m|panel22'],['molinobarco','m|molin1']]));await W(1200);console.log('2º:',await p.E1(),await est());
await alBarco(-.75,-1.9,3.14,.1);await W(1500);await foto(6);console.log('arco:',await p.E1(),await est());
await p.evaluate(()=>{const k=[...__D.B.keys()][0];__D.c.bb[k].forEach((q,i)=>q[1]=[5000,2000][i]);JUG[0].CAM.fp=true});
const v=(lx,ly,lz,tx,ty,tz)=>p.evaluate(a=>{window.OJ=a;if(!window.OJO){window.OJO=1;MOTOR.vista(c=>{if(!window.OJ)return;const [lx,ly,lz,tx,ty,tz]=OJ,m=[...__D.B.values()][0],s=Math.sin(m.giro),k=Math.cos(m.giro),W=(x,z)=>[m.x+x*k+z*s,m.z-x*s+z*k],[x,z]=W(lx,lz),[X,Z]=W(tx,tz),j=JUG[0];c.lejos=.05;c.yaw=Math.atan2(X-x,z-Z);c.pitch=Math.atan2(ty-ly,Math.hypot(X-x,Z-z));c.mover=[x-(j.P.x+j.WR.x),m.y+ly-(j.P.y+j.P.g+1.65),z-(j.P.z+j.WR.z)]})}},[lx,ly,lz,tx,ty,tz]);
await v(4.2,4.6,-5.5,0,1.9,-1);await W(900);await foto(7);await W(150);await v(-2.6,3.8,-1.2,-.7,1.6,-1.6);await W(900);await foto(8);await v(-2.3,3.9,-4.6,-.9,3.2,-3.2);await W(700);await foto(9);
await p.evaluate(()=>{window.OJ=null});
const a0=await est();await W(20000);console.log('20 segundos al mediodía',a0,await est(),await p.evaluate(()=>[ELECTRICAL.sol().toFixed(2),ELECTRICAL.viento().toFixed(2),ELECTRICAL.sol(12).toFixed(2)]));
await p.evaluate(()=>setHour(21));await cama();await W(1500);console.log('dormir:',await p.E1());await W(8000);console.log('de noche, solo el molino',await est());
await p.evaluate(()=>setHour(9));await cama();await W(1500);for(let i=0;i<1;i++){console.log('siesta:',await p.E1());await W(8000)}const a=await est();console.log('siesta a la mañana',a);
await p.reload();await p.listo();await p.boton0('Mi planeta');await W(700);await p.boton0('Seguir').catch(()=>{});await p.boton0('Jugar').catch(()=>{});await W(12000);console.log('recargado',await est());
await alBarco(.3,-1.3,0,.75);await p.evaluate(()=>{JUG[0].AC.cro=true});await W(1800);console.log('agachado:',await p.E1(),await est());
console.log(p.E.slice(0,5));await b.close();process.exit()})().catch(e=>{console.log(e);process.exit(1)})
