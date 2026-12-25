const B = require('./base');
(async () => {
  await B.server(8195);
  const b = await B.abrir();
  const p = await B.pagina(b, { port: 8195 });
  await p.addInitScript(() => {
    window.REQ = 0;
    const r = Element.prototype.requestPointerLock;
    Element.prototype.requestPointerLock = function (...a) {
      REQ++;
      return r.apply(this, a);
    };
  });
  await p.ir();
  await p.boton('Nueva partida');
  await p.waitForTimeout(200);
  await p.boton('Empezar');
  await p.waitForTimeout(3000);
  await p.listo();
  await p.waitForTimeout(3000);
  const e = async n =>
    console.log(
      n.padEnd(34),
      await p.evaluate(() =>
        [
          document.pointerLockElement ? 'mouse tomado' : 'mouse libre',
          'pedidos ' + REQ,
          'pausa ' + (document.getElementById('prPau')?.hidden === false),
          'cel ' + MOTOR.menuAbierto(),
        ].join(' · '),
      ),
    );
  await p.mouse.click(500, 300);
  await p.waitForTimeout(600);
  await e('clic en el juego');
  const t = async (k, n) => {
    await p.keyboard.press(k);
    await p.waitForTimeout(1300);
    await e(n);
  };
  await t('h', 'H abre');
  await t('h', 'H cierra');
  await t('h', 'H abre');
  await t('Escape', 'Escape cierra');
  await p.evaluate(() => PANELES.tienda.abrir());
  await p.waitForTimeout(900);
  await e('tienda');
  await p.evaluate(() => PANELES.tienda.el.querySelector('[data-cerrar]').click());
  await p.waitForTimeout(1300);
  await e('tienda, botón cerrar');
  await p.mirar(39.9, 0.35, -636.4, 41.4, -636.4);
  await p.waitForTimeout(900);
  await t('e', 'baúl');
  await t('e', 'baúl cerrado con E');
  await t('e', 'baúl');
  await p.evaluate(() => document.querySelector('#peV header button').click());
  await p.waitForTimeout(1300);
  await e('baúl, botón cerrar');
  await p.evaluate(() => document.exitPointerLock());
  await p.waitForTimeout(900);
  await t('Escape', 'Escape: pausa');
  await t('Escape', 'Escape: sigue');
  await p.evaluate(() => CONSTRUIR.abrir());
  await p.waitForTimeout(1200);
  await e('construir');
  await t('Escape', 'sale de construir');
  await t('b', 'b');
  console.log(p.E.slice(0, 4));
  await b.close();
  process.exit();
})().catch(e => {
  console.log(e);
  process.exit();
});
