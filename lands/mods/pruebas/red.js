// la red saliendo y volviendo, cuadro por cuadro
const B = require('./base.js'),
  fs = require('fs');
const r = fs.readFileSync;
fs.readFileSync = (f, ...a) => {
  if (!/progresion\.landsmod$/.test(String(f))) return r(f, ...a);
  let t = r(f, 'utf8');
  t = t.replace(
    'function viajesDormido(',
    'window.__D={get B(){return BARCOS},elegir:b=>elegirPesca(b)};function viajesDormido(',
  );
  return a[0] ? t : Buffer.from(t);
};
(async () => {
  await B.server(8146);
  const b = await B.abrir();
  const p = await B.pagina(b, { port: 8146 });
  await p.addInitScript(() => localStorage.setItem('ruta-ajustes', '{"gra":2}'));
  await p.ir();
  await p.boton('Nueva partida');
  await p.waitForTimeout(800);
  await p.boton('Empezar');
  await p.waitForTimeout(3500);
  await p.evaluate(() => {
    setHour(10);
    let x = 120;
    while (AGUA.nivel - AGUA.piso(x, -640) < 6) x++;
    window.X = x;
    CONSTRUIR.cambiar([['m|barco1', ['progresion:barco', 0, x, AGUA.nivel, -640, 0, 0, 900, 0]]]);
    window.OJO = null;
    MOTOR.vista(c => {
      if (!OJO) return;
      const [x, y, z, X, Y, Z] = OJO,
        j = JUG[0];
      c.lejos = 0.6;
      c.yaw = Math.atan2(X - x, z - Z);
      c.pitch = Math.atan2(Y - y, Math.hypot(X - x, Z - z));
      c.mover = [x - j.P.x - j.WR.x, y - (j.P.y + j.P.g + 1.65), z - j.P.z - j.WR.z];
    });
    MOTOR.cuando(
      'paso',
      () => {
        for (const b of __D.B.values())
          if (window.SA !== undefined) {
            b.sale = SA;
            b.red = ROJ;
          }
      },
      18.05,
    );
  });
  await p.waitForTimeout(900);
  const X = await p.evaluate(() => {
    const j = JUG[0];
    j.P.x = window.X - 1.2 - j.WR.x;
    j.P.z = -640 - j.WR.z;
    j.P.y = 0.6;
    CONSTRUIR.apoyar(-0.9);
    return window.X;
  });
  await p.evaluate(X => {
    window.OJO = [X - 8, 4.6, -631, X - 7.5, -1.2, -640];
  }, X);
  let n = 0;
  for (const [s, red, m] of [
    [0.12, 1, 0],
    [0.35, 1, 0],
    [0.6, 1, 0],
    [0.86, 1, 0],
    [1, 1, 0],
    [0.9, 0, 400],
    [0.6, 0, 400],
    [0.3, 0, 400],
  ]) {
    await p.evaluate(
      ([s, red, m]) => {
        window.SA = s;
        window.ROJ = red;
        const b = [...__D.B.values()][0];
        if (m) {
          b.metros = m;
          b.agua = 8;
          if (!b.pesca) __D.elegir(b);
        }
      },
      [s, red, m],
    );
    await p.waitForTimeout(700);
    await p.screenshot({ path: `./w${n++}.png` });
  }
  console.log(p.E.slice(0, 4));
  await b.close();
  process.exit();
})().catch(e => {
  console.log(e);
  process.exit(1);
});
