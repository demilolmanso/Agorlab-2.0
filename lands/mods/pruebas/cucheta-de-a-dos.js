// de a dos en la cucheta: Beto maneja con Ana acostada, y después duermen los dos
const B = require('./base');
const { PeerServer } = require('peer');
(async () => {
  PeerServer({ port: 9898, path: '/', host: '127.0.0.1' });
  await B.server(8245);
  const b = await B.abrir();
  const A = await B.pagina(b, { port: 8245, peer: 9898, nom: 'Ana' });
  const W = ms => A.waitForTimeout(ms);
  await A.ir();
  await A.boton('Nueva partida');
  await W(500);
  await A.boton('Empezar');
  await W(3500);
  console.log(
    'nadó antes',
    await A.evaluate(() => [...document.querySelectorAll('body *')].filter(e => /^Nadás/.test(e.textContent)).length),
  );
  await A.evaluate(() => {
    CONSTRUIR.cambiar([['m|barco1', ['progresion:barco', 0, 420, AGUA.nivel, -640, 0, 0, 900, 0]]]);
    crear();
  });
  await A.waitForFunction(() => NET.cod);
  const C = await B.pagina(b, { port: 8245, peer: 9898, nom: 'Beto' });
  await C.goto('http://127.0.0.1:8245/lands/#' + (await A.evaluate(() => NET.cod)));
  await C.waitForFunction(() => typeof NET !== 'undefined' && NET.on && JUG.length > 1, null, { timeout: 90000 });
  await W(5000);
  for (const p of [A, C])
    await p.evaluate(() => {
      window.PON = (lx, lz, ty, tx, tz) => {
        const m = CONSTRUIR.muebles().find(m => m.clave === 'm|barco1'),
          s = Math.sin(m.giro),
          c = Math.cos(m.giro),
          j = JUG[0],
          w = (a, b) => [m.x + a * c + b * s, m.z - a * s + b * c],
          [x, z] = w(lx, lz),
          [X, Z] = w(tx, tz);
        j.P.x = x - j.WR.x;
        j.P.z = z - j.WR.z;
        j.P.y = 0;
        CONSTRUIR.apoyar(m.y + 0.6);
        j.P.yaw = Math.atan2(X - x, z - Z);
        j.P.pitch = Math.atan2(ty - 2.25, Math.hypot(X - x, Z - z));
        j.CAM.fp = true;
        window.TR = [];
      };
      MOTOR.cuando(
        'paso',
        () => {
          if (window.TR && TR.length < 8) TR.push([JUG[0].P.g.toFixed(2), JUG[0].P.y.toFixed(2), AGUA.nada(JUG[0])].join(' '));
        },
        60,
      );
      window.EST = () => {
        const m = CONSTRUIR.muebles().find(m => m.clave === 'm|barco1'),
          s = Math.sin(m.giro),
          c = Math.cos(m.giro);
        return (
          HOUR.toFixed(1) +
          ' ' +
          [m.x, m.z, m.giro].map(v => v.toFixed(2)) +
          ' | ' +
          JUG.map(j => {
            const x = j.P.x + j.WR.x - m.x,
              z = j.P.z + j.WR.z - m.z;
            return (
              [x * c - z * s, x * s + z * c, j.P.g + j.P.y - m.y].map(v => v.toFixed(2)).join(' ') +
              ' ' +
              (j.paso?.name || '') +
              (AGUA.nada(j) ? ' nada' : '')
            );
          }).join(' | ')
        );
      };
    });
  const e = async t => console.log(t, '\n A', await A.evaluate(() => EST()), '\n C', await C.evaluate(() => EST()));
  await A.evaluate(() => PON(-1, 0.95, 0.9, -0.1, 1.8));
  await C.evaluate(() => PON(1, 0.95, 0.9, 0.1, 1.8));
  await W(2500);
  await e('a bordo');
  console.log(await A.E1());
  await W(2500);
  await C.evaluate(() => {
    window.OJO = 1;
    MOTOR.vista(c => {
      if (!window.OJO) return;
      const m = CONSTRUIR.muebles().find(m => m.clave === 'm|barco1'),
        s = Math.sin(m.giro),
        k = Math.cos(m.giro),
        W = (x, z) => [m.x + x * k + z * s, m.z - x * s + z * k],
        [x, z] = W(2.2, 3.6),
        [X, Z] = W(0, 1.7),
        j = JUG[0];
      c.lejos = 0.05;
      c.yaw = Math.atan2(X - x, z - Z);
      c.pitch = -0.85;
      c.mover = [x - (j.P.x + j.WR.x), m.y + 3.8 - (j.P.y + j.P.g + 1.65), z - (j.P.z + j.WR.z)];
    });
  });
  await W(1200);
  await C.screenshot({ path: './d3.png' });
  await C.evaluate(() => {
    window.OJO = 0;
  });
  await C.evaluate(() => PON(0, 0.1, 1.6, 0, 0.7));
  await W(1500);
  console.log('Beto maneja con Ana acostada', await C.E1());
  await C.evaluate(() => {
    MOTOR.mandos.push({
      orden: 99,
      fn: (i, o) => {
        if (!i && window.MM) {
          o.f = MM[0];
          o.s = MM[1];
        }
      },
    });
    window.MM = [1, 0.3];
  });
  await W(5000);
  await e('navegan');
  await C.evaluate(() => {
    window.MM = null;
    JUG[0].CAM.fp = false;
    JUG[0].P.pitch = -0.5;
  });
  await W(400);
  await C.screenshot({ path: './d1.png' });
  await C.evaluate(() => dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyE' })));
  await W(6000);
  await C.evaluate(() => PON(1, 0.95, 0.9, 0.3, 1.8));
  await W(1500);
  await C.screenshot({ path: './d2.png' });
  console.log(await C.E1());
  await W(9000);
  await e('amaneció');
  console.log(A.E.slice(0, 3), C.E.slice(0, 3));
  await b.close();
  process.exit();
})().catch(e => {
  console.log(e);
  process.exit(1);
});
