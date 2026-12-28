// la camioneta es maciza: el cuerpo flojo la choca, se sube saltando, se camina arriba, y lleva al que va parado. node nave-maciza.js
const B = require('./base.js');
(async () => {
  await B.server(8301);
  const b = await B.abrir(), p = await B.pagina(b, { port: 8301 }), W = ms => p.waitForTimeout(ms), foto = n => p.screenshot({ path: B.foto(`maciza-${n}.png`) });
  const T = (c, on) => p.evaluate(([c, on]) => dispatchEvent(new KeyboardEvent(on ? 'keydown' : 'keyup', { code: c })), [c, on]);
  await p.ir(); await p.boton('Nueva partida'); await W(800); await p.boton('Empezar'); await W(4000);
  await p.evaluate(() => { setHour(11); const m = CONSTRUIR.muebles().find(m => m.clave === 'm|baul'), [a, c] = AGUA.haciaElMar(m.x, m.z), x = m.x + a * 9 + c * 14, z = m.z + c * 9 - a * 14; CONSTRUIR.cambiar([['m|nave1', ['progresion:nave', 0, x, AGUA.piso(x, z), z, 0, 0, 0, 0]]]); CAM.fp = false; });
  await p.waitForFunction(() => window.NAVE?.todas().length); await W(1200);
  await p.evaluate(() => {
    const N = NAVE.todas()[0], j = JUG[0];
    // en las medidas de la nave: x al costado, y desde el piso, z para adelante
    window.L_ = (x, y, z) => { const q = qrot([-N.q[0], -N.q[1], -N.q[2], N.q[3]], x - N.ve[0], y - N.ve[1], z - N.ve[2]); return q.map(v => +v.toFixed(2)); };
    window.YO_ = () => L_(j.P.x + j.WR.x, j.P.y + j.P.g, j.P.z + j.WR.z);
    window.PON = (x, z, mx, mz) => { const [a, , c] = qrot(N.q, x, 0, z), [u, , w] = qrot(N.q, mx, 0, mz); j.P.x = N.x + a - j.WR.x; j.P.z = N.z + c - j.WR.z; j.P.y = j.P.vy = 0; j.P.yaw = Math.atan2(u, -w); j.P.pitch = -0.15; CONSTRUIR.apoyar(CONSTRUIR.suelo(N.x + a, N.z + c, N.y + 1)); };
    // qué tan adentro de la carrocería está el punto más metido del cuerpo
    window.METIDO = -9; window.MIRA = false;
    MOTOR.cuando('paso', () => { const E = ESCALAR.flojo; if (!E || !MIRA) return; for (const q of E.p) { const [x, y, z] = L_(...q), d = Math.min(0.9 - Math.abs(x), 2.12 - z, z + 2, y - 0.4, (z > 0.8 ? 1.26 - (z - .8) * .115 : 1.26) - y); METIDO = Math.max(METIDO, d); } }, 99);
  });
  const medio = () => p.evaluate(() => { const E = ESCALAR.flojo; return E ? L_(...[0, 1, 2].map(k => (E.p[0][k] + E.p[1][k]) / 2)) : 'parado'; });
  // tirarse: corriendo, y en el aire se suelta con esa velocidad
  const tirarse = async (n, x, z, mx, mz, v, alto) => {
    await p.evaluate(([x, z, mx, mz]) => { PON(x, z, mx, mz); METIDO = -9; MIRA = true; }, [x, z, mx, mz]); await W(500);
    await p.evaluate(([mx, mz, v, alto]) => { const N = NAVE.todas()[0], j = JUG[0], [u, , w] = qrot(N.q, mx, 0, mz); j.P.y = alto; Object.assign(j.P, { vx: u * v, vy: 1.5, vz: w * v }); ESCALAR.soltar(); if (alto > 2) { const E = ESCALAR.flojo, c = [0, 1, 2].map(k => E.p[0][k]), m = [N.x, N.y + alto, N.z]; for (const l of [E.p, E.a]) for (const q of l) for (let k = 0; k < 3; k++) q[k] += m[k] - c[k]; } }, [mx, mz, v, alto]);
    const r = []; for (let i = 0; i < 7; i++) { await W(i < 4 ? 180 : 600); r.push(await medio()); if (i === 2) await foto(n + '-choca'); } await foto(n + '-queda');
    console.log(n.padEnd(10), JSON.stringify(r), 'lo más metido', await p.evaluate(() => +METIDO.toFixed(2)));
    await T('Space', 1); await T('Space', 0); await W(900); console.log('  se para en', await p.evaluate(() => YO_()));
  };
  await tirarse('costado', 3.2, 0, -1, 0, 8, 0.4); await tirarse('capo', 0, 5, 0, -1, 9, 0.9); await tirarse('arriba', 3, 0, 0, 1, 0.3, 3.4);
  // caminando no se la atraviesa
  await p.evaluate(() => { MIRA = false; PON(3, 0, -1, 0); }); await W(400); await T('KeyW', 1); await W(1500); console.log('caminando contra el costado', await p.evaluate(() => YO_()));
  // saltando, al capó, y de ahí al techo
  await p.evaluate(() => { window.TRAZA = []; MOTOR.cuando('paso', () => { TRAZA.push(YO_().concat(+JUG[0].P.y.toFixed(2), +JUG[0].P.g.toFixed(2), +(CONSTRUIR.pisos.reduce((a, f) => Math.max(a, f(JUG[0].P.x + JUG[0].WR.x, JUG[0].P.z + JUG[0].WR.z, JUG[0].P.y + JUG[0].P.g) ?? -9), -9)).toFixed(2))); }, 99); });
  await T('KeyW', 0); await p.evaluate(() => PON(0, 3.6, 0, -1)); await W(500); await T('KeyW', 1); await W(150); await T('Space', 1); await T('Space', 0); await W(650); await T('KeyW', 0); await W(500); console.log('al capó', await p.evaluate(() => YO_()), 'salto', await p.evaluate(() => JSON.stringify(TRAZA.filter(q => q[1] > 0.02 || q[3] > 0.02).slice(0, 60)))); await foto('en-el-capo');
  await T('KeyW', 1); await W(60); await T('Space', 1); await T('Space', 0); await W(700); await T('KeyW', 0); await W(500); console.log('al techo', await p.evaluate(() => YO_())); await foto('en-el-techo');
  const pasea = async (t, k, ms) => { await T(k, 1); await W(ms); await T(k, 0); await W(400); console.log(t, await p.evaluate(() => YO_())); };
  await pasea('camino por el techo', 'KeyW', 250); await pasea('de costado', 'KeyD', 120);
  // la camioneta anda sola (como si la llevara otro) y lo lleva; después vuela
  await p.evaluate(() => { const N = NAVE.todas()[0]; window.ANDA = 1; MOTOR.cuando('paso', dt => { if (!ANDA) return; N.va = N.giro += ANDA === 1 ? 0.35 * dt : 0.2 * dt; const v = ANDA === 1 ? 8 : 25; N.x += Math.sin(N.giro) * v * dt; N.z += Math.cos(N.giro) * v * dt; if (ANDA === 2) N.y = Math.min(AGUA.piso(N.x, N.z) + 40, N.y + 9 * dt); N.vuela = 0; }, 18.15); });
  await W(2500); console.log('andando', await p.evaluate(() => YO_())); await foto('andando');
  console.log('ERRORES', p.E.slice(0, 5)); await b.close(); process.exit();
})().catch(e => { console.log(e); process.exit(1); });
