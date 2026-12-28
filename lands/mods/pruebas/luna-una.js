// una sola luna: mirada para abajo desde cada altura (en metros), tiene que ser siempre la misma. node luna-una.js <nombre> <cabeceo de más> alturas... ZL=1900 cerca del polo, SINMALLA=1 solo la bola
const fs=require('fs'),r0=fs.readFileSync;fs.readFileSync=(f,...a)=>{if(!/progresion\.landsmod$/.test(String(f)))return r0(process.env.VIEJOI&&/icaro.js$|graficos.js$/.test(String(f))?f:f,...a);let t=r0(process.env.VIEJO||f,'utf8').replace('// ---------- moverse por el espacio ----------','window.__L={ojoLuna,enL,sem:()=>BOS.sem};');if(process.env.SINMALLA)t=t.replace('if (h > LUNA_M.ENTRA - 20) return;','if (h > 5) return;');return a[0]?t:Buffer.from(t)};
const B=require('./base.js');const [,,sal,ex,...al]=process.argv;
(async()=>{const P=8400+Math.floor(Math.random()*300);await B.server(P);const b=await B.abrir(),p=await B.pagina(b,{port:P}),W=ms=>p.waitForTimeout(ms);await p.setViewportSize({width:800,height:500});
await p.addInitScript(()=>{localStorage.setItem('ruta-ajustes','{"gra":2}');let q=12345;Math.random=()=>((q=(q*16807)%2147483647)-1)/2147483646});
await p.ir();await p.boton('Nueva partida');await W(800);await p.boton('Empezar');await W(4000);
await p.evaluate(ZL=>{setHour(11);const x=204800+600,z=ZL;CONSTRUIR.cambiar([['m|nave1',['progresion:nave',0,x,0.1,z,0,0,0,0]]]);window.XL=x;window.ZL=z},+(process.env.ZL||100));
await p.waitForFunction(()=>window.NAVE?.todas().length);
await p.evaluate(()=>{const N=NAVE.todas()[0];JUG[0].P.x=N.x-JUG[0].WR.x+2;JUG[0].P.z=N.z-JUG[0].WR.z;NAVE.subirse(N);CAM.fp=false});await W(800);
await p.evaluate(ex=>{NAVE.cambiarModo();window.ALT=null;MOTOR.cuando('paso',()=>{const N=NAVE.todas()[0];if(ALT===null)return;Object.assign(N,{vuela:1,despega:0,mando:0,gas:0,vx:0,vy:0,vz:0,rollo:0,px:0,py:0});
 if(ALT<880)Object.assign(N,{x:XL,y:ALT,z:ZL,giro:0,cab:1.45-ex});else{const s=__L.ojoLuna(XL,ALT,ZL).s;Object.assign(N,s);const d=MUNDO.cuerpos().haciaLuna;N.giro=Math.atan2(d[0],d[2]);N.cab=-Math.asin(Math.max(-.999,Math.min(.999,d[1])))}},17);
 document.querySelectorAll('body>*:not(canvas)').forEach(e=>e.style.opacity=0)},+ex);
for(const h of al){await p.evaluate(y=>{ALT=y},+h);await W(3000);await p.screenshot({path:`/tmp/lands-fotos/${sal}-${h}.png`})}
console.log(p.E.slice(0,3));process.exit()})().catch(e=>{console.log(e);process.exit(1)});
