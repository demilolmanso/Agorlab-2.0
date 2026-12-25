const B = require('./base');
const { PeerServer } = require('peer');
(async () => {
  PeerServer({ port: 9907, path: '/', host: '127.0.0.1' });
  await B.server(8172);
  const b = await B.abrir();
  const A = await B.pagina(b, { port: 8172, peer: 9907, nom: 'Ana' });
  await A.ir();
  await A.boton('Nueva partida');
  await A.waitForTimeout(200);
  await A.boton('Empezar');
  await A.waitForTimeout(3000);
  await A.listo();
  await A.waitForTimeout(3000);
  await A.evaluate(() => {
    setHour(10);
    CONSTRUIR.cambiar([
      ['m|carro1', ['pesca:carretilla', 0, 42, 0, -640, 3, 0, 0, 0]],
      ['m|bald1', ['pesca:balde', 0, 45, 0, -642, 0, 0, 0, 0]],
    ]);
    const l = [];
    for (const q of [
      ['salmon', 6],
      ['lubina', 2],
      ['corvina', 3],
      ['negra', 4],
      ['besugo', 1],
      ['lubina', 2],
      ['corvina', 2],
    ])
      l.push(q, q);
    PESCA.poner('m|carro1', l);
    PESCA.poner('m|bald1', [
      ['lubina', 2],
      ['corvina', 3],
    ]);
  });
  await A.evaluate(() => crear());
  await A.waitForFunction(() => NET.cod);
  const cod = await A.evaluate(() => NET.cod);
  const C = await B.pagina(b, { port: 8172, peer: 9907, nom: 'Beto', mods: [] });
  await C.goto('http://127.0.0.1:8172/lands/#' + cod);
  await C.listo();
  await C.waitForFunction(() => (MODS.oferta && (bajarMods(), true)) || MODS.puestos.length === 4, null, { timeout: 30000 });
  await C.waitForFunction(() => typeof MODS !== 'undefined' && MODS.puestos.length === 4 && NET.on && JUG.length > 1, null, {
    timeout: 60000,
  });
  await C.waitForTimeout(3000);
  const manos = p =>
    p.evaluate(() => JUG.map(j => (PESCA.taller().MANOS.get(j) || []).map(q => q && q[0]).join('+')).join(' | '));
  const agarra = async (p, que, x, y, z, l) => {
    for (const [ox, oz] of l) {
      await p.mirar(x, y, z, ox, oz);
      await p.waitForTimeout(700);
      const t = await p.us();
      if ((t || '').includes(que)) {
        await p.E1();
        return t;
      }
    }
    return 'no ' + que + ' ' + (await p.us());
  };
  console.log(
    await agarra(A, 'Carretilla', 42.3, 0.2, -640, [
      [43.4, -641],
      [42, -638.6],
      [40.6, -640],
    ]),
    await manos(A),
  );
  // la caña: agarrarla y que vaya arriba
  await A.mirar(45, 1.5, -600, 40, -640);
  await A.waitForTimeout(1200);
  const ver = async (ax, az, cx, cz, n) => {
    await A.evaluate(
      ([x, z]) => {
        const j = JUG[0];
        j.P.x = x - j.WR.x;
        j.P.z = z - j.WR.z;
        j.P.yaw = 0;
      },
      [ax, az],
    );
    await C.mirar(ax + 0.2, 0.75, az - 0.6, cx, cz);
    await A.waitForTimeout(1600);
    await C.screenshot({ path: B.foto(n) });
  };
  await ver(42, -640, 44.4, -640.4, 'b1.png');
  await ver(42, -640, 40.4, -642.6, 'b2.png');
  // balde lleno arriba, y volcarlo
  console.log('Beto ve', await manos(C));
  await A.evaluate(() => {
    const T = PESCA.taller(),
      j = JUG[0],
      m = T.MANOS.get(j).slice();
    m[1] = ['cana', 'm|canita'];
    T.cambiarManos(j, m);
  });
  await ver(42, -640, 44.6, -639.8, 'b3.png');
  console.log(await manos(A));
  // soltar
  await A.mirar(42, 1.5, -646, 42, -640);
  await A.waitForTimeout(500);
  await A.evaluate(() => {
    dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyE' }));
    dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyE' }));
  });
  await A.waitForTimeout(1500);
  console.log(
    'soltó',
    await manos(A),
    await A.evaluate(() =>
      JSON.stringify(
        CONSTRUIR.muebles()
          .filter(m => /carretilla/.test(m.mueble))
          .map(m => [m.x, m.y, m.z, m.giro]),
      ),
    ),
  );
  await C.mirar(42, 0.4, -641, 44, -639.6);
  await C.waitForTimeout(1200);
  await C.screenshot({ path: B.foto('b4.png') });
  console.log(A.E.slice(0, 4), C.E.slice(0, 4));
  await b.close();
  process.exit();
})().catch(e => {
  console.log(e);
  process.exit();
});
