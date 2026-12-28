// al que está tirado adelante la camioneta le pasa por arriba: lo corre un poco y no lo atraviesa; y en la luna el muñeco cae despacio. node nave-atropella.js
const B = require('./base.js');
(async () => {
  await B.server(8304);
  const b = await B.abrir(), p = await B.pagina(b, { port: 8304 }), W = ms => p.waitForTimeout(ms);
  await p.ir(); await p.boton('Nueva partida'); await W(800); await p.boton('Empezar'); await W(4000);
  await p.evaluate(() => { setHour(11); const m = CONSTRUIR.muebles().find(m => m.clave === 'm|baul'), [a, c] = AGUA.haciaElMar(m.x, m.z), x = m.x + a * 9 + c * 14, z = m.z + c * 9 - a * 14; CONSTRUIR.cambiar([['m|nave1', ['progresion:nave', 0, x, AGUA.piso(x, z), z, 0, 0, Math.round(Math.atan2(c, -a) * 1800 / Math.PI + 3600) % 3600, 0]]]); CAM.fp = false; });
  await p.waitForFunction(() => window.NAVE?.todas().length); await W(1000);
  await p.evaluate(() => { const N = NAVE.todas()[0]; window.V = 0; window.INI = [N.x, N.z, N.giro]; window.AD = -9;
    MOTOR.cuando('paso', dt => { N.va = N.giro; N.v = V; N.x += Math.sin(N.giro) * V * dt; N.z += Math.cos(N.giro) * V * dt; N.y = AGUA.piso(N.x, N.z); }, 17);
    MOTOR.cuando('paso', () => { const E = ESCALAR.flojo; if (!E) return; for (const q of E.p) { const l = qrot([-N.q[0], -N.q[1], -N.q[2], N.q[3]], q[0] - N.ve[0], q[1] - N.ve[1], q[2] - N.ve[2]); AD = Math.max(AD, Math.min(0.9 - Math.abs(l[0]), 2.12 - l[2], l[2] + 2, l[1] - 0.4, 1.1 - l[1])); } }, 99);
    window.CU = () => { const E = ESCALAR.flojo, l = E ? E.p[0] : [JUG[0].P.x + JUG[0].WR.x, 0, JUG[0].P.z + JUG[0].WR.z]; return +(Math.hypot(l[0] - INI[0], l[2] - INI[1])).toFixed(2); }; });
  await p.evaluate(() => MOTOR.cuando('paso', () => { NAVE.todas()[0].v = V; }, 18.3)); // sin nadie al volante, el juego la da por quieta
  for (const v of [3, 8, 16]) {
    await p.evaluate(() => { V = 0; AD = -9; const N = NAVE.todas()[0], j = JUG[0]; [N.x, N.z, N.giro] = INI; j.P.x = N.x + Math.sin(N.giro) * 4.5 - j.WR.x; j.P.z = N.z + Math.cos(N.giro) * 4.5 - j.WR.z; j.P.y = 0; });
    await W(500); await p.evaluate(() => { CONSTRUIR.apoyar(AGUA.piso(JUG[0].P.x + JUG[0].WR.x, JUG[0].P.z + JUG[0].WR.z)); JUG[0].P.y = 0.9; ESCALAR.soltar(); }); await W(500);
    const a = await p.evaluate(() => CU()); await p.evaluate(v => (V = v), v); await W(900); await p.screenshot({ path: B.foto(`atropella-${v}.png`) }); await W(300); await p.evaluate(() => (V = 0)); await W(900);
    console.log(v + ' m/s: el cuerpo pasó de', a, 'a', await p.evaluate(() => CU()), '| la trompa llegó a', await p.evaluate(() => { const N = NAVE.todas()[0]; return +(Math.hypot(N.x - INI[0], N.z - INI[1]) + 2.24).toFixed(2); }), '| lo más metido', await p.evaluate(() => +AD.toFixed(2)));
    await p.evaluate(() => { dispatchEvent(new KeyboardEvent('keydown', { code: 'Space' })); dispatchEvent(new KeyboardEvent('keyup', { code: 'Space' })); }); await p.waitForFunction(() => !ESCALAR.flojo); await W(1200);
  }
  await p.evaluate(() => { window.TT = 0; window.FL = 0; MOTOR.cuando('paso', dt => { TT += dt; if (ESCALAR.flojo && FL === null) FL = +TT.toFixed(2); if (Math.abs(V) > 0.1 && TT > 1.3) V = 0; const { P, WR } = JUG[0]; if (!window.NAN && ![P.x, P.y, P.z, P.g, P.vx, P.vy, P.vz, WR.x].every(q => q === undefined || Number.isFinite(q))) window.NAN = JSON.stringify([V, TT, P, WR]).slice(0, 700); }, 98); });
  // parado: despacio lo corre, rápido lo voltea y lo tira para adelante; de costado y marcha atrás también
  for (const [v, lado, atras] of [[2, 0, 0], [6, 0, 0], [15, 0.5, 0], [30, 0, 0], [-8, 0, 1]]) {
    await p.evaluate(([l, atras]) => { V = 0; AD = -9; const N = NAVE.todas()[0], j = JUG[0], s = Math.sin(INI[2]), c = Math.cos(INI[2]), d = atras ? -5 : 5; [N.x, N.z, N.giro] = INI; j.P.x = N.x + s * d + c * l - j.WR.x; j.P.z = N.z + c * d - s * l - j.WR.z; j.P.y = 0; j.P.yaw = 1; }, [lado, atras]);
    await W(700); const a = await p.evaluate(() => CU()); await p.evaluate(v => { V = v; window.TT = 0; window.FL = null; }, v); await W(700); await p.screenshot({ path: B.foto(`atropella-parado-${v}.png`) }); await W(3200);
    console.log(`parado, a ${v} m/s:`, await p.evaluate(() => FL === null ? 'no se cayó' : 'volteado a los ' + FL + ' s'), 'de', a, 'a', await p.evaluate(() => CU()), 'la camioneta', await p.evaluate(() => { const N = NAVE.todas()[0]; return +(Math.hypot(N.x - INI[0], N.z - INI[1])).toFixed(1); }), '| lo más metido', await p.evaluate(() => +AD.toFixed(2)));
    await p.evaluate(() => { dispatchEvent(new KeyboardEvent('keydown', { code: 'Space' })); dispatchEvent(new KeyboardEvent('keyup', { code: 'Space' })); }); await p.waitForFunction(() => !ESCALAR.flojo); await W(1200);
  }
  const cae = x => p.evaluate(x => new Promise(r => { const j = JUG[0]; if (x) { j.P.x = 204400 - j.WR.x; j.P.z = -120 - j.WR.z; } setTimeout(() => { CONSTRUIR.apoyar(AGUA.piso(j.P.x + j.WR.x, j.P.z + j.WR.z)); j.P.y = 0.3; ESCALAR.soltar(); for (const l of [ESCALAR.flojo.p, ESCALAR.flojo.a]) for (const q of l) q[1] += 3; let t = 0, y0 = null; MOTOR.cuando('paso', dt => { if (t < 0 || !ESCALAR.flojo) return; const y = ESCALAR.flojo.p[0][1]; y0 ??= y; t += dt; if (y < y0 - 2.5 || t > 6) { r(+t.toFixed(2)); t = -1; } }, 99); }, 1500); }), x);
  console.log('caer dos metros y medio: en la Tierra', await cae(0), 's'); await W(2500); await p.evaluate(() => dispatchEvent(new KeyboardEvent('keydown', { code: 'Space' }))); await W(1500); console.log('en la luna', await cae(1), 's');
  console.log('números rotos:', await p.evaluate(() => window.NAN || 'ninguno'));
  console.log(p.E, (await p.fallas()).filter(q => q[2] !== 'ok')); process.exit();
})().catch(e => { console.log(e); process.exit(1); });
