const B=require('./basev');(async()=>{const P=8300+Math.floor(Math.random()*400);await B.server(P);const b=await B.abrir();const p=await B.pagina(b,{port:P});await p.setViewportSize({width:1366,height:768});await p.ir();await p.boton('Nueva partida');await p.waitForTimeout(500);await p.boton('Empezar');await p.waitForTimeout(5000);
const c=await p.evaluate(()=>RELIEVE.centro);console.log(JSON.stringify(c));
// lugares: cerca de la montaña, sin árboles a menos de 14 m para el lado que se mira
const L=await p.evaluate(()=>{const c=RELIEVE.centro,o={};const libre=(x,z,yaw)=>{const l=BIOMAS.zona(x,z,60);let n=0;for(const q of l){if(/helecho|flor|trebol|hoja|hongo|ramit|guija/.test(q[0]))continue;const dx=q[1]-x,dz=q[2]-z,f=dx*Math.sin(yaw)-dz*Math.cos(yaw),s=Math.abs(dx*Math.cos(yaw)+dz*Math.sin(yaw));if(Math.hypot(dx,dz)<9)n+=9;else if(f>0&&f<45&&s<f*.55)n+=1}return n};
const busca=(ok,mira,r0,r1)=>{let m=null;for(let i=0;i<260;i++){const a=i*2.4,r=r0+(r1-r0)*((i*.618)%1),x=c.x+Math.cos(a)*r,z=c.z+Math.sin(a)*r,h=RELIEVE.nat(x,z);if(AGUA.costa(x,z)>-75||!ok(h))continue;const y=mira(x,z),n=libre(x,z,y)+Math.random()*.3;if(!m||n<m.n)m={x,z,y,n,h}}return m};
const alCentro=(x,z)=>Math.atan2(c.x-x,-(c.z-z)),afuera=(x,z)=>alCentro(x,z)+Math.PI;
o.valle=busca(h=>h<30,alCentro,c.r*.8,c.r*1.15);o.ladera=busca(h=>h>85&&h<140,afuera,c.r*.12,c.r*.6);let t={h:0};for(let x=-300;x<=300;x+=12)for(let z=-300;z<=300;z+=12){const h=RELIEVE.nat(c.x+x,c.z+z);if(h>t.h)t={h,x:c.x+x,z:c.z+z}}o.cima={...t,y:Math.atan2(80-t.x,-(-645-t.z))};return o});console.log(JSON.stringify(L));
const ir=async(n,x,z,yaw,pi,h,cl)=>{await p.evaluate(([x,z,yaw,pi,h,cl])=>{MOTOR.cambiar('gra',2);CLIMA.elegir(cl);setHour(h);const q=JUG[0];q.P.x=x-q.WR.x;q.P.z=z-q.WR.z;q.P.yaw=yaw;q.P.pitch=pi},[x,z,yaw,pi,h,cl||'pocas']);await p.waitForTimeout(9000);await p.screenshot({path:'/tmp/po-'+n+'.png'})};
await ir('playa',62,-600,Math.atan2(c.x-62,-(c.z+600)),.1,9.5);
await ir('valle',L.valle.x,L.valle.z,L.valle.y,.14,10);await ir('valle2',L.valle.x,L.valle.z,L.valle.y+.35,.12,18);
await ir('ladera',L.ladera.x,L.ladera.z,L.ladera.y,-.05,15.5);await ir('ladera2',L.ladera.x,L.ladera.z,L.ladera.y+.7,-.1,17.4);
await ir('cima',L.cima.x,L.cima.z,L.cima.y,-.22,16.5);await ir('cima2',L.cima.x,L.cima.z,L.cima.y+2.2,-.2,9);
await ir('bosque',-150,-640,-1.57,.02,16.4);await ir('noche',L.valle.x,L.valle.z,L.valle.y,.3,22.5,'despejado');
console.log(p.E.slice(0,3));process.exit()})().catch(e=>{console.log(String(e).slice(0,500));process.exit()})
