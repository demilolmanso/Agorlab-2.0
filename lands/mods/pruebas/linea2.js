// de noche, la casa de vidrio desde abajo: que no se vea ninguna línea a la altura del techo de antes
const B=require('./base.js');
(async()=>{await B.server(8201);const b=await B.abrir();const p=await B.pagina(b,{port:8201});const W=ms=>p.waitForTimeout(ms);await p.setViewportSize({width:1366,height:768});await p.ir();await p.boton('Nueva partida');await W(800);await p.boton('Empezar');await W(3000);
const c=await p.evaluate(()=>{const b=CONSTRUIR.muebles().find(m=>m.mueble==='progresion:carpa');const X=Math.floor(b.x)-14,Z=Math.floor(b.z)+6,o=[],D=['liso','#f4efe4'];const w=(x,z,d)=>o.push([['p',0,x,z,d].join('|'),['cristal',...D,...D]]);
for(let i=0;i<6;i++)for(let k=0;k<8;k++)if(k<5||i<4)o.push(['s|0|'+(X+i)+'|'+(Z+k),['tablas','#b9854f']]);
for(let i=0;i<6;i++)w(X+i,Z,0);for(let i=0;i<4;i++)w(X+i,Z+8,0);for(let i=4;i<6;i++)w(X+i,Z+5,0);for(let k=0;k<8;k++)w(X,Z+k,1);for(let k=0;k<5;k++)w(X+6,Z+k,1);for(let k=5;k<8;k++)w(X+4,Z+k,1);
o.push([['t',0,X,Z,X+6,Z+5].join('|'),['agua1','tejuelas',0,0,.6]]);o.push([['t',0,X,Z+5,X+4,Z+8].join('|'),['agua1','tejuelas',0,0,.6]]);CONSTRUIR.cambiar(o,true);return [X,Z]});
const mira=async(n,h,x,z,tx,tz,y)=>{await p.evaluate(([x,z,tx,tz,y,h])=>{setHour(h);const j=JUG[0];j.P.x=x-j.WR.x;j.P.z=z-j.WR.z;j.P.y=0;j.P.yaw=Math.atan2(tx-x,z-tz);j.P.pitch=Math.atan2(y-1.65,Math.hypot(tx-x,tz-z));j.CAM.fp=true},[c[0]+x,c[1]+z,c[0]+tx,c[1]+tz,y,h]);await W(2500);await p.screenshot({path:'/tmp/l'+n+'.png'})};
await p.evaluate(()=>{if(typeof ponerGraf=='function')ponerGraf(2)});let n=0;
await mira(++n,15,2,7.5,2,5,3);await mira(++n,15,1,6,2,5,3);await mira(++n,15,2,3,2,5,3.2);await mira(++n,22.5,2,7.5,2,5,3);await mira(++n,22.5,1,6,2,5,3);await mira(++n,22.5,2,3,2,5,3.2);
console.log(p.E.slice(0,3));process.exit()})()
