const B = require('./base');
(async () => {
  await B.server(8143);
  const b = await B.abrir();
  const p = await B.pagina(b, { port: 8143 });
  await p.ir();
  await p.boton('Nueva partida');
  await p.waitForTimeout(200);
  await p.boton('Libre');
  await p.boton('Empezar');
  await p.waitForTimeout(3000);
  await p.listo();
  await p.waitForTimeout(3000);
  const est = () =>
    p.evaluate(() => {
      const j = JUG[0];
      return {
        x: +(j.P.x + j.WR.x).toFixed(1),
        z: +(j.P.z + j.WR.z).toFixed(1),
        wx: j.WR.x / 4096,
        wz: j.WR.z / 4096,
        px: j.P.x | 0,
        pz: j.P.z | 0,
        yaw: +j.P.yaw.toFixed(2),
        d: +AGUA.costa(j.P.x + j.WR.x, j.P.z + j.WR.z).toFixed(1),
      };
    });
  const ir = (x, z) =>
    p.evaluate(
      ([x, z]) => {
        const j = JUG[0];
        j.WR.x = Math.round(x / 4096) * 4096;
        j.WR.z = Math.floor(z / 4096) * 4096;
        j.P.x = x - j.WR.x;
        j.P.z = z - j.WR.z;
        j.P.y = 0;
      },
      [x, z],
    );
  const pl = await p.evaluate(() => JSON.parse(leer('planeta')));
  console.log(pl.lon, pl.lat, 'k', pl.k, 'largo', pl.t.length);
  const eje = pl.k % 2 ? 'z' : 'x';
  for (const s of [20470, 20490, -20490]) {
    await ir(eje === 'x' ? 100 + s : 100, eje === 'z' ? -645 + s : -645);
    const c0 = await p.evaluate(([x, z]) => AGUA.costa(x, z), [eje === 'x' ? 100 + s : 100, eje === 'z' ? -645 + s : -645]);
    await p.waitForTimeout(700);
    console.log('vuelta', s, 'costa esperada', c0.toFixed(1), JSON.stringify(await est()));
  }
  // polo: cuánto falta
  for (const e of [1, -1]) {
    const m = e * 10240 - pl.lat + e * 15;
    const D = [
      [0, m],
      [m, 0],
      [0, -m],
      [-m, 0],
    ][pl.k];
    await ir(100 + D[0], -645 + D[1]);
    await p.waitForTimeout(700);
    console.log('polo', e, JSON.stringify(await est()));
  }
  // otra costa lejos: se busca con costa~-20
  await p.evaluate(() => setHour(10));
  const q = await p.evaluate(() => {
    for (let r = 3000; r < 9000; r += 300)
      for (let a = 0; a < 6.28; a += 0.1) {
        let x = 100 + Math.cos(a) * r,
          z = -645 + Math.sin(a) * r;
        let d = AGUA.costa(x, z);
        if (Math.abs(d) < 120) {
          for (let k = 0; k < 30; k++) {
            const h = AGUA.haciaElMar(x, z);
            d = AGUA.costa(x, z);
            x -= h[0] * (d + 25);
            z -= h[1] * (d + 25);
          }
          if (Math.abs(AGUA.costa(x, z) + 25) < 1) return [x, z, AGUA.haciaElMar(x, z)];
        }
      }
  });
  console.log('otra costa', q);
  await ir(q[0], q[1]);
  await p.evaluate(h => {
    JUG[0].P.yaw = Math.atan2(h[0], -h[1]) + 0.9;
    JUG[0].P.pitch = -0.12;
  }, q[2]);
  await p.waitForTimeout(3500);
  await p.screenshot({ path: B.foto('v1.png') });
  await p.evaluate(h => {
    JUG[0].P.yaw += Math.PI * 0.75;
  }, 0);
  await p.waitForTimeout(1500);
  await p.screenshot({ path: B.foto('v2.png') });
  await p.evaluate(h => {
    const j = JUG[0];
    j.P.x += h[0] * 20;
    j.P.z += h[1] * 20;
    j.P.yaw = Math.atan2(h[0], -h[1]);
  }, q[2]);
  await p.waitForTimeout(1500);
  await p.screenshot({ path: B.foto('v3.png') });
  // tiempos
  console.log(
    'ms por pregunta',
    await p.evaluate(() => {
      const t = performance.now();
      let s = 0;
      for (let i = 0; i < 4096; i++) s += AGUA.costa(60000 + (i % 64) * 8, (i >> 6) * 8);
      const a = performance.now() - t;
      const u = performance.now();
      for (let i = 0; i < 20000; i++) s += AGUA.costa(100 + (i % 50), -600);
      return [a.toFixed(1) + ' una teja y algo', (performance.now() - u).toFixed(1) + ' 20 mil'];
    }),
  );
  console.log(p.E.slice(0, 5));
  await b.close();
  process.exit();
})().catch(e => {
  console.log(e);
  process.exit();
});
