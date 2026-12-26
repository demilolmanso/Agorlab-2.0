// Liviano: bordes del mar y la arena contra el barco, la casa, una pileta y con la pantalla dividida
const B=require('./base');(async()=>{await B.server(8193);const b=await B.abrir();const p=await B.pagina(b,{port:8193});const W=ms=>p.waitForTimeout(ms);await p.ir();await p.boton('Nueva partida');await W(500);await p.boton('Empezar');await W(3000);await p.evaluate(()=>MOTOR.cambiar('gra',0));await W(1000);
await p.evaluate(()=>{setHour(12.8);const b=CONSTRUIR.muebles().find(m=>m.clave==='m|baul');const [a,c]=AGUA.haciaElMar(b.x,b.z);let q;for(let r=10;r<300&&!q;r++){const X=b.x+a*r,Z=b.z+c*r;if(AGUA.nivel-AGUA.piso(X,Z)>3.5)q=[X,Z]}const g=Math.atan2(a,c);
 CONSTRUIR.cambiar([['m|barco1',['progresion:barco',0,+q[0].toFixed(2),AGUA.nivel,+q[1].toFixed(2),0,0,Math.round(((g*1800/Math.PI)%3600+3600)%3600),0]]]);window.Q=q;window.D=[a,c];
 const X=Math.floor(b.x+a*22),Z=Math.floor(b.z+c*22),o=[],PI_=[];for(let x=0;x<3;x++)for(let z=0;z<3;z++)PI_.push(['q|0|'+(X+x)+'|'+(Z+z+5),[3]]);const D=['liso','#f4efe4'];for(let i=0;i<4;i++)for(const [x,z,d] of [[X+i,Z,0],[X+i,Z+4,0],[X,Z+i,1],[X+4,Z+i,1]])o.push([['p',0,x,z,d].join('|'),[i%2?'cristal':'entera',...D,...D]]);window.RR=[CONSTRUIR.cambiar(PI_,true),CONSTRUIR.cambiar(o,true),X,Z,b.x,b.z,a,c,o[9]];window.C=[X,Z];
 window.VE=(x,z,X,Z,al,pi)=>{const j=JUG[0];j.P.x=x-j.WR.x;j.P.z=z-j.WR.z;j.P.y=0;j.P.yaw=Math.atan2(X-x,z-Z);j.P.pitch=pi;j.CAM.fp=true;window.AL=al;if(!window.ALP){window.ALP=1;MOTOR.vista(c=>{if(AL){c.lejos=.05;c.mover=[0,AL,0]}})}}});
let n=0;const f=async()=>{await W(3500);await p.screenshot({path:'/tmp/n'+(++n)+'.png'});console.log(n,await p.evaluate(()=>[AJ.gra,bw,bh,gl.getError()].join()))};
await p.evaluate(()=>VE(Q[0]-D[0]*9-D[1]*7,Q[1]-D[1]*9+D[0]*7,Q[0],Q[1],3.5,-.25));await f();
console.log(await p.evaluate(()=>JSON.stringify(RR)));
await p.evaluate(()=>VE(C[0]-6,C[1]+6,C[0]+3,C[1]+3,1.5,-.2));await f();
await p.evaluate(()=>VE(C[0]-2,C[1]+3,C[0]+1.5,C[1]+6.5,1.5,-.6));await f();
await p.evaluate(()=>{VE(Q[0]-D[0]*14,Q[1]-D[1]*14,Q[0],Q[1],0,-.15);dividir(true)});await f();
await p.evaluate(()=>{dividir(false)});await f();
console.log(p.E.slice(0,4));await b.close();process.exit()})().catch(e=>{console.log(e);process.exit(1)})
