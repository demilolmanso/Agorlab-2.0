const B = require('./base');
(async () => {
  await B.server(8196);
  const b = await B.abrir();
  const p = await B.pagina(b, { port: 8196 });
  await p.ir();
  await p.boton('Nueva partida');
  await p.waitForTimeout(200);
  await p.boton('Empezar');
  await p.waitForTimeout(3000);
  await p.listo();
  await p.waitForTimeout(3000);
  await p.evaluate(() => {
    setHour(10);
    const L = [
      'progresion:contenedor',
      'pesca:balde',
      'pesca:carretilla',
      'progresion:conservadora',
      'progresion:caja',
      'progresion:trampa',
      'progresion:leno',
      'progresion:atado',
      'pesca:mesa',
      'pesca:freezer',
      'cocina:parrilla',
      'heladera',
      'mesa',
      'sofa',
      'cama1',
      'cocina',
      'pesca:tabla',
      'cocina:sarten',
    ].filter(i => CONSTRUIR.ficha('mueble', i));
    CONSTRUIR.cambiar(
      L.map((id, i) => ['m|prueba' + i, [id, 0, 46, +AGUA.piso(46, -700 + i * 6).toFixed(3), -700 + i * 6, 0, 0, 0, 0]]),
    );
  });
  await p.waitForTimeout(2500);
  const l = await p.evaluate(() => CONSTRUIR.muebles().map(m => [m.mueble, m.x, m.z, m.clave]));
  for (const [id, x, z, k] of l) {
    const r = await p.evaluate(
      async ([x, z]) => {
        const j = JUG[0],
          P = j.P;
        P.x = x - 3 - j.WR.x;
        P.z = z - j.WR.z;
        P.vx = P.vz = 0;
        P.yaw = Math.PI / 2;
        let y = 0,
          min = 9;
        K.KeyW = true;
        const t = performance.now();
        await new Promise(r => {
          const f = () => {
            const d = Math.hypot(P.x + j.WR.x - x, P.z + j.WR.z - z);
            min = Math.min(min, d);
            y = Math.max(y, P.g || 0);
            performance.now() - t > 3800 || P.x + j.WR.x > x + 2.5 ? r() : requestAnimationFrame(f);
          };
          f();
        });
        K.KeyW = false;
        return [(P.x + j.WR.x - x).toFixed(2), min.toFixed(2), y.toFixed(2)];
      },
      [x, z],
    );
    console.log(
      id.padEnd(26),
      +r[0] > 1.2 ? 'ATRAVIESA o rodea' : 'frena',
      '| quedó en',
      r[0],
      '| más cerca',
      r[1],
      '| piso',
      r[2],
    );
  }
  await p.evaluate(() => PESCA.taller().cambiarManos(JUG[0], [['carretilla', 'm|carrito'], 0]));
  for (const [id, x, z] of [
    ...l.filter(m => /contenedor|baul|heladera|balde|cama1/.test(m[0])),
    ['pared (nada)', 46, -712.5 + 0],
  ]) {
    const r = await p.evaluate(
      async ([x, z]) => {
        const j = JUG[0],
          P = j.P;
        P.x = x - 4 - j.WR.x;
        P.z = z - j.WR.z;
        P.vx = P.vz = 0;
        P.yaw = Math.PI / 2;
        j.AC.by = Math.PI / 2;
        j.CAM.fp = true;
        K.KeyW = true;
        const t = performance.now();
        const h = [];
        await new Promise(r => {
          const f = () => {
            h.push(P.x);
            performance.now() - t > 3500 ? r() : requestAnimationFrame(f);
          };
          f();
        });
        K.KeyW = false;
        const u = h.slice(-12);
        return [(P.x + j.WR.x - x).toFixed(2), (Math.max(...u) - Math.min(...u)).toFixed(3)];
      },
      [x, z],
    );
    console.log('con carretilla |', id, '| quedó en', r[0], '| tiembla', r[1]);
    if (/contenedor|heladera/.test(id)) await p.screenshot({ path: B.foto('q_' + id.replace(/\W/g, '') + '.png') });
  }
  await p.evaluate(() => {
    const j = JUG[0];
    j.P.yaw = Math.PI / 2 + 1.5;
  });
  await p.waitForTimeout(800);
  await p.evaluate(() => {
    dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyE' }));
    dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyE' }));
  });
  const a = await p.evaluate(() => [JUG[0].P.x, JUG[0].P.z]);
  await p.waitForTimeout(1200);
  const c = await p.evaluate(() => [JUG[0].P.x, JUG[0].P.z, (PESCA.taller().MANOS.get(JUG[0]) || []).length]);
  console.log('soltarla lo corre |', Math.hypot(a[0] - c[0], a[1] - c[1]).toFixed(2), c[2]);
  await p.evaluate(() => PESCA.taller().cambiarManos(JUG[0], [0, 0]));
  const k = l.find(m => /contenedor/.test(m[0]));
  for (const fp of [true, false]) {
    await p.evaluate(
      ([x, z, fp]) => {
        const j = JUG[0];
        j.P.x = x - 1 - j.WR.x;
        j.P.z = z - j.WR.z;
        j.P.yaw = Math.PI / 2;
        j.P.pitch = -0.5;
        j.CAM.fp = fp;
      },
      [k[1], k[2], fp],
    );
    await p.waitForTimeout(1500);
    await p.screenshot({ path: B.foto('q_cerca' + +fp + '.png') });
  }
  console.log(p.E.slice(0, 3));
  await b.close();
  process.exit();
})().catch(e => {
  console.log(e);
  process.exit();
});
