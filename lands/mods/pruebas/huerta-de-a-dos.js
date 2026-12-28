// el que visita ara, planta, riega y cosecha; los dos ven lo mismo, se vende al lado del baúl y queda guardado. node huerta-de-a-dos.js
const B = require('./base'), { PeerServer } = require('peer');
(async () => {
  PeerServer({ port: 9937, path: '/', host: '127.0.0.1' }); await B.server(8321);
  const b = await B.abrir(), A = await B.pagina(b, { port: 8321, peer: 9937, nom: 'Ana' });
  await A.ir(); await A.boton('Nueva partida'); await A.waitForTimeout(500); await A.boton('Empezar'); await A.waitForTimeout(4000);
  const Q = await A.evaluate(() => { setHour(10); crear(); const F = CONSTRUIR.muebles().find(m => m.mueble === 'progresion:carpa'), [a, c] = AGUA.haciaElMar(F.x, F.z); for (let r = 6; r < 200; r += 2) for (let s = -60; s < 60; s += 4) { const x = Math.floor(F.x - a * r + c * s), z = Math.floor(F.z - c * r - a * s); if ([0, 1, 2].every(i => !HUERTA.puede(x + i + '|' + z))) return [x, z]; } });
  await A.waitForFunction(() => NET.cod); const C = await B.pagina(b, { port: 8321, peer: 9937, nom: 'Beto' }); await C.goto('http://127.0.0.1:8321/lands/#' + (await A.evaluate(() => NET.cod)));
  await C.waitForFunction(() => typeof NET !== 'undefined' && NET.on && JUG.length > 1 && window.HUERTA, null, { timeout: 100000 }); await C.waitForTimeout(3500);
  const mira = i => C.evaluate(([x, z]) => { const j = JUG[0]; j.P.x = x - j.WR.x; j.P.z = z + 1.5 - j.WR.z; j.P.vx = j.P.vz = 0; j.P.yaw = 0; j.P.pitch = -Math.atan2(1.6 + AGUA.piso(x, z + 1.5) - AGUA.piso(x, z), 1.5); CAM.fp = true; CAM.c = 0; }, [Q[0] + i + 0.5, Q[1] + 0.5]), manos = l => C.evaluate(l => PESCA.taller().cambiarManos(JUG[0], l), l), ver = async t => console.log(t, ...(await Promise.all([A, C].map(p => p.evaluate(() => JSON.stringify([HUERTA.dia.n, HUERTA.cuenta.hu]))))));
  await A.evaluate(([x, z]) => { const j = JUG[0]; j.P.x = x + 3.5 - j.WR.x; j.P.z = z + 2.6 - j.WR.z; j.P.yaw = -0.9; j.P.pitch = -0.3; CAM.fp = true; }, Q);
  await manos([['semillapapa', 'm|sepru1'], ['azada', 'm|azpru1']]); for (const i of [0, 1]) { await mira(i); await C.waitForTimeout(800); console.log(await C.us()); await C.evaluate(() => { dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyE' })); dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyE' })); }); await A.waitForTimeout(500); if (i) await A.screenshot({ path: B.foto('huerta2-0.png') }); await C.waitForTimeout(1200); }
  await ver('arado'); for (const i of [0, 1]) { await mira(i); await C.waitForTimeout(600); console.log(await C.E1()); }
  await C.evaluate(() => { HUERTA.cuenta.tro['m|repru1'] = 'WWWW'; }); await A.evaluate(() => { HUERTA.cuenta.tro['m|repru1'] = 'WWWW'; }); await manos([0, ['regadera', 'm|repru1']]); for (const i of [0, 1]) { await mira(i); await C.waitForTimeout(600); console.log(await C.us()); await C.evaluate(() => { dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyE' })); dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyE' })); }); await A.waitForTimeout(350); if (i) await A.screenshot({ path: B.foto('huerta2-1.png') }); await C.waitForTimeout(900); }
  await ver('regado');
  await A.evaluate(() => { for (const h of Object.values(HUERTA.cuenta.hu)) h[1] = 2; }); await A.evaluate(() => HUERTA.crecer()); await C.waitForTimeout(800); await ver('creció');
  await manos([0, 0]); await mira(0); await C.waitForTimeout(700); console.log(await C.E1()); await mira(1); await C.waitForTimeout(700); console.log(await C.E1()); await ver('cosechado'); const k = await C.evaluate(() => PESCA.taller().MANOS.get(JUG[0]).find(q => q)[1]); console.log('en la mano', ...(await Promise.all([A, C].map(p => p.evaluate(k => HUERTA.cuenta.tro[k], k)))));
  // al lado del baúl, y pasa la camioneta
  await C.evaluate(k => { const m = CONSTRUIR.muebles().find(m => m.mueble === 'progresion:baul'), x = m.x + 1.6, z = m.z; CONSTRUIR.cambiar([[k, ['progresion:hallado', 0, x, +AGUA.piso(x, z).toFixed(3), z, 0, 0, 0, 0]]], true); PESCA.taller().cambiarManos(JUG[0], [0, 0]); }, k); await C.waitForTimeout(600);
  await A.evaluate(() => setHour(11.95)); await A.waitForTimeout(9000); console.log('vendido', await A.evaluate(() => JSON.stringify([HUERTA.cuenta.gana, HUERTA.cuenta.ventas])));
  console.log('ERRORES', A.E.slice(0, 3), C.E.slice(0, 3)); process.exit();
})().catch(e => { console.log(e); process.exit(1); });
