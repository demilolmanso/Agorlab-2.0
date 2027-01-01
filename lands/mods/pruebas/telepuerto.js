// Teletransportadores: comprarlo y que llegue, uno en la base y otro en Domus, ir, volver, y que otro jugador también pueda. node telepuerto.js
const B = require('./base');
const { PeerServer } = require('peer');
(async () => {
  PeerServer({ port: 9961, path: '/', host: '127.0.0.1' });
  await B.server(8380);
  const ok = (t, v) => console.log(v ? 'bien ' : 'FALLA', t, v === true ? '' : JSON.stringify(v));
  const b = await B.abrir(), p = await B.pagina(b, { port: 8380, peer: 9961, nom: 'Ana' });
  await p.ir(); await p.boton('Nueva partida'); await p.waitForTimeout(500); await p.boton('Empezar'); await p.listo(); await p.waitForTimeout(4000);
  const falla = t => { if (p.E.length) console.log('FALLA', t, p.E.splice(0, 3)); };
  ok('se vende', await p.evaluate(() => { PANELES.tienda.abrir(); return /Teletransportador/.test(document.querySelector('#tiL').textContent); }));
  await p.waitForTimeout(800); await p.screenshot({ path: B.foto('te-0.png') }); await p.evaluate(() => MOTOR.menu(true));
  const pon = (k, x, z) => p.evaluate(([k, x, z]) => CONSTRUIR.cambiar([[k, ['progresion:telepuerto', Math.max(0, Math.round(AGUA.piso(x, z) / 3)), x, +AGUA.piso(x, z).toFixed(3), z, 0, 0, 0, 0]]]), [k, x, z]);
  await p.evaluate(() => { setHour(10); TALAR.cuenta.inv['progresion:telepuerto'] = 3; }); await pon('m|telepu1', 46, -640); await pon('m|telepu2', 512400, 300); await pon('m|telepu3', 204500, 100);
  const parar = (x, z) => p.evaluate(([x, z]) => { P.x = x - WR.x; P.z = z - WR.z; P.y = 0; CAM.fp = false; P.yaw = 0.6; P.pitch = -0.25; }, [x, z]);
  await parar(43, -637); await p.waitForTimeout(2500); await p.screenshot({ path: B.foto('te-1.png') });
  await parar(46, -640); await p.waitForTimeout(1500);
  ok('ofrece', /Teletransportarse/.test((await p.us()) || '')); await p.keyboard.press('KeyE'); await p.waitForTimeout(1200); await p.screenshot({ path: B.foto('te-2.png') });
  const ir = (q, t) => q.evaluate(t => { const b = [...document.querySelectorAll('#telepD button')].find(b => b.textContent.includes(t)); b?.click(); return b?.textContent; }, t);
  ok('elige Domus', await ir(p, 'Domus')); await p.waitForTimeout(6000);
  const don = q => q.evaluate(() => [Math.round(P.x + WR.x), Math.round(P.z + WR.z), +(P.g - AGUA.piso(P.x + WR.x, P.z + WR.z)).toFixed(1), MOTOR.menuAbierto?.() || false]);
  let d = await don(p); ok('llegó a Domus', d[0] === 512400 && d[1] === 300 && d); await p.screenshot({ path: B.foto('te-3.png') }); falla('ir');
  ok('camina', await p.evaluate(async () => { const a = P.z; K.KeyW = true; await new Promise(r => setTimeout(r, 1500)); K.KeyW = false; return Math.abs(P.z - a) > 1; }));
  await parar(512400, 300); await p.waitForTimeout(1200); await p.keyboard.press('KeyE'); await p.waitForTimeout(900); ok('a la luna', await ir(p, 'Luna')); await p.waitForTimeout(5000); d = await don(p); ok('llegó a la luna', d[0] === 204500 && d); await p.screenshot({ path: B.foto('te-4.png') });
  // un invitado
  await p.evaluate(() => crear()); await p.waitForFunction(() => NET.cod);
  const cod = await p.evaluate(() => NET.cod), C = await B.pagina(b, { port: 8380, peer: 9961, nom: 'Beto' });
  await C.goto('http://127.0.0.1:8380/lands/#' + cod); await C.listo();
  await C.waitForFunction(() => (MODS.oferta && (bajarMods(), true)) || MODS.puestos.length >= 7, null, { timeout: 30000 });
  await C.waitForFunction(() => MODS.puestos.length >= 7 && NET.on && JUG.length > 1, null, { timeout: 60000 }); await C.waitForTimeout(4000);
  await C.evaluate(() => { P.x = 46 - WR.x; P.z = -640 - WR.z; P.y = 0; }); await C.waitForTimeout(3500); console.log('Beto', await C.evaluate(() => [P.x + WR.x, P.z + WR.z, P.g, P.y, JUG[0].paso?.name, TELEP.todos().length, CONSTRUIR.ocupado, document.getElementById('prIni')?.hidden, MOTOR.menuAbierto?.()].join()), await C.us()); await C.bringToFront(); await C.keyboard.press('KeyE'); await C.waitForTimeout(1200); await C.screenshot({ path: B.foto('te-5.png') });
  ok('el invitado elige la luna', await ir(C, 'Luna')); await C.waitForTimeout(6000); d = await don(C); ok('y llega', d[0] === 204500 && d);
  ok('Ana lo ve al lado', await p.evaluate(() => { const j = JUG[1]; return Math.round(Math.hypot(j.P.x + j.WR.x - 204500, j.P.z + j.WR.z - 100)) < 4; }));
  console.log('ERRORES', p.E.slice(0, 3), C.E.slice(0, 3)); process.exit();
})().catch(e => { console.log('XX', e); process.exit(1); });
