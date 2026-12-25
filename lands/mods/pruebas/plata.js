const B = require('./base');
(async () => {
  await B.server(8135);
  const b = await B.abrir();
  const Z = -645;
  const p = await B.pagina(b, { port: 8135, mods: ['construir', 'pesca', 'cocina', 'electrical', 'progresion'] });
  await p.ir();
  console.log(JSON.stringify(await p.fallas()), p.E.slice(0, 3));
  await p.boton('Nueva partida');
  await p.waitForTimeout(200);
  await p.boton('Empezar');
  await p.waitForTimeout(3000);
  await p.listo();
  await p.waitForTimeout(2500);
  const cta = () =>
    p.evaluate(() => {
      MOTOR.pintar('tienda');
      return $('tiC').textContent + ' | ' + $('tiP').textContent;
    });
  console.log(await cta());
  await p.evaluate(() =>
    MOTOR.mensajes['pesca-balde'].recibir(
      [
        'x',
        'm|baul',
        [
          ['salmon', 6],
          ['corvina', 2],
          ['pejerrey', 0.3],
          ['salmon', 5],
          ['besugo', 2],
          ['salmon', 7],
        ],
      ],
      0,
    ),
  );
  await p.evaluate(() => PESCA.pasarHoras(3));
  console.log('3 h', await p.evaluate(() => PESCA.adentro('m|baul').map(q => [q[1], PESCA.estado(q)])));
  // la camioneta
  await p.mirar(41, 1.4, -636.4 + 0, 50, -630);
  let i = 1;
  for (const s of [-9, -4, -1.2, 2, 13]) {
    await p.evaluate(s => {
      togg(true);
      setHour(12 + s / 60);
      togg(true);
    }, s);
    await p.waitForTimeout(700);
    const w = await p.evaluate(s => {
      setHour(12 + s / 60);
      return HOUR;
    }, s);
    await p.evaluate(() => {
      const c = COSAS.filter(c => c.malla.caja.z1 > 2.5 && c.malla.caja.y1 > 2.5).sort((a, b) => b.y - a.y)[0];
      if (c) {
        const j = JUG[0],
          dx = c.x - j.P.x - j.WR.x,
          dz = c.z - j.P.z - j.WR.z;
        j.P.yaw = Math.atan2(dx, -dz);
        j.P.pitch = Math.atan2(c.y + 1 - 1.5, Math.hypot(dx, dz));
      }
    });
    await p.waitForTimeout(250);
    await p.screenshot({ path: 'v' + i++ + '.png' });
  }
  await p.evaluate(() => setHour(12 + 3 / 60));
  await p.waitForTimeout(2500);
  console.log('vendido', await cta(), await p.evaluate(() => JSON.stringify(PESCA.adentro('m|baul'))));
  await p.evaluate(() => setHour(20 + 2 / 60));
  await p.waitForTimeout(500);
  await p.mirar(44, 1.4, -636.4, 50, -630);
  await p.waitForTimeout(500);
  await p.screenshot({ path: B.foto('v6.png') });
  // comprar sin plata
  await p.evaluate(() => PANELES.tienda.abrir());
  await p.waitForTimeout(2500);
  await p.screenshot({ path: B.foto('v7.png') });
  await p.evaluate(() => [...document.querySelectorAll('#tiL button')][0].click());
  await p.waitForTimeout(500);
  console.log('ver:', await p.evaluate(() => $('tiV').innerText.replace(/\n+/g, ' / ')));
  await p.evaluate(() => MOTOR.menu(true));
  const dormir = async () => {
    await p.mirar(36.5, 0.6, Z, 39.7, Z + 0.5);
    await p.waitForTimeout(900);
    const t = await p.E1();
    await p.waitForTimeout(5500);
    return t;
  };
  await p.evaluate(() => MOTOR.mensajes['pesca-balde'].recibir(['x', 'm|baul', [['salmon', 4]]], 0));
  await p.evaluate(() => setHour(16));
  console.log(await dormir(), await cta(), await p.evaluate(() => [HOUR.toFixed(1), JSON.stringify(PESCA.adentro('m|baul'))]));
  const compra = async n => {
    await p.evaluate(() => PANELES.tienda.abrir());
    await p.waitForTimeout(600);
    await p.evaluate(n => {
      const b = [...document.querySelectorAll('#tiSec button')];
      for (const s of b) {
        s.click();
        const q = [...document.querySelectorAll('#tiL button')].find(x => x.innerText.startsWith(n));
        if (q) {
          q.click();
          break;
        }
      }
    }, n);
    await p.waitForTimeout(400);
    const t = await p.evaluate(() => {
      const b = document.querySelector('#tiV .b.g');
      b.click();
      return b.textContent;
    });
    await p.evaluate(() => MOTOR.menu(true));
    return t;
  };
  console.log(await compra('Conservadora'), await compra('Cuchillo'));
  console.log(await cta());
  console.log(await dormir(), await cta());
  await p.mirar(39.9, 0.3, -638.2, 42.6, -637.6);
  await p.waitForTimeout(1200);
  await p.screenshot({ path: B.foto('v8.png') });
  const cajas = await p.evaluate(() =>
    CONSTRUIR.muebles()
      .filter(m => /:caja/.test(m.mueble))
      .map(m => [m.x, m.y, m.z]),
  );
  console.log('cajas', JSON.stringify(cajas));
  for (const c of cajas) {
    await p.mirar(c[0], c[1] + 0.3, c[2], c[0] + 1.2, c[2]);
    await p.waitForTimeout(1000);
    console.log(await p.E1());
  }
  console.log('manos', await p.evaluate(() => JSON.stringify(PESCA.taller().MANOS.get(JUG[0]))));
  await p.mirar(42, 0.2, Z - 1, 44, Z);
  await p.waitForTimeout(900);
  await p.screenshot({ path: B.foto('v9.png') });
  await p.evaluate(() => dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyU' })));
  await p.waitForTimeout(700);
  await p.evaluate(() => dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyU' })));
  await p.waitForTimeout(700);
  const co = await p.evaluate(() => {
    const m = CONSTRUIR.muebles().find(m => /conserv/.test(m.mueble));
    return m && [m.x, m.y, m.z, m.clave];
  });
  console.log('conservadora', co);
  if (co) {
    await p.evaluate(
      k =>
        MOTOR.mensajes['pesca-balde'].recibir(
          [
            'x',
            k,
            [
              ['pejerrey', 0.4],
              ['corvina', 1.5],
            ],
          ],
          0,
        ),
      co[3],
    );
    await p.mirar(co[0], co[1] + 0.25, co[2], co[0] + 1.1, co[2] + 0.6);
    await p.waitForTimeout(1000);
    console.log(await p.E1());
    await p.waitForTimeout(700);
    await p.screenshot({ path: B.foto('va.png') });
    await p.E1();
    await p.evaluate(() => PESCA.pasarHoras(20));
    console.log('20 h en conservadora', await p.evaluate(k => PESCA.adentro(k).map(q => PESCA.estado(q)), co[3]));
    await p.evaluate(() => PESCA.pasarHoras(20));
    console.log('40 h', await p.evaluate(k => PESCA.adentro(k).map(q => PESCA.estado(q)), co[3]));
  }
  console.log(p.E.slice(0, 6));
  await b.close();
  process.exit();
})().catch(e => {
  console.log(e);
  process.exit();
});
