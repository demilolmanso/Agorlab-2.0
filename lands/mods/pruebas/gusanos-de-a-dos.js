// Dos contra los mismos gusanos: los dos ven el mismo, el invitado lo lastima, sigue si el que lo manejaba se va, y morir con gente no rebobina el mundo. node gusanos-de-a-dos.js
const B = require('./base');
const { PeerServer } = require('peer');
(async () => {
  PeerServer({ port: 9951, path: '/', host: '127.0.0.1' });
  await B.server(8315);
  const ok = (t, v) => console.log(v ? 'bien ' : 'FALLA', t, v === true ? '' : JSON.stringify(v));
  const b = await B.abrir(), A = await B.pagina(b, { port: 8315, peer: 9951, nom: 'Ana' });
  await A.ir(); await A.boton('Nueva partida'); await A.waitForTimeout(400); await A.boton('Empezar'); await A.listo(); await A.waitForTimeout(4000);
  const L = await A.evaluate(() => { setHour(10); for (let r = 0; r < 2500; r += 40) for (let a = 0; a < 6.28; a += 0.3) { const x = 512300 + Math.cos(a) * r, z = Math.sin(a) * r; let s = true; for (let i = 0; i < 12 && s; i++) s = DOMUS.zona(x + Math.cos(i / 2) * 60, z + Math.sin(i / 2) * 60) < 0.02 && DOMUS.zona(x + Math.cos(i / 2) * 30, z + Math.sin(i / 2) * 30) < 0.02; if (s) return [x, z]; } });
  const poner = (p, x, z) => p.evaluate(([x, z]) => { P.x = x - WR.x; P.z = z - WR.z; P.y = 0; CAM.fp = false; }, [x, z]);
  await A.evaluate(() => crear()); await A.waitForFunction(() => NET.cod);
  const cod = await A.evaluate(() => NET.cod), C = await B.pagina(b, { port: 8315, peer: 9951, nom: 'Beto' });
  await C.goto('http://127.0.0.1:8315/lands/#' + cod); await C.listo();
  await C.waitForFunction(() => (MODS.oferta && (bajarMods(), true)) || MODS.puestos.length >= 7, null, { timeout: 30000 });
  await C.waitForFunction(() => MODS.puestos.length >= 7 && NET.on && JUG.length > 1, null, { timeout: 60000 });
  await C.waitForTimeout(4000);
  await poner(A, L[0], L[1]); await poner(C, L[0] + 6, L[1] + 4); await A.waitForTimeout(5000);
  const ver = p => p.evaluate(() => { const G = GUSANOS.G; return { on: G.on, arb: G.arb, est: G.est, t: +G.t.toFixed(1), x: Math.round(G.x), z: Math.round(G.z), vida: G.vida, max: G.max, man: GUSANOS.manada().length, yo: VIDA.v }; });
  // lo despierta el invitado
  await C.evaluate(() => GUSANOS.despertar()); await C.waitForTimeout(1500);
  let a = await ver(A), c = await ver(C); ok('lo ven los dos, y lo maneja el que lo despertó', a.on && c.on && !a.arb && c.arb && [a, c]);
  await A.waitForFunction(() => GUSANOS.G.est === 'ronda', null, { timeout: 30000 }); await A.waitForTimeout(800);
  a = await ver(A); c = await ver(C); ok('en el mismo lugar', Math.hypot(a.x - c.x, a.z - c.z) < 8 && [a.x, a.z, c.x, c.z]);
  // la mordida, y le pega el que no lo maneja
  await C.evaluate(([x, z]) => GUSANOS.cambiar('muerde', { x: x + 3, z: z - 14, sx: 1, sz: 0, exp: 25, vez: 0 }), L);
  await A.waitForFunction(() => GUSANOS.expuesto() && GUSANOS.G.t > 1.5, null, { timeout: 20000 });
  await A.evaluate(() => { const b = GUSANOS.boca(); P.yaw = Math.atan2(b[0] - P.x - WR.x, -(b[2] - P.z - WR.z)); }); await A.waitForTimeout(600); await A.screenshot({ path: B.foto('gd-ana.png') });
  const v0 = (await ver(C)).vida; await A.evaluate(() => { const b = GUSANOS.boca(); GUSANOS.tiro(true, b); }); await C.waitForTimeout(1200);
  c = await ver(C); a = await ver(A); ok('el tiro de Ana le sacó, y los dos tienen lo mismo', c.vida === v0 - 1 && a.vida === c.vida && [v0, a.vida]);
  // muere: el botín lo anota Ana, que es la dueña del mundo
  await C.evaluate(() => GUSANOS.cambiar('muere')); await A.waitForFunction(() => GUSANOS.G.est === 'muere' && GUSANOS.G.t > 4, null, { timeout: 30000 }); await A.waitForTimeout(1500);
  const bot = p => p.evaluate(() => CONSTRUIR.muebles().filter(m => m.mueble === 'progresion:hallado' && m.x > 400000).length);
  const n = [await bot(A), await bot(C)]; ok('dejó lo mismo para los dos', n[0] >= 6 && n[0] === n[1] && n);
  // el reloj del otro
  await A.evaluate(() => VIDA.pegar(2, 1, 0)); await C.waitForTimeout(1200);
  const pa = await A.evaluate(() => [P.x + WR.x, P.z + WR.z]); await poner(C, pa[0], pa[1] + 2.2); await A.evaluate(() => { P.yaw = Math.PI; VIDA.mirar(); }); await C.evaluate(() => { CAM.fp = true; P.yaw = 0; P.pitch = -0.1; }); await A.waitForTimeout(900); await A.evaluate(() => VIDA.mirar()); await C.waitForTimeout(900); await C.screenshot({ path: B.foto('gd-reloj.png') });
  // se muere Ana con Beto adentro: no se abre de nuevo
  await A.evaluate(() => { window.SIGO = 1; }); await A.waitForTimeout(3000); await A.evaluate(() => VIDA.pegar(9, 1, 0, true)); await A.waitForTimeout(8000);
  ok('Ana despierta en la base y el mundo sigue', await A.evaluate(() => [window.SIGO === 1 && NET.on && VIDA.v === 5 && P.x + WR.x < 1000, VIDA.v, Math.round(P.x + WR.x), Math.round(P.z + WR.z)]).then(r => r[0] && r));
  ok('y lo que dejó el gusano sigue', (await bot(C)) === n[1]);
  // el que lo manejaba se va
  await poner(A, L[0], L[1]); await A.waitForTimeout(3000);
  await C.waitForFunction(() => GUSANOS.G.on && GUSANOS.G.est !== 'muere', null, { timeout: 60000 }).catch(() => {}); await C.waitForTimeout(2500);
  a = await ver(A); c = await ver(C); console.log('antes de irse', JSON.stringify([a, c]));
  await (a.arb ? A : C).evaluate(() => 0); console.log(A.E.slice(0, 4), C.E.slice(0, 4));
  await C.close(); await A.waitForTimeout(9000); a = await ver(A); ok('sigue sin el que se fue', a.on && a.arb && a);
  console.log('ERRORES', A.E.slice(0, 4)); process.exit();
})().catch(e => { console.log(e); process.exit(1); });
