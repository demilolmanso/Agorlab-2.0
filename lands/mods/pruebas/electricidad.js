// lo que dice el cuaderno de los cables: desde la pausa, Electrical, Conectar con cables; y los postes. node electricidad.js
const B = require('./base');
(async () => {
  await B.server(8271);
  const b = await B.abrir();
  const p = await B.pagina(b, { port: 8271, mods: ['construir', 'electrical', 'pesca', 'cocina', 'progresion'] });
  await p.ir();
  await p.boton('Nueva partida');
  await p.waitForTimeout(200);
  await p.boton('Empezar');
  await p.waitForTimeout(3000);
  await p.listo();
  await p.waitForTimeout(3000);
  const pl = await p.evaluate(() => {
    setHour(10);
    const g = (x, z) => +AGUA.piso(x, z).toFixed(2),
      P = (k, id, x, z, n = 0, y = g(x, z)) => [k, [id, 0, x, y, z, n, 0, 0, 0]],
      o = [];
    const Y = 0;
    const ops = [];
    for (let x = 20; x < 24; x++) for (let z = -640; z < -636; z++) ops.push(['s|0|' + x + '|' + z, ['tablas', 0]]);
    for (let i = 0; i < 4; i++) {
      ops.push(['p|0|' + (20 + i) + '|-640|0', ['lisa', 0, 0]]);
    }
    const r = CONSTRUIR.hay();
    o.push(r.paredes.slice(0, 3).join());
    o.push(
      [
        P('m|post1', 'electrical:poste', 30, -650),
        P('m|post2', 'electrical:poste', 50, -650),
        P('m|solar1', 'electrical:solar', 55, -652),
        P('m|inte1', 'electrical:interruptor', 22, -638.9, 0, 0.1),
        P('m|lamp1', 'lamparapie', 22.5, -637, 0, 0.1),
      ]
        .map(q => CONSTRUIR.cambiar([q]))
        .join(),
    );
    return o;
  });
  console.log(pl);
  await p.waitForTimeout(1500);
  // postes con la E
  await p.mirar(30, 1.4, -650, 30, -648.4);
  await p.waitForTimeout(1200);
  console.log('poste |', await p.E1());
  await p.waitForTimeout(600);
  const h = () => p.evaluate(() => document.querySelector('#elH span')?.textContent);
  console.log(await h());
  await p.mirar(50, 3, -650, 32, -648.5);
  await p.waitForTimeout(1200);
  console.log(await h());
  await p.E1();
  await p.mirar(55, 1, -652, 50.5, -647);
  await p.waitForTimeout(1200);
  console.log(await h());
  await p.E1();
  await p.waitForTimeout(500);
  console.log('cables', await p.evaluate(() => localStorage.getItem('ruta-electrical')));
  await p.screenshot({ path: B.foto('q1.png') });
  await p.keyboard.press('Escape');
  await p.waitForTimeout(700);
  console.log(
    'sigue en cables',
    await p.evaluate(() => document.body.classList.contains('elcab')),
    'pausa',
    await p.evaluate(() => !prPau.hidden),
  );
  await p.evaluate(() => {
    if (!prPau.hidden) dispatchEvent(new KeyboardEvent('keydown', { code: 'Escape', key: 'Escape' }));
  });
  await p.waitForTimeout(600);
  await p.keyboard.press('Escape');
  await p.waitForTimeout(1200);
  const bt = await p.evaluate(() => [...prPau.querySelectorAll('button')].map(b => b.textContent).join('|'));
  console.log(bt);
  await p.evaluate(() => [...prPau.querySelectorAll('button')].find(b => b.textContent == 'Electrical').click());
  await p.waitForTimeout(1000);
  await p.screenshot({ path: B.foto('q2.png') });
  await p.evaluate(() => {
    window.LG = [];
    document.addEventListener(
      'pointerlockchange',
      () => LG.push('lock ' + !!document.pointerLockElement + ' ' + Math.round(performance.now())),
      true,
    );
    new MutationObserver(() =>
      LG.push('clase ' + document.body.classList.contains('elcab') + ' ' + Math.round(performance.now())),
    ).observe(document.body, { attributes: true });
  });
  await p.evaluate(() => [...document.querySelectorAll('button')].find(b => b.textContent == 'Conectar con cables').click());
  for (const t of [0, 50, 300, 900]) {
    await p.waitForTimeout(t);
    console.log(
      t,
      await p.evaluate(() =>
        [
          document.body.classList.contains('elcab'),
          PANELES.electrical.abierto,
          prPau.hidden,
          document.querySelector('#elH').hidden,
        ].join(),
      ),
    );
  }
  console.log(await p.evaluate(() => LG));
  console.log('modo cables', await p.evaluate(() => [document.body.classList.contains('elcab'), prPau.hidden].join()), await h());
  await p.mirar(22, 1.3, -638.9, 22, -636.8);
  await p.waitForTimeout(1000);
  console.log(await h());
  await p.E1();
  await p.mirar(22.5, 1.6, -637, 21, -635);
  await p.waitForTimeout(1000);
  console.log(await h());
  await p.E1();
  console.log(await p.evaluate(() => localStorage.getItem('ruta-electrical')));
  await p.keyboard.press('Escape');
  await p.waitForTimeout(600);
  console.log('termina', await p.evaluate(() => !document.body.classList.contains('elcab')), p.E.slice(0, 3));
  await b.close();
  process.exit();
})().catch(e => {
  console.log(e);
  process.exit();
});
