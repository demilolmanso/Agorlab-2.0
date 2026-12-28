// dos en la misma nave: uno maneja y el otro va al lado, también en el espacio; y que quien visita vea fluida la camioneta del Gremio. node nave-al-lado.js
const B = require('./base');
const { PeerServer } = require('peer');
(async () => {
  PeerServer({ port: 9931, path: '/', host: '127.0.0.1' });
  await B.server(8299);
  const b = await B.abrir(), A = await B.pagina(b, { port: 8299, peer: 9931, nom: 'Ana' });
  await A.ir(); await A.boton('Nueva partida'); await A.waitForTimeout(500); await A.boton('Empezar'); await A.waitForTimeout(3500);
  await A.evaluate(() => { setHour(11.7); CONSTRUIR.cambiar([['m|nave1', ['progresion:nave', 0, 10, 3, -600, 0, 0, 0, 0]]]); crear(); });
  await A.waitForFunction(() => NET.cod);
  const cod = await A.evaluate(() => NET.cod), C = await B.pagina(b, { port: 8299, peer: 9931, nom: 'Beto' });
  await C.goto('http://127.0.0.1:8299/lands/#' + cod);
  await C.waitForFunction(() => typeof NET !== 'undefined' && NET.on && JUG.length > 1 && window.NAVE?.todas().length, null, { timeout: 120000 });
  await C.waitForTimeout(3000);
  const T = (p, c, on) => p.evaluate(([c, on]) => dispatchEvent(new KeyboardEvent(on ? 'keydown' : 'keyup', { code: c })), [c, on]);
  // la hora de la visita: cuántos cuadros la tienen quieta, y el salto más grande
  console.log('hora de la visita', await C.evaluate(() => new Promise(ok => { const L = []; const f = t => { L.push([t, HOUR]); L.length < 150 ? requestAnimationFrame(f) : (() => { let q = 0, m = 0; for (let i = 1; i < L.length; i++) { const d = (L[i][1] - L[i - 1][1]) * 60; if (d <= 0) q++; m = Math.max(m, d / Math.max(0.001, (L[i][0] - L[i - 1][0]) / 1000)); } ok({ cuadros: L.length, quieta: q, 'más rápido que lo normal': +m.toFixed(2) }); })(); }; requestAnimationFrame(f); })), 'diferencia en segundos', await Promise.all([A, C].map(p => p.evaluate(() => [HOUR * 60, Date.now()]))).then(([a, c]) => +((c[0] - a[0]) - (c[1] - a[1]) / 1000).toFixed(2)));
  const ver = async t => console.log(t.padEnd(18), ...(await Promise.all([A, C].map(p => p.evaluate(() => { const N = NAVE.todas()[0], j = N.acomp, o = p => p && [p.P.x + p.WR.x - N.ve[0], p.P.y + p.P.g - N.ve[1], p.P.z + p.WR.z - N.ve[2]].map(q => +q.toFixed(2)); return JSON.stringify({ maneja: N.piloto && quien(N.piloto), lado: j && quien(j), y: Math.round(N.y), asientos: [o(N.piloto), o(j)] }); })))));
  await A.evaluate(() => { NAVE.subirse(NAVE.todas()[0]); CAM.fp = false; }); await A.waitForTimeout(900);
  // Beto se para al lado y le aparece el cartel
  await C.evaluate(() => { const N = NAVE.todas()[0], j = JUG[0]; j.P.x = N.x - 2.2 - j.WR.x; j.P.z = N.z - j.WR.z; j.P.yaw = Math.PI / 2; j.P.pitch = -0.2; CAM.fp = true; }); await C.waitForTimeout(900);
  await C.screenshot({ path: B.foto('acomp-0-cartel.png') }); await T(C, 'KeyE', 1); await T(C, 'KeyE', 0); await C.waitForTimeout(1200); await ver('suben');
  await C.screenshot({ path: B.foto('acomp-1-cabina.png') }); await C.evaluate(() => { CAM.fp = false; }); await A.evaluate(() => { JUG[0].P.yaw += 2.6; JUG[0].P.pitch = -0.15; }); await C.waitForTimeout(900); await A.screenshot({ path: B.foto('acomp-2-los-dos.png') });
  await T(A, 'KeyW', 1); await A.waitForTimeout(1500); await T(A, 'KeyW', 0); await ver('andando');
  await A.evaluate(() => { NAVE.cambiarModo(); }); await A.waitForTimeout(2500); await T(A, 'KeyW', 1); await A.waitForTimeout(2500); await T(A, 'KeyW', 0); await ver('volando');
  // el acompañante mira alrededor y la nave no dobla; E en el aire no lo baja
  await C.evaluate(() => { for (let i = 0; i < 1; i++) girar(400, 0, 0.0024); }); await T(C, 'KeyE', 1); await T(C, 'KeyE', 0); await C.waitForTimeout(600); await C.screenshot({ path: B.foto('acomp-3-volando.png') }); await ver('mira');
  // cuánto le salta el fondo al acompañante: lo que avanza la nave en cada cuadro, contra lo que debería
  console.log('fluidez al lado', await C.evaluate(() => new Promise(ok => { const N = NAVE.todas()[0], L = []; const f = t => { L.push([t, N.x, N.z]); L.length < 120 ? requestAnimationFrame(f) : (() => { const v = []; for (let i = 1; i < L.length; i++) v.push(Math.hypot(L[i][1] - L[i - 1][1], L[i][2] - L[i - 1][2]) / Math.max(0.001, (L[i][0] - L[i - 1][0]) / 1000)); v.sort((a, b) => a - b); ok(v.length && [v[6], v[60], v[113]].map(q => +q.toFixed(0)).join(' / ') + ' m/s (lento, del medio, rápido)'); })(); }; requestAnimationFrame(f); })));
  for (const y of [9000, 60000]) { await A.evaluate(y => { const N = NAVE.todas()[0]; N.y = y; N.cab = -0.3; N.mando = 0.5; }, y); await A.waitForTimeout(3000); await ver('a ' + y); }
  await C.screenshot({ path: B.foto('acomp-4-espacio.png') });
  // duermen los dos en órbita
  await A.evaluate(() => { setHour(21); NAVE.dormir(); }); await C.waitForTimeout(400); await C.evaluate(() => NAVE.dormir()); await A.waitForTimeout(6000); await ver('despiertan'); console.log(await Promise.all([A, C].map(p => p.evaluate(() => [document.getElementById('hv').textContent, casa_ = JUG[0].paso !== undefined]))));
  await A.evaluate(() => { const N = NAVE.todas()[0]; Object.assign(N, { x: 10, z: -600, y: AGUA.piso(10, -600) + 6, cab: 0, rollo: 0, vx: 0, vy: 0, vz: 0, mando: 0, gas: 0, flota: false }); }); await A.waitForTimeout(2000); await T(A, 'KeyE', 1); await T(A, 'KeyE', 0); await A.waitForTimeout(6000); await ver('aterriza');
  await T(C, 'KeyE', 1); await T(C, 'KeyE', 0); await C.waitForTimeout(900); await ver('baja Beto'); await T(A, 'KeyE', 1); await T(A, 'KeyE', 0); await A.waitForTimeout(1200); await ver('baja Ana');
  console.log('ERRORES', A.E.slice(0, 4), C.E.slice(0, 4)); await b.close(); process.exit();
})().catch(e => { console.log(e); process.exit(1); });
