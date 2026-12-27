// de a dos: uno escala y se tira, el otro lo mira. Después: hasta arriba de una pared, con el vuelo prendido, y en una casa. node escalados.js
const B=require('./basev');const {PeerServer}=require('/home/claude/peer/node_modules/peer');
(async()=>{PeerServer({port:9894,path:'/',host:'127.0.0.1'});const P=8300+Math.floor(Math.random()*400);await B.server(P);const b=await B.abrir();
const A=await B.pagina(b,{port:P,peer:9894,nom:'Ana'});await A.setViewportSize({width:800,height:450});await A.ir();await A.boton('Nueva partida');await A.waitForTimeout(400);await A.boton('Empezar');await A.waitForTimeout(4500);
if(!(await A.evaluate(()=>!!RELIEVE.centro))){console.log('sin montaña');process.exit()}
await A.evaluate(()=>crear());await A.waitForFunction(()=>NET.cod);const cod=await A.evaluate(()=>NET.cod);
const C=await B.pagina(b,{port:P,peer:9894,nom:'Beto'});await C.setViewportSize({width:500,height:280});await C.goto('http://127.0.0.1:'+P+'/lands/#'+cod);await C.waitForFunction(()=>typeof NET!=='undefined'&&NET.on&&JUG.length>1&&window.RELIEVE&&RELIEVE.centro,null,{timeout:60000});await C.waitForTimeout(5000);
const L=await A.evaluate(()=>{MOTOR.cambiar('gra',2);setHour(11);const c=RELIEVE.centro,R=[];for(let a=0;a<72;a++){const u=Math.cos(a*.0873),w=Math.sin(a*.0873);for(let r=c.r*.75;r>40;r-=2){const x=c.x+u*r,z=c.z+w*r,h=RELIEVE.nat(x,z),h1=RELIEVE.nat(x-u*3,z-w*3),h2=RELIEVE.nat(x-u*14,z-w*14);if(Math.abs(h1-h)<2&&h2-h>20){R.push({x,z,u,w,yaw:Math.atan2(-u,w),sube:h2-h});break}}}R.sort((a,b)=>b.sube-a.sube);return R[0]});
const ir=(p,x,z,yaw)=>p.evaluate(([x,z,yaw])=>{const j=JUG[0];j.P.x=x-j.WR.x;j.P.z=z-j.WR.z;j.P.yaw=yaw;j.P.pitch=.15},[x,z,yaw]);
await ir(C,L.x,L.z,L.yaw);await ir(A,L.x+L.u*4-L.w*2.5,L.z+L.w*4+L.u*2.5,L.yaw-.35);await C.waitForTimeout(3500);
const dice=p=>p.evaluate(()=>JUG.map(j=>[j.paso?.name||'-',(j.P.x+j.WR.x).toFixed(1),(j.P.z+j.WR.z).toFixed(1),'cadera '+(j.BN[7]).toFixed(1)].join(' ')).join(' | '));
await C.evaluate(()=>{K.KeyW=true});await C.waitForTimeout(5500);console.log('Beto ',await dice(C));console.log('Ana ve',await dice(A));await A.screenshot({path:'/tmp/ed-1.png'});
await C.evaluate(()=>{K.KeyW=false});await C.evaluate(()=>ESCALAR.soltar());await C.waitForTimeout(500);console.log('cae: Beto ',await dice(C));console.log('     Ana ve',await dice(A));await A.screenshot({path:'/tmp/ed-2.png'});await C.waitForTimeout(3500);console.log('tirado: Beto ',await dice(C));console.log('     Ana ve',await dice(A));
await C.evaluate(()=>{JUG[0].P.jq=true});await C.waitForTimeout(1800);console.log('parado: Beto ',await dice(C));console.log('     Ana ve',await dice(A));console.log(C.E.slice(0,3));await C.close();
// hasta arriba, corriendo
await ir(A,L.x,L.z,L.yaw);await A.waitForTimeout(2500);await A.evaluate(()=>{K.KeyW=K.ShiftLeft=true});let vio=0,t=0;for(;t<90;t++){await A.waitForTimeout(700);const q=await A.evaluate(()=>[JUG[0].paso?.name||'',(JUG[0].P.g).toFixed(1)]);if(q[0]){vio++;if(vio==14)await A.screenshot({path:'/tmp/ed-3.png'})}else if(vio>3){console.log('arriba en',(vio*.7).toFixed(0),'s, altura',q[1]);break}}
await A.evaluate(()=>{K.KeyW=K.ShiftLeft=false});await A.waitForTimeout(600);await A.screenshot({path:'/tmp/ed-4.png'});
// un salto solo no afloja; dos sí; con el vuelo prendido, dos vuelan
const esp=()=>A.keyboard.press('Space');const pa=()=>A.evaluate(()=>JUG[0].paso?.name||'-');await A.evaluate(()=>MOTOR.cambiar('vuelo',false));await ir(A,-60,-640,0);await A.waitForTimeout(3000);
await esp();await A.waitForTimeout(500);const uno=await pa();await A.waitForTimeout(1500);await esp();await A.waitForTimeout(200);await esp();await A.waitForTimeout(500);const dos=await pa();await A.waitForTimeout(1500);await esp();await A.waitForTimeout(1200);const tres=await pa();console.log('un salto',uno,'· dos',dos,'· otra vez',tres,'· se puede volar',await A.evaluate(()=>ICARO.sePuede));
// contra una pared construida: no la atraviesa
console.log('casa',await A.evaluate(async()=>{const j=JUG[0],x=Math.round(j.P.x+j.WR.x),z=Math.round(j.P.z+j.WR.z);const antes=j.P.z+j.WR.z;const ops=[];for(let i=-3;i<3;i++)ops.push(['w|0|h|'+(x+i)+'|'+(z-4),null]);return typeof CONSTRUIR.correr}));
console.log(A.E.slice(0,3));process.exit()})().catch(e=>{console.log(String(e).slice(0,600));process.exit()})
