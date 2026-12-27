// talar cuadro por cuadro: de atrás, de costado y en primera persona; el árbol que cae, los troncos, la carretilla y la venta. node talar.js [f: con fotos]
const B=require('./basev');(async()=>{const F=process.argv[2]||'',P=8250+Math.floor(Math.random()*400);await B.server(P);const b=await B.abrir();const p=await B.pagina(b,{port:P});await p.setViewportSize({width:900,height:600});await p.ir();await p.boton('Nueva partida');await p.waitForTimeout(500);await p.boton('Empezar');await p.waitForTimeout(4500);
await p.evaluate(()=>{MOTOR.cambiar('gra',2);CLIMA.elegir('despejado');setHour(11)});
const foto=async n=>F&&p.screenshot({path:`/tmp/ta-${n}.png`});
// un árbol grande, con lugar
await p.evaluate(x=>{window.PAT=x},process.argv[3]||'^pino');const q=await p.evaluate(()=>{const c=CONSTRUIR.muebles().find(m=>/carpa/.test(m.mueble));const l=BIOMAS.zona(c.x-270,c.z,140).filter(q=>q[9]!==undefined&&new RegExp(PAT).test(q[0])&&TALAR.da(q)>3);const mt=BIOMAS.zona(c.x-270,c.z,150).filter(q=>/mata|pinito/.test(q[0]));const lb=q=>mt.some(m=>Math.hypot(m[1]-q[1],m[2]-q[2])<3.5);l.sort((a,b)=>lb(a)-lb(b)||b[3]-a[3]);window.Q=l[0];const j=JUG[0];j.P.x=Q[1]-1.2-j.WR.x;j.P.z=Q[2]-j.WR.z;j.P.yaw=Math.PI/2;j.P.pitch=-.08;j.CAM.d=3.2;return l[0]});console.log('árbol',JSON.stringify(q));
await p.waitForTimeout(5000);
await p.evaluate(()=>{PESCA.taller().cambiarManos(JUG[0],[0,['hacha','m|hachaprueba']]);window.GIRA_=0;window.LEJ=2.7;MOTOR.vista(c=>{if(GIRA_){const y=c.yaw+GIRA_;c.yaw=y;c.pitch=-.12;c.lejos=0;c.mover=[-Math.sin(y)*LEJ+Math.sin(Math.PI/2)*.35,-.15,Math.cos(y)*LEJ]}})});
await p.waitForTimeout(1500);console.log('cartel',await p.us(),await p.evaluate(()=>JSON.stringify(TALAR.arbol()?.d)));
await p.evaluate(()=>{MOTOR.saltear=null;window.raf=requestAnimationFrame.bind(window);window.requestAnimationFrame=()=>0;window.TT=performance.now()});await p.waitForTimeout(300);
const av=async(n,ms=33.33)=>p.evaluate(async([n,ms])=>{for(let i=0;i<n;i++){TT+=ms;await new Promise(f=>raf(()=>{cuadro(TT);f()}))}},[n,ms]);
await av(10);const nG=await p.evaluate(()=>TALAR.golpes(Q));console.log('golpes',nG);

const vista=async(fp,g,pi)=>p.evaluate(([fp,g,pi])=>{JUG[0].CAM.fp=fp;JUG[0].P.pitch=pi;GIRA_=g;JUG[0].CAM.d=2.6},[fp,g,pi]);
await vista(false,0,-.1);await av(25);await foto('I0');await vista(false,-1.9,-.1);await av(3);await foto('I1');await vista(true,0,-.2);await av(25);await foto('I2');
await vista(false,-1.7,-.08);await av(25);await p.E1();console.log(await p.evaluate(()=>JSON.stringify([JUG[0].AC.k,JUG[0].AC.cro,JUG[0].P.vx,JUG[0].AC.sp])));for(let i=0;i<16;i++){await av(2);if(i>3||1)await foto('S'+String(i).padStart(2,'0'))}
await vista(false,2.4,-.08);await av(1);for(let i=0;i<10;i++){await av(3);await foto('T'+String(i).padStart(2,'0'))}
await vista(true,0,-.45);await av(20);for(let i=0;i<10;i++){await av(3);await foto('U'+String(i).padStart(2,'0'))}
await vista(false,-1.7,-.08);for(let g=0;g<90;g++){await av(3);if(await p.evaluate(()=>TALAR.caen.length))break;if(g%8==0)await foto('V'+String(g).padStart(2,'0'))}
for(let i=0;i<5;i++){await foto('W'+i);await av(12)}
await av(170);await foto('X0');console.log('parado',await p.evaluate(()=>{const g=TALAR.hacha.get(JUG[0]);return [g.parado,JUG[0].P.y,JUG[0].P.vx]}));
console.log('tocón:',await p.us());await p.evaluate(()=>{const j=JUG[0];GIRA_=0;j.P.yaw=Math.atan2(Q[1]-j.P.x-j.WR.x,-(Q[2]-j.P.z-j.WR.z))});await av(6);console.log(await p.us(),await p.evaluate(()=>JSON.stringify(TALAR.arbol()&&TALAR.arbol().d)));
await p.E1();await vista(false,-1.7,-.08);for(let i=0;i<14;i++){await av(3);if(i%4==1&&i<9)console.log(await p.evaluate(()=>{const g=TALAR.hacha.get(JUG[0]),j=JUG[0];return JSON.stringify([g.parado,g.t,g.quieta,j.P.y,j.P.vx,j.P.vz,j.AC.k])}));await foto('Y'+String(i).padStart(2,'0'))}
await vista(true,0,-.7);await av(12);for(let i=0;i<9;i++){await av(5);await foto('Z'+i)}await av(60);await foto('Z9');
console.log(await p.evaluate(()=>JSON.stringify([TALAR.tocones.size,CONSTRUIR.muebles().filter(m=>/troncos/.test(m.mueble)).length,TALAR.da(Q)])),await p.us());
console.log(p.E.slice(0,5));process.exit()})().catch(e=>{console.log(String(e).slice(0,700));process.exit()})
