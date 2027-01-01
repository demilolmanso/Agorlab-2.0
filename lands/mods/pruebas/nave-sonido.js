// Qué le pide la camioneta a los bucles de sonido: en tierra, despegando, a media potencia, a fondo, con turbo y en el espacio. No se escucha: se leen los volúmenes. node nave-sonido.js
const B = require('./base');
(async () => {
  await B.server(8395);
  const b = await B.abrir(), p = await B.pagina(b, { port: 8395, nom: 'Ana' });
  await p.ir(); await p.boton('Nueva partida'); await p.waitForTimeout(500); await p.boton('Empezar'); await p.waitForTimeout(4000);
  await p.evaluate(() => { setHour(10); TALAR.cuenta.av = { 'm|nave1': 1 }; CONSTRUIR.cambiar([['m|nave1', ['progresion:nave', 0, 10, +AGUA.piso(10, -600).toFixed(3), -600, 0, 0, 0, 0]]]); });
  await p.waitForFunction(() => NAVE.todas().some(n => n.clave === 'm|nave1'));
  const ver = async t => console.log(t.padEnd(12), await p.evaluate(() => JSON.stringify(NAVE.suena())));
  await p.evaluate(() => { CAM.fp = false; MOTOR.audio().resume(); NAVE.subirse(NAVE.todas().find(n => n.clave === 'm|nave1')); }); await p.waitForTimeout(1200); await ver('en tierra');
  await p.evaluate(() => NAVE.cambiarModo()); await p.waitForTimeout(1200); await ver('despega');
  const va = (y, mando, sh) => p.evaluate(([y, mando, sh]) => { Object.assign(NAVE.mia(), { y, mando, despega: 0, alas: 1, cab: 0 }); K.ShiftLeft = sh; K.KeyW = sh; }, [y, mando, sh]);
  await va(300, 0, false); await p.waitForTimeout(4000); await ver('quieta'); await va(300, 0.5, false); await p.waitForTimeout(4000); await ver('a media'); await va(300, 1, false); await p.waitForTimeout(4000); await ver('a fondo'); await va(400, 1, true); await p.waitForTimeout(3500); await ver('turbo'); await va(20000, 1, false); await p.waitForTimeout(3500); await ver('espacio');
  await p.evaluate(() => { const N = NAVE.mia(); Object.assign(N, { x: 512400, z: 300, y: 300 }); K.ShiftLeft = K.KeyW = false; }); await p.waitForTimeout(3000); await ver('en Domus');
  console.log('ERRORES', p.E); process.exit();
})().catch(e => { console.log('XX', e); process.exit(1); });
