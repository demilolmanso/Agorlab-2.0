// un invitado rompe un arbusto: los dos lo dejan de ver, queda un solo atado, y se guarda. node matas-de-a-dos.js
const B = require('./base');
const { PeerServer } = require('peer');
(async () => {
  PeerServer({ port: 9931, path: '/', host: '127.0.0.1' });
  await B.server(8299);
  const b = await B.abrir(), A = await B.pagina(b, { port: 8299, peer: 9931, nom: 'Ana' });
  await A.ir(); await A.boton('Nueva partida'); await A.waitForTimeout(500); await A.boton('Empezar'); await A.waitForTimeout(3500);
  await A.evaluate(() => { setHour(11); crear(); }); await A.waitForFunction(() => NET.cod);
  const cod = await A.evaluate(() => NET.cod), C = await B.pagina(b, { port: 8299, peer: 9931, nom: 'Beto' });
  await C.goto('http://127.0.0.1:8299/lands/#' + cod);
  await C.waitForFunction(() => typeof NET !== 'undefined' && NET.on && JUG.length > 1 && window.TALAR && window.BIOMAS, null, { timeout: 120000 }); await C.waitForTimeout(3500);
  const id = await C.evaluate(() => { const c = CONSTRUIR.muebles().find(m => /carpa/.test(m.mueble)), q = BIOMAS.zona(c.x - 230, c.z, 120).filter(q => q[9] > 1e8 && q[0] === 'mata')[4], j = JUG[0]; j.P.x = q[1] - 1.3 - j.WR.x; j.P.z = q[2] - j.WR.z; j.P.y = 0; j.P.yaw = Math.PI / 2; j.P.pitch = -0.25; j.CAM.fp = true; return [q[9], q[1], q[2]]; });
  await C.waitForTimeout(4000); console.log('cartel de Beto', await C.us());
  await C.E1(); await C.waitForTimeout(2500);
  const ver = async (n, p) => console.log(n, await p.evaluate(([id, x, z]) => JSON.stringify({ roto: TALAR.talados.has(id), sigue: BIOMAS.zona(x, z, 5).some(q => q[9] === id), atados: CONSTRUIR.muebles().filter(m => m.mueble === 'progresion:atado' && Math.hypot(m.x - x, m.z - z) < 1).length }), id));
  await ver('Ana ', A); await ver('Beto', C);
  await C.reload(); await C.waitForFunction(() => typeof NET !== 'undefined' && NET.on && JUG.length > 1 && window.TALAR && window.BIOMAS, null, { timeout: 120000 }); await C.waitForTimeout(3500); await ver('Beto, al volver a entrar', C);
  console.log('ERRORES', A.E.slice(0, 4), C.E.slice(0, 4)); await b.close(); process.exit();
})().catch(e => { console.log(String(e).slice(0, 900)); process.exit(1); });
