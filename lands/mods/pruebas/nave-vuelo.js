// el vuelo con palanca: el mouse dirige, la velocidad queda, no se clava en el piso, aterriza sola; y el que maneja no se sale. node nave-vuelo.js
const B = require('./base.js');
(async () => {
  await B.server(8281);
  const b = await B.abrir(), p = await B.pagina(b, { port: 8281 }), W = ms => p.waitForTimeout(ms), foto = n => p.screenshot({ path: B.foto(`vuelo-${n}.png`) });
  await p.ir(); await p.boton('Nueva partida'); await W(800); await p.boton('Empezar'); await W(4000);
  console.log('parado', await p.evaluate(() => [44, 45, 46].map(i => +JUG[0].AC.pose[i].toFixed(3))));
  await p.evaluate(() => { setHour(10); const m = CONSTRUIR.muebles().find(m => m.clave === 'm|baul'), [a, c] = AGUA.haciaElMar(m.x, m.z), x = m.x - a * 8 + c * 9, z = m.z - c * 8 - a * 9;
    CONSTRUIR.cambiar([['m|nave1', ['progresion:nave', 0, +x.toFixed(2), +AGUA.piso(x, z).toFixed(3), +z.toFixed(2), 0, 0, (Math.round(Math.atan2(-a, -c) * 1800 / Math.PI) + 3600) % 3600, 0]]]); });
  await p.waitForFunction(() => window.NAVE?.todas().length);
  const T = (c, on) => p.evaluate(([c, on]) => dispatchEvent(new KeyboardEvent(on ? 'keydown' : 'keyup', { code: c })), [c, on]);
  const est = async t => console.log(t.padEnd(12), await p.evaluate(() => { const N = NAVE.todas()[0]; return JSON.stringify({ y: +N.y.toFixed(1), alt: +(N.y - AGUA.piso(N.x, N.z)).toFixed(1), v: +Math.hypot(N.vx, N.vy, N.vz).toFixed(1), gas: +N.gas.toFixed(2), giro: +N.giro.toFixed(2), cab: +N.cab.toFixed(2), vue: +N.vuelco.toFixed(2), vuela: N.vuela, pose: [44, 45, 46].map(i => +JUG[0].AC.pose[i].toFixed(2)) }); }));
  // mover el mouse como una mano: dx, dy por segundo durante un rato
  // (con el clic derecho apretado, que es lo que la dirige)
  const mouse = (dx, dy, s) => p.evaluate(([dx, dy, s]) => new Promise(ok_ => { const clic = q => dispatchEvent(new MouseEvent(q, { button: 2 })), ok = () => (clic('mouseup'), ok_()); clic('mousedown'); const t0 = performance.now(); let u = t0; const f = () => { const t = performance.now(), d = (t - u) / 1000; u = t; girar(dx * d, dy * d, 0.0024); t - t0 < s * 1000 ? requestAnimationFrame(f) : ok(); }; f(); }), [dx, dy, s]);
  await p.evaluate(() => { const N = NAVE.todas()[0]; for (const j of [0]) { JUG[0].P.x = N.x - JUG[0].WR.x + 2; JUG[0].P.z = N.z - JUG[0].WR.z; } NAVE.subirse(NAVE.todas()[0]); CAM.fp = false; }); await W(1000);
  await foto('0-tierra'); await p.evaluate(() => { CAM.fp = true; }); await W(900); await foto('0-cabina'); await p.evaluate(() => { CAM.fp = false; }); await W(600);
  await p.evaluate(() => { window.MIN = 99; window.VOLO = 0; MOTOR.cuando('paso', () => { const N = NAVE.todas()[0]; if (N.vuela && !N.baja && N.despega <= 0) MIN = Math.min(MIN, N.y - AGUA.piso(N.x, N.z)); }, 99); });
  await p.evaluate(() => NAVE.cambiarModo()); await W(1400); await est('despega'); await W(2500); await est('sola'); await foto('1-recto');
  await T('KeyW', 1); await W(3000); await est('W'); await T('KeyW', 0); await W(2500); await est('suelta W');
  await T('KeyS', 1); await W(2500); await est('S'); await T('KeyS', 0);
  await mouse(600, 0, 1.2); await est('derecha'); await foto('2-derecha'); await W(1800); await est('suelta');
  await mouse(0, -400, 1); await est('arriba'); await foto('3-arriba'); await W(1500);
  const clic = q => p.evaluate(q => dispatchEvent(new MouseEvent(q, { button: 2 })), q); await clic('mousedown'); await T('KeyD', 1); await W(700); await est('rueda D'); await foto('4-rueda'); await W(900); await T('KeyD', 0); await clic('mouseup'); await est('suelta D'); await W(4000); await est('derecha sola');
  // una vuelta entera para arriba
  await p.evaluate(() => { NAVE.todas()[0].y += 200; window.C_ = []; MOTOR.cuando('paso', () => { const N = NAVE.todas()[0]; C_.push(+N.cab.toFixed(2)); }, 99); });
  await mouse(0, -700, 6); await est('vuelta'); console.log('trompa entre', await p.evaluate(() => [Math.min(...C_), Math.max(...C_)]));
  await W(3000); await est('despues'); await mouse(0, 500, 1.3); await W(7000); await est('contra el piso'); console.log('lo más bajo', await p.evaluate(() => MIN));
  await p.evaluate(() => { MOTOR.vista(c => { if (window.L !== undefined) { const N = NAVE.todas()[0]; c.yaw = Math.PI - N.giro + L; c.pitch = -0.2; c.alabeo = 0; c.lejos = 0; const e = [N.x, N.y + 1.1, N.z], F = [Math.sin(c.yaw) * .98, -.2, -Math.cos(c.yaw) * .98], P = JUG[0].P, A = JUG[0].AC, W = JUG[0].WR, o = [P.x, P.y + P.g + 1.65 + A.eb + (A.ey - A.eb) * .45, P.z]; c.mover = [e[0] - W.x, e[1], e[2] - W.z].map((v, i) => v - F[i] * 3.6 - o[i]); } }, 99); NAVE.todas()[0].y += 60; });
  let n = 0;
  for (const L of [1.6, -1.6, 2.6]) { await p.evaluate(L => { window.L = L; }, L); await mouse(700, -250, 1.1); await foto('5-cuerpo' + n++); await mouse(-700, 250, 1.1); await foto('5-cuerpo' + n++); }
  await p.evaluate(() => { window.L = undefined; CAM.fp = true; }); await W(1500); await mouse(-600, 0, 1); await foto('6-cabina');
  await p.evaluate(() => { CAM.fp = false; const N = NAVE.todas()[0], m = CONSTRUIR.muebles().find(m => m.clave === 'm|baul'); N.x = m.x; N.z = m.z; N.y = AGUA.piso(m.x, m.z) + 50; }); await W(400);
  await T('KeyE', 1); await T('KeyE', 0); for (let i = 0; i < 4; i++) { await W(2000); await est('aterriza'); } await foto('7-tierra');
  await T('KeyE', 1); await T('KeyE', 0); await W(1200); console.log('a pie', await p.evaluate(() => [!NAVE.pilotando(), JUG[0].P.y])); await foto('8-pie');
  // aterrizar en cualquier lado, y bajarse rodando
  console.log('lugares', await p.evaluate(async () => { const N = NAVE.todas()[0], x = N.x, z = N.z; let si = 0, no = []; NAVE.subirse(N); for (let i = 0; i < 40; i++) { const a = i * 2.4, r = 40 + i * 14; N.vuela = 1; N.baja = false; N.x = x + Math.cos(a) * r; N.z = z + Math.sin(a) * r; if (AGUA.costa(N.x, N.z) > 0) continue; N.y = AGUA.piso(N.x, N.z) + 30; NAVE.cambiarModo(); N.baja ? si++ : no.push([N.x | 0, N.z | 0, AGUA.piso(N.x, N.z) | 0]); await new Promise(f => setTimeout(f, 60)); } N.x = x; N.z = z; N.y = AGUA.piso(x, z); N.vuela = 0; N.baja = false; return JSON.stringify([si, no]); }));
  await W(800); await T('KeyW', 1); await W(2500); await T('KeyW', 0); await est('rodando'); await T('KeyE', 1); await T('KeyE', 0); await W(2500); console.log('bajó', await p.evaluate(() => !NAVE.pilotando()));
  console.log('ERRORES', p.E.slice(0, 6)); await b.close(); process.exit();
})().catch(e => { console.log(e); process.exit(1); });
