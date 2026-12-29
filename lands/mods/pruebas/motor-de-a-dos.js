// un invitado agarra el motor, lo pone en la camioneta y vuela; el dueño lo ve. node motor-de-a-dos.js
const B = require('./base');
const { PeerServer } = require('peer');
(async () => {
  PeerServer({ port: 9931, path: '/', host: '127.0.0.1' });
  await B.server(8299);
  const b = await B.abrir(), A = await B.pagina(b, { port: 8299, peer: 9931, nom: 'Ana', deCero: true });
  await A.ir(); await A.boton('Nueva partida'); await A.waitForTimeout(500); await A.boton('Empezar'); await A.waitForTimeout(4500);
  await A.evaluate(() => { setHour(11); const N = NAVE.todas()[0]; CONSTRUIR.cambiar([['m|motorprueba', ['progresion:motorav', 0, N.x + 4, N.y, N.z, 0, 0, 0, 0]]]); crear(); }); await A.waitForFunction(() => NET.cod);
  const cod = await A.evaluate(() => NET.cod), C = await B.pagina(b, { port: 8299, peer: 9931, nom: 'Beto' });
  await C.goto('http://127.0.0.1:8299/lands/#' + cod);
  await C.waitForFunction(() => typeof NET !== 'undefined' && NET.on && JUG.length > 1 && window.NAVE?.todas().length, null, { timeout: 120000 }); await C.waitForTimeout(3500);
  const T = async c => { await C.evaluate(c => { dispatchEvent(new KeyboardEvent('keydown', { code: c })); dispatchEvent(new KeyboardEvent('keyup', { code: c })); }, c); await C.waitForTimeout(900); };
  const ver = async n => { for (const [q, p] of [['Ana ', A], ['Beto', C]]) console.log(n.padEnd(14), q, await p.evaluate(() => { const N = NAVE.todas()[0]; return JSON.stringify({ motor: !!TALAR.cuenta.av[N.clave], vuela: !!N.vuela, alto: +N.y.toFixed(0), suelto: CONSTRUIR.muebles().some(m => m.mueble === 'progresion:motorav') }); }), p === C ? await C.us() : ''); };
  await C.evaluate(() => PESCA.taller().tomar(CONSTRUIR.muebles().find(m => m.mueble === 'progresion:motorav'))); await C.waitForTimeout(800);
  await C.evaluate(() => { const N = NAVE.todas()[0], j = JUG[0], g = N.giro; j.P.x = N.x + Math.cos(g) * 2.4 - j.WR.x; j.P.z = N.z - Math.sin(g) * 2.4 - j.WR.z; j.P.yaw = Math.atan2(N.x - j.P.x - j.WR.x, -(N.z - j.P.z - j.WR.z)); j.P.pitch = -0.25; j.CAM.fp = true; }); await C.waitForTimeout(2000); await ver('Beto lo lleva');
  await T('KeyE'); await C.waitForTimeout(1200); await ver('lo puso'); await T('KeyE'); await C.waitForTimeout(1000); await T('KeyR'); await C.waitForTimeout(3500); await ver('R');
  console.log('ERRORES', A.E.slice(0, 4), C.E.slice(0, 4)); await b.close(); process.exit();
})().catch(e => { console.log(String(e).slice(0, 900)); process.exit(1); });
