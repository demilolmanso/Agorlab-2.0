const B = require('./base');
(async () => {
  await B.server(8149);
  const b = await B.abrir();
  for (const cel of [null, { width: 780, height: 360 }]) {
    const p = await B.pagina(b, { port: 8149, ...(cel ? { cel } : {}) });
    await p.ir();
    await p.boton('Nueva partida');
    await p.waitForTimeout(200);
    await p.boton('Empezar');
    await p.waitForTimeout(3000);
    await p.listo();
    await p.waitForTimeout(3500);
    await p.evaluate(() =>
      PESCA.poner('m|baul', [
        ['lubina', 2],
        ['salmon', 5],
        ['pejerrey', 0.4],
      ]),
    );
    await p.mirar(39.9, 0.4, -636.4, 41.8, -636.4);
    await p.waitForTimeout(700);
    console.log(await p.E1());
    await p.waitForTimeout(700);
    const est = () =>
      p.evaluate(() => [
        PESCA.adentro('m|baul')
          .map(q => q[0])
          .join(),
        (PESCA.taller().MANOS.get(JUG[0]) || []).map(q => q && (q[2]?.[0] || q[0])).join(),
        document.querySelector('#peV p').textContent,
      ]);
    console.log(await est());
    const cl = async s => {
      const l = p.locator(s).first();
      cel ? await l.tap() : await l.click();
      await p.waitForTimeout(400);
    };
    await cl('#peV .hue>button:nth-child(2) .tir');
    await p.screenshot({ path: B.foto(cel ? 'b3.png' : 'b1.png') });
    console.log('un toque', await est());
    await cl('#peV .hue>button:nth-child(2) .tir');
    console.log('dos toques', await est());
    await cl('#peV .hue>button:nth-child(1) i');
    console.log('agarró', await est());
    await cl('#peV .hue>button:nth-child(1) i');
    console.log('agarró otro', await est());
    await p.screenshot({ path: B.foto(cel ? 'b4.png' : 'b2.png') });
    await cl('#peV .man>button:nth-child(1) .tir');
    await cl('#peV .man>button:nth-child(1) .tir');
    console.log('tiró de la mano', await est(), p.E.slice(0, 3));
  }
  await b.close();
  process.exit();
})().catch(e => {
  console.log(e);
  process.exit();
});
