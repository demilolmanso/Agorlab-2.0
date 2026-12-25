const B = require('./base');
(async () => {
  await B.server(8142);
  const b = await B.abrir();
  const p = await B.pagina(b, { port: 8142 });
  await p.ir();
  await p.boton('Nueva partida');
  await p.waitForTimeout(200);
  await p.boton('Libre');
  await p.boton('Seguir');
  await p.waitForTimeout(600);
  await p.boton('Listo');
  await p.waitForTimeout(900);
  await p.screenshot({ path: B.foto('e0.png') });
  await p.boton('Empezar acá');
  await p.waitForTimeout(3000);
  await p.listo();
  await p.waitForTimeout(3000);
  console.log(await p.evaluate(() => [JUG[0].P.x + JUG[0].WR.x, JUG[0].P.z + JUG[0].WR.z, (progresionX = 1), HOUR]), p.E);
  await p.screenshot({ path: B.foto('e1.png') });
  await p.evaluate(() => {
    setHour(11);
    ICARO.volando;
    window.Y = null;
    MOTOR.cuando(
      'paso',
      () => {
        if (window.Y) {
          const P = JUG[0].P;
          P.y = Y[0];
          P.vx = P.vy = P.vz = 0;
          P.pitch = Y[1];
          if (Y[2] != null) {
            P.x = Y[2] - JUG[0].WR.x;
            P.z = Y[3] - JUG[0].WR.z;
          }
        }
      },
      99,
    );
    dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyX' }));
  });
  let i = 2;
  for (const y of [
    [150, -0.5],
    [900, -0.8],
    [2300, -1],
    [3200, -1],
    [4500, -1.1],
    [7000, -1.2],
    [13500, -1.35],
  ]) {
    await p.evaluate(y => {
      window.Y = y;
    }, y);
    await p.waitForTimeout(3500);
    await p.screenshot({ path: B.foto(`e${i++}.png`) });
  }
  console.log(await p.evaluate(() => [JUG[0].P.y, CAM.fp, (TEJASn = 1)]), p.E.slice(0, 5));
  await b.close();
  process.exit();
})().catch(e => {
  console.log(e);
  process.exit();
});
