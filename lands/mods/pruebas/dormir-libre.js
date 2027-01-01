// Dormir en modo libre: en una cama, volver a abrir y aparecer ahí con la hora; en la camioneta en Domus; morir vuelve ahí; y de a dos. node dormir-libre.js
const B = require('./base');
const { PeerServer } = require('peer');
(async () => {
  PeerServer({ port: 9971, path: '/', host: '127.0.0.1' });
  await B.server(8400); const ok = (t, v) => console.log(v ? 'bien ' : 'FALLA', t, v === true ? '' : JSON.stringify(v));
  const b = await B.abrir(), p = await B.pagina(b, { port: 8400, peer: 9971, nom: 'Ana' });
  await p.ir(); await p.boton('Nueva partida'); await p.waitForTimeout(500);
  await p.evaluate(() => [...document.querySelectorAll('button')].find(b => b.offsetParent && /libre/i.test(b.textContent))?.click());
  await p.boton('Empezar'); await p.listo(); await p.waitForTimeout(4000);
  const don = () => p.evaluate(() => ({ x: Math.round(P.x + WR.x), z: Math.round(P.z + WR.z), h: +HOUR.toFixed(1), nave: !!NAVE.mia(), y: Math.round(NAVE.mia()?.y || 0), negro: document.getElementById('prNoche').style.opacity, paso: JUG[0].paso?.name || '', ocu: CONSTRUIR.ocupado }));
  const abrir = async () => { await p.reload(); await p.listo(); await p.waitForTimeout(2500); await p.evaluate(() => [...document.querySelectorAll('.prP button')][0]?.click()); await p.waitForTimeout(8000); };
  await p.evaluate(() => { setHour(15); const x = 40, z = -640, y = +AGUA.piso(x, z).toFixed(3); CONSTRUIR.cambiar([['m|camita1', ['cama1', Math.round(y / 3), x, y, z, 0, 0, 0, 0]], ['m|nave1', ['progresion:nave', 0, x + 8, +AGUA.piso(x + 8, z).toFixed(3), z, 0, 0, 0, 0]]]); });
  await p.waitForTimeout(1500);
  const E = await p.evaluate(() => { const m = CONSTRUIR.muebles().find(m => m.clave === 'm|camita1'); P.x = m.x + 1.6 - WR.x; P.z = m.z - WR.z; P.y = 0; return [m.x, m.y, m.z]; }); await p.waitForTimeout(800);
  await p.mirar(E[0] + 1.7, 0.3, E[2], E[0], E[2]).catch(() => {}); await p.waitForTimeout(900);
  let u = await p.us(); for (let i = 0; i < 8 && !/iesta|ormir/.test(u || ''); i++) { await p.evaluate(([x, y, z, i]) => { const X = x + Math.cos(i * 0.8) * 1.7, Z = z + Math.sin(i * 0.8) * 1.9; P.x = X - WR.x; P.z = Z - WR.z; CAM.fp = true; P.yaw = Math.atan2(x - X, -(z - Z)); P.pitch = -0.75; }, [...E, i]); await p.waitForTimeout(700); u = await p.us(); }
  ok('ofrece la siesta', /iesta/.test(u || '') && u); await p.keyboard.press('KeyE'); await p.waitForTimeout(7000);
  let d = await don(); ok('durmió dos horas y se levantó', Math.abs(d.h - 17) < 0.3 && d.negro === '0' && !d.paso && !d.ocu && d);
  await p.evaluate(() => { P.x -= 120; }); await p.waitForTimeout(800); await abrir();
  d = await don(); ok('al abrir aparece en la cama, a esa hora', Math.hypot(d.x - E[0], d.z - E[2]) < 5 && Math.abs(d.h - 17) < 0.3 && d);
  await p.evaluate(() => { P.x -= 90; VIDA.pegar(9, 1, 0, true); window.SIGO = 1; }); await p.waitForTimeout(6000);
  d = await don(); ok('al morir vuelve a la cama, sin perder nada', Math.hypot(d.x - E[0], d.z - E[2]) < 5 && (await p.evaluate(() => window.SIGO === 1 && !VIDA.muerto && VIDA.v === 5)) && d);
  // en la camioneta, en Domus
  await p.evaluate(() => { const N = NAVE.todas()[0]; NAVE.subirse(N); NAVE.cambiarModo(); Object.assign(N, { x: 512400, z: 300, y: AGUA.piso(512400, 300) + 25, despega: 0, alas: 1, mando: 0, vel: 0 }); }); await p.waitForTimeout(1200); await p.keyboard.press('KeyR');
  await p.waitForFunction(() => !NAVE.mia()?.vuela, null, { timeout: 30000 }); await p.waitForTimeout(900); await p.keyboard.press('KeyZ'); await p.waitForTimeout(7000);
  d = await don(); ok('durmió en la camioneta', d.negro === '0' && d.nave && d); await abrir(); d = await don(); ok('al abrir sigue en Domus, en la camioneta', d.x > 500000 && d.nave && d);
  // flotando en el espacio
  await p.evaluate(() => { NAVE.cambiarModo(); Object.assign(NAVE.mia(), { x: 300, z: -300, y: 30000, despega: 0, alas: 1, mando: 0, vel: 0, vx: 0, vy: 0, vz: 0 }); }); await p.waitForTimeout(1500); await p.keyboard.press('KeyZ'); await p.waitForTimeout(7000); await abrir(); d = await don(); ok('y en el espacio', d.nave && d.y > 25000 && d);
  // de a dos
  await p.evaluate(() => { NAVE.bajarse(1); const m = CONSTRUIR.muebles().find(m => m.clave === 'm|camita1'); P.x = m.x + 3 - WR.x; P.z = m.z - WR.z; P.y = 0; crear(); }); await p.waitForFunction(() => NET.cod);
  const cod = await p.evaluate(() => NET.cod), C = await B.pagina(b, { port: 8400, peer: 9971, nom: 'Beto' });
  await C.goto('http://127.0.0.1:8400/lands/#' + cod); await C.listo();
  await C.waitForFunction(() => (MODS.oferta && (bajarMods(), true)) || MODS.puestos.length >= 7, null, { timeout: 30000 }); await C.waitForFunction(() => MODS.puestos.length >= 7 && NET.on && JUG.length > 1, null, { timeout: 60000 }); await C.waitForTimeout(3500);
  const acostar = async q => { for (let i = 0; i < 10; i++) { await q.evaluate(([x, y, z, i]) => { const X = x + Math.cos(i * 0.7) * 1.7, Z = z + Math.sin(i * 0.7) * 1.9; P.x = X - WR.x; P.z = Z - WR.z; P.y = 0; CAM.fp = true; P.yaw = Math.atan2(x - X, -(z - Z)); P.pitch = -0.75; }, [...E, i]); await q.waitForTimeout(700); if (/iesta|ormir/.test((await q.us()) || '')) { await q.bringToFront(); await q.keyboard.press('KeyE'); return true; } } return false; };
  const h0 = await p.evaluate(() => HOUR); ok('Beto se acuesta', await acostar(C)); await p.waitForTimeout(4000); ok('espera a Ana', Math.abs((await p.evaluate(() => HOUR)) - h0) < 0.5); ok('Ana se acuesta', await acostar(p)); await p.waitForTimeout(8000);
  const a = await don(), c = await C.evaluate(() => [+HOUR.toFixed(1), document.getElementById('prNoche').style.opacity, JUG[0].paso?.name || '']); ok('se despiertan los dos', a.negro === '0' && c[1] === '0' && !c[2] && Math.abs(c[0] - a.h) < 0.3 && [a.h, c]);
  console.log('ERRORES', p.E.slice(0, 3), C.E.slice(0, 3)); process.exit();
})().catch(e => { console.log('XX', e); process.exit(1); });
