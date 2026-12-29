// picar las rocas de la Tierra: cuántas hay y qué dan según el tamaño, romper una chica, una mediana y una grande, vender, y que no vuelvan; el hacha no las toca. node piedras.js
const B = require('./base.js');
(async () => {
  const P = 8300 + Math.floor(Math.random() * 400); await B.server(P);
  const b = await B.abrir(), p = await B.pagina(b, { port: P }), W = ms => p.waitForTimeout(ms), foto = n => p.screenshot({ path: B.foto(`piedra-${n}.png`) });
  await p.ir(); await p.boton('Nueva partida'); await W(800); await p.boton('Empezar'); await W(5000);
  // el bosque de al lado, y la montaña
  console.log(await p.evaluate(() => { setHour(11); const c = CONSTRUIR.muebles().find(m => /carpa/.test(m.mueble)); window.LAS_P = []; const cuenta = (n, x, z, r) => { BIOMAS.zona(x, z, r); const l = MINERIA.rocas(x, z, r); LAS_P.push(...l); const d = l.map(q => MINERIA.deja(q).length).sort((a, b) => a - b); return n + ': ' + l.length + ' rocas, dan de ' + d[0] + ' a ' + d.at(-1) + ', la del medio ' + d[d.length >> 1] + ', golpes de ' + Math.min(...l.map(MINERIA.golpes)) + ' a ' + Math.max(...l.map(MINERIA.golpes)); }; const s = [cuenta('bosque, 150 m', c.x - 230, c.z, 150)]; let M = null; for (let r = 200; r < 3000 && !M; r += 60) for (let a = 0; a < 6.28; a += 0.3) { const x = c.x + Math.cos(a) * r, z = c.z + Math.sin(a) * r; if (AGUA.relieve(x, z) > 70) { M = [x, z]; break; } } if (M) s.push(cuenta('montaña, 150 m', ...M, 150)); s.push('repetidos ' + (LAS_P.length - new Set(LAS_P.map(q => q.id)).size)); return s.join('\n'); }));
  const ir = q => p.evaluate(q => { const l = LAS_P.filter(r => !TALAR.talados.has(r.id)).sort((a, b) => a.e - b.e), llano = r => { const d = r.e * 0.8 + 1; return Math.abs(AGUA.relieve(r.x - d, r.z) - r.y) < 0.7; }, L = l.filter(llano); window.LA_P = q === 'chica' ? L[2] : q === 'mediana' ? L.reduce((m, r) => (Math.abs(r.e - 1.3) < Math.abs(m.e - 1.3) ? r : m)) : L.at(-1); const j = JUG[0], R = LA_P; BIOMAS.zona(R.x, R.z, 40); j.P.x = R.x - R.e * 0.8 - (R.e > 2 ? 1.35 : 0.7) - j.WR.x; j.P.z = R.z - j.WR.z; j.P.y = j.P.vx = j.P.vz = 0; j.P.yaw = Math.PI / 2; j.P.pitch = -0.25; j.CAM.fp = true; j.CAM.c = 0; return q + ' ' + R.e.toFixed(2) + ' da ' + MINERIA.deja(R).length + ' en ' + MINERIA.golpes(R); }, q);
  const est = async n => console.log('  ' + n.padEnd(16), await p.us(), await p.evaluate(() => JSON.stringify({ rota: TALAR.talados.has(LA_P.id), sigue: MINERIA.rocas(LA_P.x, LA_P.z, 1).length, piso: CONSTRUIR.muebles().filter(m => m.mueble === 'progresion:hallado' && Math.hypot(m.x - LA_P.x, m.z - LA_P.z) < 2).map(m => TALAR.cuenta.tro[m.clave].length) })));
  const manos = q => p.evaluate(q => PESCA.taller().cambiarManos(JUG[0], [0, q ? [q, 'm|' + q + 'prueba'] : 0]), q);
  let i = 0;
  for (const q of ['chica', 'mediana', 'grande']) {
    i++; await manos(0); console.log(await ir(q)); await W(3500); if (i === 2) { await est('sin nada'); await manos('hacha'); await W(900); await est('con hacha'); console.log('  el hacha la ve?', await p.evaluate(() => TALAR.arbol()?.q?.[0] ?? null)); }
    await manos('pico'); await W(1200); await est('con pico'); await foto(q + '1'); await p.E1(); await W(700); await foto(q + '2');
    for (let k = 0; k < 14 && !(await p.evaluate(() => TALAR.talados.has(LA_P.id))); k++) await W(1500);
    await W(900); await est('picó'); await foto(q + '3');
    if (i === 2) { await p.evaluate(() => { const m = CONSTRUIR.muebles().find(m => m.mueble === 'progresion:hallado' && Math.hypot(m.x - LA_P.x, m.z - LA_P.z) < 2), j = JUG[0]; j.P.x = m.x - 0.9 - j.WR.x; j.P.z = m.z - j.WR.z; j.P.pitch = -1.05; }); await W(1200); await est('mira el montón'); await p.E1(); await W(800); await est('agarró'); }
  }
  console.log('ERRORES', p.E.slice(0, 5)); await b.close(); process.exit();
})().catch(e => { console.log(String(e).slice(0, 900)); process.exit(1); });
