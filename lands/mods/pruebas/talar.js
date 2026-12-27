// talar cuadro por cuadro: de atrás, de costado y en primera persona; el árbol que cae, los troncos, la carretilla y la venta. node talar.js [f: con fotos]
const B=require('./basev');(async()=>{const F=process.argv[2]||'',P=8250+Math.floor(Math.random()*400);await B.server(P);const b=await B.abrir();const p=await B.pagina(b,{port:P});await p.setViewportSize({width:900,height:600});await p.ir();await p.boton('Nueva partida');await p.waitForTimeout(500);await p.boton('Empezar');await p.waitForTimeout(4500);
await p.evaluate(()=>{MOTOR.cambiar('gra',2);CLIMA.elegir('despejado');setHour(11)});
const foto=async n=>F&&p.screenshot({path:`/tmp/ta-${n}.png`});
// un árbol grande, con lugar
const q=await p.evaluate(()=>{const c=CONSTRUIR.muebles().find(m=>/carpa/.test(m.mueble));const l=BIOMAS.zona(c.x-270,c.z,140).filter(q=>q[9]!==undefined&&/^pino/.test(q[0])&&q[3]>.6&&TALAR.da(q)>4);l.sort((a,b)=>b[3]-a[3]);window.Q=l[0];const j=JUG[0];j.P.x=Q[1]-1.2-j.WR.x;j.P.z=Q[2]-j.WR.z;j.P.yaw=Math.PI/2;j.P.pitch=-.08;j.CAM.d=3.2;return l[0]});console.log('árbol',JSON.stringify(q));
await p.waitForTimeout(5000);
await p.evaluate(()=>{PESCA.taller().cambiarManos(JUG[0],[0,['hacha','m|hachaprueba']]);window.GIRA_=0;MOTOR.vista(c=>{c.yaw+=GIRA_})});
await p.waitForTimeout(1500);console.log('cartel',await p.us(),await p.evaluate(()=>JSON.stringify(TALAR.arbol()?.d)));
await p.evaluate(()=>{MOTOR.saltear=null;window.raf=requestAnimationFrame.bind(window);window.requestAnimationFrame=()=>0;window.TT=performance.now()});await p.waitForTimeout(300);
const av=async(n,ms=33.33)=>p.evaluate(async([n,ms])=>{for(let i=0;i<n;i++){TT+=ms;await new Promise(f=>raf(()=>{cuadro(TT);f()}))}},[n,ms]);
await av(10);await foto('q0');const n0=await p.evaluate(()=>TALAR.golpes(Q)+' golpes, da '+TALAR.da(Q));console.log(n0);
await p.E1();for(let i=0;i<9;i++){await av(2);await foto('a'+i)}
await p.evaluate(()=>{GIRA_=-1.9});await av(18);for(let i=0;i<9;i++){await av(2);await foto('l'+i)}await p.evaluate(()=>{GIRA_=0;JUG[0].CAM.fp=true;JUG[0].P.pitch=-.3});await av(18);for(let i=0;i<9;i++){await av(2);await foto('f'+i)}await p.evaluate(()=>{JUG[0].P.pitch=-.55});await av(70);await foto('g0');await p.evaluate(()=>{GIRA_=.9});await av(3);await foto('g1');await p.evaluate(()=>{GIRA_=-.7;JUG[0].CAM.fp=false;JUG[0].P.pitch=-.08});await av(20);await foto('g2');await p.evaluate(()=>{GIRA_=0});
let g=0;for(;g<60;g++){await av(6);if(await p.evaluate(()=>TALAR.caen.length))break}
console.log('cayendo',g,await p.evaluate(()=>JSON.stringify(TALAR.caen.map(c=>[c.fin,c.th,c.alto]))));
await p.evaluate(()=>{const j=JUG[0];j.P.vx=0;const c=TALAR.caen[0];if(c){j.P.x-=c.dx*7-c.dz*9;j.P.z-=c.dz*7+c.dx*9;j.P.yaw=Math.atan2(Q[1]-j.P.x-j.WR.x+c.dx*7,-(Q[2]-j.P.z-j.WR.z+c.dz*7));j.P.pitch=.12}});
for(let i=0;i<14;i++){await av(10);await foto('c'+String(i).padStart(2,'0'))}
await av(60);await foto('t0');const tr=()=>p.evaluate(()=>JSON.stringify({m:CONSTRUIR.muebles().filter(m=>/troncos/.test(m.mueble)).map(m=>[m.clave.slice(2,8),+m.x.toFixed(1),+m.y.toFixed(1),TALAR.cuenta.tro[m.clave]]),tro:Object.keys(TALAR.cuenta.tro).length,manos:PESCA.taller().MANOS.get(JUG[0]),falta:TALAR.talados.size,toc:TALAR.tocones.size}));console.log(await tr());
// agarrar uno
const aTronco=async()=>{await p.evaluate(()=>{const m=CONSTRUIR.muebles().filter(m=>/troncos/.test(m.mueble)).sort((a,b)=>Math.hypot(b.x-Q[1],b.z-Q[2])-Math.hypot(a.x-Q[1],a.z-Q[2]))[0],j=JUG[0];j.P.x=m.x-j.WR.x;j.P.z=m.z-1.3-j.WR.z;j.P.yaw=Math.PI;j.P.pitch=-.85;j.CAM.fp=true;j.CAM.c=0;window.MM=m});await av(25);console.log('dif',await p.evaluate(()=>{const j=JUG[0];return [MM.x-j.P.x-j.WR.x,MM.z-j.P.z-j.WR.z,MM.y-j.P.g,j.P.yaw].map(v=>v.toFixed(2)).join()}))};
const E=async()=>{const t=await p.us();await p.evaluate(()=>{dispatchEvent(new KeyboardEvent('keydown',{code:'KeyE'}));dispatchEvent(new KeyboardEvent('keyup',{code:'KeyE'}))});await av(12);return t};
await p.evaluate(()=>{PESCA.taller().cambiarManos(JUG[0],[0,0])});
await aTronco();await foto('t1');console.log(await E());await aTronco();console.log(await E());await foto('t2');await aTronco();console.log('lleno:',await E());
await p.evaluate(()=>{JUG[0].CAM.fp=false;JUG[0].P.pitch=-.15});await av(30);await foto('t3');
// al baúl
await p.evaluate(()=>{const m=CONSTRUIR.muebles().find(m=>/:baul|contenedor/.test(m.mueble)),j=JUG[0];window.BB=m;const s=Math.sin(m.giro),c=Math.cos(m.giro);j.P.x=m.x-s*1.7-j.WR.x;j.P.z=m.z-c*1.7-j.WR.z;j.P.yaw=Math.atan2(m.x-(j.P.x+j.WR.x),-(m.z-j.P.z-j.WR.z));j.P.pitch=-.4;j.CAM.fp=true});await av(40);console.log(await E(),'/',await E());await p.evaluate(()=>{JUG[0].CAM.fp=false});await av(30);await foto('b1');console.log(await tr());
// la carretilla, con los que quedaron
await p.evaluate(()=>PESCA.taller().cambiarManos(JUG[0],[['carretilla','m|carroprueba'],0]));for(let i=0;i<5;i++){await aTronco();console.log(await E())}await p.evaluate(()=>{JUG[0].CAM.fp=false;JUG[0].P.pitch=-.2;JUG[0].P.yaw+=1});await av(30);await foto('k1');console.log(await tr());
// la camioneta
console.log('vender',await p.evaluate(()=>{const a=TALAR.cuenta.gana;setHour(11.98);return a}));await av(60*8,100);console.log(await p.evaluate(()=>JSON.stringify([HOUR,TALAR.cuenta.gana,TALAR.cuenta.ventas])),await tr());
console.log(p.E.slice(0,5));process.exit()})().catch(e=>{console.log(String(e).slice(0,700));process.exit()})
