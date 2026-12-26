// las baterías: se agarran con su carga, van al barco, el barco gasta, se duerme y al volver sigue todo
const B=require('./base.js'),fs=require('fs');const r=fs.readFileSync;const cel=process.argv[2]==='cel'?{width:844,height:390}:null;
fs.readFileSync=(f,...a)=>{if(!/progresion\.landsmod$/.test(String(f)))return r(f,...a);let t=r(f,'utf8');t=t.replace('function viajesDormido(','window.__D={am:()=>amanecer(),c:CUENTA,pedir,get B(){return BARCOS},cargaB:b=>cargaB(b),manda(f,s){MANDO={f,s}},nav:(b,d)=>navegar(b,d),get E(){return ESTOY}};function viajesDormido(');return a[0]?t:Buffer.from(t)};
(async()=>{await B.server((cel?8142:8141));const b=await B.abrir();const p=await B.pagina(b,{port:(cel?8142:8141),cel});const W=ms=>p.waitForTimeout(ms);
await p.ir();await p.boton('Nueva partida');await W(800);await p.boton('Empezar');await W(3500);
await p.evaluate(()=>{__D.c.pide.push('progresion:barco')});
const cama=()=>p.evaluate(()=>{const c=CONSTRUIR.muebles().find(m=>m.mueble==='progresion:carpa'),j=JUG[0];const s=Math.sin(c.giro),k=Math.cos(c.giro);const x=c.x+2.6*s,z=c.z+2.6*k;j.P.x=x-j.WR.x;j.P.z=z-j.WR.z;j.P.yaw=Math.atan2(c.x-x,z-c.z);j.P.pitch=-.2;j.CAM.fp=true});
await p.evaluate(()=>setHour(21));await cama();await W(1500);console.log('dormir:',await p.E1());await W(8000);
const e=()=>p.evaluate(()=>JSON.stringify({bb:__D.c.bb,bat:__D.c.bat,m:PESCA.taller().MANOS.get(JUG[0]),s:CONSTRUIR.muebles().filter(m=>/bateria/.test(m.mueble)).map(m=>[m.clave,m.estado,+(ELECTRICAL.carga(m)).toFixed(3)])}));
console.log('barco nuevo',await e());
// una batería al 60 en la arena
await p.evaluate(()=>{const c=CONSTRUIR.muebles().find(m=>m.mueble==='progresion:carpa'),x=c.x+4,z=c.z+3;__D.bx=[x,z];CONSTRUIR.cambiar([['m|batep1',['electrical:bateria',0,x,CONSTRUIR.suelo(x,z,9),z,0,0,60,0]]],true);const j=JUG[0];j.P.x=x-j.WR.x;j.P.z=z+1.3-j.WR.z;j.P.yaw=0;j.P.pitch=-.85;j.CAM.fp=true});await W(2500);
console.log('puesta',await e());await p.screenshot({path:'/tmp/b1.png'});
console.log('cartel de pie:',await p.evaluate(()=>[...document.querySelectorAll('body *')].filter(x=>!x.children.length&&/argada|garrar/.test(x.textContent)&&x.offsetParent).map(x=>x.textContent).join('|')));
await p.evaluate(()=>{JUG[0].AC.cro=true;JUG[0].P.pitch=-.6});await W(1200);await p.screenshot({path:'/tmp/b2.png'});console.log('agachado:',await p.E1());await W(900);console.log('en mano',await e());await p.evaluate(()=>{JUG[0].AC.cro=false;JUG[0].P.pitch=-.15});await W(900);await p.screenshot({path:'/tmp/b3.png'});
await p.evaluate(()=>{JUG[0].CAM.fp=false});await W(1500);await p.screenshot({path:'/tmp/b3b.png'});await p.evaluate(()=>{JUG[0].CAM.fp=true});
// al barco
const alBarco=(lx,lz,yaw,pit)=>p.evaluate(([lx,lz,yaw,pit])=>{const B=[...__D.B.values()][0],j=JUG[0],s=Math.sin(B.giro),c=Math.cos(B.giro);j.P.x=B.x+lx*c+lz*s-j.WR.x;j.P.z=B.z-lx*s+lz*c-j.WR.z;j.P.y=0;j.P.vy=0;j.P.g=B.y+.75;CONSTRUIR.apoyar(B.y+.6);j.P.yaw=Math.PI-B.giro+yaw;j.P.pitch=pit},[lx,lz,yaw,pit]);
await alBarco(-.1,-1.2,1.57,-1.2);await W(2000);await p.screenshot({path:'/tmp/b4.png'});console.log('estoy',await p.evaluate(()=>__D.E&&[__D.E.x,__D.E.z]),'poner:',await p.E1());await W(1200);console.log(await e());await p.screenshot({path:'/tmp/b5.png'});
await alBarco(0,-2.05,1.35,-1.05);await W(1200);await p.screenshot({path:'/tmp/b6.png'});console.log('sacar:',await p.E1());await W(900);console.log(await e());console.log('volver a poner:',await p.E1());await W(700);console.log(await e());
// el timón y el reloj
await alBarco(0,.1,0,-.45);await W(1500);await p.screenshot({path:'/tmp/b7.png'});
// consumo, con las cuentas del juego
console.log(await p.evaluate(()=>{const B=[...__D.B.values()][0],out={};const corre=(f,red,seg)=>{const S=JSON.stringify(__D.c.bb),x=B.x,z=B.z,g=B.giro;B.v=0;B.red=red;__D.c.bb[B.clave]=Array.from({length:10},(_,i)=>['m|x'+i,1e4,i,0]);const a=__D.cargaB(B);__D.manda(f,0);let m=0;const am=AGUA.piso;AGUA.piso=()=>-50;for(let i=0;i<seg*30;i++){const X=B.x,Z=B.z;__D.nav(B,1/30);m+=Math.hypot(B.x-X,B.z-Z)}AGUA.piso=am;const q=(a-__D.cargaB(B))/1e4;[B.x,B.z,B.giro,B.v,B.red]=[x,z,g,0,0];__D.c.bb=JSON.parse(S);B.gasto=0;return {metros:Math.round(m),baterias:+q.toFixed(3),kmPorBateria:+(m/q/1000).toFixed(1)}};out.fondo=corre(1,0,120);out.medio=corre(.5,0,120);out.red=corre(1,1,400);
B.v=0;__D.c.bb[B.clave].forEach(q=>q[1]=0);__D.c.bb[B.clave][0][1]=1000;const am=AGUA.piso;AGUA.piso=()=>-50;__D.manda(1,0);let vm=0,m=0;const x=B.x,z=B.z;for(let i=0;i<30*900;i++){__D.nav(B,1/30);vm=Math.max(vm,B.v);m+=B.v/30}out.reserva={vmax:+vm.toFixed(1),metros:Math.round(m),fin:+B.v.toFixed(3),queda:__D.cargaB(B)};AGUA.piso=am;B.x=x;B.z=z;B.v=0;return JSON.stringify(out)}));
await W(600);await p.screenshot({path:'/tmp/b8.png'});
await p.evaluate(()=>{const B=[...__D.B.values()][0],l=__D.c.bb[B.clave];l[0][1]=3300;l[1][1]=7700;__D.manda(0,0)});
// guardar y volver, con otra en la mano
await p.evaluate(()=>{__D.c.bat['m|enmano1']=4321;PESCA.taller().cambiarManos(JUG[0],[['bateria','m|enmano1'],0]);setHour(21)});await cama();await W(1500);console.log('dormir:',await p.E1());await W(8000);const a=await e();console.log('antes  ',a);
await p.reload();await p.listo();await p.boton0('Mi planeta');await W(700);await p.boton0('Seguir').catch(()=>{});await p.boton0('Jugar').catch(()=>{});await W(12000);console.log('después',await e());
console.log(p.E.slice(0,5));await b.close();process.exit()})().catch(e=>{console.log(e);process.exit(1)})
