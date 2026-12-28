// el portón se abre solo con la camioneta: despacio, a fondo, marcha atrás y en una casa torcida; estacionada o de largo, no; una puerta común, tampoco. node porton.js
const fs = require('fs'), r0 = fs.readFileSync;
if (process.env.VIEJO) fs.readFileSync = (f, ...a) => r0(/progresion\.landsmod$/.test(String(f)) ? process.env.VIEJO : f, ...a);
{ const r1 = fs.readFileSync; fs.readFileSync = (f, ...a) => { if (!/construir\.landsmod$/.test(String(f))) return r1(f, ...a); const t = r1(f, 'utf8').replace('function mirarCielo(', 'window.__C={PUERTAS,alMundoG,casaG};function mirarCielo('); return a[0] ? t : Buffer.from(t); }; }
const B = require('./base.js');
(async () => {
  await B.server(8284);
  const b = await B.abrir(), p = await B.pagina(b, { port: 8284 }), W = ms => p.waitForTimeout(ms);
  await p.ir(); await p.boton('Nueva partida'); await W(800); await p.boton('Empezar'); await W(4000);
  // un corredor largo y parejo, en la luna: ahí no hay árboles ni agua
  const [X, Z] = await p.evaluate(() => { setHour(10); let X = 0, Z = 0, o = [], mejor = 1e9;
    // la luna cambia en cada partida: se busca una franja pareja
    for (let i = 0; i < 400; i++) { const x = 204800 + (i % 20) * 40 - 400, z = Math.floor(i / 20) * 60 - 600; let a = 1e9, b = -1e9; for (let d = -44; d < 120; d += 6) for (const e of [-6, 3, 14]) { const h = AGUA.piso(x + e, z + d); a = Math.min(a, h); b = Math.max(b, h); } if (Math.max(b, 0) - Math.min(a, 0) < mejor) (mejor = Math.max(b, 0) - Math.min(a, 0)), (X = x), (Z = z); } console.log('parejo', mejor);
    const galpon = (z0, tipo, ancho) => { for (let i = 0; i < 7; i++) for (let k = 0; k < 9; k++) o.push([`s|0|${X + i}|${z0 + k}`, ['hormigon', 0]]);
      for (let i = 0; i < 7; i++) for (const z of [z0, z0 + 9]) o.push([['p', 0, X + i, z, 0].join('|'), ['entera', 'liso', 0, 'liso', 0]]);
      for (let k = 0; k < 9; k++) for (const x of [X, X + 7]) o.push([['p', 0, x, z0 + k, 1].join('|'), ['entera', 'liso', 0, 'liso', 0]]);
      for (const z of [z0, z0 + 9]) o.push([['a', 0, X + 2, z, 0].join('|'), [tipo, 0, 0]]); };
    galpon(Z, 'garage'); galpon(Z + 60, 'doble');
    CONSTRUIR.cambiar([...o, ['m|nave1', ['progresion:nave', 0, X + 3.5, 0.1, Z - 30, 0, 0, 0, 0]]]); return [X, Z]; });
  await p.waitForFunction(() => window.NAVE?.todas().length);
  await p.evaluate(() => { const N = NAVE.todas()[0]; JUG[0].P.x = N.x - JUG[0].WR.x + 2; JUG[0].P.z = N.z - JUG[0].WR.z; }); await W(3000);
  await p.evaluate(() => { NAVE.subirse(NAVE.todas()[0]); CAM.fp = false; window.PV_ = null; MOTOR.cuando('paso', () => { const N = NAVE.todas()[0]; if (PV_ !== null && window.SUELTA !== 1) { N.v = PV_; N.va = N.giro; } window.MINV = Math.min(window.MINV ?? 99, Math.abs(N.v)); window.MAXA = Math.max(window.MAXA || 0, ...[...__C.PUERTAS].map(o => o.abre)); }, 17); }); await W(500);
  // la suelta a esa velocidad y mira si pasa del otro lado sin golpear
  const va = async (t, x, z, giro, v, m, pasa, foto) => {
    await p.evaluate(([x, z, g]) => { const N = NAVE.todas()[0]; PV_ = null; Object.assign(N, { x, z, giro: g, va: g, v: 0, y: .1, vy: 0, dobla: 0 }); }, [X + x, Z + z, giro]); await W(1600);
    const z0 = await p.evaluate(() => { MINV = 99; MAXA = 0; return NAVE.todas()[0].z; });
    const r = await p.evaluate(([v, m]) => new Promise(ok => { const N = NAVE.todas()[0], a = [N.x, N.z]; let t = 0, golpe = false; PV_ = v; MOTOR.cuando('paso', dt => { if (t < 0) return; t += dt; if (v && Math.sign(N.v) !== Math.sign(v)) golpe = true; const l = Math.hypot(N.x - a[0], N.z - a[1]); if (golpe || l > m || t > 9) { t = -1; PV_ = null; N.v = 0; ok([l, golpe, MAXA]); } }, 99); }), [v, m]);
    const bien = pasa === null ? r[2] === 0 : pasa === (r[0] > m - 1 && !r[1]);
    console.log(t.padEnd(38), 'anduvo', r[0].toFixed(1), r[1] ? 'y chocó' : '', '· abierto', r[2].toFixed(2), bien ? 'bien' : 'MAL');
    if (foto) await p.screenshot({ path: B.foto('porton.png') });
  };
  await va('despacio (18 km/h)', 3.5, -14, 0, 5, 30, true);
  await va('normal (54 km/h)', 3.5, -20, 0, 15, 45, true);
  await va('a fondo (108 km/h)', 3.5, -38, 0, 30, 60, true);
  await va('marcha atrás', 3.5, 4.5, 0, -5, 12, true);
  await va('de largo, por afuera', -4, -14, 0, 8, 36, null);
  await va('puerta doble: no entra', 3.5, 45, 0, 5, 30, false);
  await va('hasta el portón', 3.5, -10, 0, 4, 6, true, true);
  // en una casa torcida: se entra derecho a su portón
  const g = await p.evaluate(([X, Z]) => { const L = 7, bx = 1048576 + L * 256, o = [[`g|${L}`, [X + 3.5, Z + 85, 0.5]]]; const C = 64;
    for (let i = 0; i < 7; i++) for (let k = 0; k < 7; k++) o.push([`s|0|${bx + C - 3 + i}|${C - 3 + k}`, ['hormigon', 0]]);
    for (let i = 0; i < 7; i++) for (const q of [[bx + C - 3 + i, C - 3, 0], [bx + C - 3 + i, C + 4, 0], [bx + C - 3, C - 3 + i, 1], [bx + C + 4, C - 3 + i, 1]]) o.push([['p', 0, ...q].join('|'), ['entera', 'liso', 0, 'liso', 0]]);
    o.push([`a|0|${bx + C - 1}|${C - 3}|0`, ['garage', 0, 0]]); const r = CONSTRUIR.cambiar(o), G = __C.casaG(L), a = __C.alMundoG(G, bx + C + .5, C - 13), b = __C.alMundoG(G, bx + C + .5, C); return [a[0] - X, a[1] - Z, Math.atan2(b[0] - a[0], b[1] - a[1]), r]; }, [X, Z]);
  await W(1500); await va('casa torcida', g[0], g[1], g[2], 6, 12, true);
  await va('hasta el portón', 3.5, -10, 0, 4, 6, true);
  const abre = () => p.evaluate(() => Math.max(...[...__C.PUERTAS].filter(o => o.def.id === 'garage').map(o => o.abre)));
  await W(2000); console.log('parada adelante, al volante', (await abre()).toFixed(2), '(1)');
  await p.evaluate(() => { const N = NAVE.todas()[0]; NAVE.bajarse?.(N); }); const ev = q => p.evaluate(q => dispatchEvent(new KeyboardEvent(q, { code: 'KeyE' })), q); if (await p.evaluate(() => !!NAVE.pilotando())) { await ev('keydown'); await ev('keyup'); }
  await W(1200); await p.evaluate(([x, z]) => { const j = JUG[0]; j.P.x = x - j.WR.x; j.P.z = z - j.WR.z; }, [X - 10, Z - 10]); await W(2500); console.log('estacionada, sin nadie', (await abre()).toFixed(2), '(0)', await p.evaluate(() => !NAVE.pilotando()));
  console.log('ERRORES', p.E.slice(0, 4)); process.exit();
})().catch(e => { console.log(e); process.exit(1); });
