const B = require('./base');
const { PeerServer } = require('peer');
(async () => {
  PeerServer({ port: 9911, path: '/', host: '127.0.0.1' });
  await B.server(8205);
  const b = await B.abrir();
  const A = await B.pagina(b, { port: 8205, peer: 9911, nom: 'Ana' });
  await A.ir();
  await A.boton('Nueva partida');
  await A.waitForTimeout(200);
  await A.boton('Empezar');
  await A.waitForTimeout(3000);
  await A.listo();
  await A.waitForTimeout(3000);
  const cama = async p => {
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
  await A.evaluate(() => {
    setHour(10);
    PESCA.poner('m|baul', Array(20).fill(['negra', 20]));
    setHour(11.97);
  });
  await A.waitForTimeout(6000);
  await cama(A);
  await A.waitForTimeout(6000);
  await A.evaluate(() => PANELES.tienda.abrir());
  await A.waitForTimeout(900);
  for (const t of ['Dron', 'Comprar'])
    (console.log(
      await A.evaluate(t => {
        const b = [...PANELES.tienda.el.querySelectorAll('button')].find(b => b.innerText.startsWith(t));
        b.click();
        return b.innerText.replace(/\n/g, ' ');
      }, t),
    ),
      await A.waitForTimeout(800));
  await A.evaluate(() => PANELES.tienda.cerrar());
  await cama(A);
  await A.waitForTimeout(6000);
  const cj = await A.evaluate(() => {
    const m = CONSTRUIR.muebles().find(m => m.mueble === 'progresion:caja');
    return m && [m.x, m.y, m.z];
  });
  for (const [a, c] of [
    [1.2, 0],
    [0, 1.2],
    [-1.2, 0],
    [0, -1.2],
  ]) {
    await A.mirar(cj[0], cj[1] + 0.25, cj[2], cj[0] + a, cj[2] + c);
    await A.waitForTimeout(700);
    const t = await A.us();
    if (/Abrir/.test(t || '')) {
      console.log(t);
      await A.E1();
      break;
    }
  }
  await A.waitForTimeout(600);
  await A.screenshot({ path: B.foto('z1.png') });
  await A.mirar(45, 0, -634, 43.5, -635);
  await A.waitForTimeout(800);
  await A.E1();
  await A.waitForTimeout(800);
  console.log(
    'puesto',
    await A.evaluate(() =>
      JSON.stringify([
        PESCA.taller().MANOS.get(JUG[0]) || 0,
        CONSTRUIR.muebles()
          .filter(m => /dron/.test(m.mueble))
          .map(m => [m.x, m.y, m.z]),
      ]),
    ),
  );
  const x0 = await A.evaluate(() => {
    setHour(6.9);
    let x = 46;
    while (AGUA.nivel - AGUA.piso(x, -630) < 1.2) x++;
    const t = [];
    for (let i = 0; i < 4; i++) t.push(['m|tramp' + i, ['progresion:trampapuesta', 0, x + i * 1.6, 0.06, -630.86, 4, 0, 0, 0]]);
    CONSTRUIR.cambiar(t);
    t.forEach(([k]) =>
      PESCA.poner(k, [
        ['lubina', 2],
        ['corvina', 1],
      ]),
    );
    return x;
  });
  await A.evaluate(() => crear());
  await A.waitForFunction(() => NET.cod);
  const cod = await A.evaluate(() => NET.cod);
  await A.evaluate(() => setHour(6.6));
  const C = await B.pagina(b, { port: 8205, peer: 9911, nom: 'Beto', mods: [] });
  await C.goto('http://127.0.0.1:8205/lands/#' + cod);
  await C.listo();
  await C.waitForFunction(() => (MODS.oferta && (bajarMods(), true)) || MODS.puestos.length === 4, null, { timeout: 30000 });
  await C.waitForFunction(() => typeof MODS !== 'undefined' && MODS.puestos.length === 4 && NET.on && JUG.length > 1, null, {
    timeout: 60000,
  });
  await C.waitForTimeout(3000);
  const d = p =>
    p.evaluate(() => {
      const c = COSAS.find(c => c.malla.n === 904 * 3 && c.visible);
      return [
        HOUR.toFixed(2),
        c ? [c.x, c.y, c.z].map(q => q.toFixed(1)).join(',') : '-',
        CONSTRUIR.muebles()
          .filter(m => /puesta/.test(m.mueble))
          .map(m => PESCA.adentro(m.clave).length)
          .join(''),
        PESCA.adentro('m|baul').length,
      ].join(' ');
    });
  await A.evaluate(() => setHour(6.98));
  await C.mirar(x0 + 1, 0.8, -631.4, x0 - 2.5, -630);
  for (let i = 0; i < 12; i++) {
    await A.waitForTimeout(3000);
    console.log('Ana', await d(A), '| Beto', await d(C));
    if (i == 3) await C.screenshot({ path: B.foto('z2.png') });
  }
  // dormir los dos a mitad de un viaje
  await A.evaluate(() => {
    for (let i = 0; i < 4; i++)
      PESCA.poner('m|tramp' + i, [
        ['lubina', 2],
        ['corvina', 1],
      ]);
    setHour(9.98);
  });
  await A.waitForTimeout(9000);
  console.log('en viaje', await d(A));
  await cama(A);
  await cama(C);
  await A.waitForTimeout(6500);
  console.log('dormido Ana', await d(A), '| Beto', await d(C));
  await C.close();
  await A.waitForTimeout(1500);
  for (const n of [4, 60]) {
    await A.evaluate(
      ([n, x]) => {
        const t = [];
        for (let i = 0; i < n; i++)
          t.push([
            'm|muchas' + i,
            ['progresion:trampapuesta', 0, x + (i % 30) * 1.2, 0.06, i < 30 ? -630.86 : -627.1, i < 30 ? 4 : 0, 0, 0, 0],
          ]);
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
    await A.mirar(x0 + 10, 0, -629, x0 - 6, -629);
    await A.waitForTimeout(3500);
    console.log(
      n + ' trampas a la vista |',
      await A.evaluate(async () => {
        let k = 0,
          t = performance.now();
        await new Promise(r => {
          const f = () => {
            k++;
            performance.now() - t > 6000 ? r() : requestAnimationFrame(f);
          };
          f();
        });
        return ((performance.now() - t) / k).toFixed(0) + ' ms';
      }),
    );
  }
  console.log(A.E.slice(0, 4), C.E.slice(0, 4));
  await b.close();
  process.exit();
})().catch(e => {
  console.log(e);
  process.exit();
});
