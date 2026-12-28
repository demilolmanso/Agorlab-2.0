// fotos quieta a cada altura, para ver que el planeta no se estire: node subida.js <nombre> <tierra|luna> alturas... (altura:cabeceo). VIEJO=otro.landsmod compara
const fs=require('fs'),r0=fs.readFileSync;if(process.env.VIEJO)fs.readFileSync=(f,...a)=>r0(/progresion\.landsmod$/.test(String(f))?process.env.VIEJO:f,...a);
const B=require('./base.js');const [,,sal,modo,...al]=process.argv;
(async()=>{const P=8400+Math.floor(Math.random()*300);await B.server(P);const b=await B.abrir(),p=await B.pagina(b,{port:P}),W=ms=>p.waitForTimeout(ms);await p.setViewportSize({width:640,height:400});
await p.addInitScript(()=>{let q=+(12345);Math.random=()=>((q=(q*16807)%2147483647)-1)/2147483646});
await p.ir();await p.boton('Nueva partida');await W(800);await p.boton('Empezar');await W(4000);
await p.evaluate(luna=>{setHour(11);const m=CONSTRUIR.muebles().find(m=>m.clave==='m|baul'),[a,c]=AGUA.haciaElMar(m.x,m.z),x=luna?204800+600:m.x-a*30,z=luna?100:m.z-c*30;CONSTRUIR.cambiar([['m|nave1',['progresion:nave',0,+x.toFixed(2),0.1,+z.toFixed(2),0,0,0,0]]]);
if(luna){const o=[];for(const [X,Z] of [[204800+600,160],[204800+600,500],[204800+600,900]])for(let i=0;i<8;i++){for(let k=0;k<8;k++)o.push([`s|0|${X+i}|${Z+k}`,['parquet',0]]);for(const q of [[X+i,Z,0],[X+i,Z+8,0],[X,Z+i,1],[X+8,Z+i,1]])for(const n of [0,1,2])o.push([['p',n,...q].join('|'),['entera','ladrillo',0,'ladrillo',0]])}CONSTRUIR.cambiar(o);WAYPOINTS.marcar(204800+604,0,504)}},modo==='luna');
await p.waitForFunction(()=>window.NAVE?.todas().length);
await p.evaluate(()=>{const N=NAVE.todas()[0];JUG[0].P.x=N.x-JUG[0].WR.x+2;JUG[0].P.z=N.z-JUG[0].WR.z;NAVE.subirse(N);CAM.fp=false});await W(800);
await p.evaluate(()=>{NAVE.cambiarModo();window.ALT=null;MOTOR.cuando('paso',()=>{const N=NAVE.todas()[0];if(ALT!==null){N.y=ALT;N.vuela=1;N.despega=0;N.mando=0;N.gas=0;N.vx=N.vy=N.vz=0;N.cab=window.CAB||0;N.rollo=0;N.px=N.py=0;N.x=window.NX;N.z=window.NZ;N.giro=window.NG??N.giro}},17);const N=NAVE.todas()[0];NX=N.x;NZ=N.z});
const H=[];for(const h of al){const [y,cab]=h.split(':').map(Number);await p.evaluate(([y,c])=>{ALT=y;CAB=c||.25;if(window.G0!==undefined)NG=G0},[y,cab]);await W(2200);const f=`/tmp/lands-fotos/${sal}-${h.replace(':','_')}.png`;await p.screenshot({path:f});H.push(f)}
console.log(await p.evaluate(()=>[aPos=JUG[0].P.x+JUG[0].WR.x,JUG[0].P.z+JUG[0].WR.z].join(' ')),p.E.slice(0,3));process.exit()})().catch(e=>{console.log(e);process.exit(1)});
