// el cielo de noche en Liviano, con nubes, con tormenta y subiendo al espacio
const B=require('./basev');(async()=>{const P=8300+Math.floor(Math.random()*400);await B.server(P);const b=await B.abrir();const p=await B.pagina(b,{port:P});await p.setViewportSize({width:1366,height:608});await p.ir();await p.boton('Nueva partida');await p.waitForTimeout(500);await p.boton('Empezar');await p.waitForTimeout(3000);
const pone=(g,pi)=>p.evaluate(([g,pi])=>{MOTOR.cambiar('gra',g);setHour(23);JUG[0].P.pitch=pi;JUG[0].P.yaw=1.6},[g,pi]),foto=n=>p.screenshot({path:'/tmp/nu-'+n+'.png'});
await pone(0,.6);await p.waitForTimeout(4000);await foto('liv');
for(const c of ['nublado','electrica']){await p.evaluate(c=>CLIMA.elegir(c),c);await p.waitForTimeout(c=='nublado'?14000:22000);await pone(2,.5);await p.waitForTimeout(1500);await foto(c)}
await p.evaluate(()=>{CLIMA.elegir('despejado');window.Y=null;MOTOR.cuando('paso',()=>{if(window.Y){const P=JUG[0].P;P.y=Y[0];P.vx=P.vy=P.vz=0;P.pitch=Y[1]}},99);dispatchEvent(new KeyboardEvent('keydown',{code:'KeyX'}))});await p.waitForTimeout(9000);
for(const [n,y] of [['e1',[1500,.2]],['e2',[4000,.1]],['e3',[13500,-.3]]]){await p.evaluate(y=>{setHour(23);window.Y=y},y);await p.waitForTimeout(3500);await foto(n)}
console.log(p.E.slice(0,4));await b.close();process.exit()})().catch(e=>{console.log(String(e).slice(0,600));process.exit()})
