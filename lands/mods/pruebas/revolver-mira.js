// apuntar por la mira del arma, en primera y en tercera persona: que la punta quede en el centro y que el tiro pegue ahí. También caminando, para arriba y para abajo. node revolver-mira.js
const B = require('./base.js');
(async () => {
  const P = 8300 + Math.floor(Math.random() * 400); await B.server(P); const b = await B.abrir(), p = await B.pagina(b, { port: P }), W = ms => p.waitForTimeout(ms), foto = n => p.screenshot({ path: B.foto(`revmira-${n}.png`) });
  await p.ir(); await p.boton('Nueva partida'); await W(800); await p.boton('Empezar'); await W(5000);
  await p.evaluate(() => { setHour(11); PESCA.taller().cambiarManos(JUG[0], [0, ['revolver', 'm|revprueba']]); const r = REVOLVER.rayos.push; REVOLVER.rayos.push = function (q) { window.ULT = q; return r.call(this, q); }; });
  await p.mouse.click(500, 300); await W(1800);
  let n = 0; for (const fp of [true, false]) for (const [que, pi, yaw, h] of [['derecho', -0.05, 1.2, 11], ['abajo', -0.6, 2.2, 11], ['arriba', 0.5, 4, 11], ['de noche', -0.05, 5.4, 23]]) {
    await p.evaluate(([fp, pi, yaw, h]) => { setHour(h); JUG[0].CAM.fp = fp; JUG[0].P.pitch = pi; JUG[0].P.yaw = yaw; REVOLVER.mio.cam.fill(1); }, [fp, pi, yaw, h]); await W(900);
    await p.mouse.down({ button: 'right' }); await W(2200); await foto(++n);
    const lugar = await p.evaluate(() => { const g = REVOLVER.de(JUG[0]), q = MOTOR.enPantalla(...g.en(0, 0.1015, 0.2455)), c = [innerWidth / 2, innerHeight / 2]; return [q.x - c[0], q.y - c[1]].map(v => +v.toFixed(1)); });
    await p.evaluate(() => REVOLVER.tirar()); await W(900);
    const pega = await p.evaluate(() => { const q = window.ULT && MOTOR.enPantalla(...ULT.b); return q ? [q.x - innerWidth / 2, q.y - innerHeight / 2].map(v => +v.toFixed(1)) : null; });
    console.log(fp ? 'primera' : 'tercera', que.padEnd(9), 'la punta, del centro', lugar.join(' '), '| el tiro', pega && pega.join(' '));
    if (que === 'derecho') { await p.keyboard.down('w'); await W(900); const l = []; for (let i = 0; i < 8; i++) { await W(70); l.push(await p.evaluate(() => { const q = MOTOR.enPantalla(...REVOLVER.de(JUG[0]).en(0, 0.1015, 0.2455)); return +(q.y - innerHeight / 2).toFixed(1); })); } await p.keyboard.up('w'); console.log('   caminando', l.join(' ')); }
    await p.mouse.up({ button: 'right' }); await W(900);
  }
  await foto('suelta'); console.log('ERRORES', p.E.slice(0, 6)); await b.close(); process.exit();
})().catch(e => { console.log(String(e).slice(0, 900)); process.exit(1); });
