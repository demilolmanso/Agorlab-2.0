// la nave de a dos: uno la maneja y vuela, el otro la ve en el mismo lugar; se baja, se guarda, y la maneja el otro
const B = require('./base');
const { PeerServer } = require('peer');
(async () => {
  PeerServer({ port: 9911, path: '/', host: '127.0.0.1' });
  await B.server(8261);
  const b = await B.abrir(), A = await B.pagina(b, { port: 8261, peer: 9911, nom: 'Ana' });
  await A.ir(); await A.boton('Nueva partida'); await A.waitForTimeout(500); await A.boton('Empezar'); await A.waitForTimeout(3500);
  await A.evaluate(() => {
    setHour(11); const m = CONSTRUIR.muebles().find(m => m.clave === 'm|baul'), [a, c] = AGUA.haciaElMar(m.x, m.z);
    const x = m.x - a * 8 + c * 9, z = m.z - c * 8 - a * 9;
    CONSTRUIR.cambiar([['m|nave1', ['progresion:nave', 0, +x.toFixed(2), +AGUA.piso(x, z).toFixed(3), +z.toFixed(2), 0, 0, (Math.round(Math.atan2(-a, -c) * 1800 / Math.PI) + 3600) % 3600, 0]]]);
    crear();
  });
  await A.waitForFunction(() => NET.cod);
  const cod = await A.evaluate(() => NET.cod), C = await B.pagina(b, { port: 8261, peer: 9911, nom: 'Beto' });
  await C.goto('http://127.0.0.1:8261/lands/#' + cod);
  await C.waitForFunction(() => typeof NET !== 'undefined' && NET.on && JUG.length > 1 && window.NAVE?.todas().length, null, { timeout: 120000 });
  await C.waitForTimeout(4000);
  console.log('fallas', (await C.fallas()).filter(f => f[2] !== 'ok'));
  const ver = async t => console.log(t, ...(await Promise.all([A, C].map(p => p.evaluate(() => { const N = NAVE.todas()[0]; return JSON.stringify([N.x, N.y, N.z, N.giro, N.alas].map(q => +q.toFixed(1)).concat(N.piloto ? quien(N.piloto) : '-')); })))));
  const T = (p, c, on) => p.evaluate(([c, on]) => dispatchEvent(new KeyboardEvent(on ? 'keydown' : 'keyup', { code: c })), [c, on]);
  await ver('quieta');
  await A.evaluate(() => { NAVE.subirse(NAVE.todas()[0]); CAM.fp = false; }); await A.waitForTimeout(1200); await ver('sube Ana');
  await A.evaluate(() => { NAVE.cambiarModo(); }); await A.waitForTimeout(3500); await ver('flota');
  // Beto la mira de cerca, de costado
  await C.evaluate(() => { const N = NAVE.todas()[0], j = JUG[0]; const x = N.x + 6 * Math.cos(N.giro), z = N.z - 6 * Math.sin(N.giro); j.P.x = x - j.WR.x; j.P.z = z - j.WR.z; j.P.yaw = Math.atan2(N.x - x, z - N.z); j.P.pitch = 0.2; CAM.fp = true; });
  await C.waitForTimeout(2500); await C.screenshot({ path: B.foto('dos-1.png') });
  await A.evaluate(() => { NAVE.pilotando() ? (NAVE.todas()[0].cab = -(0.3)) : (JUG[0].P.pitch = 0.3); }); await T(A, 'KeyW', 1); await A.waitForTimeout(2500); await ver('vuela'); await C.screenshot({ path: B.foto('dos-2.png') });
  await T(A, 'KeyW', 0); await A.evaluate(() => { const N = NAVE.todas()[0]; N.vx = N.vy = N.vz = 0; const m = CONSTRUIR.muebles().find(m => m.clave === 'm|baul'), [a, c] = AGUA.haciaElMar(m.x, m.z); N.x = m.x - a * 8 + c * 9; N.z = m.z - c * 8 - a * 9; N.y = AGUA.piso(N.x, N.z) + 3; });
  await A.waitForTimeout(1500); await A.evaluate(() => NAVE.cambiarModo()); await A.waitForTimeout(3500); await T(A, 'KeyE', 1); await T(A, 'KeyE', 0); await A.waitForTimeout(1500); await ver('baja Ana');
  await C.evaluate(() => { NAVE.subirse(NAVE.todas()[0]); }); await C.waitForTimeout(1500); await ver('sube Beto');
  await T(C, 'KeyS', 1); await C.waitForTimeout(1500); await T(C, 'KeyS', 0); await C.waitForTimeout(2500); await T(C, 'KeyE', 1); await T(C, 'KeyE', 0); await C.waitForTimeout(1500); await ver('baja Beto');
  console.log('guardada', await A.evaluate(() => JSON.parse(CONSTRUIR.exportar()).find(q => q[0] === 'm|nave1')));
  console.log('ERRORES', A.E.slice(0, 4), C.E.slice(0, 4)); await b.close(); process.exit();
})().catch(e => { console.log(e); process.exit(1); });
