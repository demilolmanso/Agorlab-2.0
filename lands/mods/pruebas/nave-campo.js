// la nave en campo abierto: velocidad, doblar, derrapar, y fotos de costado volando. node nave-campo.js [cel]
const B = require('./base.js');
(async () => {
  const cel = process.argv[2] === 'cel' ? { width: 844, height: 390 } : null;
  await B.server(8152);
  const b = await B.abrir(), p = await B.pagina(b, { cel, port: 8152 });
  const foto = n => p.screenshot({ path: B.foto(`campo-${cel ? 'cel-' : ''}${n}.png`) });
  await p.ir(); await p.boton('Nueva partida'); await p.waitForTimeout(800); await p.boton('Empezar'); await p.waitForTimeout(4000);
  const T = (c, on) => p.evaluate(([c, on]) => dispatchEvent(new KeyboardEvent(on ? 'keydown' : 'keyup', { code: c })), [c, on]);
  const est = () => p.evaluate(() => { const N = NAVE.todas()[0]; return JSON.stringify([N.x, N.y, N.z, N.v, N.giro, N.patina, N.cab, N.vuelco, N.alas].map(q => +q.toFixed(2))); });
  // a lo largo de la playa, sobre la arena alta
  console.log(await p.evaluate(() => {
    setHour(10); const m = CONSTRUIR.muebles().find(m => m.clave === 'm|baul'), [a, c] = AGUA.haciaElMar(m.x, m.z);
    let mejor = null;
    for (let s = -300; s <= 300; s += 10) for (const d of [10, 16, 22, 28]) { const x = m.x - a * d + c * s, z = m.z - c * d - a * s; let n = 0; for (let i = 0; i < 90; i += 3) { const X = x + c * i, Z = z - a * i; n += BOSQUE_CHOCA(X, Z, AGUA.piso(X, Z), 1.2) > 0 || AGUA.costa(X, Z) > -6 ? 1 : 0; } if (!mejor || n < mejor[0]) mejor = [n, x, z]; }
    const [n, x, z] = mejor, g = Math.atan2(c, -a);
    CONSTRUIR.cambiar([['m|nave1', ['progresion:nave', 0, +x.toFixed(2), +AGUA.piso(x, z).toFixed(3), +z.toFixed(2), 0, 0, (Math.round(g * 1800 / Math.PI) + 3600) % 3600, 0]]]);
    return [n, x, z, g];
  }));
  await p.waitForTimeout(1500);
  await p.waitForFunction(() => NAVE.todas().length, null, { timeout: 60000 });
  await p.evaluate(() => { NAVE.subirse(NAVE.todas()[0]); CAM.fp = false; window.R = []; MOTOR.cuando('paso', () => { const N = NAVE.todas()[0]; R.push([N.v, N.patina, N.clava]); }, 99); });
  await p.waitForTimeout(800);
  await T('KeyW', 1); await p.waitForTimeout(6000); console.log('W', await est()); await foto('1');
  await T('KeyA', 1); await p.waitForTimeout(900); console.log('WA', await est()); await foto('2'); await T('Space', 1); await p.waitForTimeout(900); console.log('mano', await est()); await foto('3');
  await T('Space', 0); await T('KeyA', 0); await T('KeyW', 0);
  console.log('max v, patina', await p.evaluate(() => [Math.max(...R.map(q => q[0])), Math.max(...R.map(q => q[1])), R.length]));
  await T('KeyS', 1); await p.waitForTimeout(2500); await T('KeyS', 0);
  if (cel) { console.log('boton', await p.evaluate(() => { const q = document.getElementById('btNave'), r = q.getBoundingClientRect(); return [getComputedStyle(q).display, r.x, r.y, r.width, r.height]; })); await foto('boton'); }
  await p.evaluate(() => NAVE.cambiarModo()); await p.waitForTimeout(450); await foto('4-a'); await p.waitForTimeout(2500);
  // de costado
  await p.evaluate(() => { MOTOR.vista(c => { if (window.L) { c.yaw += L; c.pitch = window.PI_ ?? -0.15; c.lejos = 6; } }); window.L = 2.3; });
  await p.waitForTimeout(700); await foto('4-costado'); await p.evaluate(() => { window.PI_ = 0.12; window.L = 0.7; }); await p.waitForTimeout(700); await foto('5-abajo');
  await p.evaluate(() => { NAVE.pilotando() ? (NAVE.todas()[0].cab = -(0.45)) : (JUG[0].P.pitch = 0.45); window.PI_ = 0; window.L = 1.5; }); await T('KeyW', 1); await T('ShiftLeft', 1); await p.waitForTimeout(3000); await foto('6-empuja'); console.log('vuela', await est());
  console.log('ERRORES', p.E.slice(0, 5)); await b.close(); process.exit();
})().catch(e => { console.log(e); process.exit(1); });
