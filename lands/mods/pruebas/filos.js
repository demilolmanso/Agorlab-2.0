// los filos de una pared pintada: punta suelta, esquina con pared de vidrio, ventana, puerta y media pared
const B=require('./base.js');
(async()=>{await B.server(8161);const b=await B.abrir();const p=await B.pagina(b,{port:8161});const W=ms=>p.waitForTimeout(ms);await p.ir();await p.boton('Nueva partida');await W(800);await p.boton('Empezar');await W(3000);
const c=await p.evaluate(()=>{const b=CONSTRUIR.muebles().find(m=>m.mueble==='progresion:carpa');const X=Math.floor(b.x)+6,Z=Math.floor(b.z)+6,N=['liso','#101012'],Bl=['liso','#f4efe4'],o=[];
const w=(x,z,d,af,ad,id='entera')=>o.push([['p',0,x,z,d].join('|'),[id,...(af?N:Bl),...(ad?N:Bl)]]);
for(let i=0;i<5;i++)for(let k=0;k<4;k++)o.push(['s|0|'+(X+i)+'|'+(Z+k),['tablas','#b9854f']]);
for(let i=0;i<5;i++){w(X+i,Z,0,false,true);w(X+i,Z+4,0,true,false,i<3?'cristal':'entera')}
for(let k=0;k<4;k++){w(X,Z+k,1,false,true);w(X+5,Z+k,1,true,false)}
for(let k=4;k<7;k++)w(X+5,Z+k,1,true,true);for(let i=0;i<3;i++)w(X+6+i,Z+2,0,true,true,'media');
const r=CONSTRUIR.cambiar(o,true);setHour(11);return [X,Z,r,JSON.parse(CONSTRUIR.exportar()).filter(q=>q[0][0]=='p').length]});console.log(c);
console.log(await p.evaluate(([X,Z])=>{const C=CONSTRUIR,r=[];const V=(window.VV||[]);return JSON.stringify([C.cambiar([['a|0|'+(X+5)+'|'+(Z+1)+'|1',['simple1',0,0]]],true),C.cambiar([['a|0|'+(X+3)+'|'+(Z+4)+'|0',['arco',0,0]]],true)])},c));
const mira=async(n,x,z,tx,tz,y=1.3)=>{await p.evaluate(([x,z,tx,tz,y])=>{const j=JUG[0];j.P.x=x-j.WR.x;j.P.z=z-j.WR.z;j.P.y=0;j.P.yaw=Math.atan2(tx-x,z-tz);j.P.pitch=Math.atan2(y-1.65,Math.hypot(tx-x,tz-z));j.CAM.fp=true},[c[0]+x,c[1]+z,c[0]+tx,c[1]+tz,y]);await W(1800);await p.screenshot({path:'/tmp/f'+n+'.png'})};
await mira(1,2,10,4.6,5.5);await mira(2,8,3.2,5,1.5);await mira(3,3,6.4,3.5,4,1.4);await p.evaluate(()=>setHour(22));await mira(4,1.5,9,4.8,5.5);
console.log(p.E.slice(0,4));process.exit()})().catch(e=>{console.log(e);process.exit(1)})
