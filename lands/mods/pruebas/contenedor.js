const B = require('./base');
(async () => {
  await B.server(8163);
  const b = await B.abrir();
  const p = await B.pagina(b, { port: 8163 });
  await p.ir();
  await p.boton('Nueva partida');
  await p.waitForTimeout(200);
  await p.boton('Empezar');
  await p.waitForTimeout(3000);
  await p.listo();
  await p.waitForTimeout(4000);
  console.log(await p.fallas());
  await p.evaluate(() => {
    MOTOR.cambiar('gra', 2);
    setHour(10);
    PESCA.poner('m|baul', [
      ['salmon', 8],
      ['salmon', 8],
      ['lubina', 2],
    ]);
  });
  const foto = async n => {
    await p.waitForTimeout(3500);
    await p.screenshot({ path: B.foto(n) });
  };
  const b0 = await p.evaluate(() => {
    const m = CONSTRUIR.muebles().find(m => m.clave === 'm|baul');
    return [m.x, m.y, m.z, m.giro];
  });
  console.log(b0);
  await p.mirar(b0[0], b0[1] + 0.4, b0[2], b0[0] + 1.5, b0[2] - 1.1);
  await foto('n1.png');
  await p.mirar(b0[0], b0[1] + 0.4, b0[2], b0[0] - 1.5, b0[2] + 0.9);
  await foto('n2.png');
  await p.mirar(b0[0], b0[1] + 0.3, b0[2], b0[0] + 1.3, b0[2]);
  await p.waitForTimeout(700);
  console.log(await p.E1());
  await p.evaluate(() => (document.getElementById('peV').style.opacity = 0));
  await foto('n3.png');
  await p.evaluate(() => {
    document.getElementById('peV').style.opacity = '';
    document.querySelector('#peV header button').click();
  });
  // plata: comprar
  await p.evaluate(() => {
    const f = [];
    for (let i = 0; i < 9; i++) f.push(['negra', 20]);
    PESCA.poner('m|baul', f);
    setHour(11.97);
  });
  await p.waitForTimeout(5000);
  const dormir = async () => {
    for (let i = 0; i < 14; i++) {
      await p.mirar(36.5, 0.4, -645, 40.5, -643.5 + ((i % 5) - 2) * 0.6);
      await p.waitForTimeout(600);
      if (/Dormir/.test((await p.us()) || '')) {
        await p.E1();
        break;
      }
    }
    await p.waitForTimeout(5000);
  };
  await dormir();
  await p.evaluate(() =>
    PESCA.poner('m|baul', [
      ['salmon', 8],
      ['lubina', 2],
      ['corvina', 1],
    ]),
  );
  await p.evaluate(() => PANELES.tienda.abrir());
  await p.waitForTimeout(1000);
  await p.screenshot({ path: B.foto('n4.png') });
  const cl = t =>
    p.evaluate(t => {
      const b = [...PANELES.tienda.el.querySelectorAll('button')].find(b => b.innerText.includes(t));
      b.click();
      return b.innerText;
    }, t);
  await cl('Contenedor');
  await p.waitForTimeout(600);
  await p.screenshot({ path: B.foto('n5.png') });
  console.log(await cl('Comprar'));
  await p.waitForTimeout(400);
  await cl('Contenedor');
  await p.waitForTimeout(400);
  console.log('otra vez', await p.evaluate(() => PANELES.tienda.el.innerText.replace(/\n+/g, ' ').slice(0, 300)));
  await p.evaluate(() => PANELES.tienda.cerrar());
  await dormir();
  console.log(
    'mañana',
    await p.evaluate(() =>
      CONSTRUIR.muebles()
        .filter(m => /baul|contenedor|caja/.test(m.mueble))
        .map(m => [m.clave, m.mueble, m.x, m.z]),
    ),
    await p.evaluate(() =>
      PESCA.adentro('m|baul')
        .map(q => q[0])
        .join(),
    ),
  );
  await p.evaluate(() => setHour(10));
  await p.mirar(b0[0], b0[1] + 0.6, b0[2], b0[0] + 2, b0[2] - 1.5);
  await foto('n6.png');
  await p.mirar(b0[0], b0[1] + 0.5, b0[2], b0[0] - 1.9, b0[2] + 1.3);
  await foto('n7.png');
  await p.mirar(b0[0], b0[1] + 0.5, b0[2], b0[0] + 1.6, b0[2] + 0.1);
  await p.waitForTimeout(700);
  console.log(await p.E1());
  await p.waitForTimeout(700);
  console.log(await p.evaluate(() => document.querySelector('#peV header').innerText.replace(/\n/g, ' ')));
  await p.evaluate(() => (document.getElementById('peV').style.opacity = 0));
  await foto('n8.png');
  await p.evaluate(() => {
    document.getElementById('peV').style.opacity = '';
    document.querySelector('#peV header button').click();
  });
  await p.evaluate(() => {
    const f = PESCA.adentro('m|baul');
    for (let i = 0; i < 80; i++) f.push(['pejerrey', 0.3]);
    PESCA.poner('m|baul', f);
    setHour(11.97);
  });
  await p.waitForTimeout(1500);
  await p.evaluate(() => setHour(12.05));
  await p.waitForTimeout(2500);
  console.log('después de la camioneta', await p.evaluate(() => PESCA.adentro('m|baul').length));
  await p.evaluate(() => setHour(20.9));
  await p.mirar(b0[0], b0[1] + 0.6, b0[2], b0[0] + 2.2, b0[2] - 0.8);
  await foto('n9.png');
  console.log(p.E.slice(0, 4));
  await b.close();
  process.exit();
})().catch(e => {
  console.log(e);
  process.exit();
});
