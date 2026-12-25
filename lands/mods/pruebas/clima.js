const B = require('./base');
const { PeerServer } = require('peer');
(async () => {
  PeerServer({ port: 9899, path: '/', host: '127.0.0.1' });
  await B.server(8147);
  const b = await B.abrir();
  const A = await B.pagina(b, { port: 8147, peer: 9899, nom: 'Ana' });
  await A.addInitScript(() => {
    if (!localStorage.getItem('ruta-clima'))
      localStorage.setItem('ruta-clima', JSON.stringify({ c: 'electrica', solo: false, ritmo: 1, ll: [1, 1, 1] }));
  });
  await A.ir();
  const e = p =>
    p.evaluate(() => [
      CLIMA.cielo,
      +CLIMA.tormenta.toFixed(2),
      +CLIMA.lluvia.toFixed(2),
      JSON.parse(leer('clima') || '{}').c,
      (document.getElementById('prQue') || {}).textContent,
    ]);
  console.log('libre', await e(A));
  await A.boton('Nueva partida');
  await A.waitForTimeout(200);
  await A.boton('Empezar');
  await A.waitForTimeout(3000);
  await A.listo();
  await A.waitForTimeout(3500);
  console.log('progresión al abrir', await e(A));
  await A.evaluate(() => crear());
  await A.waitForFunction(() => NET.cod);
  const cod = await A.evaluate(() => NET.cod);
  const C = await B.pagina(b, { port: 8147, peer: 9899, nom: 'Beto', mods: [] });
  await C.goto('http://127.0.0.1:8147/lands/#' + cod);
  await C.listo();
  await C.waitForFunction(() => (MODS.oferta && (bajarMods(), true)) || MODS.puestos.length === 4, null, { timeout: 30000 });
  await C.waitForFunction(() => typeof MODS !== 'undefined' && MODS.puestos.length === 4 && NET.on && JUG.length > 1, null, {
    timeout: 60000,
  });
  await C.waitForTimeout(4000);
  await A.evaluate(() => {
    const s = leer('clima');
    CLIMA.elegir('electrica');
    poner('clima', s);
    setHour(22);
  });
  await A.waitForTimeout(45000);
  console.log('de noche', await e(A), await e(C));
  await A.screenshot({ path: B.foto('t1.png') });
  const cama = async p => {
    for (let i = 0; i < 14; i++) {
      await p.mirar(36.5, 0.4, -645, 40.5, -643.5 + ((i % 5) - 2) * 0.6);
      await p.waitForTimeout(600);
      const t = await p.us();
      if (/Dormir/.test(t || '')) {
        await p.E1();
        return t;
      }
    }
    return 'no encontró';
  };
  console.log(await cama(A), await cama(C));
  await A.waitForTimeout(6000);
  console.log('mañana', await e(A), await e(C), await A.evaluate(() => HOUR));
  await A.screenshot({ path: B.foto('t2.png') });
  await C.screenshot({ path: B.foto('t3.png') });
  console.log(A.E.slice(0, 4), C.E.slice(0, 4));
  await b.close();
  process.exit();
})().catch(e => {
  console.log(e);
  process.exit();
});
