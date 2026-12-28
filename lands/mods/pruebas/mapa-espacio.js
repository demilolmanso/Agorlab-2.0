// el mapa por capas: plano, la bola, el espacio entero, el de la luna, y la marca que dice para dónde volar. node mapa-espacio.js [cel]
const B = require('./base.js'), cel = process.argv[2] === 'cel' ? { width: 844, height: 390 } : null;
(async () => {
  const P = cel ? 8297 : 8296; await B.server(P);
  const b = await B.abrir(), p = await B.pagina(b, { port: P, cel }), W = ms => p.waitForTimeout(ms), foto = n => p.screenshot({ path: B.foto(`mapa-${cel ? 'cel-' : ''}${n}.png`) });
  await p.ir(); await p.boton('Nueva partida'); await W(800); await p.boton('Empezar'); await W(5000);
  const mapa = on => p.evaluate(on => { on ? PANELES.mapa.abrir() : MOTOR.menu(true); }, on);
  const barra = () => p.evaluate(() => document.getElementById('mpB').textContent);
  const caja = () => p.evaluate(() => { const r = document.getElementById('mpC').getBoundingClientRect(); return [r.left, r.top, r.width, r.height]; });
  const boton = t => p.evaluate(t => { const q = [...document.querySelectorAll('#mpB button,#mpC button')].find(b => b.textContent === t); q?.click(); return !!q; }, t);
  const lejos = async n => { for (let i = 0; i < n; i++) { await boton('−'); await W(60); } await W(500); };
  await p.evaluate(() => { setHour(10); CONSTRUIR.cambiar([['m|nave1', ['progresion:nave', 0, 46, +AGUA.piso(46, -632).toFixed(3), -632, 0, 0, 0, 0]]]); });
  await mapa(1); await W(1500); await foto('1-plano'); console.log('plano:', await barra());
  // tocar en plano y en la bola tiene que dar el lugar que se tocó
  const [L, T, A, H] = await caja();
  const toque = async (x, y) => { await p.mouse.click(L + A * x, T + H * y); await W(400); return barra(); };
  console.log('toque', await toque(0.7, 0.6));
  let k = 0; for (; k < 14; k++) { await lejos(1); if (/astro/.test(await barra())) break; if (k === 5) { await p.evaluate(() => 0); await foto('2-bola'); } }
  console.log('al espacio entero en', k + 1, 'toques:', await barra()); await W(2500); await foto('3-espacio');
  // elegir la luna: probar en una grilla hasta dar con ella
  let dio = null;
  for (let y = 0.2; y < 0.8 && !dio; y += 0.08) for (let x = 0.5; x < 0.88 && !dio; x += 0.06) if (/Luna/.test(await toque(x, y))) dio = [x, y];
  console.log('la luna', dio, await barra()); console.log('marcar', await boton('Marcar'), await barra()); await W(300); await foto('4-marcada');
  await boton('Ver mapa'); await W(6000); await foto('5-bola-luna'); console.log('la luna:', await barra());
  for (let i = 0; i < 6; i++) { await boton('+'); await W(80); } await W(800); await foto('6-luna-plana'); console.log('toque en la luna', await toque(0.6, 0.4), await boton('Marcar acá'), await barra());
  console.log('punto', await p.evaluate(() => JSON.stringify(WAYPOINTS.lista().at(-1))));
  await mapa(0); await W(600); await foto('7-marca-desde-el-suelo');
  const marca = () => p.evaluate(() => { const e = document.getElementById('rumboA'); return e.hidden ? 'nada' : (e.className || 'a la vista') + ' ' + e.textContent + ' ' + e.style.transform; });
  console.log('marca:', await marca());
  // en el espacio
  await p.evaluate(() => { const N = NAVE.todas()[0]; NAVE.subirse(N); NAVE.cambiarModo(); N.y = 30000; CAM.fp = false; }); await W(1500); console.log('en el espacio:', await marca()); await foto('8-espacio');
  await p.evaluate(() => { window.VA = 1; MOTOR.cuando('paso', () => { if (!VA) return; const N = NAVE.todas()[0], d = MUNDO.cuerpos().haciaLuna; N.giro = Math.atan2(d[0], d[2]); N.cab = -Math.asin(d[1]); N.rollo = 0; }, 98); }); await W(1200); console.log('apuntando:', await marca()); await foto('9-apuntando');
  await p.evaluate(() => { VA = 0; }); await mapa(1); await W(2500); await foto('10-mapa-en-el-espacio'); console.log('en el espacio:', await barra()); await mapa(0);
  // en la luna
  await p.evaluate(() => { const N = NAVE.todas()[0]; NAVE.bajarse(1); Object.assign(N, { x: 204430, y: AGUA.piso(204430, -100), z: -100, vuela: 0 }); const j = JUG[0]; CONSTRUIR.cambiar([ ...[0, 1, 2, 3, 4, 5].flatMap(i => [0, 1, 2, 3].map(k => [['s', 0, 204410 + i, -120 + k].join('|'), ['espiga', '#8a6a48']]))]); j.P.x = 204420 - j.WR.x; j.P.z = -110 - j.WR.z; });
  await W(3000); console.log('llegó a la luna, la marca:', await marca()); await mapa(1); await W(2500); await foto('11-parado-en-la-luna'); console.log(await barra());
  for (let i = 0; i < 4; i++) { await boton('+'); await W(80); } await W(600); await foto('12-de-cerca');
  await lejos(14); await foto('13-espacio-desde-la-luna'); await boton('◎'); await W(500); console.log('volver', await barra());
  console.log('ERRORES', p.E.slice(0, 6), (await p.fallas()).filter(q => q[2] !== 'ok')); process.exit();
})().catch(e => { console.log(e); process.exit(1); });
