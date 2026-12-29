// un invitado pica en la luna: los dos ven los golpes y que la roca se va, queda un solo montón, y al volver a entrar sigue rota. node mineria-de-a-dos.js
const B = require('./base');
const { PeerServer } = require('peer');
(async () => {
  PeerServer({ port: 9931, path: '/', host: '127.0.0.1' });
  await B.server(8299);
  const b = await B.abrir(), A = await B.pagina(b, { port: 8299, peer: 9931, nom: 'Ana' });
  await A.ir(); await A.boton('Nueva partida'); await A.waitForTimeout(500); await A.boton('Empezar'); await A.waitForTimeout(3000);
  await A.evaluate(() => { setHour(11); crear(); }); await A.waitForFunction(() => NET.cod);
  const cod = await A.evaluate(() => NET.cod), C = await B.pagina(b, { port: 8299, peer: 9931, nom: 'Beto' });
  await C.goto('http://127.0.0.1:8299/lands/#' + cod);
  const entro = () => C.waitForFunction(() => typeof NET !== 'undefined' && NET.on && JUG.length > 1 && window.MINERIA, null, { timeout: 120000 }).then(() => C.waitForTimeout(4000));
  await entro();
  const roca = p => p.evaluate(() => { for (let i = 0; i < 16; i++) for (let k = -4; k < 4; k++) for (const r of MINERIA.crater(0, i, k)) if (!r.raro) return [r.id, r.x, r.z]; });
  const r = await roca(A); console.log('la misma roca para los dos', JSON.stringify(r) === JSON.stringify(await roca(C)));
  const poner = (p, lado) => p.evaluate(([r, lado]) => { const j = JUG[0], W = j.WR, x = r[1] - 1.5 * lado, z = r[2] + (lado < 0 ? 2 : 0); W.x = Math.round(x / 4096) * 4096; W.z = Math.round(z / 4096) * 4096; j.P.x = x - W.x; j.P.z = z - W.z; j.P.y = j.P.vx = j.P.vz = 0; j.P.yaw = (Math.PI / 2) * lado; j.P.pitch = -0.3; j.CAM.fp = true; }, [r, lado]);
  await poner(A, -1); await poner(C, 1); await C.waitForTimeout(3500);
  await C.evaluate(() => PESCA.taller().cambiarManos(JUG[0], [0, ['pico', 'm|picobeto']])); await C.waitForTimeout(1500); console.log('Beto:', await C.us());
  await A.evaluate(() => { window.VI = 0; MOTOR.cuando('cuadro', () => { const j = JUG[1]; if (j) VI = Math.max(VI, 1); }); });
  await C.E1(); await C.waitForTimeout(3500); await A.screenshot({ path: B.foto('mina2-ana.png') }); await C.waitForTimeout(9000);
  const ver = async (n, p) => console.log(n, await p.evaluate(r => JSON.stringify({ rota: TALAR.talados.has(r[0]), sigue: MINERIA.rocas(r[1], r[2], 1).some(q => q.id === r[0]), montones: CONSTRUIR.muebles().filter(m => m.mueble === 'progresion:hallado' && Math.hypot(m.x - r[1], m.z - r[2]) < 2).map(m => TALAR.cuenta.tro[m.clave]) }), r));
  await ver('Ana ', A); await ver('Beto', C);
  await C.reload(); await entro(); await ver('Beto, al volver a entrar', C);
  console.log('ERRORES', A.E.slice(0, 4), C.E.slice(0, 4)); await b.close(); process.exit();
})().catch(e => { console.log(String(e).slice(0, 900)); process.exit(1); });
