const B = require('./base');
const { PeerServer } = require('peer');
const Z = -645;
(async () => {
  PeerServer({ port: 9897, path: '/', host: '127.0.0.1' });
  await B.server(8138);
  const b = await B.abrir();
  const A = await B.pagina(b, { port: 8138, peer: 9897, nom: 'Ana' });
  await A.ir();
  await A.boton('Nueva partida');
  await A.waitForTimeout(200);
  await A.boton('Empezar');
  await A.waitForTimeout(3000);
  await A.listo();
  await A.waitForTimeout(2500);
  await A.evaluate(() => crear());
  await A.waitForFunction(() => NET.cod);
  const cod = await A.evaluate(() => NET.cod);
  const C = await B.pagina(b, { port: 8138, peer: 9897, nom: 'Beto', mods: [], cel: { width: 844, height: 390 } });
  const entra = async () => {
    await C.goto('http://127.0.0.1:8138/lands/#' + cod);
    await C.reload();
    await C.listo();
    await C.waitForFunction(() => (MODS.oferta && (bajarMods(), true)) || MODS.puestos.length === 4, null, { timeout: 30000 });
    await C.waitForFunction(() => typeof MODS !== 'undefined' && MODS.puestos.length === 4 && NET.on && JUG.length > 1, null, {
      timeout: 60000,
    });
    await C.waitForTimeout(3500);
  };
  await entra();
  const en = p =>
    p.evaluate(() => {
      MOTOR.pintar('energia');
      return $('enT').textContent;
    });
  const pose = async n => {
    await C.evaluate(Z => {
      const j = JUG[0];
      j.P.x = 55 - j.WR.x;
      j.P.z = Z - j.WR.z;
      j.P.yaw = 0;
    }, Z);
    await A.mirar(55, 1.2, Z, 56.9, Z - 0.5);
    await A.waitForTimeout(1800);
    await A.screenshot({ path: B.foto(n) });
  };
  await pose('f1.png');
  console.log('Beto', await en(C), 'Ana', await en(A));
  // con una caña y ganas
  await C.evaluate(() => PESCA.taller().cambiarManos(JUG[0], [0, ['cana', 'm|canax']]));
  const tirar = async () => {
    await C.mirar(82, 0, Z, 72, Z);
    await C.waitForTimeout(700);
    await C.evaluate(() => dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyE' })));
    await C.waitForTimeout(1000);
    await C.evaluate(() => dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyE' })));
    await C.waitForTimeout(1500);
    return C.evaluate(
      () => COSAS.filter(c => c.visible && c.x > 76 && c.y < 1.5 && c.malla.caja.y1 < 0.3 && c.malla.caja.y1 > 0.2).length,
    );
  };
  console.log('con energía, boya en el agua:', await tirar());
  await C.evaluate(() => {
    dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyE' }));
    dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyE' }));
  });
  await C.waitForTimeout(500);
  await C.evaluate(() => {
    for (let i = 0; i < 20; i++) MOTOR.avisar('pesca-esfuerzo', 20);
  });
  console.log('Beto', await en(C));
  await C.waitForTimeout(1500);
  console.log('en cero, boya:', await tirar());
  await C.evaluate(() => PESCA.taller().cambiarManos(JUG[0], [0, 0]));
  await pose('f2.png');
  const v = await C.evaluate(async () => {
    K.KeyW = true;
    K.ShiftLeft = true;
    await new Promise(r => setTimeout(r, 2500));
    const v = Math.hypot(JUG[0].P.vx, JUG[0].P.vz);
    K.KeyW = K.ShiftLeft = false;
    return v;
  });
  console.log('velocidad en cero', v.toFixed(2), 'Ana sigue', await en(A));
  await C.screenshot({ path: B.foto('f3.png') });
  await entra();
  console.log('Beto vuelve a entrar', await en(C));
  await C.waitForTimeout(4000);
  console.log(
    'y al rato',
    await en(C),
    'mismo planeta',
    await A.evaluate(() => AGUA.costa(3000, 2000)),
    await C.evaluate(() => AGUA.costa(3000, 2000)),
    await C.evaluate(() => (C_ = PESCA.version)),
  );
  console.log(A.E.slice(0, 4), C.E.slice(0, 4));
  await b.close();
  process.exit();
})().catch(e => {
  console.log(e);
  process.exit();
});
