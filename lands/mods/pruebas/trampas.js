const B = require('./base');
(async () => {
  await B.server(8157);
  const b = await B.abrir();
  const p = await B.pagina(b, { port: 8157 });
  await p.ir();
  await p.boton('Nueva partida');
  await p.waitForTimeout(200);
  await p.boton('Empezar');
  await p.waitForTimeout(3000);
  await p.listo();
  await p.waitForTimeout(4000);
  console.log(await p.fallas(), p.E.slice(0, 3));
  const M = p.mirar;
  p.mirar = async (...a) => {
    await p.evaluate(() => {
      const j = JUG[0];
      j.P.x = 20 - j.WR.x;
      j.P.z = -600 - j.WR.z;
      j.P.y = 0;
    });
    await p.waitForTimeout(700);
    await M(...a);
  };
  const O = await p.evaluate(() => {
    let x = 60;
    while (AGUA.costa(x, -645) < 0) x += 0.25;
    x = Math.floor(x);
    const o = [];
    for (let i = x - 8; i < x + 45; i++) for (const z of [-646, -645]) o.push([`s|0|${i}|${z}`, ['deck', 0, 1]]);
    CONSTRUIR.cambiar(o);
    PESCA.taller().cambiarManos(JUG[0], [
      ['balde', 'm|baldex1'],
      ['trampa', 'm|trampa1'],
    ]);
    setHour(9);
    return x;
  });
  await p.waitForTimeout(1500);
  await p.mirar(O - 6, -1, -640, O - 10, -645);
  await p.waitForTimeout(900);
  console.log('arena', await p.us());
  const pone = async (dx, dz) => {
    await p.evaluate(() => {
      const T = PESCA.taller(),
        h = T.MANOS.get(JUG[0]).slice();
      if (!h[1]) {
        h[1] = ['trampa', 'm|t' + Math.random().toString(36).slice(2, 9)];
        T.cambiarManos(JUG[0], h);
      }
    });
    await p.mirar(O + dx, 0.0, dz < 0 ? -647.2 : -642.8, O + dx, dz < 0 ? -645.4 : -644.6);
    await p.waitForTimeout(1100);
    const t = await p.us();
    if (/Enganchar/.test(t || '')) {
      await p.E1();
    }
    return t;
  };
  const sube = () =>
    p.evaluate(() => {
      const j = JUG[0];
      j.P.y = Math.max(0, 1 - (j.P.g || 0));
    });
  console.log('playo', await pone(3, -1));
  console.log('12 m', await pone(13, -1));
  console.log('pegada', await pone(13.4, -1));
  console.log('40', await pone(40, -1));
  console.log('40 otro lado', await pone(40, 1));
  await p.waitForTimeout(1500);
  await p.mirar(O + 13, -0.9, -647, O + 11.4, -645.5);
  await p.waitForTimeout(1500);
  await p.screenshot({ path: B.foto('q1.png') });
  const ver = () =>
    p.evaluate(() =>
      CONSTRUIR.muebles()
        .filter(m => m.mueble == 'progresion:trampapuesta')
        .map(m => [
          m.x | 0,
          m.y.toFixed(2),
          PESCA.adentro(m.clave)
            .map(q => q[0] + ' ' + q[1])
            .join(', '),
        ]),
    );
  console.log('puestas', await ver());
  // siete horas del juego
  await p.evaluate(async () => {
    for (let i = 0; i < 420; i++) MOTOR.eventos.cuadro.filter(h => h.pieza === 'progresion').forEach(h => h.fn(0.5));
  });
  console.log('después', await p.evaluate(() => HOUR), await ver());
  await p.mirar(O + 13, 0.1, -645.9, O + 12.6, -645);
  await p.waitForTimeout(600);
  await p.waitForTimeout(900);
  console.log(await p.E1());
  await p.waitForTimeout(1500);
  await p.screenshot({ path: B.foto('q2.png') });
  console.log(
    await p.evaluate(() =>
      [...document.querySelectorAll('#peV .man button, #peV .hue button')].map(b => b.innerText.replace(/\n/g, ' ')),
    ),
  );
  await p.evaluate(() => [...document.querySelectorAll('#peV .man button')].find(b => /Balde/.test(b.innerText)).click());
  await p.waitForTimeout(500);
  console.log(
    'balde',
    await p.evaluate(() =>
      PESCA.adentro('m|baldex1')
        .map(q => q[0])
        .join(),
    ),
    await ver(),
  );
  await p.evaluate(() => document.querySelector('#peV header button').click());
  await p.waitForTimeout(1500);
  await p.evaluate(() => {
    const T = PESCA.taller();
    T.cambiarManos(JUG[0], [['balde', 'm|baldex1'], 0]);
    JUG[0].AC.cro = true;
  });
  await p.waitForTimeout(700);
  console.log('agachado', await p.us());
  await p.E1();
  await p.waitForTimeout(500);
  console.log('manos', await p.evaluate(() => JSON.stringify(PESCA.taller().MANOS.get(JUG[0]))), (await ver()).length);
  await p.screenshot({ path: B.foto('q3.png') });
  await p.evaluate(() => {
    JUG[0].AC.cro = false;
    PANELES.tienda.abrir();
  });
  await p.waitForTimeout(1500);
  await p.screenshot({ path: B.foto('q4.png') });
  await p.evaluate(() => {
    PANELES.tienda.cerrar();
    JUG[0].CAM.fp = true;
  });
  console.log(p.E.slice(0, 5));
  await b.close();
  process.exit();
})().catch(e => {
  console.log(e);
  process.exit();
});
