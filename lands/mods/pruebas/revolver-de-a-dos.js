// el revólver de a dos: el otro ve cómo lo lleva, apunta, tira (con carga y sin), lo abre y lo gira. node revolver-de-a-dos.js
const B = require('./base');
const { PeerServer } = require('peer');
(async () => {
  PeerServer({ port: 9932, path: '/', host: '127.0.0.1' });
  await B.server(8298);
  const b = await B.abrir(), A = await B.pagina(b, { port: 8298, peer: 9932, nom: 'Ana' }), W = ms => A.waitForTimeout(ms);
  await A.ir(); await A.boton('Nueva partida'); await W(500); await A.boton('Empezar'); await W(3000);
  await A.evaluate(() => { setHour(11); crear(); }); await A.waitForFunction(() => NET.cod);
  const cod = await A.evaluate(() => NET.cod), C = await B.pagina(b, { port: 8298, peer: 9932, nom: 'Beto' });
  await C.goto('http://127.0.0.1:8298/lands/#' + cod);
  await C.waitForFunction(() => typeof NET !== 'undefined' && NET.on && JUG.length > 1 && window.REVOLVER, null, { timeout: 120000 }); await W(4000);
  // Ana mira a Beto de costado
  await C.evaluate(() => { const j = JUG[0]; j.P.x += 2; j.P.z -= 4; j.P.yaw = j.AC.by = 0; j.P.pitch = -0.05; PESCA.taller().cambiarManos(j, [0, ['revolver', 'm|revbeto']]); }); await W(2500);
  await A.evaluate(() => { const j = JUG[0], o = JUG[1]; j.CAM.fp = true; const x = o.P.x + o.WR.x + 1.5, z = o.P.z + o.WR.z - 1.5; j.P.x = x - j.WR.x; j.P.z = z - j.WR.z; j.P.yaw = Math.atan2(-1.5, -1.5); j.P.pitch = -0.2;
    MOTOR.cuando('cuadro', () => { if (window.QUIETO) for (const r of REVOLVER.rayos) r.t = 0.02; }); }); await W(2500);
  const foto = n => A.screenshot({ path: B.foto(`rev2-${n}.png`) }), ve = async n => console.log(n.padEnd(14), 'Ana ve:', await A.evaluate(() => { const g = REVOLVER.de(JUG[1]); return g ? JSON.stringify({ modo: g.modo, sube: +g.sube.toFixed(2), abre: +g.abre.toFixed(2), rayos: REVOLVER.rayos.length, w: +g.w.toFixed(1), tambor: TALAR.cuenta.rev['m|revbeto'] }) : 'nada'; }));
  await ve('colgando'); await foto('1');
  await A.evaluate(() => { window.QUIETO = 1; }); await C.evaluate(() => REVOLVER.tirar()); await W(700); await ve('tira'); await foto('2'); await A.evaluate(() => { window.QUIETO = 0; }); await W(2000);
  await C.evaluate(() => REVOLVER.abrir()); await W(2500); await ve('abierto'); await foto('3'); await C.evaluate(() => REVOLVER.girar()); await W(500); await ve('girando'); await W(5000);
  await C.keyboard.press('KeyQ'); await W(1800); await ve('vacío'); await C.evaluate(() => REVOLVER.cerrar()); await W(2000); await C.evaluate(() => REVOLVER.tirar()); await W(700); await ve('sin carga');
  // cargar siendo invitado
  await A.evaluate(() => { const o = JUG[1]; CONSTRUIR.cambiar([['m|bat1', ['electrical:bateria', 0, o.P.x + o.WR.x + 1.2, 0, o.P.z + o.WR.z, 0, 0, 99, 0]]]); }); await W(5000); await ve('con batería');
  console.log('ERRORES', A.E.slice(0, 4), C.E.slice(0, 4)); await b.close(); process.exit();
})().catch(e => { console.log(String(e).slice(0, 900)); process.exit(1); });
