// romper arbustos y pinitos: el cartel, los golpes, el atado que dejan, que con el hacha también, y que no vuelvan. node matas.js
const B = require('./base.js');
(async () => {
  const P = 8300 + Math.floor(Math.random() * 400); await B.server(P);
  const b = await B.abrir(), p = await B.pagina(b, { port: P }), W = ms => p.waitForTimeout(ms), foto = n => p.screenshot({ path: B.foto(`matas-${n}.png`) });
  await p.ir(); await p.boton('Nueva partida'); await W(800); await p.boton('Empezar'); await W(5000);
  await p.evaluate(() => { setHour(11); const c = CONSTRUIR.muebles().find(m => /carpa/.test(m.mueble)); window.LAS_M = BIOMAS.zona(c.x - 230, c.z, 120).filter(q => q[9] > 1e8); });
  console.log('hay', await p.evaluate(() => JSON.stringify([LAS_M.length, new Set(LAS_M.map(q => q[9])).size, [...new Set(LAS_M.map(q => q[0]))]])));
  const ir = (f, n = 0) => p.evaluate(([f, n]) => { const l = LAS_M.filter(q => q[0] === f && !TALAR.talados.has(q[9])).sort((a, b) => b[3] - a[3]); window.QM = l[n]; const j = JUG[0]; j.P.x = QM[1] - 1.3 - j.WR.x; j.P.z = QM[2] - j.WR.z; j.P.y = 0; j.P.yaw = Math.PI / 2; j.P.pitch = -0.25; j.CAM.fp = true; return f + ' ' + QM[3].toFixed(2); }, [f, n]);
  const est = async t => console.log(t.padEnd(18), await p.us(), await p.evaluate(() => JSON.stringify({ roto: TALAR.talados.has(QM[9]), atados: CONSTRUIR.muebles().filter(m => m.mueble === 'progresion:atado' && Math.hypot(m.x - QM[1], m.z - QM[2]) < 1).length })));
  for (const f of ['mata', 'pinito', 'mataflor']) {
    console.log(await ir(f, 2)); await W(3500); await est('adelante'); await foto(f + '1');
    for (let i = 0; i < 3 && !(await p.evaluate(() => TALAR.talados.has(QM[9]))); i++) { await p.E1(); await W(180); if (!i) await foto(f + '2'); await W(700); await est('E ' + (i + 1)); }
    await foto(f + '3');
  }
  await p.evaluate(() => PESCA.taller().cambiarManos(JUG[0], [0, ['hacha', 'm|hachaprueba']])); console.log(await ir('mata', 6)); await W(3000); await est('con el hacha');
  console.log('sin puntito: el hacha', await p.evaluate(() => JSON.stringify(TALAR.arbol()?.d ?? null)));
  await p.E1(); await W(1500); await est('E');
  console.log('ERRORES', p.E.slice(0, 5)); await b.close(); process.exit();
})().catch(e => { console.log(String(e).slice(0, 900)); process.exit(1); });
