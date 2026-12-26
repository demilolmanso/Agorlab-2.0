// el barco solo: subirse, manejar, y con `red`, tirarla y subirla. node barco.js [cel] [red]
const B = require('./base.js'),
  fs = require('fs');
(async () => {
  const cel = process.argv[2] === 'cel' ? { width: 844, height: 390 } : null;
  const s = await B.server();
  const b = await B.abrir();
  const p = await B.pagina(b, { cel });
  const foto = n => p.screenshot({ path: `./b-${cel ? 'cel-' : ''}${n}.png` });
  await p.ir();
  await p.boton('Nueva partida');
  await p.waitForTimeout(800);
  await p.boton('Empezar');
  await p.waitForTimeout(3500);
  console.log(await p.fallas());
  console.log(
    await p.evaluate(() => {
      const M = CONSTRUIR.muebles();
      const b = M.find(m => m.clave === 'm|baul');
      window.b0 = b;
      // muelle
      const x0 = Math.floor(b.x),
        z0 = Math.floor(b.z);
      const [a, c] = AGUA.haciaElMar(b.x, b.z);
      window.mar = [a, c];
      const ex = Math.abs(a) > Math.abs(c);
      const s = ex ? Math.sign(a) : Math.sign(c);
      const ops = [];
      for (let i = 0; i < 40; i++)
        for (let w = 0; w < 2; w++) {
          const x = ex ? x0 + s * i : x0 + w,
            z = ex ? z0 + w : z0 + s * i;
          if (AGUA.costa(x + 0.5, z + 0.5) > -4 && AGUA.nivel - AGUA.piso(x + 0.5, z + 0.5) < 2.2)
            ops.push(['s|0|' + x + '|' + z, ['tablas', '#b9854f', 1]]);
        }
      const r = CONSTRUIR.cambiar(ops);
      return [b.x, b.z, a, c, ops.length, r];
    }),
  );
  await p.evaluate(() => {
    const e = CONSTRUIR.exportar();
    window.__n = (e.match(/"s\|/g) || []).length;
  });
  // comprar
  const r = await p.evaluate(() => {
    const e = JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k => /progresion-mundo/.test(k))) || '{}');
    return Object.keys(e);
  });
  console.log(r, await p.evaluate(() => window.__n));
  await p.evaluate(
    () =>
      new Promise(ok => {
        MOTOR.mensajes['progresion-cuenta'];
        ok();
      }),
  );
  // un barco a mano
  console.log(
    await p.evaluate(() => {
      const { x, z } = b0;
      let q = null;
      for (let r = 10; r < 200 && !q; r += 1) {
        const X = x + mar[0] * r + mar[1] * 2.6 * 1,
          Z = z + mar[1] * r + mar[0] * 2.6;
        if (AGUA.nivel - AGUA.piso(X, Z) > 1.7) q = [X, Z];
      }
      const g = Math.atan2(mar[0], mar[1]);
      window.bb = q;
      return [
        q,
        CONSTRUIR.cambiar([
          [
            'm|barco1',
            [
              'progresion:barco',
              0,
              +q[0].toFixed(2),
              AGUA.nivel,
              +q[1].toFixed(2),
              0,
              0,
              Math.round(((((g * 1800) / Math.PI) % 3600) + 3600) % 3600),
              0,
            ],
          ],
        ]),
      ];
    }),
  );
  await p.evaluate(() => {
    const j = JUG[0];
    j.P.x = bb[0] - j.WR.x;
    j.P.z = bb[1] - j.WR.z;
    j.P.y = 1;
    j.CAM.fp = false;
  });
  await p.waitForTimeout(2500);
  const est = () =>
    p.evaluate(() => {
      const j = JUG[0];
      const m = CONSTRUIR.muebles().find(m => m.clave === 'm|barco1');
      return {
        g: +j.P.g.toFixed(2),
        y: +j.P.y.toFixed(2),
        nada: AGUA.nada(j),
        bx: m && [m.x, m.y, m.z].map(v => +v.toFixed(2)),
        j: [j.P.x + j.WR.x, j.P.z + j.WR.z].map(v => +v.toFixed(2)),
        paso: j.paso && j.paso.name,
        fijo: CONSTRUIR.fijo && CONSTRUIR.fijo.texto,
      };
    });
  console.log(await est());
  const mira = (lx, lz, ty, tx, tz, fp = true) =>
    p.evaluate(
      ([lx, lz, ty, tx, tz, fp]) => {
        const m = CONSTRUIR.muebles().find(m => m.clave === 'm|barco1'),
          s = Math.sin(m.giro),
          c = Math.cos(m.giro),
          W = (x, z) => [m.x + x * c + z * s, m.z - x * s + z * c],
          j = JUG[0],
          [x, z] = W(lx, lz),
          [X, Z] = W(tx, tz);
        j.P.x = x - j.WR.x;
        j.P.z = z - j.WR.z;
        j.P.yaw = Math.atan2(X - x, z - Z);
        j.P.pitch = Math.atan2(ty - (0.6 + 1.6), Math.hypot(X - x, Z - z));
        j.CAM.fp = fp;
        if (fp) j.CAM.c = 0;
      },
      [lx, lz, ty, tx, tz, fp],
    );
  await mira(0, -2.4, 1.2, 0, 0.9, false);
  await p.waitForTimeout(1500);
  await foto('1');
  await mira(0, 0.1, 1.6, 0, 0.7);
  await p.waitForTimeout(1200);
  await foto('2timon');
  console.log('E:', await p.us());
  await p.E1();
  console.log(await est());
  await p.evaluate(() => {
    JUG[0].CAM.fp = false;
  });
  await p.evaluate(() => {
    window.K0 = 1;
    MOTOR.mandos.push({
      orden: 99,
      fn: (i, o) => {
        if (!i && window.MM) {
          o.f = MM[0];
          o.s = MM[1];
        }
      },
    });
    window.MM = [1, 0];
  });
  await p.waitForTimeout(4000);
  await foto('3anda');
  console.log(await est());
  await p.evaluate(() => {
    window.MM = [1, 0.6];
  });
  await p.waitForTimeout(3000);
  await foto('4dobla');
  console.log(await est());
  await p.evaluate(() => {
    window.MM = [0, 0];
  });
  await p.waitForTimeout(2500);
  await p.evaluate(() => {
    window.MM = null;
    dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyE' }));
  });
  await p.waitForTimeout(5000);
  console.log('suelto', await est());
  await mira(0, -1.9, 1.4, 0, -3);
  await p.waitForTimeout(1200);
  await foto('5popa');
  console.log('E:', await p.us());
  console.log(p.E.slice(0, 8));
  globalThis.fin = async () => {
    await b.close();
    process.exit();
  };
  if (/red/.test(process.argv.join())) {
    await p.E1();
    await p.waitForTimeout(3000);
    await foto('6red');
    await mira(0, 0.1, 1.6, 0, 0.7);
    await p.waitForTimeout(1200);
    console.log('E:', await p.E1());
    await p.evaluate(() => {
      JUG[0].CAM.fp = false;
      window.MM = [1, 0];
    });
    for (let i = 0; i < 9; i++) {
      await p.waitForTimeout(8000);
      console.log(await est());
    }
    await foto('7arrastra');
    await p.evaluate(() => {
      window.MM = null;
      dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyE' }));
    });
    await p.waitForTimeout(6000);
    await mira(0, -1.9, 1.4, 0, -3);
    await p.waitForTimeout(1200);
    console.log('E:', await p.us());
    await p.E1();
    await p.waitForTimeout(2500);
    await foto('8sube');
    await p.waitForTimeout(9000);
    console.log('bodega', await p.evaluate(() => PESCA.adentro('m|barco1').map(q => q[0] + ' ' + q[1])));
    await mira(0, -2.2, 0.7, 0, -1);
    await p.waitForTimeout(1200);
    console.log('E:', await p.E1());
    await p.waitForTimeout(1500);
    await foto('9bodega');
    console.log(p.E.slice(0, 8));
  }
  await fin();
})().catch(e => {
  console.log(e);
  process.exit(1);
});
