// Los gusanos de Domus Vermium, uno solo jugando: se despiertan caminando, el ciclo entero, que solo se los lastime en la boca, lo que dejan, la barra y el reloj, y la muerte. node gusanos.js
const B = require('./base');
(async () => {
  await B.server(8312);
  const b = await B.abrir(), p = await B.pagina(b, { port: 8312, nom: 'Ana' }), foto = async n => p.screenshot({ path: B.foto('gu-' + n + '.png') });
  await p.ir(); await p.boton('Nueva partida'); await p.waitForTimeout(500); await p.boton('Empezar'); await p.waitForTimeout(4000);
  p.log2 = []; p.on('console', m => /No hay un sonido/.test(m.text()) && p.log2.push(m.text()));
  const falla = t => { if (p.E.length) console.log('FALLA', t, p.E.splice(0, 4)); };
  const ok = (t, v) => console.log(v ? 'bien ' : 'FALLA', t, v === true ? '' : JSON.stringify(v));
  await p.evaluate(() => {
    setHour(10);
    let m = null;
    for (let r = 0; r < 2500 && !m; r += 40) for (let a = 0; a < 6.28 && !m; a += 0.3) { const x = 512000 + 300 + Math.cos(a) * r, z = Math.sin(a) * r; let s = true; for (let i = 0; i < 12 && s; i++) s = DOMUS.zona(x + Math.cos(i / 2) * 60, z + Math.sin(i / 2) * 60) < 0.02 && DOMUS.zona(x + Math.cos(i / 2) * 30, z + Math.sin(i / 2) * 30) < 0.02; if (s) m = [x, z]; }
    window.LUG = m; P.x = m[0] - WR.x; P.z = m[1] - WR.z; P.y = 0; P.yaw = 0; CAM.fp = false;
  });
  console.log('lugar', await p.evaluate(() => LUG));
  await p.waitForTimeout(9000);
  falla('llegar');
  // caminando
  await p.evaluate(() => (K.KeyW = true));
  await p.waitForFunction(() => GUSANOS.G.on, null, { timeout: 90000 }).then(() => ok('caminar los despierta', true), () => ok('caminar los despierta', false));
  await p.evaluate(() => (K.KeyW = false));
  falla('despertar');
  await p.waitForTimeout(1500);
  await p.waitForFunction(() => GUSANOS.G.est === 'ronda' && GUSANOS.G.lomo > 0.8, null, { timeout: 40000 }).catch(() => {});
  const mirar = (d = 0) => p.evaluate(d => { const G = GUSANOS.G, x = G.c.A[36] - P.x - WR.x, z = G.c.A[38] - P.z - WR.z; P.yaw = Math.atan2(x, -z) + d; P.pitch = 0.02; }, d);
  await mirar(); await p.waitForTimeout(300); await mirar(); await p.waitForTimeout(120);
  await foto('1-loma');
  // la mordida al lado, mirándola
  const muerde = (lejos, exp) => p.evaluate(([l, e]) => { const x = P.x + WR.x, z = P.z + WR.z, a = P.yaw; GUSANOS.cambiar('muerde', { x: x + Math.sin(a) * l, z: z - Math.cos(a) * l, sx: Math.cos(a), sz: Math.sin(a), exp: e, vez: 0 }); }, [lejos, exp]);
  await muerde(16, 30);
  await p.waitForFunction(() => GUSANOS.G.t > 0.36, null, { polling: 30 });
  await foto('2-sale');
  await p.waitForFunction(() => GUSANOS.G.t > 2);
  await p.evaluate(() => { const b = GUSANOS.boca(), x = b[0] - P.x - WR.x, z = b[2] - P.z - WR.z; P.yaw = Math.atan2(x, -z); P.pitch = -0.02; });
  await p.waitForTimeout(700);
  await foto('3-boca');
  // de frente a la boca
  await p.evaluate(() => { const b = GUSANOS.boca(), G = GUSANOS.G; P.x = b[0] + G.sx * 8 - WR.x; P.z = b[2] + G.sz * 8 - WR.z; P.yaw = Math.atan2(-G.sx, G.sz); P.pitch = 0.05; CAM.fp = true; });
  await p.waitForTimeout(900);
  await foto('4-de-frente');
  const v0 = await p.evaluate(() => GUSANOS.G.vida);
  const tir = await p.evaluate(() => { const e = MOTOR.ojo, o = [e.eye[0] + WR.x, e.eye[1], e.eye[2] + WR.z], a = GUSANOS.boca(), n = q => { const l = Math.hypot(...q); return q.map(v => v / l); }; const r = REVOLVER.rayo(o, n(a.map((v, i) => v - o[i]))); const A = GUSANOS.G.c.A, c = REVOLVER.rayo([A[90] + 30, A[91] + 4, A[92]], n([-30, -4, 0])); if (r.en?.q === 'gusano') GUSANOS.tiro(r.en.boca, r.p); return [r.en, c.en]; });
  ok('a la boca, y al cuerpo', tir); ok('le sacó uno', (await p.evaluate(() => GUSANOS.G.vida)) === v0 - 1);
  falla('pelea');
  // los sonidos que pide, que existan todos
  ok('no pide sonidos que no hay', p.log2.length === 0 && true);
  // al lado de la camioneta se carga el revólver
  await p.evaluate(() => { const x = P.x + WR.x + 2.5, z = P.z + WR.z + 2; PESCA.taller().cambiarManos(JUG[0], [['revolver', 'm|rev9'], 0]); CONSTRUIR.cambiar([['m|naveg', ['progresion:nave', 0, x, +AGUA.piso(x, z).toFixed(3), z, 0, 0, 0, 0]]]); });
  await p.waitForTimeout(1200); await p.evaluate(() => { const m = REVOLVER.mio; if (m) { m.cam = [2, 2, 2, 2, 0, 1]; m.ll = 0; m.ga = 7; } });
  await p.waitForTimeout(14000); const r = await p.evaluate(() => { const m = REVOLVER.mio; return m && [m.cam.join(''), m.ll, m.ga]; }); ok('la camioneta carga el revólver', r && r[0] === '111111' && r[1] === 24 && r);
  await p.evaluate(() => { CONSTRUIR.cambiar([['m|naveg', null]]); });
  // que le pegue a uno
  const vi = await p.evaluate(() => { VIDA.pegar(2, 1, 0); return VIDA.v; });
  await p.waitForTimeout(250);
  ok('le pegó', vi === 3); await foto('5-barra');
  await p.evaluate(() => { VIDA.mirar(); });
  await p.waitForTimeout(900); await foto('6-reloj-primera');
  await p.evaluate(() => { CAM.fp = false; }); await p.waitForTimeout(1500); await p.evaluate(() => VIDA.mirar()); await p.waitForTimeout(900); await foto('7-reloj-tercera');
  // matarlo
  await p.evaluate(() => { const G = GUSANOS.G; P.x += G.sx * 14; P.z += G.sz * 14; GUSANOS.cambiar('muere'); });
  await p.waitForTimeout(1500); await foto('8-muere');
  await p.waitForFunction(() => GUSANOS.G.t > 4 || !GUSANOS.G.on, null, { timeout: 60000 });
  await foto('9-muerto');
  const deja = await p.evaluate(() => CONSTRUIR.muebles().filter(m => m.mueble === 'progresion:hallado' && m.x > 400000).map(m => [Math.round(m.x), +m.y.toFixed(1), Math.round(m.z)]));
  ok('dejó cosas', deja.length >= 6); console.log(deja.length);
  await p.evaluate(d => { P.x = d[0][0] + 1.5 - WR.x; P.z = d[0][2] - WR.z; P.yaw = -Math.PI / 2; P.pitch = -0.6; CAM.fp = true; }, deja);
  await p.waitForTimeout(1500); await foto('10-botin');
  falla('botín');
  // morir
  await p.evaluate(() => { window.ANTES = 1; VIDA.pegar(9, 1, 0, true, 'Te comió un gusano'); });
  await p.waitForTimeout(1200); ok('murió', await p.evaluate(() => VIDA.muerto)); await foto('11-muerto');
  await p.waitForFunction(() => !window.ANTES && window.VIDA && document.getElementById('prIni')?.hidden !== false, null, { timeout: 90000 }).then(() => ok('abrió de nuevo solo', true), () => ok('abrió de nuevo solo', false));
  await p.waitForTimeout(5000); await foto('12-desperto');
  ok('en la base, con la vida llena y sin lo juntado', await p.evaluate(() => [Math.round(P.x + WR.x), Math.round(P.z + WR.z), VIDA.v, CONSTRUIR.muebles().filter(m => m.mueble === 'progresion:hallado' && m.x > 400000).length]));
  falla('fin');
  await b.close(); process.exit();
})().catch(e => { console.log(e); process.exit(1); });
