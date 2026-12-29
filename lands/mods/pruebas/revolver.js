// el revólver: llevarlo, tirar con y sin carga, abrirlo, sacar y poner de a una, girarlo fuerte, vaciar, llenar, cargar al lado de una batería y que quede guardado. node revolver.js
const B = require('./base.js'), fs = require('fs'), r = fs.readFileSync;
fs.readFileSync = (f, ...a) => {
  if (!/progresion\.landsmod$/.test(String(f))) return r(f, ...a);
  const t = r(f, 'utf8').replace('function viajesDormido(', 'window.__D={guarda:()=>guardarDia()};function viajesDormido(');
  return a[0] ? t : Buffer.from(t);
};
(async () => {
  const P = 8300 + Math.floor(Math.random() * 400); await B.server(P);
  const b = await B.abrir(), p = await B.pagina(b, { port: P }), W = ms => p.waitForTimeout(ms), foto = n => p.screenshot({ path: B.foto(`rev-${n}.png`) });
  await p.ir(); await p.boton('Nueva partida'); await W(800); await p.boton('Empezar'); await W(5000);
  await p.evaluate(() => { setHour(11); JUG[0].P.pitch = -0.05; PESCA.taller().cambiarManos(JUG[0], [0, ['revolver', 'm|revprueba']]); });
  const est = async n => console.log(n.padEnd(24), await p.evaluate(() => { const m = REVOLVER.mio, g = REVOLVER.de(JUG[0]); return m ? `${m.cam.join('')} arriba ${m.pos} repuesto ${m.ll}/${m.ga} | giro ${(g.ang / (Math.PI / 3)).toFixed(2)} w ${g.w.toFixed(1)} abre ${g.abre.toFixed(2)} | ${document.getElementById('revL').innerText.replace(/\n+/g, ' / ')}` : 'sin revolver'; }));
  await W(1500); await est('en la mano'); await p.evaluate(() => { CAM.d = 1.7; JUG[0].P.yaw += 0.9; }); await W(700); await foto('1');
  // de costado, y tirando
  const tira = () => p.evaluate(() => REVOLVER.tirar());
  await tira(); await W(330); await foto('2'); await W(900); await est('un tiro');
  await p.evaluate(() => { CAM.fp = true; }); await W(1200); await foto('3'); await p.evaluate(() => { window.QUIETO = 1; MOTOR.cuando('cuadro', () => { if (window.QUIETO) for (const r of REVOLVER.rayos) r.t = 0.02; }); REVOLVER.tirar(); }); await W(400); await foto('4'); await p.evaluate(() => { window.QUIETO = 0; }); await W(700);
  // abierto
  await p.keyboard.press('KeyR'); await W(1600); await est('abierto'); await foto('5');
  const L = () => p.evaluate(() => REVOLVER.lugares().map(q => [q.x, q.y])), toca = async i => { const l = await L(); await p.mouse.move(l[i][0], l[i][1]); await p.mouse.down(); await W(60); await p.mouse.up(); };
  await toca(1); await W(120); await foto('6'); await W(700); await est('tocó la 1 (gastada)'); await toca(3); await W(700); await est('tocó la 3'); await toca(3); await W(700); await est('la vuelve a poner'); await foto('7');
  await p.keyboard.press('KeyQ'); await W(150); await foto('8'); await W(800); await est('Q vacía'); await toca(2); await W(700); await est('una sola'); await foto('9');
  await p.evaluate(() => REVOLVER.girar()); const t0 = Date.now(); await W(300); await est('girando'); await foto('10');
  await p.waitForFunction(() => REVOLVER.de(JUG[0]).w === 0, null, { timeout: 30000 }); console.log('frenó en', ((Date.now() - t0) / 1000).toFixed(1)); await est('frenó'); await foto('11');
  // arrastrado con envión
  { const l = await L(), c = l[6], r = Math.hypot(l[0][0] - c[0], l[0][1] - c[1]) * 1.3; await p.mouse.move(c[0] + r, c[1]); await p.mouse.down(); for (let i = 1; i < 9; i++) await p.mouse.move(c[0] + Math.cos(i * 0.25) * r, c[1] - Math.sin(i * 0.25) * r); await p.mouse.up(); await W(100); await est('con envión'); }
  await p.keyboard.press('KeyR'); await W(1300); await est('cerrado girando'); await foto('12');
  for (let i = 0; i < 6; i++) { await tira(); await W(700); await est('gatillo ' + (i + 1)); }
  await p.keyboard.press('KeyR'); await W(1500); await p.keyboard.press('KeyQ'); await W(800); await p.keyboard.press('KeyE'); await W(2200); await est('E llena'); await p.keyboard.press('KeyR'); await W(1200);
  // al lado de una batería
  await p.evaluate(() => { const j = JUG[0]; CONSTRUIR.cambiar([['m|bat1', ['electrical:bateria', 0, j.P.x + j.WR.x + 1.2, 0, j.P.z + j.WR.z, 0, 0, 99, 0]]]); }); await W(6000); await est('al lado de la bateria');
  console.log('dónde pega', await p.evaluate(() => { const v = MOTOR.ojo, W = JUG[0].WR; return JSON.stringify([-0.3, 0, 0.3].map(a => { const d = [Math.sin(a), -0.1, -Math.cos(a)], n = Math.hypot(...d), r = REVOLVER.rayo([v.eye[0] + W.x, v.eye[1], v.eye[2] + W.z], d.map(q => q / n)); return [r.en?.q, +Math.hypot(r.p[0] - v.eye[0] - W.x, r.p[2] - v.eye[2] - W.z).toFixed(1)]; })); }));
  // guardado
  await p.evaluate(() => __D.guarda()); await W(1200); const antes = await p.evaluate(() => TALAR.cuenta.rev['m|revprueba']); await p.reload(); await p.listo(); await W(2500); await p.evaluate(() => [...document.querySelectorAll('#prIni button')].filter(b => b.offsetParent)[0]?.click()); await W(5000);
  console.log('guardado', antes, await p.evaluate(() => JSON.stringify(TALAR.cuenta.rev)));
  await p.evaluate(() => { const j = JUG[0]; CONSTRUIR.cambiar([['m|rpiso', ['progresion:revolver', 0, j.P.x + j.WR.x + Math.sin(j.P.yaw) * 1.2, 0, j.P.z + j.WR.z - Math.cos(j.P.yaw) * 1.2, 1, 0, 0, 0]]]); j.P.pitch = -0.8; setHour(11); }); await W(1500); await foto('13'); console.log('en el piso', await p.us());
  console.log('ERRORES', p.E.slice(0, 6)); await b.close(); process.exit();
})().catch(e => { console.log(String(e).slice(0, 900)); process.exit(1); });
