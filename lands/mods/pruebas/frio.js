// la heladera y el freezer: enchufarlos, que gasten, que sin batería se pase lo de adentro, dormido y despierto. node frio.js
const B = require('./base'),
  fs = require('fs');
(async () => {
  const r = fs.readFileSync;
  fs.readFileSync = (f, ...a) => {
    if (!/progresion\.landsmod$/.test(String(f))) return r(f, ...a);
    const t = r(f, 'utf8').replace('function viajesDormido(', 'window.__D={am:()=>amanecer()};function viajesDormido(');
    return a[0] ? t : Buffer.from(t);
  };
  await B.server(8261);
  const b = await B.abrir();
  const p = await B.pagina(b, { port: 8261, mods: ['construir', 'electrical', 'pesca', 'cocina', 'progresion'] });
  await p.ir();
  await p.boton('Nueva partida');
  await p.waitForTimeout(200);
  await p.boton('Empezar');
  await p.waitForTimeout(3000);
  await p.listo();
  await p.waitForTimeout(3000);
  console.log(JSON.stringify(await p.fallas()));
  await p.evaluate(() => {
    setHour(8);
    const g = (x, z) => +AGUA.piso(x, z).toFixed(2),
      P = (k, id, x, z, n = 0) => [k, [id, 0, x, g(x, z), z, n, 0, 0, 0]];
    const t = [
      P('m|helauno', 'heladera', 43, -634),
      P('m|freeuno', 'pesca:freezer', 45, -634),
      P('m|bateuno', 'electrical:bateria', 40.5, -631.5),
      P('m|solaruno', 'electrical:solar', 38.7, -631.5),
      P('m|helalej', 'heladera', 70, -655),
    ];
    console.log(CONSTRUIR.cambiar(t));
  });
  await p.waitForTimeout(1500);
  await p.evaluate(() => {
    for (const k of ['m|helauno', 'm|freeuno', 'm|helalej', 'm|baul'])
      PESCA.poner(k, [
        ['lubina', 3],
        ['corvina', 2],
      ]);
  });
  const est = () =>
    p.evaluate(() => {
      const M = CONSTRUIR.muebles(),
        e = k => M.find(m => m.clave == k)?.estado,
        f = k =>
          PESCA.adentro(k)
            .map(q => PESCA.estado(q)[0])
            .join('');
      return (
        HOUR.toFixed(2) +
        ' | heladera ' +
        e('m|helauno') +
        f('m|helauno') +
        ' freezer ' +
        e('m|freeuno') +
        f('m|freeuno') +
        ' lejos ' +
        e('m|helalej') +
        f('m|helalej') +
        ' baúl ' +
        f('m|baul') +
        ' | batería ' +
        Math.round(ELECTRICAL.hay(ELECTRICAL.bateria(43, -634, 20)))
      );
    });
  await p.mirar(44, 0.6, -634, 44.2, -631);
  await p.waitForTimeout(900);
  await p.screenshot({ path: B.foto('f1.png') });
  for (const [x, n] of [
    [43, 'heladera'],
    [45, 'freezer'],
  ]) {
    await p.mirar(x, 0.6, -634, x, -632.5);
    await p.waitForTimeout(1000);
    console.log(n, '|', await p.E1());
    await p.waitForTimeout(900);
    console.log(n, '|', await p.us());
  }
  await p.mirar(70, 0.8, -655, 70, -653.4);
  await p.waitForTimeout(1000);
  console.log('lejos |', await p.us());
  await p.mirar(44, 0.6, -634, 44.2, -631);
  await p.waitForTimeout(16000);
  console.log(await est());
  await p.screenshot({ path: B.foto('f2.png') });
  await p.mirar(43, 0.8, -634, 43, -632.5);
  await p.waitForTimeout(900);
  await p.E1();
  await p.waitForTimeout(1200);
  await p.screenshot({ path: B.foto('f3.png') });
  await p.keyboard.press('Escape');
  await p.waitForTimeout(500);
  await p.evaluate(() => setHour(9));
  for (let d = 1; d <= 2; d++) {
    await p.evaluate(() => __D.am());
    await p.waitForTimeout(300);
    console.log('dormí, día', d, await est());
    await p.waitForTimeout(500);
  }
  await p.evaluate(() => {
    CONSTRUIR.cambiar([['m|solaruno', null]]);
    for (const k of ['m|helauno', 'm|freeuno']) PESCA.poner(k, [['lubina', 3]]);
  });
  await p.waitForTimeout(1500);
  for (let d = 3; d <= 9; d++) {
    await p.evaluate(() => __D.am());
    await p.waitForTimeout(700);
    console.log('sin panel, día', d, await est());
  }
  await p.evaluate(() => setHour(20.5));
  await p.mirar(44, 0.6, -634, 44.2, -631);
  await p.waitForTimeout(1200);
  await p.screenshot({ path: B.foto('f4.png') });
  await p.mirar(43, 0.6, -634, 43, -632.5);
  await p.waitForTimeout(900);
  console.log(await p.us());
  await p.keyboard.press('q');
  await p.waitForTimeout(900);
  await p.keyboard.press('5');
  await p.waitForTimeout(600);
  await p.keyboard.press('d');
  await p.waitForTimeout(2500);
  await p.screenshot({ path: B.foto('f5.png') });
  console.log(await p.evaluate(() => [...document.querySelectorAll('#prLib .txt')].map(e => e.scrollHeight - e.clientHeight)));
  console.log(p.E.slice(0, 5));
  await b.close();
  process.exit();
})().catch(e => {
  console.log(e);
  process.exit();
});
