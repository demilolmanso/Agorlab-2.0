// los choques de la camioneta: contra un árbol suena a tronco y ramas, contra una casa no; la puerta de la casa, la lluvia bajo techo, el celular y el hacha. node sonidos-camioneta.js
const B = require('./base.js'), fs = require('fs'), r = fs.readFileSync;
fs.readFileSync = (f, ...a) => {
  if (!/progresion\.landsmod$/.test(String(f))) return r(f, ...a);
  const t = r(f, 'utf8').replace('function viajesDormido(', 'window.__D={arboles:()=>[...PARCELAS_B.values()].flatMap(p=>p.todo).filter(q=>FORMAS_B[q[0]]?.tronco&&q[0].slice(0,4)!=="roca"),c:CUENTA};function viajesDormido(');
  return a[0] ? t : Buffer.from(t);
};
(async () => {
  const P = 8300 + Math.floor(Math.random() * 400); await B.server(P);
  const b = await B.abrir(), p = await B.pagina(b, { port: P }), W = ms => p.waitForTimeout(ms);
  await p.ir(); await p.boton('Nueva partida'); await W(800); await p.boton('Empezar'); await W(5000);
  await p.evaluate(() => { window.DIJO = []; const r = MOTOR.ruido; MOTOR.ruido = (n, v, o) => { DIJO.push(n + ' ' + (+(v || 1)).toFixed(2)); return r(n, v, o); }; setHour(10); }); await p.mouse.click(500, 300); await W(1000);
  const dijo = async n => { console.log(n.padEnd(26), await p.evaluate(() => { const d = DIJO.join(', '); DIJO = []; return d + ' || ' + RUIDOS.bucles().join(', ') + ' || adentro ' + MOTOR.adentro.que + ' ' + MOTOR.adentro.k.toFixed(1); })); };
  // delante de un árbol, y a fondo
  console.log(await p.evaluate(() => { const c = CONSTRUIR.muebles().find(m => /carpa/.test(m.mueble)); BIOMAS.zona(c.x - 230, c.z, 140); const l = __D.arboles().filter(q => /pino|abedul/.test(q[0]) && Math.abs(AGUA.relieve(q[1] + 9, q[2]) - q[7]) < 1.2); let m = null; for (const q of l) { if (!l.some(o => o !== q && o[1] > q[1] - 2 && o[1] < q[1] + 14 && Math.abs(o[2] - q[2]) < 4)) { m = q; break; } } window.ARB = m || l[0]; const x = ARB[1] + 9, z = ARB[2]; const j = JUG[0], W = j.WR; W.x = Math.round(x / 4096) * 4096; W.z = Math.round(z / 4096) * 4096; j.P.x = x + 1.6 - W.x; j.P.z = z + 1.7 - W.z; j.P.g = AGUA.relieve(x, z); j.P.y = 0; CONSTRUIR.cambiar([['m|nave7', ['progresion:nave', 0, x, +AGUA.relieve(x, z).toFixed(3), z, 6, 0, 0, 0]]]); return [ARB[0], !!m]; }));
  await W(4000); await p.evaluate(() => { const N = NAVE.todas().find(n => n.clave === 'm|nave7'), j = JUG[0]; window.LA_N = N; N.giro = -Math.PI / 2; N.va = N.giro; j.CAM.fp = true; const L = [Math.cos(N.giro), -Math.sin(N.giro)]; j.P.x = N.x + L[0] * 1.7 - j.WR.x; j.P.z = N.z + L[1] * 1.7 - j.WR.z; j.P.yaw = Math.atan2(-L[0], L[1]); j.P.pitch = -0.2; DIJO = []; }); await W(1200); console.log(await p.us(), await p.evaluate(() => LA_N.giro)); await p.E1(); await W(900); await dijo('sube');
  await p.evaluate(() => dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyW', bubbles: true }))); await W(3500); await p.evaluate(() => dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyW', bubbles: true }))); await dijo('contra el árbol'); await W(1500); await p.E1(); await W(1200); await dijo('baja');
  // la lluvia, afuera y adentro de una casa con puerta
  await p.evaluate(() => { const j = JUG[0]; CLIMA.elegir('tormenta'); }); await W(20000); console.log('lluvia', await p.evaluate(() => [CLIMA.lluvia, CLIMA.tormenta])); await dijo('llueve');
  await p.evaluate(() => MOTOR.menu()); await W(1200); await dijo('celular'); await p.evaluate(() => MOTOR.menu(true)); await W(900); await dijo('lo guarda');
  // talar
  await p.evaluate(() => { const j = JUG[0]; j.P.x = ARB[1] + 1.15 - j.WR.x; j.P.z = ARB[2] - j.WR.z; j.P.yaw = -Math.PI / 2; j.P.pitch = -0.1; PESCA.taller().cambiarManos(j, [0, ['hacha', 'm|h1']]); }); await W(1500); console.log(await p.us()); await p.E1(); await W(4000); await dijo('tala');
  console.log('ERRORES', p.E.slice(0, 6)); await b.close(); process.exit();
})().catch(e => { console.log(String(e).slice(0, 900)); process.exit(1); });
