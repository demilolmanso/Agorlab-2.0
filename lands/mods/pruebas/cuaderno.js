const B = require('./base');
const cel = process.argv[2] == 'cel';
(async () => {
  await B.server(8213);
  const b = await B.abrir();
  const p = await B.pagina(b, { port: 8213, ...(cel ? { cel: { width: 740, height: 360 } } : {}) });
  if (!cel) await p.setViewportSize({ width: 1366, height: 640 });
  await p.ir();
  await p.boton('Nueva partida');
  await p.waitForTimeout(200);
  await p.boton('Empezar');
  await p.waitForTimeout(3000);
  await p.listo();
  await p.waitForTimeout(6000);
  console.log(JSON.stringify(await p.fallas()));
  const m = await p.evaluate(() => {
    setHour(10);
    const m = CONSTRUIR.muebles().find(m => m.mueble == 'progresion:cuaderno');
    return m && [m.x, m.y, m.z];
  });
  console.log('en el campamento', m);
  await p.mirar(m[0], m[1] + 0.03, m[2], m[0] - 0.2, m[2] - 1);
  await p.waitForTimeout(1500);
  console.log(await p.us());
  await p.screenshot({ path: B.foto('i_mundo.png') });
  await p.E1();
  await p.waitForTimeout(2500);
  if (await p.evaluate(() => document.getElementById('prLib').hidden)) {
    console.log('no abrió con E');
    await p.keyboard.press('q');
    await p.waitForTimeout(2500);
  }
  const n = await p.evaluate(() => getComputedStyle(document.getElementById('prLib')).display);
  console.log('abierto', n);
  let i = 0;
  for (; i < 40; i++) {
    await p.waitForTimeout(i < 3 ? 1500 : 900);
    const r = await p.evaluate(() => {
      const l = [...document.querySelectorAll('#prLib .pag')].filter(e => e.style.display != 'none');
      return l.map(e => [
        e.querySelector('h2')?.innerText,
        (e.querySelector('.txt')?.scrollHeight || 0) - (e.querySelector('.txt')?.clientHeight || 0),
        [...e.querySelectorAll('[data-dib]')]
          .filter(f => !f.style.backgroundImage)
          .map(f => f.dataset.dib)
          .join(),
      ]);
    });
    console.log(i, JSON.stringify(r));
    await p.screenshot({ path: B.foto('i' + String(i).padStart(2, '0') + '.png') });
    if (await p.evaluate(() => document.querySelector('#prLib .sig').hidden)) break;
    await p.keyboard.press('d');
  }
  await p.keyboard.press('q');
  await p.waitForTimeout(900);
  console.log('cerrado', await p.evaluate(() => [document.getElementById('prLib').hidden, CONSTRUIR.ocupado].join()));
  await p.keyboard.press('q');
  await p.waitForTimeout(700);
  console.log('con Q', await p.evaluate(() => !document.getElementById('prLib').hidden));
  const x = await p.evaluate(() => JUG[0].P.x);
  await p.keyboard.down('w');
  await p.waitForTimeout(700);
  await p.keyboard.up('w');
  console.log('se movió leyendo', await p.evaluate(x => JUG[0].P.x - x, x));
  await p.keyboard.press('Escape');
  await p.waitForTimeout(500);
  console.log(
    'Escape cierra',
    await p.evaluate(() => [document.getElementById('prLib').hidden, document.getElementById('prPau').hidden].join()),
  );
  console.log(p.E.slice(0, 5));
  await b.close();
  process.exit();
})().catch(e => {
  console.log(e);
  process.exit();
});
