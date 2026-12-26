// de a dos (y uno en el teléfono): uno maneja, el otro va parado; red; suben del agua honda
const B = require('./base');
const { PeerServer } = require('peer');
(async () => {
  PeerServer({ port: 9897, path: '/', host: '127.0.0.1' });
  await B.server(8243);
  const b = await B.abrir();
  const A = await B.pagina(b, { port: 8243, peer: 9897, nom: 'Ana' });
  await A.ir();
  await A.boton('Nueva partida');
  await A.waitForTimeout(300);
  await A.boton('Empezar');
  await A.waitForTimeout(3500);
  await A.evaluate(() => {
    setHour(12.8);
    const b = CONSTRUIR.muebles().find(m => m.clave === 'm|baul');
    const [a, c] = AGUA.haciaElMar(b.x, b.z);
    let q;
    for (let r = 10; r < 300 && !q; r++) {
      const X = b.x + a * r,
        Z = b.z + c * r;
      if (AGUA.nivel - AGUA.piso(X, Z) > 3.5) q = [X, Z];
    }
    const g = Math.atan2(a, c);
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
    crear();
  });
  await A.waitForFunction(() => NET.cod);
  const cod = await A.evaluate(() => NET.cod);
  const C = await B.pagina(b, { port: 8243, peer: 9897, nom: 'Beto', cel: { width: 844, height: 390 } });
  await C.goto('http://127.0.0.1:8243/lands/#' + cod);
  await C.waitForFunction(() => typeof NET !== 'undefined' && NET.on && JUG.length > 1, null, { timeout: 90000 });
  await C.waitForTimeout(5000);
  console.log(
    'fallas',
    (await C.fallas()).filter(f => f[2] !== 'ok'),
  );
  for (const p of [A, C])
    await p.evaluate(() => {
      MOTOR.mandos.push({
        orden: 99,
        fn: (i, o) => {
          if (!i && window.MM) {
            o.f = MM[0];
            o.s = MM[1];
          }
        },
      });
      window.PON = (lx, lz, y, tx, tz, pi = -0.3) => {
        const m = CONSTRUIR.muebles().find(m => m.clave === 'm|barco1'),
          s = Math.sin(m.giro),
          c = Math.cos(m.giro),
          j = JUG[0],
          w = (a, b) => [m.x + a * c + b * s, m.z - a * s + b * c],
          [x, z] = w(lx, lz),
          [X, Z] = w(tx, tz);
        j.P.x = x - j.WR.x;
        j.P.z = z - j.WR.z;
        j.P.y = y;
        j.P.yaw = Math.atan2(X - x, z - Z);
        j.P.pitch = pi;
        j.CAM.fp = true;
        if (y > -1) {
          j.paso = undefined;
          j.P.g = m.y + 0.6;
          j.P.vx = j.P.vy = j.P.vz = 0;
        }
      };
      window.LOC = () => {
        const m = CONSTRUIR.muebles().find(m => m.clave === 'm|barco1'),
          s = Math.sin(m.giro),
          c = Math.cos(m.giro);
        return (
          'barco ' +
          [m.x, m.z].map(v => v.toFixed(1)) +
          ' g' +
          m.giro.toFixed(2) +
          ' | ' +
          JUG.map((j, i) => {
            const x = j.P.x + j.WR.x - m.x,
              z = j.P.z + j.WR.z - m.z;
            return (
              (i ? 'otro ' : 'yo ') +
              [x * c - z * s, x * s + z * c, j.P.g + j.P.y - m.y].map(v => v.toFixed(2)) +
              (i ? '' : ' ' + (AGUA.nada(j) ? 'nada ' : '') + (j.paso ? j.paso.name : ''))
            );
          }).join(' | ')
        );
      };
    });
  const L = async t => console.log(t, '\n  A', await A.evaluate(() => LOC()), '\n  C', await C.evaluate(() => LOC()));
  const W = ms => A.waitForTimeout(ms);
  await A.evaluate(() => PON(0.78, -8, -1.5, 0.78, -3));
  await W(2500);
  await L('A en el agua');
  await A.evaluate(() => {
    window.MM = [1, 0];
  });
  for (let i = 0; i < 5; i++) {
    await W(1500);
    console.log(await A.evaluate(() => LOC()));
  }
  await A.evaluate(() => {
    window.MM = null;
  });
  await A.evaluate(() => PON(0, 0.1, 0, 0, 0.8, -0.5));
  await C.evaluate(() => PON(-0.5, -2, 0, 0, 0.8, -0.1));
  await W(2000);
  console.log(await A.E1());
  await A.evaluate(() => {
    JUG[0].CAM.fp = false;
    window.MM = [1, 0.25];
  });
  for (let i = 0; i < 5; i++) {
    await W(2500);
    await L('anda ' + i);
  }
  await C.evaluate(() => {
    JUG[0].CAM.fp = false;
  });
  await W(800);
  await C.screenshot({ path: './n1.png' });
  await A.screenshot({ path: './n2.png' });
  await C.evaluate(() => {
    window.MM = [1, 0];
  });
  await W(700);
  await C.evaluate(() => {
    window.MM = null;
  });
  await L('C camina en marcha');
  await A.evaluate(() => {
    window.MM = null;
    dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyE' }));
  });
  await W(7000);
  await L('soltó');
  console.log(
    'guardado',
    await A.evaluate(() =>
      JSON.parse(CONSTRUIR.exportar())
        .find(o => o[0] === 'm|barco1')[1]
        .join(),
    ),
    await C.evaluate(() =>
      JSON.parse(CONSTRUIR.exportar())
        .find(o => o[0] === 'm|barco1')[1]
        .join(),
    ),
  );
  // Beto, en el teléfono, maneja y tira la red
  await C.evaluate(() => PON(0, -1.9, 0, 0, -3, -0.3));
  await W(1500);
  console.log('C', await C.E1());
  await W(3500);
  await C.screenshot({ path: './n3.png' });
  await A.screenshot({ path: './n4.png' });
  await C.evaluate(() => PON(0, 0.1, 0, 0, 0.8, -0.4));
  await W(1500);
  console.log('C', await C.E1());
  await W(600);
  await C.evaluate(() => {
    JUG[0].CAM.fp = false;
    window.MM = [1, 0];
  });
  await W(25000);
  await C.screenshot({ path: './n5.png' });
  await L('Beto arrastra');
  console.log('cartel del teléfono', await C.us());
  await C.evaluate(() => {
    window.MM = null;
    document.getElementById('coUsa').click();
  });
  await W(6000);
  await L('soltó Beto');
  await A.evaluate(() => PON(0, -1.9, 0, 0, -3, -0.3));
  await W(1500);
  console.log('A sube la de Beto', await A.E1());
  await W(9000);
  console.log(
    'bodega',
    await A.evaluate(() => PESCA.adentro('m|barco1').length),
    await C.evaluate(() => PESCA.adentro('m|barco1').length),
  );
  await C.evaluate(() => PON(3.5, 0.3, -1.5, 0, 0.3, 0.05));
  await W(9000);
  console.log('C agua al costado', await C.evaluate(() => LOC()));
  await C.evaluate(() => {
    window.MM = [1, 0];
  });
  await W(1500);
  await C.evaluate(() => {
    JUG[0].P.jq = true;
  });
  await W(3500);
  await C.evaluate(() => {
    window.MM = null;
  });
  await L('C con el botón de saltar');
  console.log(A.E.slice(0, 4), C.E.slice(0, 4));
  await b.close();
  process.exit();
})().catch(e => {
  console.log(e);
  process.exit();
});
