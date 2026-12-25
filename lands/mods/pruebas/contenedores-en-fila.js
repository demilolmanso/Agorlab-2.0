const B = require('./base');
(async () => {
  await B.server(8176);
  const b = await B.abrir();
  const p = await B.pagina(b, { port: 8176 });
  await p.ir();
  await p.boton('Nueva partida');
  await p.waitForTimeout(200);
  await p.boton('Empezar');
  await p.waitForTimeout(3000);
  await p.listo();
  await p.waitForTimeout(3000);
  const cama = async () => {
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
  await p.evaluate(() => {
    setHour(10);
    const q = [];
    for (let i = 0; i < 30; i++) q.push(['negra', 20]);
    PESCA.poner('m|baul', q);
    setHour(11.97);
  });
  await p.waitForTimeout(6500);
  await cama();
  await p.waitForTimeout(5500);
  for (let i = 0; i < 4; i++) {
    await p.evaluate(() => PANELES.tienda.abrir());
    await p.waitForTimeout(900);
    for (const t of ['Contenedor', 'Comprar']) {
      console.log(
        await p.evaluate(t => {
          const b = [...PANELES.tienda.el.querySelectorAll('button')].find(b => b.innerText.includes(t));
          if (!b) return 'no hay ' + t + ': ' + PANELES.tienda.el.innerText.slice(0, 60);
          b.click();
          return t == 'Contenedor' ? '' : b.innerText;
        }, t),
        t == 'Contenedor'
          ? (await p.waitForTimeout(500),
            await p.evaluate(() => [...PANELES.tienda.el.querySelectorAll('#tiV p')].map(e => e.innerText).join('|')))
          : '',
      );
      await p.waitForTimeout(400);
    }
    await p.evaluate(() => PANELES.tienda.cerrar());
  }
  await cama();
  await p.waitForTimeout(5500);
  const L = () =>
    p.evaluate(() =>
      CONSTRUIR.muebles()
        .filter(m => /baul|contenedor|caja/.test(m.mueble))
        .map(m => [m.clave, m.mueble.slice(11), m.x, m.y, m.z]),
    );
  const l = await L();
  console.log(JSON.stringify(l));
  const K = l.filter(m => m[1] == 'contenedor').map(m => m[0]);
  await p.evaluate(K => {
    setHour(10);
    K.forEach((k, i) => PESCA.poner(k, Array(i + 1).fill(['negra', 20])));
  }, K);
  const n = () => p.evaluate(K => [HOUR.toFixed(3), ...K.map(k => PESCA.adentro(k).length)].join(' '), K);
  await p.mirar(41, 0.6, -633.5, 48.5, -640.5);
  await p.waitForTimeout(1500);
  await p.screenshot({ path: B.foto('e1.png') });
  await p.evaluate(() => setHour(11.98));
  for (let i = 0; i < 10; i++) {
    await p.waitForTimeout(2600);
    console.log(await n());
    if (i == 1 || i == 4 || i == 6) await p.screenshot({ path: B.foto('e' + [, 2, , , 3, , 4][i] + '.png') });
  }
  // dormir en la mitad de la otra pasada
  await p.evaluate(K => {
    K.forEach((k, i) => PESCA.poner(k, Array(2).fill(['negra', 20])));
    setHour(19.99);
  }, K);
  await p.waitForTimeout(6500);
  console.log('antes de dormir', await n());
  await cama();
  await p.waitForTimeout(6000);
  console.log('dormido', await n());
  await p.evaluate(() => PANELES.tienda.abrir());
  await p.waitForTimeout(900);
  console.log(await p.evaluate(() => PANELES.tienda.el.innerText.replace(/\n/g, ' ').slice(0, 130)));
  await p.evaluate(() => PANELES.tienda.cerrar());
  await p.reload();
  await p.listo();
  await p.boton('Mi planeta');
  await p.waitForTimeout(6000);
  console.log('al volver', (await L()).filter(m => m[1] == 'contenedor').length);
  console.log(p.E.slice(0, 4));
  await b.close();
  process.exit();
})().catch(e => {
  console.log(e);
  process.exit();
});
