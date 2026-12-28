// uno cocina de cerca y el otro lo ve: lo levantado no se le cae con lo que manda el otro, y lo servido llega. node cocinar-de-a-dos.js
const B = require('./base'), { PeerServer } = require('peer');
(async () => {
  PeerServer({ port: 9933, path: '/', host: '127.0.0.1' }); await B.server(8312);
  const b = await B.abrir(), A = await B.pagina(b, { port: 8312, peer: 9933, nom: 'Ana' });
  await A.ir(); await A.boton('Nueva partida'); await A.waitForTimeout(500); await A.boton('Empezar'); await A.waitForTimeout(3500);
  await A.evaluate(() => { setHour(11); const F = CONSTRUIR.muebles().find(m => m.mueble === 'progresion:fogon'), { x, y, z } = F; CONSTRUIR.cambiar([['m|sarte1', ['cocina:sarten', 0, x, y + F.sup, z, 0, 0, 0, 0]], ['m|tabla1', ['pesca:tabla', 0, x + 1, y, z + 0.6, 0, 0, 0, 0]], ['m|plato1', ['cocina:plato', 0, x + 1, y, z + 1.1, 0, 0, 0, 0]]], true); F.cambiar(9); MOTOR.mensajes['pesca-tabla'].recibir(['pesca-tabla', 'm|tabla1', ['corvina', 1.6, [-0.2, -0.05, 0.1, 0.25]]], 'x'); crear(); });
  await A.waitForFunction(() => NET.cod);
  const C = await B.pagina(b, { port: 8312, peer: 9933, nom: 'Beto' }); await C.goto('http://127.0.0.1:8312/lands/#' + (await A.evaluate(() => NET.cod)));
  await C.waitForFunction(() => typeof NET !== 'undefined' && NET.on && JUG.length > 1 && window.COCINA && CONSTRUIR.muebles().some(m => m.clave === 'm|sarte1'), null, { timeout: 100000 }); await C.waitForTimeout(2500);
  // cocina el que visita, y mira el dueño
  const ir = async (u, v, ms = 300) => { await C.evaluate(([u, v, ms]) => new Promise(ok => { const t0 = performance.now(), c = COCINA.cerca, a = [c.u, c.v], f = () => { const c = COCINA.cerca; if (!c) return ok(); const k = Math.min(1, (performance.now() - t0) / ms); girar((a[0] + (u - a[0]) * k - c.u) / 0.4 / 0.0024 / AJ.sen, -(a[1] + (v - a[1]) * k - c.v) / 0.46 / 0.0024 / AJ.sen, 0.0024); k < 1 ? setTimeout(f, 16) : setTimeout(ok, 80); }; f(); }), [u, v, ms]); },
    clic = on => C.evaluate(on => document.querySelector('canvas').dispatchEvent(new PointerEvent(on ? 'pointerdown' : 'pointerup', { pointerType: 'mouse', button: 0, bubbles: true })), on),
    ver = async t => console.log(t, ...(await Promise.all([A, C].map(p => p.evaluate(() => JSON.stringify({ sarten: COCINA.fuego('m|sarte1').map(q => [q.x, q.z, q.v, ...q.c].map(n => +n.toFixed(2))), plato: COCINA.plato('m|plato1').length, lleva: !!COCINA.cerca?.lleva }))))));
  await C.evaluate(() => { const F = CONSTRUIR.muebles().find(m => m.clave === 'm|sarte1'), j = JUG[0]; j.P.x = F.x - j.WR.x; j.P.z = F.z + 1 - j.WR.z; j.P.yaw = 0; j.P.pitch = -0.9; CAM.fp = true; });
  await A.evaluate(() => { const F = CONSTRUIR.muebles().find(m => m.clave === 'm|sarte1'), j = JUG[0]; j.P.x = F.x + 2 - j.WR.x; j.P.z = F.z - 0.6 - j.WR.z; j.P.yaw = -Math.PI / 2 - 0.5; j.P.pitch = -0.35; CAM.fp = true; });
  await C.waitForTimeout(1200); console.log(await C.us()); await C.E1(); await C.waitForTimeout(600);
  const h = await C.evaluate(() => [COCINA.cerca.hay[0].u, COCINA.cerca.hay[0].v]); await ir(...h); await clic(1); await C.waitForTimeout(200); await ir(0, 0); await clic(0); await C.waitForTimeout(900); await ver('puesto');
  await A.screenshot({ path: B.foto('cocinar-dos-0.png') });
  await C.waitForTimeout(9000); await ir(0, 0); await clic(1); await C.waitForTimeout(7000); await ver('levantado 7 segundos'); await ir(0, 0.14, 120); await clic(0); await C.waitForTimeout(900); await ver('dado vuelta');
  await C.waitForTimeout(14000); await ver('dorado'); const q = await C.evaluate(() => { const q = COCINA.fuego('m|sarte1')[0]; return [q.x, -q.z]; }); await ir(...q); await clic(1); await C.waitForTimeout(200); await ir(0.29, 0, 400); await clic(0); await C.waitForTimeout(900); await ver('servido');
  console.log('ERRORES', A.E.slice(0, 3), C.E.slice(0, 3)); await b.close(); process.exit();
})().catch(e => { console.log(e); process.exit(1); });
