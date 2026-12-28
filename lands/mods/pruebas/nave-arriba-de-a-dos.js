// uno maneja y el otro va parado en el techo: andando y volando, visto desde las dos compus; si se la inclina, se cae; y el que está tirado la choca aunque ande. node nave-arriba-de-a-dos.js
const B = require('./base');
const { PeerServer } = require('peer');
(async () => {
  PeerServer({ port: 9941, path: '/', host: '127.0.0.1' });
  await B.server(8303);
  const b = await B.abrir(), A = await B.pagina(b, { port: 8303, peer: 9941, nom: 'Ana' });
  await A.ir(); await A.boton('Nueva partida'); await A.waitForTimeout(500); await A.boton('Empezar'); await A.waitForTimeout(3500);
  await A.evaluate(() => { setHour(11); const m = CONSTRUIR.muebles().find(m => m.clave === 'm|baul'), [a, c] = AGUA.haciaElMar(m.x, m.z), x = m.x + a * 9 + c * 14, z = m.z + c * 9 - a * 14; CONSTRUIR.cambiar([['m|nave1', ['progresion:nave', 0, x, AGUA.piso(x, z), z, 0, 0, 0, 0]]]); crear(); });
  await A.waitForFunction(() => NET.cod);
  const cod = await A.evaluate(() => NET.cod), C = await B.pagina(b, { port: 8303, peer: 9941, nom: 'Beto' });
  await C.goto('http://127.0.0.1:8303/lands/#' + cod);
  await C.waitForFunction(() => typeof NET !== 'undefined' && NET.on && JUG.length > 1 && window.NAVE?.todas().length, null, { timeout: 120000 });
  await C.waitForTimeout(3000);
  const T = (p, c, on) => p.evaluate(([c, on]) => dispatchEvent(new KeyboardEvent(on ? 'keydown' : 'keyup', { code: c })), [c, on]);
  const ver = async t => console.log(t.padEnd(20), ...(await Promise.all([A, C].map((p, i) => p.evaluate(i => { const N = NAVE.todas()[0], j = i ? JUG[0] : JUG[1], q = qrot([-N.q[0], -N.q[1], -N.q[2], N.q[3]], j.P.x + j.WR.x - N.ve[0], j.P.y + j.P.g - N.ve[1], j.P.z + j.WR.z - N.ve[2]); const pie = Math.min(...[[8, 0.8], [10, 0.8]].map(([b, y]) => j.BN[b * 12 + 5] * y * PXL + j.BN[b * 12 + 7])); return JSON.stringify({ beto: q.map(v => +v.toFixed(2)), pie: +(pie - N.ve[1]).toFixed(2), Py: +j.P.y.toFixed(2), air: j.AC.k, y: Math.round(N.y), v: Math.round(Math.hypot(N.vx, N.vy, N.vz)) }); }, i)))));
  await A.evaluate(() => { NAVE.subirse(NAVE.todas()[0]); CAM.fp = false; });
  await C.evaluate(() => { const N = NAVE.todas()[0], j = JUG[0]; CAM.fp = false; j.P.yaw = Math.PI - N.giro; let n = 0; j.paso = () => { j.P.x = N.x - j.WR.x; j.P.z = N.z - 0.4 - j.WR.z; j.P.y = 0; CONSTRUIR.apoyar(N.y + 1.8); if (++n > 9) j.paso = undefined; }; }); await C.waitForTimeout(900); await ver('parado arriba');
  await T(A, 'KeyW', 1); await A.waitForTimeout(2500); await ver('andando'); await C.screenshot({ path: B.foto('arriba-1.png') }); await T(A, 'KeyW', 0); await A.waitForTimeout(3000);
  await A.evaluate(() => NAVE.cambiarModo()); await A.waitForTimeout(2500); await ver('despega'); await T(A, 'KeyW', 1); await A.waitForTimeout(1200); await T(A, 'KeyW', 0); await A.waitForTimeout(1500); await ver('volando');
  await C.screenshot({ path: B.foto('arriba-2-beto.png') }); await A.screenshot({ path: B.foto('arriba-2-ana.png') });
  await T(C, 'KeyW', 1); await C.waitForTimeout(220); await T(C, 'KeyW', 0); await C.waitForTimeout(700); await ver('camina arriba');
  await A.evaluate(() => { const N = NAVE.todas()[0]; N.y += 60; window.Q_ = 1; MOTOR.cuando('paso', () => { if (Q_) N.rollo = 1.3; }, 98); }); await C.waitForTimeout(900); console.log('inclinada', await C.evaluate(() => !!ESCALAR.flojo)); await C.screenshot({ path: B.foto('arriba-3-cae.png') });
  // aterriza, y le pasa por arriba al que está tirado: lo empuja
  await A.evaluate(() => { Q_ = 0; const N = NAVE.todas()[0], m = CONSTRUIR.muebles().find(m => m.clave === 'm|baul'), [a, c] = AGUA.haciaElMar(m.x, m.z); Object.assign(N, { x: m.x + a * 9 + c * 14, z: m.z + c * 9 - a * 14, rollo: 0, cab: 0, giro: Math.atan2(c, -a), va: Math.atan2(c, -a), vuela: 0, v: 0, vy: 0, vx: 0, vz: 0, mando: 0 }); N.y = AGUA.piso(N.x, N.z); }); await C.waitForTimeout(1200);
  await C.evaluate(() => { JUG[0].paso = undefined; }); await C.waitForTimeout(900);
  await C.evaluate(() => { const N = NAVE.todas()[0], j = JUG[0]; j.P.x = N.x + Math.sin(N.giro) * 5 - j.WR.x; j.P.z = N.z + Math.cos(N.giro) * 5 - j.WR.z; CONSTRUIR.apoyar(AGUA.piso(j.P.x + j.WR.x, j.P.z + j.WR.z)); }); await C.waitForTimeout(400); await C.evaluate(() => ESCALAR.soltar()); await C.waitForTimeout(900);
  const donde = () => C.evaluate(() => [JUG[0].P.x + JUG[0].WR.x, JUG[0].P.z + JUG[0].WR.z].map(v => +v.toFixed(1))); console.log('tirado en', await donde()); await T(A, 'KeyW', 1); await A.waitForTimeout(1700); await T(A, 'KeyW', 0); await C.screenshot({ path: B.foto('arriba-4-lo-choca.png') }); console.log('quedó en', await donde(), 'la camioneta', await A.evaluate(() => { const N = NAVE.todas()[0]; return [N.x, N.z, N.v, N.giro, N.va, N.vuela].map(q => +q.toFixed(1)); }));
  console.log('ERRORES', A.E.slice(0, 4), C.E.slice(0, 4)); await b.close(); process.exit();
})().catch(e => { console.log(e); process.exit(1); });
