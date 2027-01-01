// Domus Vermium: cómo se ve de lejos, al llegar, desde el suelo y de noche; que el suelo que se pisa y el que se dibuja sean el mismo; y el mapa. node domus.js
const B = require('./base');
(async () => {
  await B.server(8310);
  const b = await B.abrir(), p = await B.pagina(b, { port: 8310, nom: 'Ana' }), foto = async n => p.screenshot({ path: B.foto('do-' + n + '.png') });
  await p.ir();
  await p.boton('Nueva partida');
  await p.waitForTimeout(500);
  await p.boton('Empezar');
  await p.waitForTimeout(4000);
  const falla = t => { if (p.E.length) console.log('FALLA', t, p.E.splice(0, 4)); };
  falla('arranque');
  await p.evaluate(() => { setHour(10); CONSTRUIR.cambiar([['m|nave1', ['progresion:nave', 0, 10, 3, -600, 0, 0, 0, 0]]]); });
  await p.waitForFunction(() => NAVE.todas().some(n => n.clave === 'm|nave1'));
  await p.evaluate(() => { NAVE.subirse(NAVE.todas().find(n => n.clave === 'm|nave1')); CAM.fp = false; NAVE.cambiarModo(); });
  await p.evaluate(() => { Object.assign(NAVE.mia(), { despega: 0, alas: 1, y: 180000, mando: 1 }); NAVE.fijar('domus'); K.ShiftLeft = K.KeyW = K.Space = true; });
  const est = () => p.evaluate(() => { const N = NAVE.mia(); return [Math.round(N.x), Math.round(N.y), Math.round(Math.hypot(N.vx, N.vy, N.vz)), NAVE.fijo()]; });
  let a = false, c = false;
  for (let i = 0; i < 120; i++) {
    const e = await est();
    falla('vuelo');
    if (i % 6 === 0) console.log('vuelo', JSON.stringify(e));
    if (i === 3) await foto('1-lejos');
    const d = await p.evaluate(() => MUNDO.cuerpos && document.querySelectorAll('#hudNave .ma.es')[0]?.textContent);
    if (!a && /Domus.* (\d\d?),\d km/.test(d || '')) ((a = true), await foto('2-cerca'));
    if (e[0] > 400000 && e[1] < 700) break;
    await p.waitForTimeout(700);
  }
  await foto('3-llega');
  // se baja en un arenal, a mano
  const sitio = await p.evaluate(() => {
    for (const k in K) K[k] = false;
    const N = NAVE.mia();
    let m = null;
    for (let r = 0; r < 1500 && !m; r += 60) for (let a = 0; a < 6.28 && !m; a += 0.5) { const x = 512000 + 500 + Math.cos(a) * r, z = Math.sin(a) * r; if (DOMUS.zona(x, z) < 0.05 && DOMUS.zona(x + 60, z) < 0.05 && DOMUS.zona(x, z + 60) < 0.05) m = [x, z]; }
    Object.assign(N, { x: m[0], z: m[1], y: AGUA.piso(m[0], m[1]) + 5, vel: 0, mando: 0, cab: 0, rollo: 0 });
    return m;
  });
  await p.waitForTimeout(1500);
  await p.evaluate(() => NAVE.cambiarModo());
  await p.waitForFunction(() => !NAVE.mia().vuela, null, { timeout: 30000 });
  await p.waitForTimeout(1500);
  await foto('4-camioneta');
  await p.evaluate(() => NAVE.bajarse());
  await p.waitForTimeout(1500);
  console.log('a pie', sitio, await p.evaluate(() => [Math.round(P.x + WR.x), Math.round(P.z + WR.z), P.g, AGUA.piso(P.x + WR.x, P.z + WR.z), MUNDO.alturaSolEn(P.x + WR.x, P.z + WR.z)]));
  await p.evaluate(() => { P.yaw = 1.2; P.pitch = 0.05; CAM.fp = true; });
  await p.waitForTimeout(1200);
  await foto('5-a-pie');
  // una meseta cerca, de frente
  await p.evaluate(() => { const x = P.x + WR.x, z = P.z + WR.z; let m = null; for (let r = 60; r < 900 && !m; r += 20) for (let a = 0; a < 6.28; a += 0.2) { const X = x + Math.cos(a) * r, Z = z + Math.sin(a) * r; if (AGUA.piso(X, Z) > 40) { m = [X, Z, a, r]; break; } } if (m) { const k = Math.max(0, m[3] - 70); P.x += Math.cos(m[2]) * k; P.z += Math.sin(m[2]) * k; P.yaw = Math.atan2(Math.cos(m[2]), -Math.sin(m[2])); P.pitch = 0.12; } });
  await p.waitForTimeout(2500);
  await foto('6-meseta');
  // lo que se pisa y lo que se ve en la foto de la placa
  await p.evaluate(() => { P.x += 6144 - 0; });
  await p.waitForTimeout(3000);
  await foto('7-noche');
  await p.evaluate(() => { P.x -= 6144; PANELES.mapa?.abrir?.(); });
  await p.waitForTimeout(3500);
  await foto('8-mapa');
  falla('fin');
  await b.close();
  process.exit();
})().catch(e => { console.log(e); process.exit(1); });
