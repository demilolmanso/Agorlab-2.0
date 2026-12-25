const B = require('./base');
const { PeerServer } = require('peer');
(async () => {
  PeerServer({ port: 9901, path: '/', host: '127.0.0.1' });
  await B.server(8158);
  const b = await B.abrir();
  const A = await B.pagina(b, { port: 8158, peer: 9901, nom: 'Ana' });
  await A.ir();
  await A.boton('Nueva partida');
  await A.waitForTimeout(200);
  await A.boton('Empezar');
  await A.waitForTimeout(3000);
  await A.listo();
  await A.waitForTimeout(3500);
  // venta de cocinados
  await A.evaluate(() => {
    const f = (a, c, r = 1) => ['lubina', 2, -0.5, 0.5, 2, a, c, 1, r];
    PESCA.poner('m|baul', [['lubina', 2], f(1.05, 1.05), f(0.7, 0.7), f(1.05, 2.4), f(1, 0.3), f(1, 1, 0.6)]);
    setHour(11.97);
  });
  await A.waitForTimeout(300);
  await A.evaluate(() => {
    togg(true);
    setHour(12.05);
  });
  await A.waitForTimeout(2500);
  console.log(
    'quedan',
    await A.evaluate(() => PESCA.adentro('m|baul').length),
    await A.evaluate(() => {
      PANELES.tienda.abrir();
      MOTOR.pintar('tienda');
      return PANELES.tienda.el.innerText.slice(0, 120).replace(/\n+/g, ' ');
    }),
  );
  await A.evaluate(() => PANELES.tienda.cerrar());
  const O = await A.evaluate(() => {
    let x = 60;
    while (AGUA.costa(x, -645) < 0) x += 0.25;
    x = Math.floor(x);
    const o = [];
    for (let i = x - 8; i < x + 70; i++) for (const z of [-646, -645]) o.push([`s|0|${i}|${z}`, ['deck', 0, 1]]);
    for (let i = 0; i < 9; i++)
      o.push(['m|tr' + i + 'abc', ['progresion:trampapuesta', 0, x + 12 + i * 6, 0.06, -645.86, 4, 0, 0, 0]]);
    CONSTRUIR.cambiar(o);
    setHour(13);
    return x;
  });
  await A.evaluate(() => crear());
  await A.waitForFunction(() => NET.cod);
  const cod = await A.evaluate(() => NET.cod);
  const C = await B.pagina(b, { port: 8158, peer: 9901, nom: 'Beto', mods: [] });
  await C.goto('http://127.0.0.1:8158/lands/#' + cod);
  await C.listo();
  await C.waitForFunction(() => (MODS.oferta && (bajarMods(), true)) || MODS.puestos.length === 4, null, { timeout: 30000 });
  await C.waitForFunction(() => typeof MODS !== 'undefined' && MODS.puestos.length === 4 && NET.on && JUG.length > 1, null, {
    timeout: 60000,
  });
  await C.waitForTimeout(4000);
  const ver = p =>
    p.evaluate(() =>
      CONSTRUIR.muebles()
        .filter(m => m.mueble == 'progresion:trampapuesta')
        .map(m =>
          PESCA.adentro(m.clave)
            .map(q => q[0] + ' ' + q[1].toFixed(1) + PESCA.estado(q)[0])
            .join(','),
        ),
    );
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
  await cama(A);
  await cama(C);
  await A.waitForTimeout(5000);
  console.log('Ana mañana', await ver(A));
  console.log('Beto igual', JSON.stringify(await ver(A)) === JSON.stringify(await ver(C)), await A.evaluate(() => HOUR));
  // Beto saca una vacía? primero la vacía y la desengancha
  const ir = async (p, dx) => {
    await p.evaluate(() => {
      const j = JUG[0];
      j.P.x = 20 - j.WR.x;
      j.P.z = -600 - j.WR.z;
      j.P.y = 0;
    });
    await p.waitForTimeout(800);
    await p.mirar(O + dx, 0.15, -645.9, O + dx - 0.7, -645);
    await p.waitForTimeout(1000);
  };
  await ir(C, 18);
  console.log(await C.E1());
  await C.waitForTimeout(1200);
  const n = await C.evaluate(() => {
    const b = document.querySelector('#peV .hue button');
    b.click();
    return document.querySelector('#peV p').textContent;
  });
  await C.waitForTimeout(500);
  await C.evaluate(() => document.querySelector('#peV header button').click());
  console.log(
    n,
    'Beto en mano',
    await C.evaluate(() => JSON.stringify(PESCA.taller().MANOS.get(JUG[0]))),
    'Ana ve',
    (await ver(A))[1],
  );
  await A.screenshot({ path: B.foto('q5.png') });
  await C.evaluate(() => {
    PESCA.poner('m|tr1abc', []);
    PESCA.taller().cambiarManos(JUG[0], [0, 0]);
    K.KeyC = true;
    JUG[0].AC.cro = true;
  });
  await C.waitForTimeout(900);
  console.log('agachado', await C.us());
  await C.E1();
  console.log('manos', await C.evaluate(() => JSON.stringify(PESCA.taller().MANOS.get(JUG[0]))), 'quedan', (await ver(A)).length);
  await A.evaluate(() => {
    for (let i = 0; i < 4; i++) CUENTA_ = 0;
  });
  console.log(A.E.slice(0, 4), C.E.slice(0, 4));
  await A.reload();
  await A.listo();
  await A.boton('Mi planeta');
  await A.waitForTimeout(6000);
  console.log('al volver', (await ver(A)).map(q => q.split(',').filter(Boolean).length).join(' '), A.E.slice(0, 3));
  await A.evaluate(() => {
    const j = JUG[0];
    j.P.x = 20 - j.WR.x;
    j.P.z = -600 - j.WR.z;
  });
  await A.waitForTimeout(800);
  await A.evaluate(O => {
    const j = JUG[0];
    j.P.x = O + 17 - j.WR.x;
    j.P.z = -645.3 - j.WR.z;
    j.P.yaw = 0.9;
    j.P.pitch = -0.5;
    j.CAM.fp = true;
  }, O);
  await A.waitForTimeout(2500);
  await A.screenshot({ path: B.foto('q6.png') });
  await b.close();
  process.exit();
})().catch(e => {
  console.log(e);
  process.exit();
});
