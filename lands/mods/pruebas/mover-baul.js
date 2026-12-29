// al mover el baúl con Construir, lo que se vende al lado va con él; deshacer lo devuelve, lo que tiene otro baúl a mano se queda, y se vende donde quedó. node mover-baul.js
const B = require('./base.js'), fs = require('fs'), r0 = fs.readFileSync;
fs.readFileSync = (f, ...a) => {
  const que = /(construir|progresion)\.landsmod$/.exec(String(f))?.[1];
  if (!que) return r0(f, ...a);
  const t = que === 'construir' ? r0(f, 'utf8').replace('function sacarLevantado(', 'window.__C={get TOOLS(){return TOOLS},get MUE(){return MUE},deshacer:()=>deshacer()};function sacarLevantado(') : r0(f, 'utf8').replace('function viajesDormido(', 'window.__D={c:CUENTA,vende:()=>vender(filasDe(C.muebles()).flat(),0)};function viajesDormido(');
  return a[0] ? t : Buffer.from(t);
};
(async () => {
  const P = 8300 + Math.floor(Math.random() * 400); await B.server(P);
  const b = await B.abrir(), p = await B.pagina(b, { port: P }), W = ms => p.waitForTimeout(ms);
  await p.ir(); await p.boton('Nueva partida'); await W(800); await p.boton('Empezar'); await W(5000);
  await p.evaluate(() => {
    setHour(11);
    const b = CONSTRUIR.muebles().find(m => m.mueble === 'progresion:baul'), y = (x, z) => +AGUA.piso(x, z).toFixed(3), o = [];
    const pon = (k, q, u, w, alto, s) => { const x = b.x + u, z = b.z + w; if (s) TALAR.cuenta.tro[k] = s; o.push([k, ['progresion:' + q, 0, x, +(y(x, z) + alto).toFixed(3), z, 0, 0, 0, 0]]); };
    pon('m|xx01', 'troncos', 1.6, 0, 0, 'ppprr'); pon('m|xx02', 'troncos', -1.7, 0.4, 0, 'pp'); pon('m|xx03', 'atado', 0.2, 1.9, 0); pon('m|xx04', 'atado', 0.2, 1.9, 0.13); pon('m|xx05', 'hallado', -1, -2, 0, 'KEDO'); pon('m|xx06', 'troncos', 9, 0, 0, 'p');
    CONSTRUIR.cambiar(o); PESCA.poner('m|baul', PESCA.adentro('m|baul').concat([]));
  }); await W(1000);
  const ver = n => p.evaluate(() => { const b = CONSTRUIR.muebles().find(m => m.clave === 'm|baul'); return [[+b.x.toFixed(1), +b.z.toFixed(1)], CONSTRUIR.muebles().filter(m => /xx0/.test(m.clave)).map(m => [m.clave.slice(-1), +Math.hypot(m.x - b.x, m.z - b.z).toFixed(1) + ' m', 'del piso ' + (m.y - AGUA.piso(m.x, m.z)).toFixed(2)].join(' '))]; }).then(r => console.log(n.padEnd(26), JSON.stringify(r)));
  const mover = (dx, dz, g) => p.evaluate(([dx, dz, g]) => { const T = __C.TOOLS.mano, m = __C.MUE.get('m|baul'), v = m.v.slice(); CONSTRUIR.abrir(); T.clic({}, { levanta: m }); v[2] += dx; v[4] += dz; v[3] = +AGUA.piso(v[2], v[4]).toFixed(3); v[5] = (v[5] + g) % 8; T.clic({}, { ops: [['m|baul', v]] }); }, [dx, dz, g]);
  const foto = async n => { await p.evaluate(() => { MOTOR.menu(true); const b = CONSTRUIR.muebles().find(m => m.clave === 'm|baul'), j = JUG[0]; j.P.x = b.x + 5 - j.WR.x; j.P.z = b.z + 5 - j.WR.z; j.P.yaw = -Math.PI / 4; j.P.pitch = -0.3; j.CAM.fp = true; j.CAM.c = 0; }); await W(3000); await p.screenshot({ path: B.foto(`mover-${n}.png`) }); };
  await ver('antes'); await foto(1); await mover(-32, 9, 2); await W(800); await ver('32 metros, y girado'); await foto(2);
  await p.evaluate(() => __C.deshacer()); await W(500); await ver('deshacer');
  // entre los árboles
  await mover(-75, 20, 0); await W(1500); await ver('al bosque'); await foto(3);
  // con un contenedor al lado de los troncos: esos se quedan
  await p.evaluate(() => { const m = CONSTRUIR.muebles().find(m => m.clave === 'm|xx01'); CONSTRUIR.cambiar([['m|co01', ['progresion:contenedor', 0, m.x + 5, +AGUA.piso(m.x + 5, m.z).toFixed(3), m.z, 0, 0, 0, 0]]]); }); await W(500); await mover(-20, 0, 0); await W(500); await ver('uno con otro contenedor');
  console.log('vende', await p.evaluate(() => { __D.vende(); return [__D.c.gana, CONSTRUIR.muebles().filter(m => /xx0/.test(m.clave)).map(m => m.clave)]; }));
  console.log('ERRORES', p.E.slice(0, 5)); await b.close(); process.exit();
})().catch(e => { console.log(String(e).slice(0, 900)); process.exit(1); });
