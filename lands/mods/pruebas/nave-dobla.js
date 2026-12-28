// cuánto dobla la camioneta volando, en grados por segundo: despacio, a fondo, con turbo y con el mouse. node nave-dobla.js
const fs = require('fs'), r0 = fs.readFileSync;
if (process.env.VIEJO) fs.readFileSync = (f, ...a) => r0(/progresion\.landsmod$/.test(String(f)) ? process.env.VIEJO : f, ...a);
const B = require('./base.js');
(async () => {
  await B.server(8283);
  const b = await B.abrir(), p = await B.pagina(b, { port: 8283 }), W = ms => p.waitForTimeout(ms);
  await p.ir(); await p.boton('Nueva partida'); await W(800); await p.boton('Empezar'); await W(4000);
  await p.evaluate(() => { setHour(10); const m = CONSTRUIR.muebles().find(m => m.clave === 'm|baul'), [a, c] = AGUA.haciaElMar(m.x, m.z), x = m.x - a * 8 + c * 9, z = m.z - c * 8 - a * 9;
    CONSTRUIR.cambiar([['m|nave1', ['progresion:nave', 0, +x.toFixed(2), +AGUA.piso(x, z).toFixed(3), +z.toFixed(2), 0, 0, 0, 0]]]); });
  await p.waitForFunction(() => window.NAVE?.todas().length);
  const T = (c, on) => p.evaluate(([c, on]) => dispatchEvent(new KeyboardEvent(on ? 'keydown' : 'keyup', { code: c })), [c, on]);
  await p.evaluate(() => { const N = NAVE.todas()[0]; JUG[0].P.x = N.x - JUG[0].WR.x + 2; JUG[0].P.z = N.z - JUG[0].WR.z; NAVE.subirse(N); CAM.fp = false; }); await W(800);
  await p.evaluate(() => NAVE.cambiarModo()); await W(1500); await p.evaluate(() => { NAVE.todas()[0].y += 400;
    window.ACU = 0; window.TT = 0; let g0 = null; window.LAD = 0; window.RAP = null;
    MOTOR.cuando('paso', dt => { const N = NAVE.todas()[0]; if (RAP !== null) N.mando = RAP; if (g0 !== null) { ACU += Math.atan2(Math.sin(N.giro - g0), Math.cos(N.giro - g0)); TT += dt; } LAD = Math.max(LAD, Math.abs(N.vuelco)); g0 = N.giro; }, 99); });
  const mide = async (t, mando, teclas, raton) => {
    await p.evaluate(m => { window.RAP = m; }, mando); for (const k of teclas.filter(k => k !== 'KeyD')) await T(k, 1); await W(2500);
    if (raton) await p.evaluate(() => { dispatchEvent(new MouseEvent('mousedown', { button: 2 })); window.RT = setInterval(() => girar(25, 0, 0.0024), 16); }); else await T('KeyD', 1);
    await W(900); await p.evaluate(() => { ACU = TT = LAD = 0; }); await W(1500);
    const [g, l, y, v] = await p.evaluate(() => { const N = NAVE.todas()[0]; return [ACU / TT * 57.3, LAD * 57.3, N.y, Math.hypot(N.vx, N.vy, N.vz)]; });
    if (t === 'a fondo') await p.screenshot({ path: B.foto('nave-dobla.png') });
    for (const k of teclas) await T(k, 0); await T('KeyD', 0); if (raton) await p.evaluate(() => { clearInterval(RT); dispatchEvent(new MouseEvent('mouseup', { button: 2 })); });
    await W(700); const queda = await p.evaluate(() => NAVE.todas()[0].gira * 57.3);
    console.log(t.padEnd(12), 'dobla', Math.abs(g).toFixed(0) + '°/s', '· media vuelta en', (180 / Math.abs(g)).toFixed(1) + ' s', '· se acuesta', l.toFixed(0) + '°', '· va a', v.toFixed(0), '· soltada', queda.toFixed(1), '· altura', y.toFixed(0));
  };
  await mide('despacio', 0.15, []); await mide('a fondo', 1, []); await mide('turbo', 1, ['ShiftLeft']); await mide('mouse', 1, [], true);
  console.log('ERRORES', p.E.slice(0, 4)); process.exit();
})().catch(e => { console.log(e); process.exit(1); });
