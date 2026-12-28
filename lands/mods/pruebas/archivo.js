// guardar una casa en un archivo desde el modo libre, y ponerla en otro lado: igual, girada y arriba de un piso alto. En progresión no aparece. node archivo.js
const B = require('./base.js'), fs = require('fs');
(async () => {
  await B.server(8298);
  const b = await B.abrir(), p = await B.pagina(b, { port: 8298 }), W = ms => p.waitForTimeout(ms), foto = n => p.screenshot({ path: B.foto(`archivo-${n}.png`) });
  const boton = t => p.evaluate(t => { const q = [...document.querySelectorAll('#obOp button')].find(b => b.textContent.trim() === t && b.offsetParent); q?.click(); return !!q; }, t);
  const pantalla = (x, z) => p.evaluate(([x, z]) => { const v = MOTOR.ojo, d = [x - JUG[0].WR.x - v.eye[0], -v.eye[1], z - JUG[0].WR.z - v.eye[2]], q = a => d[0] * a[0] + d[1] * a[1] + d[2] * a[2], w = q(v.F); return [(q(v.R) / w / v.ty / v.asp + 1) / 2 * innerWidth, (1 - q(v.U) / w / v.ty) / 2 * innerHeight]; }, [x, z]);
  const cuenta = () => p.evaluate(() => { const n = {}; for (const [k] of JSON.parse(CONSTRUIR.exportar())) n[k[0]] = (n[k[0]] || 0) + 1; return JSON.stringify(n); });
  await p.ir(); await p.boton('Nueva partida'); await W(800); await p.evaluate(() => [...document.querySelectorAll('button')].find(b => b.offsetParent && /libre/i.test(b.textContent))?.click()); await W(500);
  await p.boton('Empezar'); await W(6000); console.log('progresión:', await p.evaluate(() => document.body.classList.contains('progre')));
  const G = await p.evaluate(() => {
    const j = JUG[0], c = [j.P.x + j.WR.x, j.P.z + j.WR.z]; let G = null;
    for (let r = 14; r < 300 && !G; r += 6) for (let a = 0; a < 6.28 && !G; a += 0.4) { const x = Math.round(c[0] + Math.cos(a) * r), z = Math.round(c[1] + Math.sin(a) * r); if (![0, 1, 2, 3, 4, 5].some(i => Math.abs(AGUA.piso(x + (i % 3) * 14 - 10, z + (i > 2 ? 16 : -6))) > 0.05)) G = [x, z]; }
    G ||= [Math.round(c[0]) - 24, Math.round(c[1]) - 4];
    const [X, Z] = G, o = [], c1 = ['entera', 'liso', '#e8dcc0', 'liso', '#e8dcc0'];
    for (const n of [0, 1]) { for (let i = 0; i < 6; i++) for (let k = 0; k < 5; k++) o.push([['s', n, X + i, Z + k].join('|'), ['espiga', '#8a6a48']]);
      for (let i = 0; i < 6; i++) for (const z of [Z, Z + 5]) o.push([['p', n, X + i, z, 0].join('|'), c1]); for (let k = 0; k < 5; k++) for (const x of [X, X + 6]) o.push([['p', n, x, Z + k, 1].join('|'), c1]); }
    o.push([['a', 0, X + 2, Z + 5, 0].join('|'), ['simple', '#3a6a4a', 0]], [['t', 1, X, Z, X + 6, Z + 5].join('|'), ['aguas2', 'tejas', '#a04a30', 0, 0.6]], ['m|sofaprueba', ['sofa', 0, X + 3, 0.06, Z + 1, 0, 0, 0, 0]], ['m|mesaprueba', ['mesa', 1, X + 3, 3.06, Z + 2.5, 0, 0, 0, 0]]);
    console.log(CONSTRUIR.cambiar(o, true)); j.P.x = X + 3 - j.WR.x; j.P.z = Z + 13 - j.WR.z; j.P.yaw = 0; return G; });
  await W(3000); const antes = await cuenta(); console.log('hay', antes);
  await p.evaluate(() => CONSTRUIR.abrir()); await W(3000); await p.keyboard.press('Digit1'); await W(300); await boton('Una casa'); await W(300);
  // levantarla y guardarla: queda donde estaba
  const m = await pantalla(G[0] + 3, G[1] + 2.5); await p.mouse.move(...m); await W(500); await p.mouse.click(...m); await W(600); await foto('1-levantada');
  await p.fill('#obOp input[type=text]', 'La cabaña'); const baja = p.waitForEvent('download'); await boton('Guardar esta'); const d = await baja, ruta = '/tmp/' + d.suggestedFilename(); await d.saveAs(ruta);
  const e = JSON.parse(fs.readFileSync(ruta)); console.log('archivo', d.suggestedFilename(), fs.statSync(ruta).size, 'bytes', e.nombre, e.medida, e.piezas.length, 'piezas'); await W(500); console.log('sigue igual', (await cuenta()) === antes);
  // abrirla y ponerla
  const poner = async (x, z, alt) => { const el = p.waitForEvent('filechooser'); await boton('Abrir archivo'); await (await el).setFiles(ruta); await W(700); const q = await pantalla(x, z); if (alt) { await p.keyboard.down('Alt'); for (let i = 0; i < 5; i++) { await p.mouse.wheel(0, 100); await W(60); } } await p.mouse.move(...q); await W(900); await foto(alt ? '3-girada' : '2-por-poner'); await p.mouse.click(...q); await W(900); if (alt) await p.keyboard.up('Alt'); await p.keyboard.press('Escape'); await W(500); };
  await poner(G[0] + 12, G[1] + 3); console.log('una más', await cuenta());
  await poner(G[0] - 7, G[1] + 4, true); console.log('y otra girada', await cuenta()); await W(1500); await foto('4-las-tres');
  // todo, y algo que no es
  const todo = p.waitForEvent('download', { timeout: 2500 }).catch(() => null); await boton('Guardar todo lo construido'); console.log('todo, con una girada:', (await todo) ? 'bajó' : 'avisa', await p.evaluate(() => document.body.innerText.match(/Hay casas giradas[^\n]*/)?.[0]));
  fs.writeFileSync('/tmp/malo.json', '{"a":1}'); const el = p.waitForEvent('filechooser'); await boton('Abrir archivo'); await (await el).setFiles('/tmp/malo.json'); await W(500); console.log('uno que no es:', await p.evaluate(() => document.body.innerText.match(/Ese archivo[^\n]*/)?.[0]));
  console.log(p.E.slice(0, 5), (await p.fallas()).filter(q => q[2] !== 'ok'));
  // en progresión no está
  const q = await B.pagina(await B.abrir(), { port: 8298 }); await q.ir(); await q.boton('Nueva partida'); await q.waitForTimeout(800); await q.boton('Empezar'); await q.waitForTimeout(6000); await q.evaluate(() => CONSTRUIR.abrir()); await q.waitForTimeout(1500); await q.keyboard.press('Digit1'); await q.waitForTimeout(400);
  await q.evaluate(() => [...document.querySelectorAll('#obOp button')].find(b => b.textContent === 'Una casa').click()); await q.waitForTimeout(400); console.log('en progresión:', await q.evaluate(() => /Abrir archivo/.test(document.getElementById('obOp').textContent)), q.E); process.exit();
})().catch(e => { console.log(e); process.exit(1); });
