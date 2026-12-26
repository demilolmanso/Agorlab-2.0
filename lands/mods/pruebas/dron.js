const B = require('./base');
(async () => {
  await B.server(8201);
  const b = await B.abrir();
  const p = await B.pagina(b, { port: 8201 });
  await p.ir();
  await p.boton('Nueva partida');
  await p.waitForTimeout(200);
  await p.boton('Empezar');
  await p.waitForTimeout(3000);
  await p.listo();
  await p.waitForTimeout(3000);
  console.log(JSON.stringify(await p.fallas()));
  const r = await p.evaluate(() => {
    setHour(6.5);
    const x0 = (() => {
      for (let x = 46; x < 200; x++) if (AGUA.nivel - AGUA.piso(x, -630) > 1.4) return x;
    })();
    const o = [];
    for (let x = x0 - 14; x < x0 + 12; x++) for (let z = -631; z < -629; z++) o.push(['s|0|' + x + '|' + z, ['tablas', 0, 0]]);
    window.R = CONSTRUIR.cambiar(o);
    const t = [];
    for (let i = 0; i < 14; i++)
      t.push([
        'm|tramp' + i,
        ['progresion:trampapuesta', 0, x0 - 1 + Math.floor(i / 2) * 1.6, 0.06, i % 2 ? -630.86 : -629.14, i % 2 ? 4 : 0, 0, 0, 0],
      ]);
    CONSTRUIR.cambiar(t);
    CONSTRUIR.cambiar([['m|dron1', ['progresion:dron', 0, 43, +AGUA.piso(43, -633).toFixed(3), -633, 2, 0, 0, 0]]]);
    t.forEach(([k], i) =>
      PESCA.poner(k, [
        ['lubina', 2],
        ['corvina', 1 + (i % 3)],
      ]),
    );
    return [x0, R];
  });
  console.log('muelle', r);
  await p.waitForTimeout(2500);
  const est = () =>
    p.evaluate(() =>
      [
        HOUR.toFixed(2),
        'trampas ' +
          CONSTRUIR.muebles()
            .filter(m => m.mueble == 'progresion:trampapuesta')
            .map(m => PESCA.adentro(m.clave).length)
            .join(''),
        'baúl ' +
          PESCA.adentro('m|baul').length +
          ' ' +
          PESCA.adentro('m|baul')
            .reduce((s, q) => s + q[1], 0)
            .toFixed(1) +
          'kg',
      ].join(' | '),
    );
  console.log(await est());
  await p.mirar(43, 0.2, -633, 45.2, -634.4);
  await p.waitForTimeout(1500);
  console.log('cartel', await p.us());
  await p.screenshot({ path: B.foto('w1.png') });
  await p.evaluate(() => setHour(6.985));
  await p.waitForTimeout(3400);
  await p.screenshot({ path: B.foto('w2.png') });
  const ver = async n => {
    await p.evaluate(x0 => {
      const j = JUG[0];
      const c = COSAS.find(
        c => c.malla.caja && Math.abs(c.malla.caja.y1 - 0.565) < 0.12 && c.y > 0.6 && Math.abs(c.malla.caja.x1 - 0.62) < 0.1,
      );
      window.CC = c && [c.x, c.y, c.z];
    }, r[0]);
    const c = await p.evaluate(() => CC);
    await p.screenshot({ path: B.foto(n) });
    return c;
  };
  await p.mirar(r[0] - 1, 1.2, -630, r[0] - 4.5, -630);
  for (let i = 0; i < 9; i++) {
    await p.waitForTimeout(2600);
    console.log(await est(), await ver('x' + i + '.png'));
  }
  await p.mirar(39.9, 1.6, -636.4, 43.5, -634);
  for (let i = 0; i < 9; i++) {
    await p.waitForTimeout(2600);
    console.log(await est(), await ver('y' + i + '.png'));
  }
  // dormir tres días seguidos, con dos drones
  await p.evaluate(() =>
    CONSTRUIR.cambiar([['m|dron2', ['progresion:dron', 0, 43, +AGUA.piso(43, -631).toFixed(3), -631, 2, 0, 0, 0]]]),
  );
  const cama = async () => {
    for (let i = 0; i < 14; i++) {
      await p.mirar(36.5, 0.4, -645, 40.5, -643.5 + ((i % 5) - 2) * 0.6);
      await p.waitForTimeout(600);
      if (/Dormir/.test((await p.us()) || '')) {
        await p.E1();
        return;
      }
    }
    console.log('sin cama');
  };
  for (let i = 0; i < 3; i++) {
    await cama();
    await p.waitForTimeout(6000);
    console.log(
      'día',
      await est(),
      await p.evaluate(() => {
        PANELES.tienda.abrir();
        const t = PANELES.tienda.el.innerText.replace(/\n/g, ' ').slice(0, 110);
        PANELES.tienda.cerrar();
        return t;
      }),
    );
  }
  await p.evaluate(() => PANELES.tienda.abrir());
  await p.waitForTimeout(1200);
  await p.evaluate(() => [...PANELES.tienda.el.querySelectorAll('button')].find(b => /^Dron/.test(b.innerText)).click());
  await p.waitForTimeout(1000);
  await p.screenshot({ path: B.foto('w3.png') });
  console.log(await p.evaluate(() => PANELES.tienda.el.innerText.replace(/\n/g, ' ').slice(0, 420)));
  console.log(p.E.slice(0, 5));
  await b.close();
  process.exit();
})().catch(e => {
  console.log(e);
  process.exit();
});
