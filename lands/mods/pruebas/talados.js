// talar de a dos: Beto (invitado) tala, y los dos ven lo mismo; el que entra después también. node talados.js
const B=require('./basev');const {PeerServer}=require('/home/claude/peer/node_modules/peer');
(async()=>{PeerServer({port:9895,path:'/',host:'127.0.0.1'});const P=8300+Math.floor(Math.random()*400);await B.server(P);const b=await B.abrir();
const A=await B.pagina(b,{port:P,peer:9895,nom:'Ana'});await A.ir();await A.boton('Nueva partida');await A.waitForTimeout(400);await A.boton('Empezar');await A.waitForTimeout(4500);await A.evaluate(()=>crear());await A.waitForFunction(()=>NET.cod);const cod=await A.evaluate(()=>NET.cod);
const entra=async(n,o={})=>{const C=await B.pagina(b,{port:P,peer:9895,nom:n,...o});await C.goto('http://127.0.0.1:'+P+'/lands/#'+cod);await C.waitForFunction(()=>typeof NET!=='undefined'&&NET.on&&JUG.length>1&&window.TALAR&&window.BIOMAS,null,{timeout:60000});await C.waitForTimeout(5000);return C};
const C=await entra('Beto',{cel:{width:844,height:390}});
const pon=(p,dx,dz,q)=>p.evaluate(([dx,dz,q])=>{const j=JUG[0];if(!q){const c=CONSTRUIR.muebles().find(m=>/carpa/.test(m.mueble));const l=BIOMAS.zona(c.x-270,c.z,120).filter(q=>q[9]!==undefined&&TALAR.da(q)===2);window.Q=l[0]}else window.Q=q;j.P.x=Q[1]+dx-j.WR.x;j.P.z=Q[2]+dz-j.WR.z;j.P.yaw=Math.atan2(-dx,dz);return Q},[dx,dz,q||null]);
const q=await pon(C,-1.2,0);await pon(A,-1,4,q);await C.waitForTimeout(5000);console.log('árbol',q[0],q[9]);
await C.evaluate(()=>PESCA.taller().cambiarManos(JUG[0],[0,['hacha','m|hachabeto']]));await C.waitForTimeout(1500);console.log('Beto, celular:',await C.us());await C.evaluate(()=>document.getElementById('coUsa').click());
await A.waitForTimeout(2500);await A.screenshot({path:'/tmp/td-0.png'});console.log(await A.evaluate(()=>JSON.stringify([...TALAR.hacha].map(([j,g])=>({ver:g.ver,t:g.t,qu:g.quieta,m:g.mano,c:g.cosa&&[g.cosa.x-j.P.x-j.WR.x,g.cosa.y-j.P.g,g.cosa.z-j.P.z-j.WR.z,g.cosa.visible],wr:[j.WR.x,JUG[0].WR.x]})))));console.log('Ana ve',await A.evaluate(()=>JSON.stringify([[...TALAR.hacha.keys()].map(j=>j.nombre||j.id),[...TALAR.heridos].map(h=>[h[0],h[1].n])])));
for(let i=0;i<30;i++){await A.waitForTimeout(700);if(await A.evaluate(()=>TALAR.caen.length))break}await A.screenshot({path:'/tmp/td-1.png'});await A.waitForTimeout(12000);
const est=p=>p.evaluate(()=>JSON.stringify([[...TALAR.talados],CONSTRUIR.muebles().filter(m=>/troncos/.test(m.mueble)).map(m=>[m.clave,TALAR.cuenta.tro[m.clave]]).sort(),TALAR.tocones.size,PESCA.taller().MANOS.get(JUG[0])||0]));
console.log('Ana ',await est(A));console.log('Beto',await est(C));
// Beto agarra uno, soltando el hacha
await C.evaluate(()=>{PESCA.taller().cambiarManos(JUG[0],[0,0]);const m=CONSTRUIR.muebles().find(m=>/troncos/.test(m.mueble)),j=JUG[0];j.P.x=m.x-1.2-j.WR.x;j.P.z=m.z-j.WR.z;j.P.yaw=Math.PI/2;j.P.pitch=-.85;j.CAM.fp=true;j.CAM.c=0});await C.waitForTimeout(2000);console.log(await C.us());await C.evaluate(()=>document.getElementById('coUsa').click());await C.waitForTimeout(1500);console.log('Ana ',await est(A));console.log('Beto',await est(C));
const D=await entra('Caro');await D.waitForTimeout(2000);console.log('Caro',await est(D));
// dormir, guardar y volver a abrir
console.log('crece',await A.evaluate(()=>{const d=JSON.parse(leer('progresion-mundo')||'{}');return Object.keys(d).join()}));
console.log(A.E.slice(0,3),C.E.slice(0,3),D.E.slice(0,3));process.exit()})().catch(e=>{console.log(String(e).slice(0,700));process.exit()})
