// una casa a 30 grados: se ve, se pisa, se choca y se entra por la puerta; adentro es adentro; se levanta con la mano y se tuerce con Alt
const B = require('./base.js');
(async () => {
  const P = 8300 + Math.floor(Math.random() * 400);
  await B.server(P);
  const b = await B.abrir(),
    p = await B.pagina(b, { port: P });
  await p.ir();
  await p.boton('Nueva partida').catch(() => {});
  await p.boton('Empezar').catch(() => {});
  await p.listo();
  const r = await p.evaluate(async () => {
    const espera = t => new Promise(r => setTimeout(r, t)), j = JUG[0];
    setHour(15);
    const c = [j.P.x + j.WR.x, j.P.z + j.WR.z];
    // un lugar parejo cerca
    window.G = null;
    for (let r = 14; r < 200 && !G; r += 6) for (let a = 0; a < 6.28; a += 0.4) {
      const x = Math.round(c[0] + Math.cos(a) * r), z = Math.round(c[1] + Math.sin(a) * r);
      if (window.AGUA && [0, 1, 2, 3].some(i => Math.abs(AGUA.piso(x + (i & 1) * 10 - 5, z + (i >> 1) * 10 - 5)) > 0.05)) continue;
      window.G = [x, z, 0.5236]; break;
    }
    const X = 1048576 + 5 * 256 + 60, Z = 61, o = [['g|5', G]], D = ['ladrillo', 0], pared = ['liso', '#e8dcc0', 'liso', '#e8dcc0'];
    for (let i = 0; i < 8; i++) for (let k = 0; k < 6; k++) o.push(['s|0|' + (X + i) + '|' + (Z + k), ['espiga', '#8a6a48']]);
    const ej = CONSTRUIR.hay().paredes;
    for (let i = 0; i < 8; i++) for (const z of [Z, Z + 6]) o.push([['p', 0, X + i, z, 0].join('|'), ['entera', ...pared]]);
    for (let k = 0; k < 6; k++) for (const x of [X, X + 8]) o.push([['p', 0, x, Z + k, 1].join('|'), ['entera', ...pared]]);
    o.push([['t', 0, X, Z, X + 8, Z + 6].join('|'), ['aguas2', 'tejas', '#a04a30', 0, 0.6]]);
    o.push(['m|cgmesa1', ['mesa', 0, X + 5, 0.06, Z + 3, 0, '#8a6a48', 0, 0]]);
    o.push([['a', 0, X + 2, Z + 6, 0].join('|'), ['simple', '#3a6a4a', 0]]);
    o.push([['a', 0, X + 5, Z + 6, 0].join('|'), ['simple', '#ffffff', 0]]);
    const mal = o.filter(q => CONSTRUIR.cambiar([q], true) === false).map(q => JSON.stringify(q));
    return { G, mal: mal.slice(0, 5), n: mal.length, cat: Object.keys(CONSTRUIR.catalogo || {}), techos: ej.slice?.(0, 6), ab: CONSTRUIR.hay().aberturas.slice?.(0, 8), t: CONSTRUIR.hay().techos, m: JSON.stringify(CONSTRUIR.hay().muebles).slice(0, 900) };
  });
  console.log(r.G, r.n, r.mal, p.E);
  const alMundo = (x, z) => [r.G[0] + (x - 4) * Math.cos(r.G[2]) + (z - 3) * Math.sin(r.G[2]), r.G[1] - (x - 4) * Math.sin(r.G[2]) + (z - 3) * Math.cos(r.G[2])];
  // x, z: metros desde la esquina de la casa. Mira hacia (mx, mz)
  const ir = async (x, z, mx, mz, pitch = -0.05) => {
    const a = alMundo(x, z), c = alMundo(mx, mz);
    await p.evaluate(([a, c, pitch]) => { const j = JUG[0]; j.P.x = a[0] - j.WR.x; j.P.z = a[1] - j.WR.z; j.P.yaw = Math.atan2(c[0] - a[0], a[1] - c[1]); j.P.pitch = pitch; }, [a, c, pitch]);
  };
  const donde = () => p.evaluate(() => { const j = JUG[0], a = j.P.x + j.WR.x - G[0], b = j.P.z + j.WR.z - G[1], c = Math.cos(G[2]), s = Math.sin(G[2]); return [a * c - b * s + 4, a * s + b * c + 3, j.P.y + j.P.g].map(v => +v.toFixed(2)); });
  await p.evaluate(() => { window.L = []; let u = 0; MOTOR.cuando('paso', () => { const j = JUG[0], y = j.P.y + j.P.g; if (Math.abs(y - u) > 1.2) L.push([u, j.P.y, j.P.g].map(v => +(+v).toFixed(2))); u = y; }, 99); });
  await ir(9, 14, 4, 3);
  await p.waitForTimeout(6000);
  await p.screenshot({ path: '/tmp/lands-fotos/girada-1.png' });
  // caminar contra la pared, y por la puerta
  const caminar = async ms => { await p.keyboard.down('w'); await p.waitForTimeout(ms); await p.keyboard.up('w'); };
  await ir(4.5, 9, 4.5, 3); await p.waitForTimeout(300); await caminar(3500);
  console.log('contra la pared (z tiene que quedar arriba de 6):', await donde());
  await ir(2.5, 8.5, 2.5, 3); await p.waitForTimeout(300); await caminar(3000);
  console.log('por la puerta (z menos de 6, piso 0.06):', await donde());
  await ir(1.2, 1.2, 6, 4, -0.1); await p.waitForTimeout(2500);
  console.log('adentro:', await donde(), await p.evaluate(() => { const j = JUG[0], x = j.P.x + j.WR.x, z = j.P.z + j.WR.z; return [CONSTRUIR.cuartos(), CONSTRUIR.cuarto(x, z, 0.1), CONSTRUIR.cuarto(x + 12, z, 0.1)]; }));
  await p.screenshot({ path: '/tmp/lands-fotos/girada-2.png' });
  // ---------- con el mouse: levantarla, torcerla más, dejarla en otro lado; y un mueble adentro ----------
  const giros = () => p.evaluate(() => JSON.parse(CONSTRUIR.exportar()).filter(([k]) => k[0] === 'g').map(([k, v]) => k + ' ' + v));
  const cuenta = () => p.evaluate(() => { const l = JSON.parse(CONSTRUIR.exportar()), n = { derecho: 0, girado: 0 }; for (const [k, v] of l) { if (k[0] === 'g' || k[0] === 'c') continue; const x = k[0] === 'm' ? v[2] : +k.split('|')[2]; if (Math.abs(k[0] === 'm' ? v[4] - G[1] : 0) > 60 && x < 1e6) continue; x > 1e6 ? n.girado++ : n.derecho++; } return n; });
  const pantalla = (x, y, z) => p.evaluate(([x, y, z]) => { const v = MOTOR.ojo, d = [x - JUG[0].WR.x - v.eye[0], y - v.eye[1], z - JUG[0].WR.z - v.eye[2]], q = a => d[0] * a[0] + d[1] * a[1] + d[2] * a[2], w = q(v.F); return [(q(v.R) / w / v.ty / v.asp + 1) / 2 * innerWidth, (1 - q(v.U) / w / v.ty) / 2 * innerHeight]; }, [x, y, z]);
  await ir(4, 10, 4, 3);
  await p.waitForTimeout(300);
  await p.evaluate(() => CONSTRUIR.abrir());
  await p.waitForTimeout(3500);
  const apretar = t => p.evaluate(t => { const b = [...document.querySelectorAll('button')].filter(q => q.offsetParent && (q.textContent.trim() === t || q.title?.startsWith(t) || q.getAttribute('aria-label')?.startsWith(t)))[0]; b?.click(); return !!b; }, t);
  const herr = [];
  for (let n = 1; n < 10; n++) { await p.keyboard.press('Digit' + n); await p.waitForTimeout(150); if (await apretar('Una casa')) { herr.push(n); if (await apretar('Copiar')) { await apretar('Mover'); break; } } }
  console.log('la mano es la tecla', herr, await cuenta(), await giros());
  await p.mouse.wheel(0, 400);
  await p.waitForTimeout(1500);
  const medio = await pantalla(r.G[0], 0, r.G[1]);
  await p.mouse.move(...medio); await p.waitForTimeout(400);
  await p.screenshot({ path: '/tmp/lands-fotos/girada-3.png' });
  await p.mouse.click(...medio); await p.waitForTimeout(500);
  await p.keyboard.down('Alt');
  for (let i = 0; i < 4; i++) { await p.mouse.wheel(0, 100); await p.waitForTimeout(120); }
  const otro = await pantalla(r.G[0] + 5, 0, r.G[1] + 3);
  await p.mouse.move(...otro); await p.waitForTimeout(900);
  await p.screenshot({ path: '/tmp/lands-fotos/girada-4.png' });
  await p.mouse.click(...otro); await p.waitForTimeout(1500);
  await p.keyboard.up('Alt');
  console.log('movida y torcida:', await cuenta(), await giros());
  await p.screenshot({ path: '/tmp/lands-fotos/girada-5.png' });
  // deshacer y rehacer
  await p.keyboard.press('Control+z'); await p.waitForTimeout(800);
  console.log('deshecha:', await cuenta(), await giros());
  await p.keyboard.press('Control+z').catch(() => {}); await p.keyboard.press('Control+y'); await p.waitForTimeout(800);
  // una mesa adentro, con Alt y la rueda
  const ult = () => p.evaluate(() => { return JSON.stringify(JSON.parse(CONSTRUIR.exportar()).find(([k]) => k === 'm|cgmesa1')); });
  const otraVez = async () => { const m = await pantalla(...(await p.evaluate(() => { const q = JSON.parse(CONSTRUIR.exportar()).find(([k]) => k[0] === 'g')?.[1] || G; return [q[0], 0, q[1]]; }))); return m; };
  console.log('giros:', await giros(), await cuenta());
  await p.keyboard.press('Digit1'); await p.waitForTimeout(300); await apretar('Un mueble'); await p.waitForTimeout(300);
  const mesa = await p.evaluate(() => { const m = CONSTRUIR.muebles().find(m => m.clave === 'm|cgmesa1'); return [m.x, 0.7, m.z, m.giro]; });
  console.log('la mesa en el mundo', mesa, await ult());
  const pm = await pantalla(...mesa);
  await p.mouse.move(...pm); await p.waitForTimeout(400); await p.mouse.click(...pm); await p.waitForTimeout(400);
  await p.keyboard.down('Alt'); for (let i = 0; i < 3; i++) { await p.mouse.wheel(0, 100); await p.waitForTimeout(100); }
  await p.mouse.move(pm[0] - 30, pm[1] + 5); await p.waitForTimeout(600);
  await p.screenshot({ path: '/tmp/lands-fotos/girada-6.png' });
  await p.mouse.click(pm[0] - 30, pm[1] + 5); await p.keyboard.up('Alt'); await p.waitForTimeout(700);
  console.log('la mesa, suelta y torcida', await ult());
  // una pared nueva adentro, arrastrando: tiene que quedar en la grilla de la casa
  await p.evaluate(() => (CONSTRUIR.caja = null)); // en progresión se paga, y acá no hay plata
  await p.keyboard.press('Digit3'); await p.waitForTimeout(300);
  {
    const g = await p.evaluate(() => JSON.parse(CONSTRUIR.exportar()).find(([k]) => k[0] === 'g')[1]),
      en = (x, z) => pantalla(g[0] + (x - 4) * Math.cos(g[2]) + (z - 3) * Math.sin(g[2]), 0, g[1] - (x - 4) * Math.sin(g[2]) + (z - 3) * Math.cos(g[2])),
      a = await en(3, 1), b = await en(3, 4);
    await p.mouse.move(...a); await p.waitForTimeout(300); await p.mouse.down(); await p.mouse.move((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, { steps: 4 }); await p.mouse.move(...b, { steps: 4 }); await p.waitForTimeout(400);
    await p.screenshot({ path: '/tmp/lands-fotos/girada-8.png' });
    await p.mouse.up(); await p.waitForTimeout(700);
    console.log('con tres paredes más adentro:', await cuenta());
  }
  await p.keyboard.press('Digit1'); await p.waitForTimeout(300);
  // enderezarla: R sin Alt la deja en la grilla solo si queda justa
  await apretar('Una casa'); await p.waitForTimeout(200);
  let m = await otraVez(); await p.mouse.move(...m); await p.waitForTimeout(400); await p.mouse.click(...m); await p.waitForTimeout(400);
  const ang = await p.evaluate(() => JSON.parse(CONSTRUIR.exportar()).find(([k]) => k[0] === 'g')[1][2]);
  await p.keyboard.down('Alt'); for (let i = 0; i < Math.round(ang / (Math.PI / 36)); i++) { await p.mouse.wheel(0, 100); await p.waitForTimeout(100); } await p.keyboard.up('Alt');
  await p.mouse.move(m[0] + 8, m[1]); await p.waitForTimeout(700); await p.mouse.click(m[0] + 8, m[1]); await p.waitForTimeout(1500);
  console.log('derecha otra vez:', await cuenta(), await giros());
  // y de la grilla a torcida
  await p.mouse.move(m[0] + 9, m[1]); await p.waitForTimeout(400); await p.mouse.click(m[0] + 9, m[1]); await p.waitForTimeout(400);
  await p.keyboard.down('Alt'); for (let i = 0; i < 9; i++) { await p.mouse.wheel(0, -100); await p.waitForTimeout(100); }
  await p.mouse.move(m[0], m[1]); await p.waitForTimeout(700); await p.mouse.click(...m); await p.keyboard.up('Alt'); await p.waitForTimeout(3000);
  console.log('torcida de nuevo:', await cuenta(), await giros());
  await p.screenshot({ path: '/tmp/lands-fotos/girada-7.png' });
  console.log('errores:', p.E);
  console.log('saltos raros:', JSON.stringify(await p.evaluate(() => L.slice(0, 6))), await p.fallas().then(l => l.filter(q => q[2] !== 'ok')));
  process.exit();
})();
