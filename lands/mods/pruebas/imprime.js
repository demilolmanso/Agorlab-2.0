// la impresora del Gremio: cuadros de un cuarto, un mueble y un techo saliendo. node imprime.js
const B=require('./basev');(async()=>{const P=8300+Math.floor(Math.random()*400);await B.server(P);const b=await B.abrir();const p=await B.pagina(b,{port:P});await p.setViewportSize({width:1000,height:800});await p.ir();await p.boton('Nueva partida');await p.waitForTimeout(300);await p.boton('Libre');await p.waitForTimeout(200);await p.boton('Empezar');await p.waitForTimeout(3000);await p.listo();await p.waitForTimeout(3000);
await p.evaluate(()=>{MOTOR.cambiar('gra',1);CLIMA.elegir('pocas');setHour(10)});
await p.evaluate(()=>CONSTRUIR.abrir());await p.waitForTimeout(4000);
const herr=async t=>{const ok=await p.evaluate(t=>{const b=[...document.querySelectorAll('button')].find(b=>b.offsetParent&&(b.getAttribute('aria-label')||b.title||b.textContent).trim().startsWith(t));if(b)b.click();return !!b},t);await p.waitForTimeout(500);return ok};
const n=()=>p.evaluate(()=>{const o={};for(const [k] of JSON.parse(CONSTRUIR.exportar()))o[k[0]]=(o[k[0]]||0)+1;return JSON.stringify(o)});
const fotos=async(q,k)=>{for(let i=0;i<k;i++)await p.screenshot({path:`/tmp/im-${q}${i}.png`})};
const tira=async(a,z)=>{await p.mouse.move(...a);await p.waitForTimeout(600);await p.mouse.down();await p.waitForTimeout(300);for(let i=1;i<=4;i++){await p.mouse.move(a[0]+(z[0]-a[0])*i/4,a[1]+(z[1]-a[1])*i/4);await p.waitForTimeout(250)}await p.mouse.up()};
console.log('cuarto',await herr('Cuarto'));await tira([380,300],[640,470]);await fotos('c',6);await p.waitForTimeout(1500);console.log(await n());await p.screenshot({path:'/tmp/im-cz.png'});
console.log('muebles',await herr('Muebles'));await p.evaluate(()=>[...document.querySelectorAll('.obC')].filter(b=>b.offsetParent)[2]?.click());await p.mouse.move(500,370);await p.waitForTimeout(1200);await p.mouse.down();await p.waitForTimeout(80);await p.mouse.up();await fotos('m',6);await p.waitForTimeout(1200);console.log(await n());await p.screenshot({path:'/tmp/im-mz.png'});
console.log('techo',await herr('Techo'));await tira([380,300],[640,470]);await fotos('t',6);await p.waitForTimeout(1500);console.log(await n());await p.screenshot({path:'/tmp/im-tz.png'});
await p.evaluate(()=>CONSTRUIR.cerrar?.());console.log(p.E.slice(0,6));process.exit()})().catch(e=>{console.log(String(e).slice(0,900));process.exit()})
