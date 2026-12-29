// el vuelo de "Dos planetas": despega sola, W y S, el puntito, las flechas, rodar, nivelarse, dar la vuelta, irse, fijar la luna, Espacio, estacionar. node nave-vuelo-dos.js
const B = require('./base.js');
(async () => {
  const P = 8300 + Math.floor(Math.random() * 400); await B.server(P);
  const b = await B.abrir(), p = await B.pagina(b, { port: P }), W = ms => p.waitForTimeout(ms), foto = n => p.screenshot({ path: B.foto(`dos-${n}.png`) });
  await p.ir(); await p.boton('Nueva partida'); await W(800); await p.boton('Empezar'); await W(5000);
  await p.evaluate(() => { setHour(10); const c = CONSTRUIR.muebles().find(m => m.mueble === 'progresion:carpa'), [a, d] = AGUA.haciaElMar(c.x, c.z), x = c.x + a * 9, z = c.z + d * 9; CONSTRUIR.cambiar([['m|nave1', ['progresion:nave', 0, x, +AGUA.piso(x, z).toFixed(3), z, 0, 0, 0, 0]]]); });
  await p.waitForFunction(() => window.NAVE?.todas().length);
  const T = (c, on) => p.evaluate(([c, on]) => dispatchEvent(new KeyboardEvent(on ? 'keydown' : 'keyup', { code: c })), [c, on]), toca = async c => { await T(c, 1); await T(c, 0); };
  const est = async t => console.log(t.padEnd(16), await p.evaluate(() => { const N = NAVE.todas()[0], g = q => Math.round(q * 57.3); return JSON.stringify({ y: Math.round(N.y), v: Math.round(Math.hypot(N.vx, N.vy, N.vz)), mando: +N.mando.toFixed(2), giro: g(N.giro), cab: g(N.cab), rollo: g(N.rollo), mira: N.mira && [+N.mira.x.toFixed(2), +N.mira.y.toFixed(2)], vuela: N.vuela, baja: N.baja, datos: document.querySelector('#hudNave p span')?.textContent, hace: document.querySelector('#hudNave small')?.textContent }); }));
  const mouse = (dx, dy, s) => p.evaluate(([dx, dy, s]) => new Promise(ok => { const t0 = performance.now(); let u = t0; const f = () => { const t = performance.now(), d = (t - u) / 1000; u = t; girar(dx * d, dy * d, 0.0024); t - t0 < s * 1000 ? requestAnimationFrame(f) : ok(); }; f(); }), [dx, dy, s]);
  await p.evaluate(() => { const N = NAVE.todas()[0], j = JUG[0]; j.P.x = N.x - j.WR.x + 2; j.P.z = N.z - j.WR.z; NAVE.subirse(N); CAM.fp = false; }); await W(1200);
  await toca('KeyR'); await W(1500); await est('despega'); await W(3500); await est('ya vuela'); await foto('1');
  await T('KeyW', 1); await W(2000); await T('KeyW', 0); await est('W'); await W(1500); await est('la suelta');
  await mouse(300, 0, 1); await est('derecha'); await foto('2'); await W(3000); await est('sin tocar');
  await T('ArrowUp', 1); await W(1200); await T('ArrowUp', 0); await est('flecha arriba'); await W(5000); await est('después');
  await T('KeyD', 1); await W(700); await T('KeyD', 0); await est('rueda D'); await foto('3'); await W(4000); await est('se nivela');
  await T('ShiftLeft', 1); await W(2500); await est('turbo'); await foto('4'); await T('ShiftLeft', 0); await W(2500); await est('sin turbo');
  await T('Space', 1); await W(400); await foto('5'); console.log('marcas', await p.evaluate(() => [...document.querySelectorAll('#hudNave .ma')].filter(e => !e.hidden).map(e => e.textContent))); await T('Space', 0);
  await p.evaluate(() => { const N = NAVE.todas()[0]; N.cab = -0.9; N.mando = 1; }); await T('ShiftLeft', 1); await W(9000); await est('se va'); await foto('6');
  // mirar la luna y fijarla
  await p.evaluate(() => { const N = NAVE.todas()[0], c = MUNDO.cuerpos().haciaLuna; N.giro = Math.atan2(c[0], c[2]) + 0.3; N.cab = -Math.asin(c[1]) + 0.2; N.rollo = 0; }); await W(900); await toca('KeyF'); await W(2500); await est('fijada la luna'); await p.setViewportSize({ width: 320, height: 200 }); await T('Space', 1); await W(300); await foto('7'); await T('Space', 0);
  for (let i = 0; i < 110; i++) { await W(3000); if (await p.evaluate(() => NAVE.todas()[0].x > 1e5)) break; } await T('ShiftLeft', 0); await p.setViewportSize({ width: 960, height: 600 }); await est('llegó'); await foto('8'); await W(5000); await est('da la vuelta'); await foto('9');
  await p.evaluate(() => { const N = NAVE.todas()[0]; N.mando = 0; N.y = AGUA.piso(N.x, N.z) + 90; }); await W(1500); await est('baja a 90'); await toca('KeyE'); await W(2500); await est('estaciona'); await W(6000); await est('estacionada'); await foto('10');
  console.log('ERRORES', p.E.slice(0, 5)); await b.close(); process.exit();
})().catch(e => { console.log(String(e).slice(0, 900)); process.exit(1); });
