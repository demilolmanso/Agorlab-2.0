// teclas al azar arriba y abajo de la camioneta
const B = require('./base');
(async () => {
  const port = 8370 + (+process.argv[2] || 0), X0 = +(process.argv[3] || 512400);
  await B.server(port);
  const b = await B.abrir(), p = await B.pagina(b, { port, nom: 'Ana' });
  p.on('console', m => /error|warn/.test(m.type()) && !/WebGL|404|ERR_|No hay un sonido/.test(m.text()) && console.log('>C', m.text().slice(0, 600)));
  await p.ir(); await p.boton('Nueva partida'); await p.waitForTimeout(500); await p.boton('Empezar'); await p.waitForTimeout(4000);
  await p.evaluate(() => { setHour(10); const N0 = CONSTRUIR.muebles().find(m => m.mueble === 'progresion:nave'); if (!N0) CONSTRUIR.cambiar([['m|nave1', ['progresion:nave', 0, 10, +AGUA.piso(10, -600).toFixed(3), -600, 0, 0, 0, 0]]]); TALAR.cuenta.av = { [N0?.clave || 'm|nave1']: 1 }; PESCA.taller().cambiarManos(JUG[0], [['revolver', 'm|rev9'], 0]); });
  await p.waitForFunction(() => NAVE.todas().length);
  await p.evaluate(x => { const N = NAVE.todas()[0]; NAVE.subirse(N); NAVE.cambiarModo(); Object.assign(N, { x, z: 300, y: AGUA.piso(x, 300) + 30, despega: 0, alas: 1, mando: 0, vel: 0 }); }, X0);
  const seq = [], T = Date.now(), K_ = ['KeyE', 'KeyE', 'KeyE', 'KeyR', 'KeyR', 'KeyZ', 'KeyF', 'KeyC', 'KeyV', 'KeyN', 'KeyG', 'KeyQ', 'KeyX', 'Space', 'KeyB'];
  let mal = 0;
  while (Date.now() - T < 200000 && mal < 4) {
    const k = K_[Math.random() * K_.length | 0], w = ['KeyW', 'KeyS', 'KeyD', 'ShiftLeft'][Math.random() * 4 | 0];
    const anda = Math.random() < 0.5;
    if (anda) await p.keyboard.down(w);
    await p.keyboard.down(k); await p.waitForTimeout(40 + Math.random() * 120); await p.keyboard.up(k);
    await p.waitForTimeout(Math.random() < 0.4 ? 1500 : 250);
    if (anda) await p.keyboard.up(w);
    seq.push(k + (anda ? '+' + w : ''));
    const e = await p.evaluate(() => { const N = NAVE.mia(), n = JUG[0].paso?.name || ''; return { pil: !!N, paso: n, vu: N?.vuela, baja: N?.baja, cls: /enNave/.test(document.body.className), rev: !!REVOLVER.abierto, ocu: CONSTRUIR.ocupado, lejos: Math.round(Math.hypot(P.x + WR.x - NAVE.todas()[0]?.x, P.z + WR.z - NAVE.todas()[0]?.z)), n: NAVE.todas().length, v: VIDA.v, x: Math.round(P.x + WR.x), noche: document.getElementById('prNoche').style.opacity }; }).catch(x => ({ x: String(x) }));
    seq.push(JSON.stringify(e));
    if (e.pil !== (e.paso === 'pilotear') || !e.n || (e.x < 1000 && X0 > 1e5)) { mal++; console.log('MAL', seq.slice(-14).join('\n   ')); await p.screenshot({ path: B.foto('mono' + process.argv[2] + '-' + mal + '.png') }); if (e.pil) await p.evaluate(() => NAVE.bajarse(1)); await p.evaluate(x => { P.x = NAVE.todas()[0]?.x + 3 - WR.x; P.z = NAVE.todas()[0]?.z - WR.z; }); }
    // vuelve a la camioneta si se alejó a pie
    else if (!e.pil && !e.paso && Math.random() < 0.35) await p.evaluate(() => { const N = NAVE.todas()[0]; if (!JUG[0].paso) NAVE.subirse(N); });
    if (p.E.length) console.log('ERR', p.E.splice(0, 2).join().slice(0, 700), seq.slice(-4).join(' '));
  }
  console.log('fin', seq.length / 2, 'teclas', seq.at(-1));
  await b.close(); process.exit();
})().catch(e => { console.log('XX', e); process.exit(1); });
