// los dos en el espacio: uno maneja y el otro va al lado con otra nave; se ven en el mismo lugar, cerca de la luna y del otro lado del polo. node nave-espacio-de-a-dos.js
const B = require('./base');
const { PeerServer } = require('peer');
(async () => {
  PeerServer({ port: 9921, path: '/', host: '127.0.0.1' });
  await B.server(8294);
  const b = await B.abrir(), A = await B.pagina(b, { port: 8294, peer: 9921, nom: 'Ana' });
  await A.ir(); await A.boton('Nueva partida'); await A.waitForTimeout(500); await A.boton('Empezar'); await A.waitForTimeout(3500);
  await A.evaluate(() => { setHour(11); CONSTRUIR.cambiar([['m|nave1', ['progresion:nave', 0, 10, 3, -600, 0, 0, 0, 0]], ['m|nave2', ['progresion:nave', 0, 18, 3, -600, 0, 0, 0, 0]]]); crear(); });
  await A.waitForFunction(() => NET.cod);
  const cod = await A.evaluate(() => NET.cod), C = await B.pagina(b, { port: 8294, peer: 9921, nom: 'Beto' });
  await C.goto('http://127.0.0.1:8294/lands/#' + cod);
  await C.waitForFunction(() => typeof NET !== 'undefined' && NET.on && JUG.length > 1 && window.NAVE?.todas().length > 1, null, { timeout: 120000 });
  await C.waitForTimeout(4000);
  const N_ = (p, k, fn, a) => p.evaluate(([k, fn, a]) => { const N = NAVE.todas().find(n => n.clave === k); return new Function('N', 'a', fn)(N, a); }, [k, fn, a]);
  for (const [p, k] of [[A, 'm|nave1'], [C, 'm|nave2']]) { await N_(p, k, 'NAVE.subirse(N); CAM.fp = false; NAVE.cambiarModo(); N.despega = 0; N.alas = 1; N.y = 9000;'); }
  await A.waitForTimeout(1500);
  // distancia entre las dos, medida en cada compu, con lo que se dibuja
  const ver = async t => console.log(t.padEnd(16), ...(await Promise.all([A, C].map(p => p.evaluate(() => { const [a, b] = ['m|nave1', 'm|nave2'].map(k => NAVE.todas().find(n => n.clave === k)), d = b.ve.map((v, i) => v - a.ve[i]); return JSON.stringify({ alto: [a.y, b.y].map(Math.round), dist: +Math.hypot(...d).toFixed(1), v: Math.round(Math.hypot(a.vx, a.vy, a.vz)) }); })))));
  // las dos quietas, a 12 metros, en distintos lugares
  for (const [t, x, z, y] of [['orbita', 10, -600, 9000], ['lejos', 3000, 4000, 60000], ['cerca del polo', 10, 0, 30000], ['muy lejos', 200, -600, 500000]]) {
    const f = 12 * 6519 / (6519 + y);
    await N_(A, 'm|nave1', 'Object.assign(N, { x: a[0], z: a[1], y: a[2], vx: 0, vy: 0, vz: 0, gas: 0, flota: true, giro: 0, cab: 0, rollo: 0 })', [x, z, y]);
    await N_(C, 'm|nave2', 'Object.assign(N, { x: a[0], z: a[1], y: a[2], vx: 0, vy: 0, vz: 0, gas: 0, flota: true, giro: 0, cab: 0, rollo: 0 })', [x + f, z, y]);
    await A.waitForTimeout(2500); await ver(t);
  }
  await A.evaluate(() => { JUG[0].P.yaw += 0; }); await A.screenshot({ path: B.foto('espacio-dos.png') });
  // las dos para adelante, juntas
  for (const [p, k] of [[A, 'm|nave1'], [C, 'm|nave2']]) await N_(p, k, 'N.y = 9000; N.flota = false; N.vx = N.vy = N.vz = 0;');
  for (let i = 0; i < 4; i++) { await A.waitForTimeout(1500); await ver('andando'); }
  console.log('ERRORES', A.E.slice(0, 4), C.E.slice(0, 4)); await b.close(); process.exit();
})().catch(e => { console.log(e); process.exit(1); });
