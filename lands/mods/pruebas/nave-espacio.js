// el espacio de verdad: salir derecho, ir a la luna y al sol, volver, el sol según el lugar, y dormir en órbita y despertar ahí al recargar. node nave-espacio.js
const B = require('./base.js');
(async () => {
  await B.server(8291);
  const b = await B.abrir(), p = await B.pagina(b, { port: 8291 }), W = ms => p.waitForTimeout(ms), foto = n => p.screenshot({ path: B.foto(`espacio-${n}.png`) });
  await p.ir(); await p.boton('Nueva partida'); await W(800); await p.boton('Empezar'); await W(4000);
  const T = (c, on) => p.evaluate(([c, on]) => dispatchEvent(new KeyboardEvent(on ? 'keydown' : 'keyup', { code: c })), [c, on]);
  // en el campamento el sol es el de siempre
  console.log('campamento', await p.evaluate(() => [6, 12, 18, 0].map(h => { setHour(h); const s = solDe(h); return document.getElementById('hv').textContent + ' ' + Math.hypot(...s.map((v, i) => v - SUN[i])).toFixed(3); }).join(' | ')));
  await p.evaluate(() => { setHour(10); const m = CONSTRUIR.muebles().find(m => m.clave === 'm|baul'), [a, c] = AGUA.haciaElMar(m.x, m.z), x = m.x - a * 8 + c * 9, z = m.z - c * 8 - a * 9;
    CONSTRUIR.cambiar([['m|nave1', ['progresion:nave', 0, +x.toFixed(2), +AGUA.piso(x, z).toFixed(3), +z.toFixed(2), 0, 0, 0, 0]]]); });
  await p.waitForFunction(() => window.NAVE?.todas().length);
  await p.evaluate(() => { const N = NAVE.todas()[0]; JUG[0].P.x = N.x - JUG[0].WR.x + 2; JUG[0].P.z = N.z - JUG[0].WR.z; NAVE.subirse(N); CAM.fp = false; }); await W(800);
  // piloto automático: apunta la trompa a un astro (o al planeta, o derecho para arriba) y mide
  await p.evaluate(() => {
    window.VA = null;
    MOTOR.cuando('paso', () => { const N = NAVE.todas()[0]; if (!VA || !N.vuela) return; const c = MUNDO.cuerpos(), d = VA === 'arriba' ? [0, 1, 0] : VA === 'planeta' ? [0, -1, 0] : VA === 'sol' ? c.haciaSol : c.haciaLuna;
      N.giro = Math.atan2(d[0], d[2]); N.cab = -Math.asin(Math.max(-.999, Math.min(.999, d[1]))); N.rollo = 0; }, 98);
    window.EST = () => { const N = NAVE.todas()[0], c = MUNDO.cuerpos(); return JSON.stringify({ alto: Math.round(N.y), motor: Math.round(JUG[0].P.y), v: Math.round(Math.hypot(N.vx, N.vy, N.vz)), luna: c && Math.round((Math.hypot(...c.uLuna.slice(0, 3)) - 1) * 2100), sol: c && Math.round((Math.hypot(...c.uSol.slice(0, 3)) - 1) * 24000), hora: document.getElementById('hv').textContent, x: Math.round(N.x), z: Math.round(N.z) }); };
  });
  const est = async t => console.log(t.padEnd(14), await p.evaluate(() => EST()));
  await p.evaluate(() => { const N = NAVE.todas()[0]; NAVE.cambiarModo(); VA = 'arriba'; N.y += 300; });
  await T('ShiftLeft', 1); await T('KeyW', 1); await W(9000); await est('subiendo'); await foto('0-subiendo');
  await T('Space', 1);
  for (let i = 0; i < 60; i++) { await W(500); if (await p.evaluate(() => NAVE.todas()[0].y > 9000)) break; }
  await est('afuera'); await p.evaluate(() => { VA = null; }); await foto('1-afuera');
  await p.evaluate(() => { VA = 'planeta'; NAVE.todas()[0].y = 24000; }); await W(400); await foto('1-planeta'); await p.evaluate(() => { VA = 'luna'; });
  await W(2500); await foto('2-hacia-la-luna'); await est('hacia la luna');
  for (let i = 0; i < 80; i++) { await W(500); if (await p.evaluate(() => (Math.hypot(...MUNDO.cuerpos().uLuna.slice(0, 3)) - 1) * 2100 < 2500)) break; }
  await est('cerca'); await foto('3-luna'); await T('Space', 0); await W(6000); await est('encima'); await foto('4-luna-encima');
  // soltando el piloto, no la atraviesa, y mirando para atrás está el planeta
  await p.evaluate(() => { VA = null; }); await W(2500); await est('le pasa'); await foto('5-luna-al-lado');
  await p.evaluate(() => { VA = 'planeta'; }); await W(2500); await foto('6-planeta-desde-la-luna'); await W(3500); await foto('6-b');
  // del lado del día, así el planeta no queda en el medio
  await p.evaluate(() => { const N = NAVE.todas()[0]; let m = -9; for (let i = 0; i < 20; i++) for (let k = 0; k < 9; k++) { const x = i * 2048, z = (k - 4) * 1024, a = MUNDO.alturaSolEn(x, z); if (a > m) [m, N.x, N.z] = [a, x, z]; } N.y = 30000; VA = 'sol'; }); await T('Space', 1);
  for (let i = 0; i < 120; i++) { await W(500); if (await p.evaluate(() => (Math.hypot(...MUNDO.cuerpos().uSol.slice(0, 3)) - 1) * 24000 < 60000)) break; }
  await est('al sol'); await foto('7-sol'); await W(12000); await est('junto al sol'); await foto('8-sol-cerca');
  await p.evaluate(() => { VA = 'planeta'; });
  for (let i = 0; i < 120; i++) { await W(500); if (await p.evaluate(() => NAVE.todas()[0].y < 15000)) break; }
  await est('volviendo'); await foto('9-volviendo');
  await T('Space', 0); await T('ShiftLeft', 0); await T('KeyW', 0); await p.evaluate(() => { VA = null; }); await W(600);
  // dormir en órbita
  await p.evaluate(() => setHour(21)); await W(300); await est('antes'); 
  await T('KeyZ', 1); await T('KeyZ', 0); await W(700); await foto('10-duerme'); await W(4500); await est('despierta');
  console.log('guardado', await p.evaluate(() => Object.keys(localStorage).filter(k => k.endsWith('progresion-mundo')).map(k => { const d = JSON.parse(localStorage[k]); return JSON.stringify({ dia: d.dia, hora: d.hora, nave: d.nave }); }).join()));
  await p.reload(); await p.listo(); await W(3000); await foto('11-menu'); console.log('menu', await p.evaluate(() => [...document.querySelectorAll('#prIni button')].filter(b => b.offsetWidth).map(b => b.textContent.trim().slice(0, 30)).join(' | '))); await p.evaluate(() => [...document.querySelectorAll('#prIni button')].filter(b => b.offsetParent)[0].click()); await W(7000);
  console.log('al volver', await p.evaluate(() => { const N = NAVE.todas()[0]; return [NAVE.pilotando(), Math.round(N.y), Math.round(JUG[0].P.y)]; })); await foto('11-recargada');
  console.log('ERRORES', p.E.slice(0, 6)); await b.close(); process.exit();
})().catch(e => { console.log(e); process.exit(1); });
