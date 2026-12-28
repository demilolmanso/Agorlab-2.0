// soltarse volando sin nave: cerca de la Tierra se cae, en el medio se flota, cerca de la luna se cae a la luna. La camioneta derecho sobre la luna: no tiene que subir. El fondo del celular y las marcas de derrape. node espacio-flota.js [flota|luna|derrape]
const B = require('./base.js'), solo = process.argv[2];
(async () => {
  const P = 8500 + Math.floor(Math.random() * 300); await B.server(P);
  const b = await B.abrir(), p = await B.pagina(b, { port: P }), W = ms => p.waitForTimeout(ms), foto = n => p.screenshot({ path: B.foto(`flota-${n}.png`) });
  await p.ir(); await p.boton('Nueva partida'); await W(800); await p.evaluate(() => [...document.querySelectorAll('button')].find(b => b.offsetParent && /libre/i.test(b.textContent))?.click()); await W(500);
  await p.boton('Empezar'); await W(5000); await p.evaluate(() => { setHour(11); window.YO = () => { const j = JUG[0]; return { x: Math.round(j.P.x + j.WR.x), y: +(j.P.y + j.P.g + ESPACIOX()).toFixed(0), v: [j.P.vx, j.P.vy, j.P.vz].map(v => +v.toFixed(1)), vuela: ICARO.volando }; }; window.ESPACIOX = () => 0; });
  if (!solo || solo === 'flota') {
    await p.evaluate(() => PESCA.taller().cambiarManos(JUG[0], [0, 0])); await p.keyboard.press('Space'); await W(90); await p.keyboard.press('Space'); await W(700);
    for (const [n, x, y] of [['tierra 1500', null, 1500], ['medio 9500', null, 9500], ['luna 700', 204800 + 600, 700]]) {
      if (!(await p.evaluate(() => ICARO.volando))) { await p.keyboard.press('Space'); await W(90); await p.keyboard.press('Space'); await W(700); }
      await p.evaluate(([x, y]) => { const P = JUG[0].P; if (x) { P.x = x - JUG[0].WR.x; P.z = 300 - JUG[0].WR.z; } P.y = y; P.vx = P.vz = 0; P.vy = -8; }, [x, y]); await W(600);
      await p.keyboard.press('Space'); await W(90); await p.keyboard.press('Space'); await W(300);
      const a = await p.evaluate(() => YO()); await W(5000); const c = await p.evaluate(() => YO()); console.log(n, '· gravedad', await p.evaluate(() => MUNDO.gravedad().toFixed(2)), JSON.stringify(a), '→', JSON.stringify(c)); await foto('a-' + n.replace(' ', '-'));
      await p.keyboard.press('Space'); await W(90); await p.keyboard.press('Space'); await W(500);
    }
  }
  const nave = (x, z) => p.evaluate(([x, z]) => { const m = JUG[0]; x ??= m.P.x + m.WR.x + 5; z ??= m.P.z + m.WR.z; CONSTRUIR.cambiar([['m|nave1', ['progresion:nave', 0, +x.toFixed(2), +AGUA.piso(x, z).toFixed(3), +z.toFixed(2), 0, 0, 0, 0]]]); }, [x, z]).then(() => p.waitForFunction(() => NAVE.todas().length)).then(() => p.evaluate(() => { const N = NAVE.todas()[0]; JUG[0].P.x = N.x - JUG[0].WR.x + 2; JUG[0].P.z = N.z - JUG[0].WR.z; NAVE.subirse(N); CAM.fp = false; }));
  if (!solo || solo === 'luna') {
    await nave(204800 + 600, 100); await W(1000);
    for (const alto of [400, 1500, 2300]) {
      await p.evaluate(y => { const N = NAVE.todas()[0]; if (!N.vuela) NAVE.cambiarModo(); Object.assign(N, { y, vuela: 1, despega: 0, x: 204800 + 600, z: 100, giro: 1.57, cab: 0, rollo: 0, vx: 0, vy: 0, vz: 0 }); }, alto); await W(300);
      await p.keyboard.down('w'); await p.keyboard.down('Shift'); const L = []; for (let i = 0; i < 7; i++) { await W(1500); L.push(await p.evaluate(() => { const N = NAVE.todas()[0]; return [Math.round(N.x - 204800), Math.round(N.y), +N.cab.toFixed(2)].join('/'); })); }
      await p.keyboard.up('w'); await p.keyboard.up('Shift'); console.log('luna derecho', alto, L.join('  ')); await foto('b-luna-' + alto);
    }
    await p.evaluate(() => MOTOR.menu(false)); await W(900); await foto('c-celular'); await p.evaluate(() => MOTOR.menu(true)); await W(400);
    await p.evaluate(() => { const N = NAVE.todas()[0]; Object.assign(N, { y: AGUA.piso(N.x, N.z), vuela: 0, vx: 0, vy: 0, vz: 0, v: 0 }); });
  } else if (solo) await nave();
  // en el pasto, en la arena y en la luna: acelera, dobla con el freno de mano, y se mira de arriba
  if (!solo || solo === 'derrape') for (const [n, x, z] of [['pasto', 20, -632], ['arena', 0, -632], ['luna', 204800 + 6700, 200]]) {
    await p.evaluate(() => { CAM.d = 5; JUG[0].P.pitch = -0.1; });
    await p.evaluate(([x, z, arena]) => { const N = NAVE.todas()[0]; if (arena) for (let i = -600; i < 600; i++) if (AGUA.costa(i, z) > -26 && AGUA.costa(i, z) < -16) { x = i; break; } Object.assign(N, { x, z, y: AGUA.piso(x, z), vuela: 0, v: 0, vx: 0, vy: 0, vz: 0, giro: 0, va: 0, cab: 0, vuelco: 0 }); JUG[0].P.x = x - JUG[0].WR.x; JUG[0].P.z = z - JUG[0].WR.z; }, [x, z, n === 'arena']); await W(2500);
    await p.keyboard.down('w'); await W(2600); await p.keyboard.down('a'); await p.keyboard.down('Space'); await W(1200); await p.keyboard.up('Space'); await W(500); await foto('d-' + n); await p.keyboard.up('a'); await p.keyboard.up('w'); await p.keyboard.down('Space'); await W(1500); await p.keyboard.up('Space');
    await p.evaluate(() => { CAM.d = 9; JUG[0].P.pitch = -0.7; JUG[0].P.yaw += 2.4; }); await W(1500); await foto('e-' + n + '-arriba');
  }
  console.log('ERRORES', p.E.slice(0, 5)); process.exit();
})().catch(e => { console.log(e); process.exit(1); });
