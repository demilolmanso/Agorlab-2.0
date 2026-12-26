// enchufar un dron a la batería, verlo cargarse y salir. node drones-enchufados.js
const B = require('./base');
(async () => {
  await B.server(8241);
  const b = await B.abrir();
  const p = await B.pagina(b, { port: 8241, mods: ['construir', 'electrical', 'pesca', 'cocina', 'progresion'] });
  await p.ir();
  await p.boton('Nueva partida');
  await p.waitForTimeout(200);
  await p.boton('Empezar');
  await p.waitForTimeout(3000);
  await p.listo();
  await p.waitForTimeout(3000);
  console.log(JSON.stringify(await p.fallas()), p.E.slice(0, 3));
  const x = await p.evaluate(() => {
    setHour(8.2);
    let x = 46;
    while (AGUA.nivel - AGUA.piso(x, -630) < 2) x++;
    const g = (x, z) => +AGUA.piso(x, z).toFixed(2),
      t = [
        ['m|dronuno', ['progresion:dron', 0, 43, g(43, -634), -634, 0, 0, 0, 0]],
        ['m|bateuno', ['electrical:bateria', 0, 40.5, g(40.5, -631.5), -631.5, 12, 0, 0, 0]],
        ['m|solaruno', ['electrical:solar', 0, 38.7, g(38.7, -631.5), -631.5, 0, 0, 0, 0]],
      ];
    for (let i = 0; i < 8; i++) t.push(['m|tramp' + i, ['progresion:trampapuesta', 0, x + i * 1.4, 0.06, -630, 0, 0, 0, 0]]);
    console.log(CONSTRUIR.cambiar(t));
    for (let i = 0; i < 8; i++)
      PESCA.poner('m|tramp' + i, [
        ['lubina', 3],
        ['lubina', 3],
        ['lubina', 3],
      ]);
    return x;
  });
  await p.waitForTimeout(1500);
  const est = () =>
    p.evaluate(() => {
      const m = CONSTRUIR.muebles().find(m => m.clave == 'm|dronuno'),
        b = ELECTRICAL.bateria(43, -634, 20);
      return (
        'hora ' +
        HOUR.toFixed(2) +
        ' enchufado ' +
        m.estado +
        ' batería ' +
        Math.round(ELECTRICAL.hay(b)) +
        ' cosecha ' +
        Math.round(PESCA.adentro('m|baul').reduce((s, q) => s + q[1], 0)) +
        'kg'
      );
    });
  const yo = [45.6, -636.2];
  await p.mirar(43, 0.1, -634, ...yo);
  await p.waitForTimeout(1200);
  console.log(await p.us(), await est());
  await p.screenshot({ path: B.foto('u1.png') });
  await p.waitForTimeout(560);
  await p.screenshot({ path: B.foto('u1b.png') });
  await p.mirar(43, 0.1, -634, 43.9, -635);
  await p.waitForTimeout(900);
  console.log('E:', await p.E1());
  await p.waitForTimeout(1200);
  console.log(await p.us(), await est());
  await p.mirar(41.8, 0.1, -633, ...yo);
  await p.waitForTimeout(900);
  await p.screenshot({ path: B.foto('u2.png') });
  await p.mirar(40.5, 0.4, -631.5, 41.9, -633.6);
  await p.waitForTimeout(900);
  await p.screenshot({ path: B.foto('u3.png') });
  await p.mirar(43, 0.1, -634, 45.6, -636.2);
  for (let i = 0; i < 46; i++) {
    await p.waitForTimeout(3500);
    if (i % 4 == 0 || i == 5) console.log(await est(), '|', await p.us());
  }
  await p.screenshot({ path: B.foto('u4.png') });
  await p.keyboard.press('q');
  await p.waitForTimeout(1200);
  await p.keyboard.press('6');
  await p.waitForTimeout(900);
  await p.keyboard.press('d');
  await p.waitForTimeout(2500);
  await p.screenshot({ path: B.foto('u5.png') });
  console.log(
    await p.evaluate(() =>
      [...document.querySelectorAll('#prLib .txt')].map(
        e => e.querySelector('h2').innerText + ' ' + (e.scrollHeight - e.clientHeight),
      ),
    ),
    p.E.slice(0, 5),
  );
  await b.close();
  process.exit();
})().catch(e => {
  console.log(e);
  process.exit();
});
