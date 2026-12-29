// las grietas de las rocas, golpe por golpe: una mediana y una grande de la Tierra, y dos de la luna. node grietas.js
const B = require('./base.js');
(async () => {
  const P = 8300 + Math.floor(Math.random() * 400); await B.server(P);
  const b = await B.abrir(), p = await B.pagina(b, { port: P }), W = ms => p.waitForTimeout(ms);
  await p.ir(); await p.boton('Nueva partida'); await W(800); await p.boton('Empezar'); await W(5000);
  const poner = () => p.evaluate(() => { const j = JUG[0], R = LA_G, d = (R.tierra ? 0.8 : 0.62) * R.e + 1.15, W = j.WR, x = R.x - d, z = R.z; W.x = Math.round(x / 4096) * 4096; W.z = Math.round(z / 4096) * 4096; j.P.x = x - W.x; j.P.z = z - W.z; j.P.g = AGUA.relieve(x, z); j.P.y = j.P.vx = j.P.vz = 0; j.P.yaw = Math.PI / 2; j.P.pitch = Math.atan2(R.y + 0.4 * R.e - j.P.g - 1.65, d); j.CAM.fp = true; j.CAM.c = 0; return [R.id, +R.e.toFixed(2), MINERIA.golpes(R)]; });
  for (const q of ['mediana', 'grande', 'hierro', 'cristal']) {
    await p.evaluate(q => { setHour(11); const c = CONSTRUIR.muebles().find(m => /carpa/.test(m.mueble)), llano = r => Math.abs(AGUA.relieve(r.x - r.e * 0.8 - 1, r.z) - r.y) < 0.5; let l;
      if (/ana|nde/.test(q)) { BIOMAS.zona(c.x - 230, c.z, 140); l = MINERIA.rocas(c.x - 230, c.z, 140).filter(llano).sort((a, b) => a.e - b.e); window.LA_G = q === 'grande' ? l.at(-1) : l.reduce((m, r) => (Math.abs(r.e - 1) < Math.abs(m.e - 1) ? r : m)); }
      else for (let i = -6; i < 7 && !(window.LA_G?.id < 2e9 && LA_G.raro === (q === 'cristal')); i++) for (let k = -6; k < 7; k++) { const r = MINERIA.crater(0, i, k).filter(llano).find(r => r.raro === (q === 'cristal')); if (r) { window.LA_G = r; break; } } }, q);
    await poner(); await W(4000); console.log(q, await poner()); await W(500);
    const n = await p.evaluate(() => MINERIA.golpes(LA_G));
    for (let i = 1; i < n; i++) {
      const ms = await p.evaluate(i => { const j = JUG[0], R = LA_G, a = R.tierra ? 0.8 * R.e - 0.12 : 0.38 * R.e, t = performance.now(); AGRIETAR(R, [R.x - a, R.y + (R.tierra ? Math.min(0.8, Math.max(0.25, 0.46 * R.e)) : 0.46 * R.e), R.z], i, [j.P.x + j.WR.x, j.P.g + 1.3, j.P.z + j.WR.z]); return +(performance.now() - t).toFixed(1); }, i);
      await W(900); if (i === 1 || i === Math.ceil(n / 2) || i === n - 1) { await p.screenshot({ path: B.foto(`grieta-${q}-${i === 1 ? 1 : i === n - 1 ? 3 : 2}.png`) }); console.log('  golpe', i, 'de', n, 'tardó', ms, 'ms, puntas', await p.evaluate(() => MINERIA.grietas.get(LA_G.id)?.n)); }
    }
  }
  console.log('ERRORES', p.E.slice(0, 5)); await b.close(); process.exit();
})().catch(e => { console.log(String(e).slice(0, 900)); process.exit(1); });
