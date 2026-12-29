// el revólver apuntando con el clic derecho, contra un arbusto y de noche. node revolver-apunta.js
const B = require('./base.js');
(async () => {
  const P = 8300 + Math.floor(Math.random() * 400); await B.server(P);
  const b = await B.abrir(), p = await B.pagina(b, { port: P }), W = ms => p.waitForTimeout(ms), foto = n => p.screenshot({ path: B.foto(`revap-${n}.png`) });
  await p.ir(); await p.boton('Nueva partida'); await W(800); await p.boton('Empezar'); await W(5000);
  await p.evaluate(() => { setHour(11); PESCA.taller().cambiarManos(JUG[0], [0, ['revolver', 'm|revprueba']]); MOTOR.cuando('cuadro', () => { if (window.QUIETO) for (const r of REVOLVER.rayos) r.t = 0.02; }); });
  // al bosque, a 5 metros de un arbusto
  await p.evaluate(() => { const j = JUG[0]; window.IR = () => { const x0 = j.P.x + j.WR.x, z0 = j.P.z + j.WR.z; for (let r = 20; r < 260; r += 20) for (let a = 0; a < 6.28; a += 0.4) { const m = TALAR.matas(x0 + Math.cos(a) * r, z0 + Math.sin(a) * r, 15)[0]; if (m) return m; } }; window.M = IR(); });
  if (!(await p.evaluate(() => !!M))) { await p.evaluate(() => { const j = JUG[0]; j.P.x += 90; }); await W(6000); await p.evaluate(() => { M = IR(); }); }
  const poner = () => p.evaluate(() => { const j = JUG[0], W = j.WR; j.P.x = M[1] - 4 - W.x; j.P.z = M[2] - W.z; j.P.g = AGUA.piso(M[1] - 4, M[2]); j.P.yaw = Math.PI / 2; j.CAM.fp = true; j.P.pitch = Math.atan2(M[7] + 0.5 - j.P.g - 1.65, 4); return [M[0], TALAR.talados.has(M[9])]; });
  console.log('arbusto', await poner()); await W(3500); await poner(); await W(800);
  await p.mouse.click(640, 360); await W(500); console.log('mouse tomado', await p.evaluate(() => !!document.pointerLockElement));
  await poner(); await p.mouse.down({ button: 'right' }); await W(900); await foto('1'); await p.evaluate(() => { window.QUIETO = 1; }); await p.mouse.down(); await p.mouse.up(); await W(500); await foto('2'); await p.evaluate(() => { window.QUIETO = 0; }); await W(1500);
  // desde varios lados, qué encuentra la luz yendo derecho a cada arbusto de la zona
  console.log('rayos a los arbustos', await p.evaluate(() => { const c = {}; for (const m of TALAR.matas(M[1], M[2], 30)) for (const a of [0, 1.6, 3.1, 4.7]) { const y = AGUA.piso(m[1] + Math.cos(a) * 3, m[2] + Math.sin(a) * 3) + 1.6, o = [m[1] + Math.cos(a) * 3, y, m[2] + Math.sin(a) * 3], d = [m[1] - o[0], m[7] + 0.6 - y, m[2] - o[2]], n = Math.hypot(...d), r = REVOLVER.rayo(o, d.map(q => q / n)), k = (r.en?.q || 'nada') + (r.en?.m ? (r.en.m[9] === m[9] ? ' ese' : ' otro') : ''); c[k] = (c[k] || 0) + 1; } return JSON.stringify(c); }));
  await p.evaluate(() => { const j = JUG[0], v = MOTOR.ojo; j.P.x = M[1] + 1.6 - j.WR.x; j.P.z = M[2] + 1.6 - j.WR.z; j.P.yaw = -Math.PI / 4; j.P.pitch = -0.4; }); await W(1500); await p.mouse.down(); await p.mouse.up(); await W(900); console.log('se rompió', await p.evaluate(() => [TALAR.talados.has(M[9]), REVOLVER.mio.cam.join('')])); await p.mouse.up({ button: 'right' });
  await p.evaluate(() => { JUG[0].CAM.fp = false; JUG[0].CAM.d = 3; setHour(23); }); await W(2000); await p.evaluate(() => { window.QUIETO = 1; REVOLVER.tirar(); }); await W(500); await foto('3'); await p.evaluate(() => { window.QUIETO = 0; }); await W(900);
  await p.keyboard.press('KeyR'); await W(2000); await foto('4'); await p.keyboard.press('KeyR'); await W(1200); console.log('vuelve', await p.evaluate(() => [CAM.fp, !!JUG[0].paso, REVOLVER.de(JUG[0]).abre]));
  console.log('ERRORES', p.E.slice(0, 5)); await b.close(); process.exit();
})().catch(e => { console.log(String(e).slice(0, 900)); process.exit(1); });
