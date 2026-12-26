// el techo sigue la pared de abajo: vidrio, negra, ladrillo y mezclada. Una de un agua y otra de dos
const B=require('./base.js');const FALTA=process.argv[2];
(async()=>{await B.server(8181);const b=await B.abrir();const p=await B.pagina(b,{port:8181});const W=ms=>p.waitForTimeout(ms);await p.ir();console.log((await p.fallas()).filter(q=>q[2]!=='ok'));await p.boton('Nueva partida');await W(800);await p.boton('Empezar');await W(3000);
const c=await p.evaluate(()=>{const b=CONSTRUIR.muebles().find(m=>m.mueble==='progresion:carpa');const X=Math.floor(b.x)+6,Z=Math.floor(b.z)+6,o=[];
const casa=(X,Z,a,l,mat,techo,sent)=>{const w=(x,z,d,af)=>{const m=mat(x-X,z-Z,d);const A=m.a||['liso','#101012'],D=['liso','#f4efe4'];o.push([['p',0,x,z,d].join('|'),[m.id||'entera',...(af?A:D),...(af?D:A)]])};
for(let i=0;i<a;i++)for(let k=0;k<l;k++)o.push(['s|0|'+(X+i)+'|'+(Z+k),['tablas','#b9854f']]);for(let i=0;i<a;i++){w(X+i,Z,0,false);w(X+i,Z+l,0,true)}for(let k=0;k<l;k++){w(X,Z+k,1,false);w(X+a,Z+k,1,true)}
o.push([['t',0,X,Z,X+a,Z+l].join('|'),[techo,'tejas',0,sent,.6]])};
casa(X,Z,4,4,()=>({id:'cristal'}),'agua1',0);casa(X+7,Z,4,4,()=>({}),'aguas2',0);casa(X+14,Z,5,4,(i,k,d)=>i<2||k<2?{a:['ladrillo',0]}:{id:'cristal'},'agua1',0);
const r=CONSTRUIR.cambiar(o,true);setHour(11);return [X,Z,r]});console.log(c);
const mira=async(n,x,z,tx,tz,y=2,sube=0)=>{await p.evaluate(([x,z,tx,tz,y,s])=>{const j=JUG[0];if(!window.VS){window.VS=1;MOTOR.vista(c=>{if(window.SB){c.lejos=.05;c.mover=[0,SB,0]}})}window.SB=s;j.P.x=x-j.WR.x;j.P.z=z-j.WR.z;j.P.y=0;j.P.yaw=Math.atan2(tx-x,z-tz);j.P.pitch=Math.atan2(y-1.65-s,Math.hypot(tx-x,tz-z));j.CAM.fp=true},[c[0]+x,c[1]+z,c[0]+tx,c[1]+tz,y,sube]);await W(1900);await p.screenshot({path:'/tmp/f'+n+'.png'})};
await mira(1,-3,10.5,2,2,2.4,1.5);await mira(2,13,10,9,3,2.6);await mira(3,21.5,9.5,16.5,3,2.4,1);await mira(4,2,2.8,2.5,.2,3);
// cambiar una pared lejos del origen del techo cambia el techo
await p.evaluate(([X,Z])=>{for(const k of [0,1,2,3])CONSTRUIR.cambiar([[['p',0,X+11,Z+k,1].join('|'),['entera','ladrillo',0,'liso',0]]],true)},c);await mira(5,16,7,11,2,2.6);await p.evaluate(()=>setHour(21.5));await mira(6,-3,10.5,2,2,2.4,1.5);
console.log(p.E.slice(0,4));process.exit()})().catch(e=>{console.log(e);process.exit(1)})
