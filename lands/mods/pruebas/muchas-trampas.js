const B = require('./base');
const V = '';
(async () => {
  await B.server(8207);
  const b = await B.abrir();
  const p = await B.pagina(b, { port: 8207 });
  await p.ir();
  await p.boton('Nueva partida');
  await p.waitForTimeout(200);
  await p.boton('Empezar');
  await p.waitForTimeout(3000);
  await p.listo();
  await p.waitForTimeout(3000);
  const x0 = await p.evaluate(() => {
    setHour(11);
    let x = 46;
    while (AGUA.nivel - AGUA.piso(x, -630) < 1.2) x++;
    return x;
  });
  const S = [];
  const mide = () =>
    p.evaluate(async () => {
      let k = 0,
        js = 0,
        t = performance.now();
      const px = new Uint8Array(4);
      await new Promise(r => {
        const f = () => {
          k++;
          gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
          performance.now() - t > 6000 ? r() : requestAnimationFrame(f);
        };
        f();
      });
      let tri = 0;
      for (const c of COSAS) if (c.visible) tri += (c.malla.n || 0) / 3;
      return [
        ((performance.now() - t) / k).toFixed(0) + ' ms',
        COSAS.filter(c => c.visible).length + ' cosas',
        Math.round(tri / 1000) + ' mil caras',
      ];
    });
  for (const n of [0, 10, 60, 150]) {
    await p.evaluate(
      ([n, x]) => {
        const t = [];
        for (let i = 0; i < n; i++) {
          const f = Math.floor(i / 50),
            c = i % 50;
          t.push([
            'm|muchas' + i,
            [
              'progresion:trampapuesta',
              0,
              x + (c % 25) * 1.2,
              0.06,
              (c < 25 ? -630.86 : -627.1) + f * 7,
              c < 25 ? 4 : 0,
              0,
              0,
              0,
            ],
          ]);
        }
        CONSTRUIR.cambiar(t);
        t.forEach(([k]) =>
          PESCA.poner(k, [
            ['lubina', 2],
            ['corvina', 1],
            ['lubina', 1],
          ]),
        );
      },
      [n, x0],
    );
    await p.mirar(x0 + 12, -0.3, -627, x0 - 7, -627);
    await p.waitForTimeout(4500);
    console.log(V, n + ' trampas |', (await mide()).join(' · '));
    await p.screenshot({ path: B.foto('t' + V + '_' + n + '.png') });
  }
  await p.mirar(x0 + 4, -1, -631.4, x0 + 1.5, -629);
  await p.waitForTimeout(1500);
  await p.screenshot({ path: B.foto('t' + V + '_cerca.png') });
  await p.evaluate(() => MOTOR.mensajes['pesca-tapa'].recibir(['pesca-tapa', 'm|muchas3', 30, -1]));
  await p.waitForTimeout(3000);
  await p.screenshot({ path: B.foto('t' + V + '_alza.png') });
  await p.evaluate(() => MOTOR.mensajes['pesca-tapa'].recibir(['pesca-tapa', 'm|muchas3', 0, -1]));
  await p.waitForTimeout(3500);
  await p.screenshot({ path: B.foto('t' + V + '_baja.png') });
  await p.evaluate(() => CONSTRUIR.cambiar([['m|muchas3', null]]));
  await p.waitForTimeout(2000);
  console.log('gl', await p.evaluate(() => gl.getError()), p.E.slice(0, 4));
  await b.close();
  process.exit();
})().catch(e => {
  console.log(e);
  process.exit();
});
