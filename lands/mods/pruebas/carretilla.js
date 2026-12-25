const B = require('./base');
(async () => {
  await B.server(8174);
  const b = await B.abrir();
  const p = await B.pagina(b, { port: 8174, cel: { width: 844, height: 390 } });
  await p.ir();
  await p.boton('Nueva partida');
  await p.waitForTimeout(200);
  await p.boton('Empezar');
  await p.waitForTimeout(3000);
  await p.listo();
  await p.waitForTimeout(3000);
  const manos = () => p.evaluate(() => (PESCA.taller().MANOS.get(JUG[0]) || []).map(q => q && q[0]).join('+')),
    kg = k => p.evaluate(k => PESCA.adentro(k).reduce((s, q) => s + q[1], 0), k),
    da = (...q) => p.evaluate(q => PESCA.taller().cambiarManos(JUG[0], q), q);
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
  // comprar
  await p.evaluate(() => {
    setHour(10);
    const q = [];
    for (let i = 0; i < 12; i++) q.push(['negra', 20]);
    PESCA.poner('m|baul', q);
    setHour(11.97);
  });
  await p.waitForTimeout(5000);
  await cama();
  await p.waitForTimeout(5500);
  await p.evaluate(() => PANELES.tienda.abrir());
  await p.waitForTimeout(1200);
  for (const t of ['Carretilla', 'Comprar']) {
    console.log(
      await p.evaluate(t => {
        const b = [...PANELES.tienda.el.querySelectorAll('button')].find(b => b.innerText.includes(t));
        b.click();
        return b.innerText.replace(/\n/g, ' ');
      }, t),
    );
    await p.waitForTimeout(900);
    if (t == 'Carretilla') await p.screenshot({ path: B.foto('d1.png') });
  }
  await p.evaluate(() => PANELES.tienda.cerrar());
  await cama();
  await p.waitForTimeout(5500);
  const cj = await p.evaluate(() => {
    const m = CONSTRUIR.muebles().find(m => m.mueble === 'progresion:caja');
    return m && [m.x, m.y, m.z];
  });
  console.log('caja', cj);
  if (cj) {
    for (const [a, c] of [
      [1.2, 0],
      [0, 1.2],
      [-1.2, 0],
      [0, -1.2],
    ]) {
      await p.mirar(cj[0], cj[1] + 0.25, cj[2], cj[0] + a, cj[2] + c);
      await p.waitForTimeout(700);
      const t = await p.us();
      if (/caja|Abrir/i.test(t || '')) {
        console.log(t);
        await p.E1();
        break;
      }
    }
  }
  console.log('manos', await manos());
  const k = await p.evaluate(() => PESCA.taller().MANOS.get(JUG[0])?.[0]?.[1]);
  await p.waitForTimeout(800);
  await p.screenshot({ path: B.foto('d2.png') });
  // pescar en la orilla
  await p.evaluate(() => {
    const m = PESCA.taller().MANOS.get(JUG[0]).slice();
    m[1] = ['cana', 'm|canita'];
    PESCA.taller().cambiarManos(JUG[0], m);
    setHour(10);
    PESCA.espera = [1, 2];
    window.PIC = 0;
    const s = CONSTRUIR.suena;
    CONSTRUIR.suena = (q, ...r) => {
      if (q == 'pique') window.PIC++;
      return s(q, ...r);
    };
  });
  const o = await p.evaluate(() => {
    for (let x = 46; x < 140; x++) if (AGUA.piso(x, -640) < AGUA.nivel - 0.05) return x;
  });
  await p.mirar(o + 20, 0, -640, o - 1.5, -640);
  await p.waitForTimeout(1200);
  await p.screenshot({ path: B.foto('d3.png') });
  const E = ms =>
    p.evaluate(
      ms =>
        new Promise(r => {
          dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyE' }));
          setTimeout(() => {
            dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyE' }));
            r();
          }, ms);
        }),
      ms,
    );
  await E(60);
  await p.waitForTimeout(1500);
  console.log('apoyó', await manos());
  for (let i = 0; i < 6 && !(await kg(k)); i++) {
    await E(900);
    const n = await p.evaluate(() => PIC);
    await p.waitForFunction(n => PIC > n, n, { timeout: 15000 }).catch(() => console.log('no picó'));
    await E(60);
    await p.waitForTimeout(8000);
  }
  console.log('en la carretilla', await kg(k));
  await p.mirar(o - 0.4, -0.1, -640, o - 2.2, -640.9);
  await p.waitForTimeout(1500);
  await p.screenshot({ path: B.foto('d4.png') });
  await da(0, 0);
  await cama();
  await p.waitForTimeout(6000);
  const est = () =>
    p.evaluate(k => JSON.stringify([CONSTRUIR.muebles().filter(m => /carretilla/.test(m.mueble)).length, PESCA.adentro(k)]), k);
  console.log('dormido', await est());
  await p.reload();
  await p.listo();
  await p.boton('Mi planeta');
  await p.waitForTimeout(6000);
  console.log('al volver', await est(), p.E.slice(0, 4));
  await b.close();
  process.exit();
})().catch(e => {
  console.log(e);
  process.exit();
});
