// chocar contra el casco y subir por el costado, haciendo pie y nadando
const B = require('./base');
(async () => {
  await B.server(8244);
  const b = await B.abrir();
  const A = await B.pagina(b, { port: 8244 });
  await A.ir();
  await A.boton('Nueva partida');
  await A.waitForTimeout(300);
  await A.boton('Empezar');
  await A.waitForTimeout(3500);
  const W = ms => A.waitForTimeout(ms);
  for (const hondo of [1.15, 3.5]) {
    await A.evaluate(h => {
      const b = CONSTRUIR.muebles().find(m => m.clave === 'm|baul');
      const [a, c] = AGUA.haciaElMar(b.x, b.z);
      let q;
      for (let r = 10; r < 300 && !q; r++) {
        const X = b.x + a * r,
          Z = b.z + c * r;
        if (AGUA.nivel - AGUA.piso(X, Z) > h) q = [X, Z];
      }
      const g = Math.atan2(a, c) + Math.PI / 2;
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
      ]);
    }, hondo);
    await W(1200);
    await A.evaluate(() => {
      if (!window.PON) {
        MOTOR.mandos.push({
          orden: 99,
          fn: (i, o) => {
            if (!i && window.MM) {
              o.f = MM[0];
              o.s = MM[1];
            }
          },
        });
        window.LOC = () => {
          const m = CONSTRUIR.muebles().find(m => m.clave === 'm|barco1'),
            s = Math.sin(m.giro),
            c = Math.cos(m.giro),
            j = JUG[0],
            x = j.P.x + j.WR.x - m.x,
            z = j.P.z + j.WR.z - m.z;
          return (
            [x * c - z * s, x * s + z * c, j.P.g + j.P.y - m.y].map(v => v.toFixed(2)) +
            (AGUA.nada(j) ? ' nada ' : ' ') +
            (j.paso ? j.paso.name : '')
          );
        };
        window.LOG_ = [];
        MOTOR.cuando(
          'paso',
          () => {
            if (window.GRA) LOG_.push(LOC());
          },
          60,
        );
      }
      window.PON = (lx, lz) => {
        const m = CONSTRUIR.muebles().find(m => m.clave === 'm|barco1'),
          s = Math.sin(m.giro),
          c = Math.cos(m.giro),
          j = JUG[0],
          w = (a, b) => [m.x + a * c + b * s, m.z - a * s + b * c],
          [x, z] = w(lx, lz),
          [X, Z] = w(0, lz);
        j.P.x = x - j.WR.x;
        j.P.z = z - j.WR.z;
        j.P.y = 0;
        j.P.yaw = Math.atan2(X - x, z - Z);
        j.P.pitch = 0;
        j.CAM.fp = true;
      };
    });
    for (const lado of [3.4, -3.4])
      for (const salta of [0, 1]) {
        await A.evaluate(l => {
          JUG[0].P.pitch = 0;
          PON(l, 0.3);
        }, lado);
        await W(hondo > 2 ? 6000 : 1500);
        const a = await A.evaluate(() => LOC());
        await A.evaluate(() => {
          LOG_.length = 0;
          window.GRA = 1;
          window.MM = [1, 0];
        });
        await W(1700);
        const e = await A.evaluate(() => LOC()),
          us = await A.us();
        if (salta)
          await A.evaluate(() => {
            JUG[0].P.jq = true;
          });
        else if (us && hondo < 2) await A.E1();
        await W(3000);
        await A.evaluate(() => {
          window.MM = null;
          window.GRA = 0;
        });
        console.log(hondo, lado, salta ? 'salta' : '', a, '|', e, us, '|', await A.evaluate(() => LOC()));
        if (salta) console.log('   ', (await A.evaluate(() => LOG_.filter((_, i) => i % 6 == 0))).slice(6, 34).join(' ; '));
      }
  }
  console.log(A.E.slice(0, 3));
  await b.close();
  process.exit();
})().catch(e => {
  console.log(e);
  process.exit();
});
