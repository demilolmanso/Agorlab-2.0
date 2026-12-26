// saltar de un muelle a otro con agua en el medio: la altura tiene que seguir una curva, sin saltos. node salto.js
const B = require('./base.js');
(async () => {
  await B.server(8144);
  const b = await B.abrir();
  const p = await B.pagina(b, { port: 8144 });
  await p.ir();
  await p.boton('Nueva partida');
  await p.waitForTimeout(800);
  await p.boton('Empezar');
  await p.waitForTimeout(3500);
  for (const hueco of [2, 3, 6]) {
    await p.evaluate(h => {
      const z = -640;
      let x = 60;
      while (AGUA.nivel - AGUA.piso(x, z) < 3.5) x++;
      window.Q = [x, z];
      const viejo = JSON.parse(CONSTRUIR.exportar())
        .filter(([k]) => k[0] === 's')
        .map(([k]) => [k, null]);
      CONSTRUIR.cambiar(viejo);
      const ops = [];
      for (let i = -6; i < 0; i++) for (let w = -1; w < 2; w++) ops.push(['s|0|' + (x + i) + '|' + (z + w), ['tablas', 0]]);
      for (let i = h; i < h + 5; i++) for (let w = -1; w < 2; w++) ops.push(['s|0|' + (x + i) + '|' + (z + w), ['tablas', 0]]);
      CONSTRUIR.cambiar(ops);
      if (!window.HK) {
        window.HK = 1;
        MOTOR.mandos.push({
          orden: 99,
          fn: (i, o) => {
            if (!i && window.MM) {
              o.f = 1;
              o.run = true;
            }
          },
        });
        window.LG = [];
        MOTOR.cuando(
          'paso',
          dt => {
            if (window.MM) {
              const j = JUG[0];
              LG.push([(j.P.x + j.WR.x - Q[0]).toFixed(1), (j.P.g + j.P.y).toFixed(2), AGUA.nada(j) ? 'n' : ''].join('/'));
              const px = j.P.x + j.WR.x - Q[0];
              if (px > -0.7 && !window.SA) {
                window.SA = 1;
                j.P.jq = true;
              }
            }
          },
          60,
        );
      }
      const j = JUG[0];
      j.P.x = x - 5 - j.WR.x;
      j.P.z = z + 0.5 - j.WR.z;
      j.P.y = 0.3;
      CONSTRUIR.apoyar(0.06);
      j.P.yaw = Math.PI / 2;
      j.P.pitch = 0;
      window.SA = 0;
    }, hueco);
    await p.waitForTimeout(900);
    await p.evaluate(() => {
      LG.length = 0;
      window.MM = 1;
    });
    await p.waitForTimeout(2600);
    await p.evaluate(() => {
      window.MM = 0;
    });
    console.log('hueco', hueco, (await p.evaluate(() => LG.filter(s => +s.split('/')[0] > -1.2))).slice(0, 46).join(' '));
  }
  console.log(p.E.slice(0, 3));
  await b.close();
  process.exit();
})().catch(e => {
  console.log(e);
  process.exit(1);
});
