// desde Construir se levanta, se mueve y se guarda en el inventario cualquier cosa; y vuelve a salir igual (la carga de la batería, los troncos). node guardar-todo.js
const B = require('./base.js'), fs = require('fs'), path = require('path');
(async () => {
  await B.server(8315);
  const b = await B.abrir(), p = await B.pagina(b, { port: 8315 }), W = ms => p.waitForTimeout(ms), foto = n => p.screenshot({ path: B.foto(`guardar-${n}.png`) });
  await p.route('**/progresion.landsmod*', r => r.fulfill({ contentType: 'text/javascript', body: fs.readFileSync(path.join(__dirname, '../progresion.landsmod'), 'utf8').replace('function viajesDormido(', 'window.__D={c:CUENTA};function viajesDormido(') }));
  await p.ir(); await p.boton('Nueva partida'); await W(800); await p.boton('Empezar'); await W(5000);
  const L = ['progresion:baul', 'progresion:contenedor', 'progresion:dron', 'electrical:bateria', 'progresion:troncos', 'progresion:hallado', 'progresion:hacha', 'progresion:trampa', 'progresion:leno', 'progresion:atado', 'progresion:conservadora', 'progresion:caja', 'progresion:cuaderno', 'progresion:fogon', 'progresion:carpa', 'pesca:balde', 'pesca:tabla', 'cocina:sarten'];
  await p.evaluate(() => { setHour(11); const F = CONSTRUIR.muebles().find(m => m.mueble === 'progresion:fogon'), j = JUG[0]; j.P.x = F.x - 6 - j.WR.x; j.P.z = F.z - j.WR.z; j.P.yaw = Math.PI; });
  await W(800); await p.evaluate(() => CONSTRUIR.abrir()); await W(2500); await p.keyboard.press('Digit1'); await W(400);
  // desparramados por la parte de arriba de la pantalla, que las barras no tapan
  const S = await p.evaluate(L => {
    const v = MOTOR.ojo, o = [], r = L.map((id, i) => { const X = (90 + (i % 9) * 103) / innerWidth * 2 - 1, Y = 1 - (60 + Math.floor(i / 9) * 150) / innerHeight * 2, d = [0, 1, 2].map(e => v.F[e] + v.R[e] * X * v.ty * v.asp + v.U[e] * Y * v.ty); let t = -v.eye[1] / d[1], x, z; for (let n = 0; n < 4; n++) { x = v.eye[0] + JUG[0].WR.x + d[0] * t; z = v.eye[2] + JUG[0].WR.z + d[2] * t; t = (AGUA.piso(x, z) - v.eye[1]) / d[1]; } return [id, +x.toFixed(2), +z.toFixed(2)]; });
    r.forEach(([id, x, z], i) => o.push([`m|pr${String(i).padStart(4, '0')}`, [id, 0, x, +AGUA.piso(x, z).toFixed(3), z, 0, 0, id === 'electrical:bateria' ? 60 : 0, 0]]));
    __D.c.cajas['m|pr0011'] = 'heladera'; __D.c.tro['m|pr0004'] = 'pab'; __D.c.tro['m|pr0005'] = 'A'; CONSTRUIR.cambiar(o, true); return r;
  }, L);
  await W(2500);
  const inv = () => p.evaluate(() => JSON.stringify([__D.c.inv, __D.c.den])), esta = i => p.evaluate(k => { const m = CONSTRUIR.muebles().find(m => m.clave === k); return m ? [+m.x.toFixed(1), +m.z.toFixed(1), m.estado] : null; }, `m|pr${String(i).padStart(4, '0')}`);
  const pantalla = (x, y, z) => p.evaluate(([x, y, z]) => { const v = MOTOR.ojo, d = [x - JUG[0].WR.x - v.eye[0], y - v.eye[1], z - JUG[0].WR.z - v.eye[2]], q = a => d[0] * a[0] + d[1] * a[1] + d[2] * a[2], w = q(v.F); return [(q(v.R) / w / v.ty / v.asp + 1) / 2 * innerWidth, (1 - q(v.U) / w / v.ty) / 2 * innerHeight, w]; }, [x, y, z]);
  const boton = t => p.evaluate(t => { const q = [...document.querySelectorAll('#obOp button')].find(b => b.textContent.trim() === t && b.offsetParent); q?.click(); return !!q; }, t), aviso = () => p.evaluate(() => document.querySelector('.si')?.textContent || '');
  await foto('0-todo');
  // uno con cosas: se mueve, y no se guarda
  await p.evaluate(() => PESCA.poner('m|pr0000', [['salmon', 3]]));
  for (let i = 0; i < L.length; i++) {
    const [id, x, z] = S[i], y = await p.evaluate(([x, z]) => AGUA.piso(x, z), [x, z]), q = await pantalla(x, y + 0.1, z);
    if (!(q[0] > 5 && q[0] < 995 && q[1] > 5 && q[1] < 595)) { console.log(id, 'fuera de la pantalla', q.map(Math.round)); continue; }
    await p.mouse.move(q[0], q[1]); await W(250); await p.mouse.click(q[0], q[1]); await W(350);
    if (i < 3) await foto('1-levanta-' + i);
    let que = (await boton('Guardar en el inventario')) ? '' : 'NO SE LEVANTÓ '; await W(400);
    console.log(id.padEnd(24), que, (await esta(i)) ? 'sigue ahí: ' + (await aviso()) : 'guardado');
    if (await esta(i)) await p.keyboard.press('Escape');
    if (i === 0) { await p.mouse.move(q[0], q[1]); await W(250); await p.mouse.click(q[0], q[1]); await W(300); await p.mouse.move(q[0] + 40, q[1] + 25, { steps: 4 }); await W(400); await foto('2-mueve'); await p.mouse.click(q[0] + 40, q[1] + 25); await W(500); console.log('   movido con lo de adentro:', S[0].slice(1), '->', await esta(0), await p.evaluate(() => PESCA.adentro('m|pr0000').length)); }
  }
  console.log(await inv());
  // y vuelven a salir, con lo suyo: el catálogo de muebles, cada uno por su nombre
  await foto('3-vacio'); await p.evaluate(() => { const b = [...document.querySelectorAll('button')].find(b => /muebles/i.test(b.title + b.getAttribute('aria-label'))); b?.click(); }); await W(600); await foto('4-catalogo');
  const fichas = () => p.evaluate(() => [...document.querySelectorAll('#obOp .obC')].map(b => b.textContent.trim()).join(' | ')); console.log('catálogo:', await fichas());
  for (const [n, X, Y] of [['Batería', 300, 230], ['Troncos', 420, 230], ['Dron', 560, 250]]) {
    const hay = await p.evaluate(n => { for (const c of [...document.querySelectorAll('#obOp button')].filter(b => !b.classList.contains('obC'))) if ([...document.querySelectorAll('#obOp .obC')].some(b => b.textContent.includes(n))) break; else c.click(); const b = [...document.querySelectorAll('#obOp .obC')].find(b => b.textContent.includes(n)); b?.click(); return !!b; }, n);
    await W(300); await p.mouse.move(X, Y); await W(400); if (n === 'Troncos') await foto('4-fantasma'); await p.mouse.click(X, Y); await W(700); console.log('pone', n, hay);
  }
  await W(1500); console.log(await inv(), await p.evaluate(() => JSON.stringify([CONSTRUIR.muebles().filter(m => /bateria|troncos|dron$/.test(m.mueble)).map(m => [m.mueble, m.estado]), Object.values(__D.c.tro)]))); await foto('5-puestos');
  console.log('ERRORES', p.E.slice(0, 5), (await p.fallas()).filter(q => q[2] !== 'ok')); process.exit();
})().catch(e => { console.log(e); process.exit(1); });
