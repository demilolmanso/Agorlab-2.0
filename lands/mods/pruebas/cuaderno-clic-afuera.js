// tocar afuera del cuaderno lo cierra y devuelve el mouse; tocar adentro, no. node cuaderno-clic-afuera.js [cel]
const B = require('./base');
const cel = process.argv[2] === 'cel';
(async () => {
  await B.server(8231);
  const b = await B.abrir();
  const p = await B.pagina(b, { port: 8231, ...(cel ? { cel: { width: 740, height: 360 } } : {}) });
  if (!cel) await p.setViewportSize({ width: 1366, height: 640 });
  await p.ir();
  await p.boton('Nueva partida');
  await p.waitForTimeout(200);
  await p.boton('Empezar');
  await p.waitForTimeout(3000);
  await p.listo();
  await p.waitForTimeout(3000);
  const e = async n =>
    console.log(
      n.padEnd(38),
      await p.evaluate(() =>
        [
          prLib.hidden ? 'cerrado' : 'abierto',
          document.pointerLockElement ? 'mouse del juego' : 'mouse libre',
          'gira ' + JUG[0].P.yaw.toFixed(3),
          prPau.hidden ? '' : 'PAUSA',
        ].join(' · '),
      ),
    );
  const abrir = async () => {
    if (cel) {
      await p.evaluate(() => MOTOR.teclas?.KeyQ?.());
      if (await p.evaluate(() => prLib.hidden))
        await p.evaluate(() => dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyQ', key: 'q', bubbles: true })));
    } else await p.keyboard.press('q');
    await p.waitForTimeout(1200);
  };
  const toca = async (x, y) => {
    await (cel ? p.touchscreen.tap(x, y) : p.mouse.click(x, y));
    await p.waitForTimeout(1500);
  };
  const [ax, ay] = cel ? [14, 340] : [60, 300];
  if (!cel) await toca(683, 300);
  await e('jugando');
  await abrir();
  await e('abierto');
  await toca(cel ? 300 : 500, cel ? 150 : 300);
  await e('toque adentro');
  if (!cel) {
    await p.mouse.move(500, 300);
    await p.mouse.down();
    await p.mouse.move(ax, ay, { steps: 5 });
    await p.mouse.up();
    await p.waitForTimeout(700);
    await e('arrastrar de adentro para afuera');
  }
  await toca(ax, ay);
  await e('toque afuera');
  await abrir();
  await e('se abre de nuevo');
  await toca(ax, ay);
  await e('toque afuera otra vez');
  if (!cel) {
    await p.evaluate(() => MOTOR.panel && 0);
    // las otras ventanas: ¿un clic afuera le da el mouse al juego y la deja abierta?
    await p.mirar(39.9, 0.35, -636.4, 41.4, -636.4);
    await p.waitForTimeout(900);
    await p.keyboard.press('e');
    await p.waitForTimeout(1200);
    const v = () =>
      p.evaluate(() =>
        [
          document.getElementById('peV')?.hidden === false || !!document.getElementById('peV')?.offsetParent,
          !!document.pointerLockElement,
          !!CONSTRUIR.ocupado,
        ].join(),
      );
    console.log('baúl: abierto, mouse del juego, ocupado', await v());
    await p.screenshot({ path: B.foto('baul-afuera.png') });
    await toca(40, 60);
    console.log('baúl, clic afuera', await v());
  }
  console.log(p.E.slice(0, 5));
  await b.close();
  process.exit();
})().catch(e => {
  console.log(e);
  process.exit();
});
