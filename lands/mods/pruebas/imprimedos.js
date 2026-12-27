// uno construye y el otro mira: a los dos les queda lo mismo, sin errores. node imprimedos.js
const B=require('./basev');const {PeerServer}=require('/home/claude/peer/node_modules/peer');
(async()=>{PeerServer({port:9894,path:'/',host:'127.0.0.1'});const P=8300+Math.floor(Math.random()*400);await B.server(P);const b=await B.abrir();
const A=await B.pagina(b,{port:P,peer:9894,nom:'Ana'});await A.setViewportSize({width:1000,height:800});await A.ir();await A.boton('Nueva partida');await A.waitForTimeout(400);await A.boton('Libre');await A.waitForTimeout(200);await A.boton('Empezar');await A.waitForTimeout(4500);await A.evaluate(()=>crear());await A.waitForFunction(()=>NET.cod);const cod=await A.evaluate(()=>NET.cod);
const C=await B.pagina(b,{port:P,peer:9894,nom:'Beto'});await C.goto('http://127.0.0.1:'+P+'/lands/#'+cod);await C.waitForFunction(()=>typeof NET!=='undefined'&&NET.on&&JUG.length>1&&window.CONSTRUIR,null,{timeout:60000});await C.waitForTimeout(5000);
const herr=t=>A.evaluate(t=>{const b=[...document.querySelectorAll('button')].find(b=>b.offsetParent&&(b.getAttribute('aria-label')||b.title||b.textContent).trim().startsWith(t));if(b)b.click();return !!b},t);
// Beto entra y sale de construir, así ya tiene ese dibujo listo
await C.evaluate(()=>CONSTRUIR.abrir());await C.waitForTimeout(2500);await C.keyboard.press('KeyB');await C.waitForTimeout(1500);
await A.evaluate(()=>CONSTRUIR.abrir());await A.waitForTimeout(3000);console.log('cuarto',await herr('Cuarto'));await A.waitForTimeout(400);
await A.mouse.move(380,300);await A.waitForTimeout(500);await A.mouse.down();await A.waitForTimeout(300);for(const [x,y] of [[450,340],[540,400],[640,470]]){await A.mouse.move(x,y);await A.waitForTimeout(300)}await A.mouse.up();
for(let i=0;i<3;i++)await C.screenshot({path:'/tmp/id-'+i+'.png'});await C.waitForTimeout(2000);
const n=p=>p.evaluate(()=>JSON.parse(CONSTRUIR.exportar()).map(o=>o[0]).sort().join());const a=await n(A),c=await n(C);console.log('iguales',a===c,a.split(',').length);
await A.keyboard.press('Control+z');await A.waitForTimeout(1500);console.log('deshacer',(await n(A)).split(',').length,(await n(C)).split(',').length);await A.keyboard.press('Control+y');await A.waitForTimeout(1500);console.log('rehacer',(await n(A))===a,(await n(C))===a);
console.log(A.E.slice(0,3),C.E.slice(0,3));process.exit()})().catch(e=>{console.log(String(e).slice(0,700));process.exit()})
