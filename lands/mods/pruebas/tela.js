// los cuadraditos en el cielo desde la cima: node tela.js — compara variantes del shader de los rayos sobre la misma vista
const B=require('./basev');(async()=>{const P=9900+Math.floor(Math.random()*90);await B.server(P);const b=await B.abrir();const p=await B.pagina(b,{port:P});await p.setViewportSize({width:1366,height:608});await p.ir();await p.boton('Nueva partida');await p.waitForTimeout(500);await p.boton('Empezar');await p.waitForTimeout(4000);
await p.evaluate(()=>{MOTOR.cambiar('gra',2);CLIMA.elegir('pocas');setHour(17.3);const c=RELIEVE.centro;let t={h:0};for(let x=-300;x<=300;x+=12)for(let z=-300;z<=300;z+=12){const h=RELIEVE.nat(c.x+x,c.z+z);if(h>t.h)t={h,x:c.x+x,z:c.z+z}}const q=JUG[0];q.P.x=t.x-q.WR.x;q.P.z=t.z-q.WR.z});await p.waitForTimeout(3000);
await p.evaluate(()=>{const q=JUG[0];q.P.yaw=Math.atan2(SUN[0],-SUN[2])-.45;q.P.pitch=.1});await p.waitForTimeout(7000);
const fs=await p.evaluate(()=>{const q=PV().p;return gl.getAttachedShaders(q).map(s=>gl.getShaderSource(s)).find(s=>s.includes('float NS='))});
const mx=await p.evaluate(()=>gl.getAttachedShaders(PM().p).map(s=>gl.getShaderSource(s)).find(s=>s.includes('uV')));require('fs').writeFileSync('/tmp/mezcla.glsl',mx);
// el tiempo queda quieto: los cuadros se piden a mano, siempre con la misma hora
await p.evaluate(()=>{window.raf=requestAnimationFrame.bind(window);window.requestAnimationFrame=()=>0;MOTOR.saltear=null;window.TT=performance.now()});await p.waitForTimeout(800);
const foto=async n=>{for(let i=0;i<3;i++)await p.evaluate(()=>new Promise(f=>raf(()=>{cuadro(TT);f()})));await p.screenshot({path:'/tmp/te-'+n+'.png'})};
await foto('hoy');
console.log(await p.evaluate(()=>[JSON.stringify([bw,bh,VO.w,VO.h]),JUG[0].P.g].join(' ')));
const V=JSON.parse(process.argv[2]||'{}');for(const n in V){let f=fs,g=mx;for(const[a,c]of V[n]){if(!f.includes(a)&&!g.includes(a))console.log('NO ESTÁ',a);f=f.split(a).join(c);g=g.split(a).join(c)}
const ms=await p.evaluate(([f,g])=>{for(const[o,t]of[[PV(),f],[PM(),g]]){const n=armarProg(VQ,t);Object.defineProperty(o,'p',{value:n.p,configurable:true});Object.defineProperty(o,'u',{value:n.u,configurable:true})}},[f,g]);await foto(n)}
console.log(p.E.slice(0,3));process.exit()})().catch(e=>{console.log(String(e).slice(0,500));process.exit()})
