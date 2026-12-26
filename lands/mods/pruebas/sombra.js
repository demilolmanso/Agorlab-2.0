// la sombra del sol del barco, de la gente a bordo, de la camioneta y de los contenedores; y cuánto cuesta
const B = require('./base.js');
(async () => {
  await B.server(8145);
  const b = await B.abrir();
  const p = await B.pagina(b, { port: 8145 });
  await p.addInitScript(() => localStorage.setItem('ruta-ajustes', '{"gra":2}'));
  await p.ir();
  await p.boton('Nueva partida');
  await p.waitForTimeout(800);
  await p.boton('Empezar');
  await p.waitForTimeout(3500);
  await p.evaluate(() => {
    setHour(10);
    let x = 120;
    while (AGUA.nivel - AGUA.piso(x, -640) < 4) x++;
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
  });
  await p.waitForTimeout(800);
  const X = await p.evaluate(() => window.X);
  await p.evaluate(() => {
    const j = JUG[0];
    j.P.x = X - 2 - j.WR.x;
    j.P.z = -640 - j.WR.z;
    j.P.y = 0.6;
    CONSTRUIR.apoyar(-0.9);
  });
  const f = async (n, o) => {
    await p.evaluate(o => {
      window.OJO = o;
    }, o);
    await p.waitForTimeout(1500);
    await p.screenshot({ path: `./z${n}.png` });
  };
  await f(1, [X - 9, 6, -633, X, -1, -641]);
  await f(2, [X - 6, 2.4, -640.3, X - 1, -0.6, -640]);
  await p.evaluate(() => {
    setHour(12.03);
    const b = CONSTRUIR.muebles().find(m => m.clave === 'm|baul'),
      j = JUG[0];
    j.P.x = b.x - 6 - j.WR.x;
    j.P.z = b.z + 4 - j.WR.z;
    CONSTRUIR.apoyar(0.2);
    window.b0 = [b.x, b.z];
  });
  const q = await p.evaluate(() => b0);
  await f(3, [q[0] - 7, 3.2, q[1] + 8, q[0] + 2, 0.3, q[1] - 1]);
  console.log(p.E.slice(0, 4));
  await b.close();
  process.exit();
})().catch(e => {
  console.log(e);
  process.exit(1);
});
