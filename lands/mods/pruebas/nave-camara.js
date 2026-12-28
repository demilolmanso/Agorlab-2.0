// la vista de la nave: el mouse solo la gira alrededor, y con el clic derecho apretado dirige. node nave-camara.js
const B = require('./base.js');
(async () => {
  await B.server(8297);
  const b = await B.abrir(), p = await B.pagina(b, { port: 8297 }), W = ms => p.waitForTimeout(ms), foto = n => p.screenshot({ path: B.foto(`camara-${n}.png`) });
  await p.ir(); await p.boton('Nueva partida'); await W(800); await p.boton('Empezar'); await W(4000);
  await p.evaluate(() => { setHour(10); CONSTRUIR.cambiar([['m|nave1', ['progresion:nave', 0, 10, 2, -600, 0, 0, 0, 0]]]); });
  await p.waitForFunction(() => window.NAVE?.todas().length);
  await p.evaluate(() => { const N = NAVE.todas()[0]; NAVE.subirse(N); CAM.fp = false; NAVE.cambiarModo(); N.y += 150; }); await W(3000);
  // el mouse de verdad, con el puntero tomado o arrastrando
  const mueve = (dx, dy) => p.evaluate(([dx, dy]) => new Promise(ok => { let i = 0; const f = () => { girar(dx / 30, dy / 30, 0.0024); ++i < 30 ? requestAnimationFrame(f) : ok(); }; f(); }), [dx, dy]);
  const est = async t => console.log(t.padEnd(26), await p.evaluate(() => { const N = NAVE.todas()[0], v = MOTOR.ojo; return JSON.stringify({ giro: +N.giro.toFixed(2), cab: +N.cab.toFixed(2), rollo: +N.rollo.toFixed(2), mira: [N.miraX, N.miraY].map(q => +q.toFixed(2)), aLaNave: +(v.F[0] * (N.x - v.eye[0] - JUG[0].WR.x) + v.F[1] * (N.y + 1 - v.eye[1]) + v.F[2] * (N.z - v.eye[2] - JUG[0].WR.z)).toFixed(1) }); }));
  await est('sin tocar'); await foto('0-atras');
  await mueve(650, 0); await W(300); await est('mouse a la derecha'); await foto('1-costado');
  await mueve(650, 100); await W(300); await est('más: de frente'); await foto('2-frente');
  await W(2000); await est('la dejo'); 
  await p.mouse.move(500, 200); await p.mouse.down({ button: 'right' }); await W(900); await est('clic derecho: vuelve'); await foto('3-vuelve');
  await mueve(500, 0); await est('y el mouse la dobla'); await foto('4-dobla'); await p.mouse.up({ button: 'right' }); await W(1500); await est('suelto');
  await mueve(400, 0); await W(200); await est('mouse otra vez');
  await p.mouse.down({ button: 'right' }); await p.mouse.up({ button: 'right' }); await W(1200); await est('un toque: se centra');
  // A y D solas doblan; con el clic derecho, ruedan
  const T = (c, on) => p.evaluate(([c, on]) => dispatchEvent(new KeyboardEvent(on ? 'keydown' : 'keyup', { code: c })), [c, on]);
  await est('antes de la D'); await T('KeyD', 1); await W(900); await est('D sola: dobla'); await foto('9-d-sola'); await T('KeyD', 0); await W(1200); await est('la suelto');
  await T('KeyA', 1); await W(900); await T('KeyA', 0); await W(1200); await est('A sola: para el otro');
  await p.mouse.down({ button: 'right' }); await T('KeyD', 1); await W(500); await est('D con clic: rueda'); await foto('10-d-clic'); await T('KeyD', 0); await p.mouse.up({ button: 'right' }); await W(5000); await est('se endereza');
  // de costado y de cabeza, la vista da la vuelta alrededor de la nave y no del piso
  await p.evaluate(() => { window.FIJA = null; MOTOR.cuando('paso', () => { if (FIJA) Object.assign(NAVE.todas()[0], FIJA); }, 98); FIJA = { rollo: 1.2, cab: -0.4 }; });
  await W(500); await foto('5-rolada'); await mueve(500, 0); await W(200); await foto('6-rolada-costado');
  await p.evaluate(() => { FIJA = { rollo: 0, cab: 0 }; const N = NAVE.todas()[0]; N.miraX = N.miraY = 0; CAM.fp = true; }); await W(1200); await mueve(400, 60); await W(200); await foto('7-cabina-costado'); await est('cabina');
  // aterrizando mirando de costado, la vista no salta
  await p.evaluate(() => { FIJA = null; CAM.fp = false; const N = NAVE.todas()[0], m = CONSTRUIR.muebles().find(m => m.clave === 'm|baul'); N.x = m.x - 12; N.z = m.z; N.y = AGUA.piso(N.x, N.z) + 8; N.miraX = 1; N.miraY = 0; NAVE.cambiarModo(); window.S_ = 0; let y = null; MOTOR.vista(c => { if (c.j !== JUG[0]) return; if (y !== null) S_ = Math.max(S_, Math.abs(wrap(c.yaw - y))); y = c.yaw; }, 99); });
  await W(6000); console.log('tocó tierra', await p.evaluate(() => [NAVE.todas()[0].vuela, 'salto más grande de la vista', +S_.toFixed(3)])); await foto('8-tierra');
  console.log('ERRORES', p.E.slice(0, 5)); await b.close(); process.exit();
})().catch(e => { console.log(e); process.exit(1); });
