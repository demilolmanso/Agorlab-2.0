// qué suena con cada cosa, y qué tan fuerte sale en total: pasos por piso, saltar, el bosque de día y de noche, la lluvia, el mar, la camioneta (andar, chocar un árbol), el revólver, el celular, vender. node sonidos.js
const B = require('./base.js');
(async () => {
  const P = 8300 + Math.floor(Math.random() * 400); await B.server(P);
  const b = await B.abrir(), p = await B.pagina(b, { port: P }), W = ms => p.waitForTimeout(ms);
  await p.addInitScript(() => { window.DIJO = {}; const c = AudioNode.prototype.connect; AudioNode.prototype.connect = function (d, ...r) { if (d instanceof AudioDestinationNode) { const an = d.context.__an ||= (() => { const a = d.context.createAnalyser(); a.fftSize = 8192; return a; })(); c.call(this, an); } return c.call(this, d, ...r); }; });
  await p.ir(); await p.boton('Nueva partida'); await W(800); await p.boton('Empezar'); await W(5000);
  await p.evaluate(() => { const r = MOTOR.ruido; MOTOR.ruido = (n, v, o) => { (DIJO[n] ||= []).push(+(v || 1).toFixed(2)); return r(n, v, o); }; });
  await p.mouse.click(500, 300); await W(1500);
  const que = async (n, ms = 2500) => { await p.evaluate(() => { DIJO = {}; }); let mx = 0, s = 0, k = 0; const t = Date.now(); while (Date.now() - t < ms) { const r = await p.evaluate(() => { const a = MOTOR.audio().__an; if (!a) return [0, 0]; const d = new Float32Array(a.fftSize); a.getFloatTimeDomainData(d); return [Math.max(...d.map(Math.abs)), Math.sqrt(d.reduce((s, x) => s + x * x, 0) / d.length)]; }); mx = Math.max(mx, r[0]); s += r[1]; k++; await W(60); }
    console.log(n.padEnd(22), 'pico', mx.toFixed(2), 'medio', (s / k).toFixed(3), '|', await p.evaluate(() => Object.entries(DIJO).map(([k, l]) => k + ' x' + l.length + ' ' + Math.max(...l)).join(', ') + ' || ' + RUIDOS.bucles().join(', ') + ' || piso ' + AMBIENTE.pisada() + ' adentro ' + MOTOR.adentro.que + MOTOR.adentro.k.toFixed(1))); };
  console.log('audio', await p.evaluate(() => [MOTOR.audio().state, RUIDOS.listo()]));
  const T = (c, si) => p.evaluate(([c, si]) => dispatchEvent(new KeyboardEvent(si ? 'keydown' : 'keyup', { code: c, bubbles: true })), [c, si]), camina = async (n, run) => { if (run) await T('ShiftLeft', 1); await T('KeyW', 1); await que(n); await T('KeyW', 0); if (run) await T('ShiftLeft', 0); await W(500); };
  await p.evaluate(() => setHour(9)); await que('quieto en la playa'); await camina('camina en la playa');
  const bosque = () => p.evaluate(() => { const j = JUG[0]; const c = CONSTRUIR.muebles().find(m => /carpa/.test(m.mueble)); let m = null; for (let r = 60; r < 300 && !m; r += 15) for (let a = 0; a < 6.28; a += 0.3) { const x = c.x + Math.cos(a) * r, z = c.z + Math.sin(a) * r; if (BIOMAS.bosque(x, z) > 0.6 && AGUA.costa(x, z) < -70) { m = [x, z]; break; } } j.P.x = m[0] - j.WR.x; j.P.z = m[1] - j.WR.z; j.P.g = AGUA.piso(...m); j.P.y = 0; return m; });
  console.log('bosque', await bosque()); await W(4000); await que('bosque de día'); await camina('camina en el bosque'); await camina('corre en el bosque', 1); await T('Space', 1); await W(100); await T('Space', 0); await que('salta', 1800);
  await p.evaluate(() => setHour(23)); await W(3000); await que('bosque de noche');
  await p.evaluate(() => { setHour(12); CLIMA.elegir('tormenta'); }); await W(9000); await que('tormenta en el bosque'); await p.evaluate(() => CLIMA.elegir('despejado')); await W(3000);
  // herramientas
  await p.evaluate(() => PESCA.taller().cambiarManos(JUG[0], [0, ['revolver', 'm|rev1']])); await W(600); await p.evaluate(() => REVOLVER.tirar()); await que('tiro', 1500); await p.evaluate(() => { REVOLVER.mio.cam.fill(0); REVOLVER.tirar(); }); await que('gatillo sin carga', 1200); await p.evaluate(() => PESCA.taller().cambiarManos(JUG[0], [0, 0]));
  // celular y plata
  await p.evaluate(() => MOTOR.menu()); await que('abre el celular', 1200); await p.evaluate(() => MOTOR.menu(true)); await W(700); await p.evaluate(() => { TALAR.cuenta.cred += 500; }); await que('cobra', 1200);
  // la camioneta contra un árbol
  console.log('árbol', await p.evaluate(() => { const j = JUG[0], x0 = j.P.x + j.WR.x, z0 = j.P.z + j.WR.z; const N = NAVE.todas()[0]; return !!N && [N.x, N.z, x0, z0]; }));
  await p.evaluate(() => { const j = JUG[0], x = j.P.x + j.WR.x, z = j.P.z + j.WR.z; const m = CONSTRUIR.muebles().find(m => m.mueble === 'progresion:nave'); CONSTRUIR.cambiar([['m|nave7', ['progresion:nave', 0, x + 3, +AGUA.piso(x + 3, z).toFixed(3), z, 0, 0, 0, 0]]]); }); await W(2500);
  await p.evaluate(() => { const N = NAVE.todas().find(n => n.clave === 'm|nave7') || NAVE.todas()[0]; window.LA_N = N; const j = JUG[0]; j.P.x = N.x + Math.cos(N.giro) * 1.6 - j.WR.x; j.P.z = N.z - Math.sin(N.giro) * 1.6 - j.WR.z; NAVE.subir?.(N); }); await W(500);
  if (!(await p.evaluate(() => !!JUG[0].paso))) { await p.evaluate(() => { const N = LA_N, j = JUG[0]; j.CAM.fp = true; const x = N.x - j.P.x - j.WR.x, z = N.z - j.P.z - j.WR.z; j.P.yaw = Math.atan2(x, -z); j.P.pitch = -0.2; }); await W(900); console.log(await p.us()); await p.E1(); }
  await que('sube'); await T('KeyW', 1); await que('acelera', 6000); await que('sigue', 8000); await T('KeyW', 0); await que('suelta', 2000);
  console.log('ERRORES', p.E.slice(0, 6)); await b.close(); process.exit();
})().catch(e => { console.log(String(e).slice(0, 900)); process.exit(1); });
