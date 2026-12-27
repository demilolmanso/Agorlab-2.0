// la nave: subirse, manejar en tierra, transformarse, volar, llegar al espacio, volver y bajarse. node nave.js [cel]
const B = require('./base.js');
(async () => {
  const cel = process.argv[2] === 'cel' ? { width: 844, height: 390 } : null;
  await B.server(8151);
  const b = await B.abrir(), p = await B.pagina(b, { cel, port: 8151 });
  const foto = n => p.screenshot({ path: B.foto(`nave-${cel ? 'cel-' : ''}${n}.png`) });
  await p.ir();
  await p.boton('Nueva partida');
  await p.waitForTimeout(800);
  await p.boton('Empezar');
  await p.waitForTimeout(4000);
  console.log(JSON.stringify(await p.fallas()));
  const est = () => p.evaluate(() => { const N = NAVE.todas()[0]; return N && JSON.stringify({ x: +N.x.toFixed(1), y: +N.y.toFixed(2), z: +N.z.toFixed(1), v: +N.v.toFixed(1), giro: +N.giro.toFixed(2), cab: +N.cab.toFixed(2), vue: +N.vuelco.toFixed(2), alas: +N.alas.toFixed(2), vuela: N.vuela, P: [JUG[0].P.y, JUG[0].P.g].map(q => +q.toFixed(2)) }); });
  const tecla = (c, on) => p.evaluate(([c, on]) => dispatchEvent(new KeyboardEvent(on ? 'keydown' : 'keyup', { code: c })), [c, on]);
  const toca = async c => { await tecla(c, 1); await tecla(c, 0); await p.waitForTimeout(300); };
  // aparece como si llegara a la mañana
  await p.evaluate(() => {
    setHour(10);
    window.b0 = CONSTRUIR.muebles().find(m => m.clave === 'm|baul');
  });
  console.log('llega', await p.evaluate(() => {
    const [a, c] = AGUA.haciaElMar(b0.x, b0.z);
    const x = b0.x - a * 45, z = b0.z - c * 45;
    window.T0N = [x, z];
    return CONSTRUIR.cambiar([['m|nave1', ['progresion:nave', 0, +x.toFixed(2), +AGUA.piso(x, z).toFixed(3), +z.toFixed(2), 0, 0, 900, 0]]]);
  }));
  await p.waitForTimeout(1500);
  await p.evaluate(() => { const N = NAVE.todas()[0], P = JUG[0].P, W = JUG[0].WR; P.x = N.x + 4 - W.x; P.z = N.z + 6 - W.z; P.yaw = Math.atan2(N.x - N.x - 4, 6); P.pitch = -0.1; CAM.fp = true; CAM.c = 0; });
  await p.waitForTimeout(2500);
  console.log(await est(), 'cartel:', await p.us());
  await foto('1-parada');
  await p.evaluate(() => NAVE.subirse(NAVE.todas()[0]));
  await p.waitForTimeout(1500);
  await foto('2-adentro');
  await p.evaluate(() => { CAM.fp = false; });
  await tecla('KeyW', 1);
  for (let i = 0; i < 5; i++) { await p.waitForTimeout(900); console.log('W', await est()); }
  await foto('3-andando');
  await tecla('KeyA', 1); await p.waitForTimeout(1500); console.log('WA', await est()); await foto('4-dobla');
  await tecla('Space', 1); await p.waitForTimeout(1500); console.log('mano', await est()); await tecla('Space', 0);
  await tecla('KeyA', 0); await tecla('KeyW', 0);
  await tecla('KeyS', 1); await p.waitForTimeout(3000); await tecla('KeyS', 0); console.log('S', await est());
  await toca('KeyR');
  for (let i = 0; i < 3; i++) { await p.waitForTimeout(900); console.log('R', await est()); }
  await foto('5-flota');
  await p.evaluate(() => { NAVE.pilotando() ? (NAVE.todas()[0].cab = -(0.5)) : (JUG[0].P.pitch = 0.5); });
  await tecla('KeyW', 1); await tecla('ShiftLeft', 1);
  await p.waitForTimeout(3500); console.log('sube', await est()); await foto('6-sube');
  await p.evaluate(() => { CAM.fp = true; }); await p.waitForTimeout(1500); await foto('7-cabina');
  for (const y of [300, 2600, 7000]) { await p.evaluate(y => { NAVE.todas()[0].y = y; NAVE.pilotando() ? (NAVE.todas()[0].cab = -(y > 5000 ? -0.6 : -0.15)) : (JUG[0].P.pitch = y > 5000 ? -0.6 : -0.15); }, y); await p.waitForTimeout(2500); console.log(y, await est()); await foto('8-' + y); }
  await p.evaluate(() => { CAM.fp = false; }); await p.waitForTimeout(2000); await foto('9-espacio-afuera');
  await tecla('Space', 1); await p.waitForTimeout(3000); console.log('pulso', await est(), await p.evaluate(() => { const N = NAVE.todas()[0]; return Math.hypot(N.vx, N.vy, N.vz) | 0; })); await foto('9-pulso'); await tecla('Space', 0);
  await tecla('KeyW', 0); await tecla('ShiftLeft', 0);
  await p.evaluate(() => { const N = NAVE.todas()[0]; [N.x, N.z] = T0N; N.y = AGUA.piso(...T0N) + 4; N.vx = N.vy = N.vz = 0; NAVE.pilotando() ? (NAVE.todas()[0].cab = -(0)) : (JUG[0].P.pitch = 0); });
  await p.waitForTimeout(1500); await toca('KeyR'); await p.waitForTimeout(3500); console.log('baja', await est());
  await toca('KeyE'); await p.waitForTimeout(1500);
  console.log('a pie', await p.evaluate(() => [NAVE.pilotando(), !!JUG[0].paso, JUG[0].P.y, JUG[0].P.g, AGUA.piso(JUG[0].P.x + JUG[0].WR.x, JUG[0].P.z + JUG[0].WR.z)]), await est());
  await foto('10-abajo');
  console.log('ERRORES', p.E.slice(0, 6));
  await b.close(); process.exit();
})().catch(e => { console.log(e); process.exit(1); });
