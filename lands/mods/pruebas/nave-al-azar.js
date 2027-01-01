// Salidas al azar desde la Tierra, la luna (204800) o Domus (512000), mirando en cada cuadro que la cámara no se meta en la camioneta: 'RARO' es que pasó. node nave-al-azar.js 1 [x]
const B = require('./base');
(async () => {
  const port = 8330 + (+process.argv[2] || 0);
  await B.server(port);
  const b = await B.abrir(), p = await B.pagina(b, { port, nom: 'Ana' });
  await p.ir(); await p.boton('Nueva partida'); await p.waitForTimeout(500); await p.boton('Empezar'); await p.waitForTimeout(4000);
  await p.evaluate(() => { setHour(10); TALAR.cuenta.av = { 'm|nave1': 1 }; CONSTRUIR.cambiar([['m|nave1', ['progresion:nave', 0, 10, +AGUA.piso(10, -600).toFixed(3), -600, 0, 0, 0, 0]]]); });
  await p.waitForFunction(() => NAVE.todas().some(n => n.clave === 'm|nave1'));
  await p.evaluate(() => { NAVE.subirse(NAVE.todas().find(n => n.clave === 'm|nave1')); CAM.fp = false; NAVE.cambiarModo(); });
  await p.waitForTimeout(2000);
  await p.evaluate(() => {
    window.LOG = []; window.T0 = null; window.PILO = [0, 0]; window.ULT = null; window.SALTA = 0;
    MOTOR.cuando('paso', () => { const N = NAVE.mia(); if (N && N.mira) { N.mira.x = PILO[0]; N.mira.y = PILO[1]; } }, 1);
    window.TPX = 0; MOTOR._sumar(MOTOR.vistas, { orden: 99, fn: c => { const N = NAVE.mia(); window.VCX = N && { lejos: +c.lejos.toFixed(2), mover: c.mover?.map(v => +v.toFixed(2)), nvq: N.vq && +Math.hypot(...N.vq).toFixed(4), vq: N.vq?.map(v => +v.toFixed(2)), q: N.q.map(v => +v.toFixed(2)), vd: N.vdist, ve: N.ve?.map(Math.round), p: [c.pitch, c.yaw, c.alabeo].map(v => +v.toFixed(2)), fp: CAM.fp, ms: Math.round(performance.now() - TPX) }; } });
    MOTOR.pase('', 398.5, v => {
      if (v.vi) return; const N = NAVE.mia(); if (!N) return void LOG.push({ mal: 'sin nave' });
      const e = v.eye, q = [N.ve[0] - WR.x - e[0], N.ve[1] - e[1], N.ve[2] - WR.z - e[2]], d = Math.hypot(...q), eje = (q[0] * v.F[0] + q[1] * v.F[1] + q[2] * v.F[2]), fin = [N.x, N.y, N.z, N.giro, N.cab, N.vuelco, ...N.q, ...e, ...v.F].every(Number.isFinite);
      const r = { d: +d.toFixed(1), eje: +eje.toFixed(1), x: Math.round(N.x), y: Math.round(N.y), z: Math.round(N.z), vel: Math.round(N.vel), vu: N.vuela, mia: !!N.piloto, cab: +N.cab.toFixed(2), g: +N.giro.toFixed(2), r: +N.rollo.toFixed(2), ex: [P.x, P.y, P.z].map(Math.round).join(), c: +CAM.c.toFixed(1), alas: N.alas, fin };
      // giros de golpe de la vista
      if (ULT && !SALTA) { const a = Math.acos(Math.min(1, v.F.reduce((s, f, i) => s + f * ULT.F[i], 0))); if (a > 0.5) r.golpe = +a.toFixed(2); }
      ULT = { F: [...v.F] }; if (SALTA) SALTA--;
      if (!fin || d > 30 || eje < 1 || !N.vuela || !N.piloto || r.golpe) LOG.push({ ...r, ...VCX });
    });
  });
  if (process.argv[4]) { await p.evaluate(() => { const F = UNIVERSO.galaxia.fichas; [['Beto', [-9e6, 3e6, 1e6], '1111'], ['Caro', [-7e6, 1e6, -4e6], '1112']].forEach(([nombre, lugar, cod], i) => F.set('falsa' + i + 'aa', { id: 'falsa' + i + 'aa', l: 1, c: 1, nombre, salto: 0, color: i, cod, donde: '', n: 1, visto: performance.now() + 1e9, lugar })); }); }
  const LU = process.argv[3];
  for (let k = 0; k < 26; k++) {
    const ini = await p.evaluate(LU => {
      const N = NAVE.mia(), r = Math.random; let x = 10 + (r() - 0.5) * 38000, z = -600 + (r() - 0.5) * 17000, y = 10 ** (2.9 + r() * 2.4);
      if (LU) { x = +LU + (r() - 0.5) * 12000; z = (r() - 0.5) * 5900; y = 400; }
      setHour(r() * 24); SALTA = 4; TPX = performance.now(); Object.assign(N, { x, z, y, despega: 0, alas: 1, baja: false, mando: 1, giro: r() * 6.28, cab: -0.3 - r() * 1.3, rollo: 0, vel: 100 + y / 20 }); for (const k in K) K[k] = false; K.KeyW = true; K.ShiftLeft = r() < 0.7; CAM.fp = false;
      return [x | 0, z | 0, +N.giro.toFixed(2), +N.cab.toFixed(2), +HOUR.toFixed(1)];
    }, LU);
    await p.waitForTimeout(300); await p.evaluate(() => LOG.splice(0));
    for (let i = 0; i < 6; i++) { await p.evaluate(() => { PILO = Math.random() < 0.5 ? [0, 0] : [(Math.random() - 0.5) * 1.6, (Math.random() - 0.5) * 1.6]; }); await p.waitForTimeout(700); }
    const l = await p.evaluate(() => LOG.splice(0)), y = await p.evaluate(() => Math.round(NAVE.mia()?.y));
    console.log(k, JSON.stringify(ini), 'llegó a', y, l.length ? 'RARO ' + l.length + ' ' + JSON.stringify(l[0]) + ' ... ' + JSON.stringify(l.at(-1)) : 'bien');
    await p.screenshot({ path: B.foto('az' + process.argv[2] + '-' + k + '.png') });
    if (p.E.length) console.log('ERR', p.E.splice(0, 3));
    if (!(await p.evaluate(() => !!NAVE.mia()))) break;
  }
  await b.close(); process.exit();
})().catch(e => { console.log('XX', e); process.exit(1); });
