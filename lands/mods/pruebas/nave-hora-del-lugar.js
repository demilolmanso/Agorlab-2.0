// del otro lado del planeta es de noche; dormir estacionado en la nave; la subida sin saltos. node nave-hora-del-lugar.js [cel]
const B = require('./base.js');
(async () => {
  const cel = process.argv[2] === 'cel';
  await B.server(cel ? 8296 : 8295);
  const b = await B.abrir(), p = await B.pagina(b, { port: cel ? 8296 : 8295, cel: cel ? { width: 844, height: 390 } : null }), W = ms => p.waitForTimeout(ms), foto = n => p.screenshot({ path: B.foto(`lugar-${cel ? 'cel-' : ''}${n}.png`) });
  await p.ir(); await p.boton('Nueva partida'); await W(800); await p.boton('Empezar'); await W(4000);
  await p.evaluate(() => { setHour(11); CONSTRUIR.cambiar([['m|nave1', ['progresion:nave', 0, 10, 2, -600, 0, 0, 0, 0]]]); });
  await p.waitForFunction(() => window.NAVE?.todas().length);
  const est = async t => console.log(t.padEnd(16), await p.evaluate(() => { const N = NAVE.todas()[0]; return JSON.stringify({ y: Math.round(N.y), reloj: document.getElementById('hv').textContent, casa: +HOUR.toFixed(2), sol: +SUN[1].toFixed(2), luna: +MOON[1].toFixed(2), x: Math.round(N.x), z: Math.round(N.z) }); }));
  await p.evaluate(() => { const N = NAVE.todas()[0]; NAVE.subirse(N); CAM.fp = false; }); await W(1500); await est('en casa'); await foto('casa');
  if (!cel) {
    // la misma mirada, subiendo: la trompa al horizonte y un poco para abajo
    await p.evaluate(() => { const N = NAVE.todas()[0]; NAVE.cambiarModo(); N.despega = 0; N.alas = 1; window.Y_ = 0; MOTOR.cuando('paso', () => { if (Y_) Object.assign(N, { y: Y_, giro: 1, cab: 0.5, rollo: 0, flota: true, vx: 0, vy: 0, vz: 0, gas: 0, x: 10, z: -600 }); }, 98); });
    for (const y of [1500, 2300, 3000, 4200, 5600, 6900, 7100, 10000]) { await p.evaluate(y => { Y_ = y; }, y); await W(700); await foto('sube-' + y); }
    await p.evaluate(() => { Y_ = 0; });
  }
  // la otra punta: el mismo momento, otra hora
  for (const [t, x] of [['un cuarto', 10240], ['media vuelta', 20000], ['tres cuartos', -10240]]) {
    await p.evaluate(x => { const N = NAVE.todas()[0]; Object.assign(N, { vuela: 1, flota: true, x, y: 300, z: -600, vx: 0, vy: 0, vz: 0, gas: 0, cab: 0.1, giro: 0, rollo: 0, alas: 1, despega: 0 }); }, x); await W(3500); await est(t); await foto(t.replace(' ', '-'));
  }
  // dormir estacionado, ahí donde es de noche
  await p.evaluate(() => { const N = NAVE.todas()[0]; let l = null; for (let x = -20000; x < 20000 && !l; x += 700) for (let z = -8000; z < 8000 && !l; z += 700) if (AGUA.costa(x, z) < -60 && AGUA.costa(x, z) > -200 && MUNDO.alturaSolEn(x, z) < -0.5) l = [x, z]; console.log(l); Object.assign(N, { x: l[0], z: l[1], y: AGUA.piso(...l) + 30, flota: true }); });
  await W(2500); await p.evaluate(() => { const N = NAVE.todas()[0]; N.y = AGUA.piso(N.x, N.z) + 12; N.flota = false; NAVE.cambiarModo(); }); await W(7000); await est('estacionada'); await foto('estacionada');
  await p.evaluate(() => { document.getElementById('prNoche').style.visibility = 'hidden'; CAM.fp = false; JUG[0].P.yaw += 2.2; JUG[0].P.pitch = -0.25; }); await W(500);
  if (cel) await p.evaluate(() => document.getElementById('btSueno').click()); else await p.evaluate(() => NAVE.dormir());
  await W(1100); await foto('acostado'); await W(4500); await est('despierta'); console.log('sigue arriba', await p.evaluate(() => [NAVE.pilotando(), document.body.classList.contains('duermeNave')]));
  console.log('guardado', await p.evaluate(() => { const k = Object.keys(localStorage).find(k => k.endsWith('progresion-mundo')), d = JSON.parse(localStorage[k]); return JSON.stringify({ dia: d.dia, hora: d.hora, va: d.va, base: d.base, nave: d.nave && [d.nave.x, d.nave.y, d.nave.vuela] }); }));
  await foto('mañana'); console.log('ERRORES', p.E.slice(0, 5)); await b.close(); process.exit();
})().catch(e => { console.log(e); process.exit(1); });
