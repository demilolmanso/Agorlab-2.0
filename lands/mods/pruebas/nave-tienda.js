// la camioneta está desde el principio y no vuela; el motor antigravedad se compra, llega en su caja, se pone, vuela, y sigue puesto al recargar.
// Y las partidas de antes: la que tenía camioneta sigue volando, y la que no, recibe una. node nave-tienda.js
const B = require('./base.js'), fs = require('fs'), r = fs.readFileSync;
fs.readFileSync = (f, ...a) => {
  if (!/progresion\.landsmod$/.test(String(f))) return r(f, ...a);
  const t = r(f, 'utf8').replace('function viajesDormido(', 'window.__D={am:()=>amanecer(),guarda:()=>guardarDia(),c:CUENTA};function viajesDormido(');
  return a[0] ? t : Buffer.from(t);
};
(async () => {
  const P = 8300 + Math.floor(Math.random() * 400); await B.server(P);
  const b = await B.abrir(), p = await B.pagina(b, { port: P, deCero: true }), W = ms => p.waitForTimeout(ms), foto = n => p.screenshot({ path: B.foto(`motor-${n}.png`) });
  const T = async c => { await p.evaluate(c => { dispatchEvent(new KeyboardEvent('keydown', { code: c })); dispatchEvent(new KeyboardEvent('keyup', { code: c })); }, c); await W(700); };
  const est = async n => console.log(n.padEnd(22), await p.evaluate(() => { const c = CONSTRUIR.muebles().find(m => m.mueble === 'progresion:carpa'), av = document.getElementById('av'); return JSON.stringify({ naves: NAVE.todas().map(N => [N.clave, +Math.hypot(N.x - c.x, N.z - c.z).toFixed(1) + ' m', N.vuela ? 'vuela' : 'en tierra', __D.c.av[N.clave] ? 'con motor' : 'sin motor']), aviso: av && getComputedStyle(av).opacity > 0.1 ? av.textContent : '', cred: __D.c.cred, pide: __D.c.pide }); }), await p.us());
  const frente = (q, d) => p.evaluate(([q, d]) => { const m = CONSTRUIR.muebles().find(m => m.mueble === q), j = JUG[0], g = q.includes('nave') ? NAVE.todas()[0].giro : 0; j.P.x = m.x + Math.cos(g) * d - j.WR.x; j.P.z = m.z - Math.sin(g) * d - j.WR.z; const x = m.x - j.P.x - j.WR.x, z = m.z - j.P.z - j.WR.z; j.P.yaw = Math.atan2(x, -z); j.P.pitch = q.includes('nave') ? -0.25 : -0.7; j.CAM.fp = true; j.CAM.c = 0; }, [q, d]);
  await p.ir(); await p.boton('Nueva partida'); await W(800); await p.boton('Empezar'); await W(5000); await est('recién empezada');
  await p.evaluate(() => { const c = CONSTRUIR.muebles().find(m => m.mueble === 'progresion:carpa'), j = JUG[0]; setHour(10); j.P.x = c.x + 11 - j.WR.x; j.P.z = c.z + 3 - j.WR.z; j.P.yaw = -Math.PI / 2 + 0.25; j.P.pitch = -0.12; j.CAM.fp = true; j.CAM.c = 0; }); await W(2000); await foto('1');
  await frente('progresion:nave', 2.4); await W(1500); await est('al lado'); await T('KeyE'); await W(900); await T('KeyR'); await est('R sin motor'); await foto('2');
  await p.evaluate(() => { dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyW' })); }); await W(3000); await p.evaluate(() => { dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyW' })); }); await W(2500); await est('anduvo'); await T('KeyE'); await W(800);
  await p.evaluate(() => { __D.c.cred = 60000; PANELES.tienda.abrir(); }); await W(4500); await foto('3');
  const ficha = () => p.evaluate(() => { const l = [...document.querySelectorAll('#tiL button')].map(b => b.textContent).filter(t => /amioneta|otor anti/.test(t)); [...document.querySelectorAll('#tiL button')].find(b => /otor anti/.test(b.textContent))?.click(); return l; });
  console.log('en la Tienda', await ficha()); await W(1200); console.log(p.E.slice(0,2)); await foto('4');
  console.log(await p.evaluate(() => { const x = [...document.querySelectorAll('#tiV button')].find(b => /omprar/.test(b.textContent)); x.click(); return [x.textContent, __D.c.cred, __D.c.pide.join()]; })); await W(400);
  await ficha(); await W(600); console.log('otra vez', await p.evaluate(() => [...document.querySelectorAll('#tiV button')].map(b => b.textContent + (b.disabled ? ' (no se puede)' : ''))));
  await p.evaluate(() => { MOTOR.menu(true); __D.am(); }); await W(2500); await est('a la mañana');
  await frente('progresion:caja', 1.2); await W(1500); await est('frente a la caja'); await T('KeyE'); await W(1500); await est('la abrió'); await foto('5');
  console.log('en la mano', await p.evaluate(() => JSON.stringify((PESCA.taller().MANOS.get(JUG[0]) || []).map(q => q && q[0]))));
  if (!(await p.evaluate(() => (PESCA.taller().MANOS.get(JUG[0]) || []).some(q => q && q[0] === 'motorav')))) { await T('KeyE'); await W(800); await est('la E de nuevo'); }
  await frente('progresion:nave', 2.4); await W(1500); await est('con el motor al lado'); await foto('6'); await T('KeyE'); await W(200); await foto('7'); await est('lo puso');
  await W(800); await T('KeyE'); await W(900); await T('KeyR'); await W(2500); await est('R con motor'); await foto('8'); await T('KeyE'); await W(7000); await est('estacionó'); await T('KeyE'); await W(500);
  const abrirDeNuevo = async () => { await p.reload(); await p.listo(); await W(2500); await p.evaluate(() => [...document.querySelectorAll('#prIni button')].filter(b => b.offsetParent)[0]?.click()); await W(5000); };
  await p.evaluate(() => __D.guarda()); await W(1500); await abrirDeNuevo(); await est('recargada');
  // como eran las partidas antes: sin saber de motores, con camioneta y sin ella
  await p.evaluate(() => { delete __D.c.av; __D.guarda(); }); await W(1500); await abrirDeNuevo(); await est('vieja, con camioneta');
  await p.evaluate(() => { CONSTRUIR.cambiar(NAVE.todas().map(N => [N.clave, null])); delete __D.c.av; __D.guarda(); }); await W(1500); await abrirDeNuevo(); await est('vieja, sin camioneta');
  console.log('ERRORES', p.E.slice(0, 5)); await b.close(); process.exit();
})().catch(e => { console.log(String(e).slice(0, 900)); process.exit(1); });
