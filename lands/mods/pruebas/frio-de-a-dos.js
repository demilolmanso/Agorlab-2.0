// de a dos: Beto enchufa la heladera de Ana; los dos ven lo mismo y lo de adentro envejece igual. node frio-de-a-dos.js
const B = require('./base'),
  fs = require('fs');
const { PeerServer } = require('peer');
(async () => {
  const r = fs.readFileSync;
  PeerServer({ port: 9898, path: '/', host: '127.0.0.1' });
  await B.server(8263);
  const b = await B.abrir();
  const M = ['construir', 'electrical', 'pesca', 'cocina', 'progresion'];
  const A = await B.pagina(b, { port: 8263, peer: 9898, nom: 'Ana', mods: M });
  await A.ir();
  await A.boton('Nueva partida');
  await A.waitForTimeout(200);
  await A.boton('Empezar');
  await A.waitForTimeout(3000);
  await A.listo();
  await A.waitForTimeout(3000);
  await A.evaluate(() => {
    setHour(12.5);
    const g = (x, z) => +AGUA.piso(x, z).toFixed(2),
      P = (k, id, x, z) => [k, [id, 0, x, g(x, z), z, 0, 0, 0, 0]];
    CONSTRUIR.cambiar([
      P('m|helauno', 'heladera', 43, -634),
      P('m|freeuno', 'pesca:freezer', 45, -634),
      P('m|bateuno', 'electrical:bateria', 40.5, -631.5),
      P('m|solaruno', 'electrical:solar', 38.7, -631.5),
    ]);
    crear();
  });
  await A.waitForTimeout(1000);
  await A.evaluate(() => {
    for (const k of ['m|helauno', 'm|freeuno']) PESCA.poner(k, [['lubina', 3]]);
  });
  await A.waitForFunction(() => NET.cod);
  const cod = await A.evaluate(() => NET.cod);
  const C = await B.pagina(b, { port: 8263, peer: 9898, nom: 'Beto', mods: [], hash: '#' + cod });
  await C.goto('http://127.0.0.1:8263/lands/#' + cod);
  await C.listo();
  await C.waitForFunction(() => typeof MODS !== 'undefined' && MODS.oferta, null, { timeout: 30000 });
  await C.evaluate(() => bajarMods());
  await C.waitForFunction(() => typeof MODS !== 'undefined' && MODS.puestos.length === 5 && NET.on && JUG.length > 1, null, {
    timeout: 60000,
  });
  await C.waitForTimeout(4000);
  const e = p =>
    p.evaluate(
      () =>
        HOUR.toFixed(2) +
        ' ' +
        ['m|helauno', 'm|freeuno']
          .map(
            k =>
              CONSTRUIR.muebles().find(m => m.clave == k).estado +
              ' ' +
              JSON.stringify(PESCA.adentro(k)) +
              PESCA.estado(PESCA.adentro(k)[0]),
          )
          .join(' '),
    );
  await C.mirar(43, 0.6, -634, 43, -632.5);
  await C.waitForTimeout(1000);
  console.log('Beto', await C.E1());
  await C.waitForTimeout(25000);
  console.log('Ana ', await e(A));
  console.log('Beto', await e(C));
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
  await A.waitForTimeout(9000);
  console.log('dormidos');
  console.log('Ana ', await e(A));
  console.log('Beto', await e(C));
  console.log(A.E.slice(0, 4), C.E.slice(0, 4));
  await b.close();
  process.exit();
})().catch(e => {
  console.log(e);
  process.exit();
});
