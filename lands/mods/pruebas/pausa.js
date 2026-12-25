const B = require('./base');
(async () => {
  await B.server(8160);
  const b = await B.abrir();
  for (const cel of [null, { width: 780, height: 360 }, { width: 390, height: 780 }]) {
    const s = cel ? cel.width : 'pc';
    const p = await B.pagina(b, {
      port: 8160,
      mods: ['construir', 'pesca', 'cocina', 'electrical', 'chat', 'waypoints', 'progresion'],
      ...(cel ? { cel } : {}),
    });
    await p.ir();
    await p.boton('Nueva partida');
    await p.waitForTimeout(200);
    await p.boton('Empezar');
    await p.waitForTimeout(3000);
    await p.listo();
    await p.waitForTimeout(4500);
    if (!cel) console.log(await p.fallas());
    const est = () =>
      p.evaluate(async () => {
        const a = [HOUR, JUG[0].P.x, JUG[0].AC.t || 0];
        window.N_ = 0;
        window.pu || ((window.pu = 1), MOTOR.pase('', 1, () => N_++));
        await new Promise(r => setTimeout(r, 1500));
        return {
          hora: +(HOUR - a[0]).toFixed(4),
          x: +(JUG[0].P.x - a[1]).toFixed(3),
          dibujos: N_,
          sonido: typeof AUD !== 'undefined' && AUD ? AUD.state : '-',
        };
      });
    const tel = () =>
      p.evaluate(() =>
        Object.keys(PANELES)
          .filter(k => PANELES[k].app && !PANELES[k].app.hidden)
          .map(k => PANELES[k].titulo)
          .join(', '),
      );
    const bot = () => p.evaluate(() => [...document.querySelectorAll('#prPau .prC button')].map(b => b.textContent).join(' | '));
    const toca = t => p.evaluate(t => [...document.querySelectorAll('#prPau button')].find(b => b.textContent === t).click(), t);
    console.log(s, 'celular:', await tel(), '| jugando', JSON.stringify(await est()));
    if (cel) await p.tap('#bp');
    else {
      await p.mouse.click(500, 300);
      await p.waitForTimeout(500);
      await p.keyboard.press('Escape');
    }
    await p.waitForTimeout(500);
    console.log(
      'pausa',
      await p.evaluate(() => !document.getElementById('prPau').hidden),
      await bot(),
      JSON.stringify(await est()),
    );
    await p.screenshot({ path: B.foto(`z${s}1.png`) });
    for (const [t, n] of [
      ['Skins', 2],
      ['Ajustes', 3],
      ['Multijugador', 4],
    ]) {
      if (cel && n > 2 && cel.width < 760) await toca('Volver');
      await toca(t);
      await p.waitForTimeout(900);
      await p.screenshot({ path: B.foto(`z${s}${n}.png`) });
    }
    console.log(
      'con panel',
      JSON.stringify(await est()),
      await p.evaluate(() => document.getElementById('tel').classList.contains('si')),
    );
    await p.keyboard.press('Escape');
    await p.waitForTimeout(300);
    await toca('Salir de la partida');
    await p.waitForTimeout(300);
    await p.screenshot({ path: B.foto(`z${s}5.png`) });
    await p.keyboard.press('Escape');
    await p.waitForTimeout(300);
    await p.keyboard.press('Escape');
    await p.waitForTimeout(1200);
    console.log(
      'siguió',
      await p.evaluate(() => [document.getElementById('prPau').hidden, CONSTRUIR.ocupado]),
      JSON.stringify(await est()),
    );
    if (!cel) {
      await p.keyboard.press('k');
      await p.waitForTimeout(500);
      console.log(
        'K',
        await p.evaluate(() => [!document.getElementById('prPau').hidden, document.querySelector('#prPau .pn')?.id]),
      );
      await p.keyboard.press('Escape');
      await p.keyboard.press('Escape');
      await p.waitForTimeout(800);
      await p.keyboard.press('h');
      await p.waitForTimeout(1200);
      await p.screenshot({ path: B.foto('zpc6.png') });
      await p.keyboard.press('Escape');
      await p.waitForTimeout(900);
      console.log(
        'celu cerrado',
        await p.evaluate(() => [
          document.getElementById('tel').classList.contains('si'),
          document.getElementById('prPau').hidden,
        ]),
      );
      await p.keyboard.press('Escape');
      await p.waitForTimeout(400);
      await toca('Salir de la partida');
      await toca('Salir igual');
      await p.waitForTimeout(3000);
      await p.listo();
      console.log('inicio', await p.evaluate(() => !document.getElementById('prIni').hidden));
    }
    console.log(p.E.slice(0, 4));
    await p.context().close();
  }
  await b.close();
  process.exit();
})().catch(e => {
  console.log(e);
  process.exit();
});
