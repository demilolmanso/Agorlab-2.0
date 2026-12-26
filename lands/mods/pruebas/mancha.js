// la sombra de abajo de las cosas, en la arena y en el agua. node mancha.js antes|despues
const B = require('./base.js');
(async () => {
  await B.server(8143);
  const b = await B.abrir();
  const p = await B.pagina(b, { port: 8143 });
  const n = process.argv[2];
  await p.addInitScript(() => localStorage.setItem('ruta-ajustes', '{"gra":2}'));
  await p.ir();
  await p.boton('Nueva partida');
  await p.waitForTimeout(800);
  await p.boton('Empezar');
  await p.waitForTimeout(3500);
  await p.evaluate(() => {
    const z = -630;
    let x = 44;
    while (AGUA.piso(x, z) > -1.05) x += 0.5;
    window.X = x;
    setHour(12.03);
    CONSTRUIR.cambiar([
      ['m|barco1', ['progresion:barco', 0, 150, AGUA.nivel, -640, 0, 0, 900, 0]],
      ['m|drona', ['progresion:dron', 0, x, +AGUA.piso(x, z).toFixed(3), z, 0, 0, 0, 0]],
      ['m|conte9', ['progresion:contenedor', 0, x, +AGUA.piso(x, z - 3).toFixed(3), z - 3, 2, 0, 0, 0]],
      ['m|conte8', ['progresion:contenedor', 0, x - 14, +AGUA.piso(x - 14, z - 3).toFixed(3), z - 3, 2, 0, 0, 0]],
    ]);
    window.OJO = null;
    MOTOR.vista(c => {
      if (!OJO) return;
      const [x, y, z, X, Y, Z] = OJO,
        j = JUG[0];
      c.lejos = 0.05;
      c.yaw = Math.atan2(X - x, z - Z);
      c.pitch = Math.atan2(Y - y, Math.hypot(X - x, Z - z));
      c.mover = [x - j.P.x - j.WR.x, y - (j.P.y + j.P.g + 1.65), z - j.P.z - j.WR.z];
    });
  });
  const f = async (i, o) => {
    await p.evaluate(o => {
      const [x, y, z, X, Y, Z] = o.map((v, i) => (v === 'X' ? 0 : v));
      window.OJO = [x, y, z, X, Y, Z];
      const j = JUG[0];
      j.P.x = x - 3 - j.WR.x;
      j.P.z = z + 3 - j.WR.z;
    }, o);
    await p.waitForTimeout(1500);
    await p.screenshot({ path: `./q-${n}${i}.png` });
  };
  const X = await p.evaluate(() => window.X);
  await f(1, [142, 6, -650, 150, -1, -640]);
  await f(2, [X - 4, 1.4, -626, X, -1, -631.5]);
  await f(3, [X - 18, 2, -627, X - 14, -0.6, -633]);
  console.log(p.E.slice(0, 4));
  await b.close();
  process.exit();
})().catch(e => {
  console.log(e);
  process.exit(1);
});
