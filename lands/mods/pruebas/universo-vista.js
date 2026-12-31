// cómo se ven las estrellas de los demás: de noche desde la playa, desde el espacio con los nombres, dar la vuelta al sol, y alguien que no está en su mundo. node universo-vista.js [cel]
const B = require('./base');
(async () => {
  await B.server(8302);
  const cel = process.argv[2] === 'cel', b = await B.abrir(), p = await B.pagina(b, { port: 8302, nom: 'Ana', ...(cel ? { cel: { width: 844, height: 390 } } : {}) }), s = cel ? 'cel-' : '';
  await p.ir();
  await p.boton('Nueva partida');
  await p.waitForTimeout(500);
  await p.boton('Empezar');
  await p.waitForTimeout(3000);
  // el botón, y la nave de alguien que ya no está se va sola
  await p.evaluate(() => { CONSTRUIR.cambiar([['m|vviejaaa1', ['progresion:nave', 0, 14, 3, -600, 0, 0, 0, 0]]]); PANELES.p2.abrir(); });
  await p.waitForTimeout(1500);
  await p.screenshot({ path: B.foto('uv-' + s + 'panel.png') });
  await p.evaluate(() => PANELES.p2.cerrar());
  await p.keyboard.press('Escape');
  await p.waitForTimeout(6000);
  console.log('quedó la de nadie', await p.evaluate(() => CONSTRUIR.muebles().some(m => m.clave === 'm|vviejaaa1')));
  // siete de mentira. poner(nombre, lugar): en qué parte del universo
  const poner = l => p.evaluate(l => {
    const F = UNIVERSO.galaxia.fichas;
    F.clear();
    l.forEach(([nombre, lugar, cod], i) => F.set('falsa' + i + 'aa', { id: 'falsa' + i + 'aa', l: 1, c: 1, nombre, salto: 0, color: i % 8, cod, donde: '', n: 1, visto: performance.now() + 1e9, lugar }));
    UNIVERSO.galaxia.fichas.size;
  }, l);
  const todos = [['Beto', [-9e6, 3e6, 1e6], '1111'], ['Caro', [-7e6, 1e6, -4e6], '1112'], ['Dani', [-1.6e7, 5e6, 7e6], ''], ['Eva', [6e6, 2e6, 1e6], '1114'], ['Fede', [1e6, -1e6, 8e6], '1115'], ['Gabi', [-2e7, 1.1e7, -3e6], '1116'], ['Hugo', [2e6, 4e6, -9e6], '1117']];
  await poner(todos);
  // de noche, mirando a Beto y a pie
  await p.evaluate(() => { setHour(0); CAM.fp = true; });
  await p.waitForTimeout(1500);
  console.log('desde la playa', await p.evaluate(() => { const q = UNIVERSO.lista().map(n => { const d = UNIVERSO.hacia(n).d, l = Math.hypot(...d); return [UNIVERSO.nombre(n), +(Math.asin(d[1] / l) * 57.3).toFixed(0)]; }); const h = UNIVERSO.lista().map(n => UNIVERSO.hacia(n).d).sort((a, b) => b[1] / Math.hypot(...b) - a[1] / Math.hypot(...a))[0]; P.yaw = Math.atan2(h[0], -h[2]); P.pitch = Math.asin(h[1] / Math.hypot(...h)) - 0.15; return JSON.stringify(q); }));
  await p.waitForTimeout(1200);
  await p.screenshot({ path: B.foto('uv-' + s + 'noche.png') });
  // desde el espacio
  await p.evaluate(() => { CONSTRUIR.cambiar([['m|nave1', ['progresion:nave', 0, 10, 3, -600, 0, 0, 0, 0]]]); setHour(10); });
  await p.waitForFunction(() => NAVE.todas().some(n => n.clave === 'm|nave1'));
  const nave = a => p.evaluate(a => { const N = NAVE.todas().find(n => n.clave === 'm|nave1'); if (!NAVE.mia()) { NAVE.subirse(N); CAM.fp = false; NAVE.cambiarModo(); } Object.assign(N, { despega: 0, alas: 1, flota: true, mando: 0, vel: 0, ...a }); }, a);
  await nave({ y: 60000, cab: -0.3 });
  await p.evaluate(() => { K.Space = true; NAVE.fijar(UNIVERSO.lista()[1]); });
  await p.waitForTimeout(5000);
  await p.screenshot({ path: B.foto('uv-' + s + 'espacio.png') });
  if (!cel) {
    // uno justo atrás del sol: tiene que rodearlo y llegar al borde
    await poner([['Zoe', [9e6, 3e5, 1e5], '']]);
    await p.evaluate(() => { const N = NAVE.mia(); Object.assign(N, { y: 300000, flota: false, mando: 1 }); K.Space = false; K.ShiftLeft = K.KeyW = true; NAVE.fijar(UNIVERSO.lista()[0]); });
    for (let i = 0; i < 45; i++) {
      await p.waitForTimeout(1500);
      const q = await p.evaluate(() => { const N = NAVE.mia(), q = MUNDO.cuerpos(); return [Math.round(N.y / 1000), Math.round(UNIVERSO.hacia(UNIVERSO.lista()[0]).l / 1000), +(Math.hypot(...q.uSol.slice(0, 3))).toFixed(2), Math.round(Math.hypot(N.vx, N.vy, N.vz) / 1000), document.querySelector('#av')?.textContent]; });
      if (i % 3 === 0) console.log('alto', q[0], 'le falta', q[1], 'al sol (en radios)', q[2], 'km/s', q[3], q[4]);
      if (q[1] < 760) break;
    }
    await p.screenshot({ path: B.foto('uv-borde.png') });
  }
  console.log('ERRORES', p.E.slice(0, 5));
  await b.close();
  process.exit();
})().catch(e => { console.log(e); process.exit(1); });
