// abajo de un techo inclinado no queda ningún entrepiso, aunque alguien haya puesto un piso arriba. node entrepiso.js
const fs=require('fs'),r0=fs.readFileSync;fs.readFileSync=(f,...a)=>{if(!/construir\.landsmod$/.test(String(f)))return r0(f,...a);let t=r0(process.env.VIEJO||f,'utf8').replace('function mirarCielo(','window.__C={SEL,ED,NIV,TOOLS,llevar};function mirarCielo(');return a[0]?t:Buffer.from(t)};
const B=require('./base.js');
(async()=>{await B.server(8186);const b=await B.abrir();const p=await B.pagina(b,{port:8186});const W=ms=>p.waitForTimeout(ms);await p.ir();await p.boton('Nueva partida');await W(800);await p.boton('Empezar');await W(3000);
const c=await p.evaluate(()=>{const b=CONSTRUIR.muebles().find(m=>m.mueble==='progresion:carpa'),X=Math.floor(b.x)+6,Z=Math.floor(b.z)+6;setHour(11);
const casa=(X,t='cristal',arriba=()=>false,te='agua1',g=1)=>{const o=[],w=(x,z,d)=>o.push([['p',0,x,z,d].join('|'),[t,'liso','#14181c','liso','#14181c']]);for(let i=0;i<5;i++)for(let k=0;k<4;k++){o.push([`s|0|${X+i}|${Z+k}`,['parquet',0]]);if(arriba(i,k))o.push([`s|1|${X+i}|${Z+k}`,['parquet',0]])}for(let i=0;i<5;i++)w(X+i,Z,0),w(X+i,Z+4,0);for(let k=0;k<4;k++)w(X,Z+k,1),w(X+5,Z+k,1);o.push([['t',0,X,Z,X+5,Z+4].join('|'),[te,'tejas','#444444',g,.6]]);return CONSTRUIR.cambiar(o,true)};
const r=[casa(X,'cristal',()=>true),casa(X+8,'entera',()=>true),casa(X+16,'cristal',i=>i<2),casa(X+24,'cristal',()=>true),CONSTRUIR.cambiar([['m|sofaaltillo',['sofa',1,X+26,3,Z+2,0,0,0,0]]],true),casa(X+32,'entera',()=>false,'aguas2',1)];return [X,Z,r]});
const pisos=()=>p.evaluate(([X,Z])=>[0,8,16,24].map(d=>JSON.parse(CONSTRUIR.exportar()).filter(q=>{const k=q[0].split('|');return k[0]==='s'&&k[1]==='1'&&q[1]&&+k[2]>=X+d&&+k[2]<X+d+5}).length),c);
console.log(c[2],await p.evaluate(()=>CONSTRUIR.muebles().filter(m=>m.mueble==="sofa").length));const espera=[0,0,8,20];await p.waitForFunction(([X,Z])=>JSON.parse(CONSTRUIR.exportar()).filter(q=>q[0].startsWith('s|1')).length<60,c,{timeout:15000}).catch(()=>{});await W(500);
const q=await pisos();console.log('entrepisos (entero, entero, altillo, con sofá):',q.join(' '),String(q)===String(espera)?'bien':'MAL, van '+espera);
const mira=async(n,x,z,tx,tz,y,sube)=>{await p.evaluate(([x,z,tx,tz,y,s])=>{const j=JUG[0];if(!window.VS){window.VS=1;MOTOR.vista(c=>{if(window.SB){c.lejos=.05;c.mover=[0,SB,0]}})}window.SB=s;j.P.x=x-j.WR.x;j.P.z=z-j.WR.z;j.P.y=0;j.P.yaw=Math.atan2(tx-x,z-tz);j.P.pitch=Math.atan2(y-1.65-s,Math.hypot(tx-x,tz-z));j.CAM.fp=true},[c[0]+x,c[1]+z,c[0]+tx,c[1]+tz,y,sube]);await W(2500);await p.screenshot({path:B.foto('entre-'+n+'.png')})};
await mira('a',6,13,6.5,2,2.5,4);await mira('b',22,13,22.5,2,2.5,4);await p.evaluate(()=>{window.SB=0});
// contra la pared de arriba, a distintas alturas: el mismo paso que usa el que vuela, de a 15 cm
const va=(t,x,z,y,dx,dz,llega)=>p.evaluate(([X,Z,x,z,y,dx,dz])=>{const q={x:X+x,y,z:Z+z};for(let i=0;i<30;i++){q.ax=q.x;q.ay=q.y;q.az=q.z;q.x+=dx*.15;q.z+=dz*.15;__C.llevar(q,1.74,1)}return [q.x-X,q.z-Z,q.y]},[c[0],c[1],x,z,y,dx,dz]).then(r=>{const l=(dx?r[0]-x:r[1]-z)*(dx||dz);console.log(t.padEnd(46),r.map(v=>v.toFixed(2)).join(' '),(llega===true?l>4:Math.abs(l-llega)<.12)?'bien':'MAL')});
const A=await p.evaluate(([X,Z])=>[.3,2.5,4.7].map(x=>{for(let y=8;y>2;y-=.05)if(CONSTRUIR.solido(X+x,y,Z+2))return +y.toFixed(1)}),c);console.log('altura del techo de un agua',A.join(' '));
// el lado alto está en x = 5; el bajo, en x = 0
for(const [n,d] of [['vidrio',0],['ladrillo',8]])for(const y of [1.5,3.1,3.8])await va(n+', de afuera, pies a '+y,6.2+d,2,y,-1,0,y>3.5?.75:.9);
await va('ladrillo, por el costado, pies a 3.1',12,5.2,3.1,0,-1,.85);
await va('vidrio, de adentro para afuera, a 2.4',2.5,2,2.4,1,0,2.2);
await va('altillo, parado arriba contra el costado',16.4+.3,2,3,0,1,1.7);
await va('por arriba del techo, a 7',6.2,2,7,-1,0,true);
await va('dos aguas, contra el triángulo, a 3.1',34.5,5.2,3.1,0,-1,.85);
console.log('camara: la pared de arriba tapa',await p.evaluate(([X,Z])=>[CONSTRUIR.solido(X+5,4,Z+2),CONSTRUIR.solido(X+5.5,4,Z+2),CONSTRUIR.solido(X+2.5,3.3,Z+2)].join(' '),c),'(true false false)');
// poniendo el techo con la herramienta, el piso del medio se va en el momento; deshacer lo trae de vuelta
console.log('con la herramienta',await p.evaluate(([X,Z])=>{X+=40;const o=[],n=()=>JSON.parse(CONSTRUIR.exportar()).filter(q=>{const k=q[0].split('|');return k[0]==='s'&&k[1]==='1'&&+k[2]>=X}).length;for(let i=0;i<4;i++)for(let k=0;k<4;k++)o.push([`s|0|${X+i}|${Z+k}`,['parquet',0]],[`s|1|${X+i}|${Z+k}`,['parquet',0]]);for(let i=0;i<4;i++)for(const q of [[X+i,Z,0],[X+i,Z+4,0],[X,Z+i,1],[X+4,Z+i,1]])o.push([['p',0,...q].join('|'),['cristal','liso',0,'liso',0]]);CONSTRUIR.caja=null;CONSTRUIR.cambiar(o,true);const a=n();__C.TOOLS.techo.clic(null,{ops:[[['t',0,X,Z,X+4,Z+4].join('|'),['aguas2','tejas',0,0,.6]]]});return [a,n()].join(' ')},c),'(16 0)');
// lo mismo en la luna
const LX=204800+300;await p.evaluate(([X,Z])=>{const o=[];for(let i=0;i<5;i++)for(let k=0;k<5;k++)o.push([`s|0|${X+i}|${Z+k}`,['parquet',0]],[`s|1|${X+i}|${Z+k}`,['parquet',0]]);for(let i=0;i<5;i++)for(const q of [[X+i,Z,0],[X+i,Z+5,0],[X,Z+i,1],[X+5,Z+i,1]])o.push([['p',0,...q].join('|'),['cristal','liso',0,'liso',0]]);o.push([['t',0,X,Z,X+5,Z+5].join('|'),['agua1','tejas',0,1,.6]]);CONSTRUIR.cambiar(o,true)},[LX,40]);await W(4000);
console.log('luna: entrepiso',await p.evaluate(X=>JSON.parse(CONSTRUIR.exportar()).filter(q=>q[0].startsWith('s|1|'+String(X).slice(0,4))).length,LX),'(0)');c[0]=LX;c[1]=40;await va('luna, de afuera, pies a 3.1',6.2,2,3.1,-1,0,.9);
console.log(p.E.slice(0,4));process.exit()})().catch(e=>{console.log(e);process.exit(1)})
