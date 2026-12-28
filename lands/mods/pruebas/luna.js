// ir a la luna, bajar, manejar, caminar con gravedad baja, construir, dormir, volver a entrar y despegar. node luna.js
const B = require('./base.js');
(async () => {
  await B.server(8295);
  const b = await B.abrir(), p = await B.pagina(b, { port: 8295 }), W = ms => p.waitForTimeout(ms), foto = n => p.screenshot({ path: B.foto(`luna-${n}.png`) });
  await p.ir(); await p.boton('Nueva partida'); await W(800); await p.boton('Empezar'); await W(4000);
  const T = (c, on) => p.evaluate(([c, on]) => dispatchEvent(new KeyboardEvent(on ? 'keydown' : 'keyup', { code: c })), [c, on]);
  await p.evaluate(() => { setHour(10); const x = 46, z = -632;
    CONSTRUIR.cambiar([['m|nave1', ['progresion:nave', 0, x, +AGUA.piso(x, z).toFixed(3), z, 0, 0, 0, 0]]]); });
  await p.waitForFunction(() => window.NAVE?.todas().length);
  await p.evaluate(() => { const N = NAVE.todas()[0]; JUG[0].P.x = N.x - JUG[0].WR.x + 2; JUG[0].P.z = N.z - JUG[0].WR.z; NAVE.subirse(N); CAM.fp = false;
    window.VA = null;
    MOTOR.cuando('paso', () => { const N = NAVE.todas()[0]; if (!VA || !N.vuela) return; const c = MUNDO.cuerpos(), d = VA === 'arriba' ? [0, 1, 0] : VA === 'abajo' ? [0, -1, 0] : c.haciaLuna;
      N.giro = Math.atan2(d[0], d[2]); N.cab = -Math.asin(Math.max(-.999, Math.min(.999, d[1]))); N.rollo = 0; }, 98);
    window.EST = () => { const N = NAVE.todas()[0], j = JUG[0]; return JSON.stringify({ x: Math.round(N.x), y: +N.y.toFixed(1), z: Math.round(N.z), v: Math.round(N.vuela ? Math.hypot(N.vx, N.vy, N.vz) : N.v), vuela: N.vuela, yo: [j.P.x + j.WR.x, j.P.y + j.P.g, j.P.z + j.WR.z].map(v => +v.toFixed(1)), sol: +SUN[1].toFixed(2), noche: +NIGHT.toFixed(2) }); };
  }); await W(800);
  const est = async t => console.log(t.padEnd(14), await p.evaluate(() => EST()));
  await p.evaluate(() => { const N = NAVE.todas()[0]; NAVE.cambiarModo(); VA = 'arriba'; N.y = 30000; }); await W(500);
  await p.evaluate(() => { VA = 'luna'; }); await T('KeyW', 1); await T('ShiftLeft', 1);
  let antes = 0;
  for (let i = 0; i < 200; i++) { await W(300); const q = await p.evaluate(() => [NAVE.todas()[0].x > 1e5, (Math.hypot(...(MUNDO.cuerpos()?.uLuna || [0, 0, 0]).slice(0, 3)) - 1) * 2100]); if (q[0]) break; if (q[1] < 2500 && antes++ === 0) { await est('cerca'); await foto('0-cerca'); } if (q[1] < 1600) { await T('ShiftLeft', 0); await foto('1-antes'); } }
  await foto('2-llega'); await est('llega');
  await p.evaluate(() => { VA = 'abajo'; }); await T('KeyW', 0); await T('ShiftLeft', 0);
  for (let i = 0; i < 60; i++) { await W(300); if (await p.evaluate(() => NAVE.todas()[0].y < 350)) break; }
  await foto('3-bajando'); await est('bajando');
  for (let i = 0; i < 60; i++) { await W(300); if (await p.evaluate(() => NAVE.todas()[0].y < 110)) break; }
  await p.evaluate(() => { VA = null; const N = NAVE.todas()[0]; N.cab = 0; N.mando = 0; N.gas = 0; if (N.vuela && !N.baja) NAVE.cambiarModo(); }); await foto('4-aterriza');
  for (let i = 0; i < 60; i++) { await W(400); if (await p.evaluate(() => !NAVE.todas()[0].vuela)) break; if (i === 15) await p.evaluate(() => { const N = NAVE.todas()[0]; if (N.vuela && !N.baja) NAVE.cambiarModo(); }); }
  await W(1500); await est('en tierra'); await foto('5-parada');
  await T('KeyW', 1); await W(4000); await foto('6-maneja'); await est('maneja'); await T('KeyW', 0); await T('Space', 1); await W(2500); await T('Space', 0);
  await p.evaluate(() => { NAVE.todas()[0].v = 0; NAVE.bajarse(); }); await W(2000); await est('a pie'); await foto('7-a-pie');
  // el salto: cuánto sube y cuánto dura
  console.log('salto', await p.evaluate(() => new Promise(r => { const j = JUG[0]; let m = 0, t0 = 0, t = 0, n = 0; j.P.jq = true; MOTOR.cuando('paso', dt => { if (n < 0) return; t += dt; m = Math.max(m, j.P.y); if (j.P.y > 0.05) t0 += dt; if ((t0 > 0.1 && j.P.y < 0.02) || t > 9) { n = -1; r([+m.toFixed(2) + ' m', +t0.toFixed(2) + ' s']); } }, 61); })));
  await T('KeyW', 1); await W(2500); await T('KeyW', 0); await W(500); await foto('8-pisadas');
  // construir
  console.log('construir', await p.evaluate(() => { CONSTRUIR.caja = null; const j = JUG[0], X = Math.round(j.P.x + j.WR.x) + 6, Z = Math.round(j.P.z + j.WR.z) + 4, n = Math.round((j.P.g || 0) / 3), o = [], c = ['entera', 'liso', '#e8dcc0', 'liso', '#e8dcc0'];
    for (let i = 0; i < 6; i++) for (let k = 0; k < 5; k++) o.push([['s', n, X + i, Z + k].join('|'), ['espiga', '#8a6a48']]);
    for (let i = 0; i < 6; i++) for (const z of [Z, Z + 5]) o.push([['p', n, X + i, z, 0].join('|'), c]);
    for (let k = 0; k < 5; k++) for (const x of [X, X + 6]) o.push([['p', n, x, Z + k, 1].join('|'), c]);
    o.push([['a', n, X + 2, Z, 0].join('|'), ['simple', '#3a6a4a', 0]], [['t', n, X, Z, X + 6, Z + 5].join('|'), ['aguas2', 'tejas', '#a04a30', 0, 0.6]], ['m|lulampa1', ['lamparapie', n, X + 5, n * 3 + 0.06, Z + 4, 0, 0, 1, 0]]);
    window.LUCASA = [X, Z]; return [CONSTRUIR.cambiar(o, true), n]; }));
  await W(5000); await foto('9-casa');
  await p.evaluate(() => { const j = JUG[0]; j.P.x = LUCASA[0] + 2.5 - j.WR.x; j.P.z = LUCASA[1] + 1.5 - j.WR.z; j.P.yaw = 2.6; }); await W(2500); await foto('10-adentro'); await est('adentro');
  console.log('cuarto', await p.evaluate(() => { const j = JUG[0]; return CONSTRUIR.cuarto(j.P.x + j.WR.x, j.P.z + j.WR.z, j.P.g + 0.1); }));
  // mirar el planeta
  await p.evaluate(() => { const j = JUG[0], d = MOON; j.P.x = LUCASA[0] - 6 - j.WR.x; j.P.yaw = Math.atan2(d[0], -d[2]); j.P.pitch = Math.asin(d[1]); }); await W(1500); await foto('11-planeta');
  await p.evaluate(() => { const j = JUG[0]; j.P.x = 204800 + 6143 - j.WR.x; j.P.yaw = Math.PI / 2; j.P.pitch = 0; }); await T('KeyW', 1); await T('ShiftLeft', 1); await W(3000); await T('KeyW', 0); await T('ShiftLeft', 0); await est('dio la vuelta'); await W(2500); await foto('12-lado-oscuro');
  // despegar
  await p.evaluate(() => { const N = NAVE.todas()[0], j = JUG[0]; j.P.x = N.x + 2 - j.WR.x; j.P.z = N.z - j.WR.z; NAVE.subirse(N); }); await W(600);
  await p.evaluate(() => { NAVE.cambiarModo(); VA = 'arriba'; }); await T('KeyW', 1); await T('ShiftLeft', 1);
  for (let i = 0; i < 80; i++) { await W(300); if (await p.evaluate(() => NAVE.todas()[0].y > 840)) break; }
  await foto('13-sube'); for (let i = 0; i < 80; i++) { await W(200); if (await p.evaluate(() => NAVE.todas()[0].x < 1e5)) break; } await foto('14-afuera'); await est('afuera');
  console.log('ERRORES', p.E.slice(0, 6), (await p.fallas()).filter(q => q[2] !== 'ok')); await b.close(); process.exit();
})().catch(e => { console.log(e); process.exit(1); });
