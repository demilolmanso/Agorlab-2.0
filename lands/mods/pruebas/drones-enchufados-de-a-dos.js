// de a dos: Beto enchufa el dron de Ana, y los dos ven lo mismo
const B = require('./base');
const { PeerServer } = require('peer');
(async () => {
  PeerServer({ port: 9897, path: '/', host: '127.0.0.1' });
  await B.server(8243);
  const b = await B.abrir();
  const M = ['construir', 'electrical', 'pesca', 'cocina', 'progresion'];
  const A = await B.pagina(b, { port: 8243, peer: 9897, nom: 'Ana', mods: M });
  await A.ir();
  await A.boton('Nueva partida');
  await A.waitForTimeout(200);
  await A.boton('Empezar');
  await A.waitForTimeout(3000);
  await A.listo();
  await A.waitForTimeout(3000);
  await A.evaluate(() => {
    setHour(8.2);
    let x = 46;
    while (AGUA.nivel - AGUA.piso(x, -630) < 2) x++;
    const g = (x, z) => +AGUA.piso(x, z).toFixed(2),
      t = [
        ['m|dronuno', ['progresion:dron', 0, 43, g(43, -634), -634, 0, 0, 0, 0]],
        ['m|bateuno', ['electrical:bateria', 0, 40.5, g(40.5, -631.5), -631.5, 12, 0, 0, 0]],
      ];
    for (let i = 0; i < 4; i++)
      t.push(['m|solar' + i, ['electrical:solar', 0, 38.5 - i * 2, g(38.5 - i * 2, -631.5), -631.5, 0, 0, 0, 0]]);
    for (let i = 0; i < 4; i++) t.push(['m|tramp' + i, ['progresion:trampapuesta', 0, x + i * 1.4, 0.06, -630, 0, 0, 0, 0]]);
    CONSTRUIR.cambiar(t);
    for (let i = 0; i < 4; i++)
      PESCA.poner('m|tramp' + i, [
        ['lubina', 3],
        ['lubina', 3],
        ['lubina', 3],
      ]);
    crear();
  });
  await A.waitForFunction(() => NET.cod);
  const cod = await A.evaluate(() => NET.cod);
  const C = await B.pagina(b, { port: 8243, peer: 9897, nom: 'Beto', mods: [], hash: '#' + cod });
  await C.goto('http://127.0.0.1:8243/lands/#' + cod);
  await C.listo();
  await C.waitForFunction(() => typeof MODS !== 'undefined' && MODS.oferta, null, { timeout: 30000 });
  await C.evaluate(() => bajarMods());
  await C.waitForFunction(() => typeof MODS !== 'undefined' && MODS.puestos.length === 5 && NET.on && JUG.length > 1, null, {
    timeout: 60000,
  });
  await C.waitForTimeout(4000);
  const e = p =>
    p.evaluate(() => {
      const m = CONSTRUIR.muebles().find(m => m.clave == 'm|dronuno');
      return (
        HOUR.toFixed(2) +
        ' enchufado ' +
        m.estado +
        ' batería ' +
        Math.round(ELECTRICAL.hay(ELECTRICAL.bateria(43, -634, 20))) +
        ' cosas ' +
        COSAS.filter(c => c.visible && Math.hypot(c.x - 43, c.z + 634) < 1).length
      );
    });
  await C.mirar(43, 0.1, -634, 43.9, -635);
  await C.waitForTimeout(1000);
  console.log('Beto', await C.E1());
  await C.waitForTimeout(1500);
  console.log('Ana', await e(A), '| Beto', await e(C));
  await C.mirar(43, 0.1, -634, 45.6, -636.2);
  for (let i = 0; i < 10; i++) {
    await C.waitForTimeout(6000);
    console.log('Ana', await e(A), '| Beto', await e(C));
  }
  await C.screenshot({ path: B.foto('u6.png') });
  // Ana se lo lleva en la mano: al apoyarlo de nuevo está desenchufado
  console.log(A.E.slice(0, 4), C.E.slice(0, 4));
  await b.close();
  process.exit();
})().catch(e => {
  console.log(e);
  process.exit();
});
