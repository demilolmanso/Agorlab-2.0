// dos en la luna: se ven a pie, saltando y en la camioneta; y después, dormir en la camioneta ahí y volver a abrir la partida
const B = require('./base');
const { PeerServer } = require('peer');
(async () => {
  PeerServer({ port: 9941, path: '/', host: '127.0.0.1' });
  await B.server(8241);
  const b = await B.abrir(), A = await B.pagina(b, { port: 8241, peer: 9941, nom: 'Ana' });
  await A.ir(); await A.boton('Nueva partida'); await A.waitForTimeout(400); await A.boton('Empezar'); await A.listo(); await A.waitForTimeout(4000);
  const X = 204400, Z = -120;
  await A.evaluate(([X, Z]) => { CONSTRUIR.cambiar([['m|nave1', ['progresion:nave', 0, X, +AGUA.piso(X, Z).toFixed(3), Z, 0, 0, 0, 0]]]); setHour(10); }, [X, Z]);
  const poner = (p, x, z, yaw = 0) => p.evaluate(([x, z, yaw]) => { const j = JUG[0]; j.P.x = x - j.WR.x; j.P.z = z - j.WR.z; j.P.yaw = yaw; j.P.pitch = 0; CAM.fp = false; }, [x, z, yaw]);
  await poner(A, X + 6, Z - 5); await A.waitForTimeout(3000);
  await A.evaluate(() => crear()); await A.waitForFunction(() => NET.cod);
  const cod = await A.evaluate(() => NET.cod), C = await B.pagina(b, { port: 8241, peer: 9941, nom: 'Beto' });
  await C.goto('http://127.0.0.1:8241/lands/#' + cod); await C.listo();
  await C.waitForFunction(() => (MODS.oferta && (bajarMods(), true)) || MODS.puestos.length >= 7, null, { timeout: 30000 });
  await C.waitForFunction(() => MODS.puestos.length >= 7 && NET.on && JUG.length > 1, null, { timeout: 60000 });
  await C.waitForTimeout(4000); await poner(C, X + 4, Z + 3, 0.2); await C.waitForTimeout(5000);
  const ver = p => p.evaluate(() => JUG.map(j => [j.nom || 'yo', ...[j.P.x + j.WR.x, j.P.y + j.P.g, j.P.z + j.WR.z].map(v => +v.toFixed(1))].join(' ')).join(' | '));
  console.log('Ana ve', await ver(A)); console.log('Beto ve', await ver(C));
  await C.screenshot({ path: B.foto('luna-dos-beto.png') });
  const alto = p => p.evaluate(() => new Promise(r => { const j = JUG[1]; let m = 0, t = 0; MOTOR.cuando('paso', dt => { if (t < 0) return; m = Math.max(m, j.P.y); if ((t += dt) > 3.5) { t = -1; r(+m.toFixed(2)); } }, 61); }));
  const m = alto(C); await A.evaluate(() => { JUG[0].P.jq = true; }); console.log('Beto ve saltar a Ana', await m, 'm');
  await A.evaluate(() => NAVE.subirse(NAVE.todas()[0])); await A.waitForTimeout(500);
  await A.evaluate(() => dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyW' }))); await A.waitForTimeout(3000); await A.evaluate(() => dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyW' }))); await A.waitForTimeout(6000);
  const nave = p => p.evaluate(() => { const N = NAVE.todas()[0]; return [N.x, N.y, N.z].map(v => +v.toFixed(1)) + ' ' + !!N.piloto; });
  console.log('la camioneta: Ana', await nave(A), '| Beto', await nave(C));
  await C.screenshot({ path: B.foto('luna-dos-beto2.png') });
  console.log(A.E, C.E); await C.close(); await A.waitForTimeout(1500);
  // dormir en la camioneta, en la luna
  await A.evaluate(() => { NAVE.todas()[0].v = 0; setHour(21); }); await A.waitForTimeout(600);
  await A.evaluate(() => { dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyZ' })); dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyZ' })); }); await A.waitForTimeout(9000);
  console.log('amaneció', await A.evaluate(() => document.getElementById('hv').textContent), await nave(A));
  await A.evaluate(() => (location.hash = '')); await A.reload(); await A.listo(); await A.waitForTimeout(2500); await A.boton('Mi planeta').catch(() => {}); await A.waitForTimeout(9000);
  console.log('al volver', await ver(A), '| manejando', await A.evaluate(() => NAVE.pilotando()), await nave(A));
  await A.screenshot({ path: B.foto('luna-dos-vuelve.png') });
  console.log(A.E, (await A.fallas()).filter(q => q[2] !== 'ok')); process.exit();
})().catch(e => { console.log(e); process.exit(1); });
