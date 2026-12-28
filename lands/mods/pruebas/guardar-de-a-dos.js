// el que visita guarda en el inventario la batería de la partida: vuelve a salir con la misma carga, y los dos ven la misma cuenta. node guardar-de-a-dos.js
const B = require('./base.js'), fs = require('fs'), path = require('path'), { PeerServer } = require('peer');
(async () => {
  PeerServer({ port: 9936, path: '/', host: '127.0.0.1' }); await B.server(8316);
  const b = await B.abrir(), espia = p => p.route('**/progresion.landsmod*', r => r.fulfill({ contentType: 'text/javascript', body: fs.readFileSync(path.join(__dirname, '../progresion.landsmod'), 'utf8').replace('function viajesDormido(', 'window.__D={c:CUENTA};function viajesDormido(') }));
  const A = await B.pagina(b, { port: 8316, peer: 9936, nom: 'Ana' }); await espia(A);
  await A.ir(); await A.boton('Nueva partida'); await A.waitForTimeout(500); await A.boton('Empezar'); await A.waitForTimeout(4000);
  const Q = await A.evaluate(() => { setHour(11); const F = CONSTRUIR.muebles().find(m => m.mueble === 'progresion:fogon'), x = F.x + 3, z = F.z + 3; CONSTRUIR.cambiar([['m|bate01', ['electrical:bateria', 0, x, +AGUA.piso(x, z).toFixed(3), z, 0, 0, 60, 0]]], true); crear(); return [x, z]; });
  await A.waitForFunction(() => NET.cod); const C = await B.pagina(b, { port: 8316, peer: 9936, nom: 'Beto' }); await espia(C); await C.goto('http://127.0.0.1:8316/lands/#' + (await A.evaluate(() => NET.cod)));
  await C.waitForFunction(() => typeof NET !== 'undefined' && NET.on && JUG.length > 1 && window.CONSTRUIR?.muebles().some(m => m.clave === 'm|bate01'), null, { timeout: 100000 }); await C.waitForTimeout(3000);
  await C.evaluate(([x, z]) => { const j = JUG[0]; j.P.x = x - j.WR.x; j.P.z = z + 5 - j.WR.z; j.P.yaw = 0; CONSTRUIR.abrir(); }, Q); await C.waitForTimeout(2500); await C.keyboard.press('Digit1'); await C.waitForTimeout(400);
  const ver = async t => console.log(t, ...(await Promise.all([A, C].map(p => p.evaluate(() => JSON.stringify([__D.c.inv, __D.c.den, CONSTRUIR.muebles().filter(m => /bateria/.test(m.mueble)).map(m => ELECTRICAL.carga(m).toFixed(2))])))))); await ver('antes');
  const q = await C.evaluate(([x, z]) => { const v = MOTOR.ojo, d = [x - JUG[0].WR.x - v.eye[0], AGUA.piso(x, z) + 0.15 - v.eye[1], z - JUG[0].WR.z - v.eye[2]], q = a => d[0] * a[0] + d[1] * a[1] + d[2] * a[2], w = q(v.F); return [(q(v.R) / w / v.ty / v.asp + 1) / 2 * innerWidth, (1 - q(v.U) / w / v.ty) / 2 * innerHeight]; }, Q);
  await C.mouse.move(...q); await C.waitForTimeout(400); await C.mouse.click(...q); await C.waitForTimeout(400); await C.screenshot({ path: B.foto('guardar-dos.png') }); console.log(q.map(Math.round), await C.evaluate(() => document.getElementById('obPista').textContent)); await C.keyboard.press('Delete'); await C.waitForTimeout(1200); await ver('guardada');
  await C.evaluate(() => [...document.querySelectorAll('button')].find(b => /muebles/i.test(b.title + b.getAttribute('aria-label')))?.click()); await C.waitForTimeout(400);
  await C.evaluate(() => { [...document.querySelectorAll('#obOp button')].find(b => b.textContent === 'Energía')?.click(); [...document.querySelectorAll('#obOp .obC')].find(b => /Batería/.test(b.textContent))?.click(); }); await C.waitForTimeout(400);
  await C.mouse.move(q[0] + 60, q[1] - 90); await C.waitForTimeout(400); await C.screenshot({ path: B.foto('guardar-dos-2.png') }); await C.mouse.click(q[0] + 60, q[1] - 90); await C.waitForTimeout(2500); console.log(await C.evaluate(() => [document.getElementById('obPista').textContent, document.querySelector('.si')?.textContent])); await ver('puesta de nuevo');
  console.log('ERRORES', A.E.slice(0, 3), C.E.slice(0, 3)); process.exit();
})().catch(e => { console.log(e); process.exit(1); });
