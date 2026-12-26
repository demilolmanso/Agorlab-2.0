// el cuarto llega hasta el techo inclinado: sin losa en el medio, las lámparas suben, y pintar de adentro pinta el inclinado
const fs=require('fs'),r0=fs.readFileSync;fs.readFileSync=(f,...a)=>{if(!/construir\.landsmod$/.test(String(f)))return r0(f,...a);let t=r0(f,'utf8');t=t.replace('function mirarCielo(','window.__C={SEL,ED,barra:()=>pintarBarra(),mc:mirarCielo};function mirarCielo(');return a[0]?t:Buffer.from(t)};
const B=require('./base.js');
(async()=>{await B.server(8183);const b=await B.abrir();const p=await B.pagina(b,{port:8183});const W=ms=>p.waitForTimeout(ms);await p.ir();console.log((await p.fallas()).filter(q=>q[2]!=='ok'));await p.boton('Nueva partida');await W(800);await p.boton('Empezar');await W(3000);
const c=await p.evaluate(()=>{const b=CONSTRUIR.muebles().find(m=>m.mueble==='progresion:carpa');const X=Math.floor(b.x)+6,Z=Math.floor(b.z)+6,o=[],D=['liso','#f4efe4'],A=['ladrillo',0];window.PA=(x,z,d,id,af)=>[['p',0,x,z,d].join('|'),[id,...(af?A:D),...(af?D:A)]];
// casa en ele, de vidrio, con dos techos de un agua, como la de Demián
for(let i=0;i<6;i++)for(let k=0;k<8;k++)if(k<5||i<4)o.push(['s|0|'+(X+i)+'|'+(Z+k),['tablas','#b9854f']]);
const g='cristal';for(let i=0;i<6;i++)o.push(PA(X+i,Z,0,g));for(let i=0;i<4;i++)o.push(PA(X+i,Z+8,0,g,1));for(let i=4;i<6;i++)o.push(PA(X+i,Z+5,0,g,1));for(let k=0;k<8;k++)o.push(PA(X,Z+k,1,g));for(let k=0;k<5;k++)o.push(PA(X+6,Z+k,1,g,1));for(let k=5;k<8;k++)o.push(PA(X+4,Z+k,1,g,1));
o.push([['t',0,X,Z,X+6,Z+5].join('|'),['agua1','tejas',0,0,.6]]);o.push([['t',0,X,Z+5,X+4,Z+8].join('|'),['agua1','tejas',0,0,.6]]);
o.push(['m|lam1',['colgante',0,X+2,0,Z+3.5,0,0,1,0]]);o.push(['m|lam2',['colgante',0,X+2,0,Z+6.5,0,0,1,0]]);
// otra de ladrillo con un tabique adentro
const X2=X+10;for(let i=0;i<6;i++)for(let k=0;k<4;k++)o.push(['s|0|'+(X2+i)+'|'+(Z+k),['tablas','#b9854f']]);for(let i=0;i<6;i++){o.push(PA(X2+i,Z,0,'entera'));o.push(PA(X2+i,Z+4,0,'entera',1))}for(let k=0;k<4;k++){o.push(PA(X2,Z+k,1,'entera'));o.push(PA(X2+6,Z+k,1,'entera',1));o.push([['p',0,X2+3,Z+k,1].join('|'),['entera',...D,...D]])}
o.push([['a',0,X2+3,Z+1,1].join('|'),['arco',0,0]]);o.push([['a',0,X2+4,Z+4,0].join('|'),['ventanal1',0,0]]);o.push([['t',0,X2,Z,X2+6,Z+4].join('|'),['aguas2','tejas',0,0,.8]]);
const r=CONSTRUIR.cambiar(o,true);setHour(11);return [X,Z,r]});console.log(c);
const mira=async(n,x,z,tx,tz,y=2,sube=0)=>{await p.evaluate(([x,z,tx,tz,y,s])=>{const j=JUG[0];if(!window.VS){window.VS=1;MOTOR.vista(c=>{if(window.SB){c.lejos=.05;c.mover=[0,SB,0]}})}window.SB=s;j.P.x=x-j.WR.x;j.P.z=z-j.WR.z;j.P.y=0;j.P.yaw=Math.atan2(tx-x,z-tz);j.P.pitch=Math.atan2(y-1.65-s,Math.hypot(tx-x,tz-z));j.CAM.fp=true},[c[0]+x,c[1]+z,c[0]+tx,c[1]+tz,y,sube]);await W(1900);await p.screenshot({path:'/tmp/f'+n+'.png'})};
const lam=()=>p.evaluate(()=>CONSTRUIR.muebles().filter(m=>/lam/.test(m.clave)).map(m=>[m.clave,m.y.toFixed(2)]).join(' '));console.log('muebles',await p.evaluate(()=>CONSTRUIR.muebles().filter(m=>/lam/.test(m.clave)).length),await lam());
await mira(1,9,13,3,4,2.6,1.2);await mira(2,1,1,3,6.5,3.4);await mira(3,10.8,.8,14.5,2.5,3);await mira(4,14,.8,12.6,3.5,3.2);
await p.evaluate(()=>setHour(22));await mira(5,9,13,3,4,2.6,1.2);await mira(6,1,1,3,6.5,3.4);
// pintar el de adentro
await p.evaluate(([X,Z])=>{setHour(11);CONSTRUIR.cambiar([[['t',0,X,Z,X+6,Z+5].join('|'),['agua1','tejas',0,0,.6,'tablas','#8a6a4a']]],true)},c);await mira(7,1,1,3,6.5,3.4);
await p.evaluate(()=>{CONSTRUIR.abrir();__C.ED.herr='pintar';__C.SEL.que='cielo';__C.barra()});await W(2500);await p.screenshot({path:'/tmp/f9.png'});console.log('pintar el cuarto:',await p.evaluate(([X,Z])=>{const q=__C.mc({o:[X+2.5,20,Z+2.5],d:[0,-1,0]},['liso','#ff0000']);return JSON.stringify(q&&q.ops)},c));await p.mouse.move(550,58);await W(500);await p.mouse.click(552,60);await W(900);await p.screenshot({path:'/tmp/f10.png'});await p.mouse.move(850,240);await W(900);await p.screenshot({path:'/tmp/f12.png'});await p.evaluate(()=>{window.ED0=__C.ED;dispatchEvent(new KeyboardEvent('keydown',{code:'Escape'}))});await W(1500);
// sin el techo, vuelve la losa y bajan
await p.evaluate(([X,Z])=>CONSTRUIR.cambiar([[['t',0,X,Z,X+6,Z+5].join('|'),null]],true),c);await mira(8,9,13,3,4,2.6,1.2);console.log('sin techo',await lam());
console.log(p.E.slice(0,4));process.exit()})().catch(e=>{console.log(e);process.exit(1)})
