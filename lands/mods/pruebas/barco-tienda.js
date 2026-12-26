// la Tienda muestra el barco; se compra; red, balde vacío saca todo; se duerme, se recarga y sigue todo
const B = require('./base.js'),
  fs = require('fs');
const r = fs.readFileSync;
fs.readFileSync = (f, ...a) => {
  if (!/progresion\.landsmod$/.test(String(f))) return r(f, ...a);
  let t = r(f, 'utf8');
  t = t.replace(
    'function viajesDormido(',
    'window.__D={am:()=>amanecer(),c:CUENTA,pedir,get B(){return BARCOS}};function viajesDormido(',
  );
  return a[0] ? t : Buffer.from(t);
};
(async () => {
  await B.server(8135);
  const b = await B.abrir();
  const p = await B.pagina(b, { port: 8135 });
  const W = ms => p.waitForTimeout(ms);
  await p.ir();
  await p.boton('Nueva partida');
  await W(800);
  await p.boton('Empezar');
  await W(3500);
  await p.evaluate(() => {
    __D.c.cred = 30000;
    PANELES.tienda.abrir();
  });
  await W(5000);
  await p.screenshot({ path: './t1.png' });
  console.log(
    await p.evaluate(() => {
      const x = [...document.querySelectorAll('#tiL button')].find(b => /Barco/.test(b.textContent));
      if (!x) return 'no está';
      x.click();
      return x.textContent;
    }),
  );
  await W(900);
  await p.screenshot({ path: './t2.png' });
  console.log(
    await p.evaluate(() => {
      const x = [...document.querySelectorAll('#tiV button')].find(b => /omprar/.test(b.textContent));
      x.click();
      return [x.textContent, __D.c.cred, __D.c.pide.join()];
    }),
  );
  await p.evaluate(() => {
    MOTOR.menu(true);
  });
  await W(500);
  const cama = () =>
    p.evaluate(() => {
      const c = CONSTRUIR.muebles().find(m => m.mueble === 'progresion:carpa'),
        j = JUG[0];
      const s = Math.sin(c.giro),
        k = Math.cos(c.giro);
      const x = c.x + 2.6 * s,
        z = c.z + 2.6 * k;
      j.P.x = x - j.WR.x;
      j.P.z = z - j.WR.z;
      j.P.yaw = Math.atan2(c.x - x, z - c.z);
      j.P.pitch = -0.2;
      j.CAM.fp = true;
    });
  await p.evaluate(() => setHour(21));
  await cama();
  await W(1500);
  console.log('dormir:', await p.E1());
  await W(8000);
  console.log(
    'amaneció',
    await p.evaluate(() => [
      HOUR.toFixed(1),
      [...__D.B.values()].map(b => [b.clave, b.x.toFixed(1), b.z.toFixed(1), b.giro.toFixed(2)].join(' ')),
    ]),
  );
  await p.evaluate(() => {
    const k = [...__D.B.keys()][0];
    PESCA.poner(k, [
      ['salmon', 5],
      ['lubina', 3],
      ['anchoa', 4],
      ['besugo', 2],
      ['negra', 20],
    ]);
    const B = __D.B.get(k);
    B.x += 30 * Math.sin(B.giro);
    B.z += 30 * Math.cos(B.giro);
    B.guarda = 1;
    const m = CONSTRUIR.muebles().find(m => m.clave === k);
    const j = JUG[0];
    j.P.x = B.x - Math.sin(B.giro) * 2.3 - j.WR.x;
    j.P.z = B.z - Math.cos(B.giro) * 2.3 - j.WR.z;
    j.P.g = -0.9;
    j.P.y = 0;
    j.P.yaw = Math.PI - B.giro;
    j.P.pitch = -0.9;
    j.CAM.fp = true;
    PESCA.taller().cambiarManos(j, [['balde', 'm|baldeprueba'], 0]);
  });
  await W(1800);
  console.log('cartel', await p.E1());
  await W(1200);
  await p.screenshot({ path: './t3.png' });
  await p.evaluate(() => document.querySelector('#peV .man button').click());
  await W(600);
  console.log(
    'balde',
    await p.evaluate(() => [PESCA.adentro('m|baldeprueba').length, PESCA.adentro([...__D.B.keys()][0]).length]),
  );
  await p.screenshot({ path: './t4.png' });
  await p.evaluate(() => dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyE' })));
  await W(500);
  await p.evaluate(() => setHour(21));
  await cama();
  await W(1500);
  console.log('dormir:', await p.E1());
  await W(8000);
  const e = () =>
    p.evaluate(() =>
      JSON.stringify([
        [...__D.B.values()].map(b => [b.clave, b.x.toFixed(1), b.z.toFixed(1), b.giro.toFixed(2)].join(' ')),
        PESCA.adentro([...__D.B.keys()][0]).length,
        __D.c.cred,
      ]),
    );
  console.log('antes ', await e());
  await p.reload();
  await p.listo();
  await p.boton0('Mi planeta');
  await W(700);
  await p.boton0('Seguir').catch(() => {});
  await p.boton0('Jugar').catch(() => {});
  await W(12000);
  console.log(await p.evaluate(() => [...document.querySelectorAll('#prIni button')].map(b => b.textContent).slice(0, 8)));
  console.log('después', await e());
  console.log(p.E.slice(0, 5));
  await b.close();
  process.exit();
})().catch(e => {
  console.log(e);
  process.exit(1);
});
