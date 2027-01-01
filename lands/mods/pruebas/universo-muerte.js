// Morirse de visita en el mundo de otro: se vuelve al propio, al último sueño. node universo-muerte.js
// el universo de todos, de a dos: se ven como estrellas, uno vuela a lo del otro, entra sin recargar, vuelve, y lo suyo está como lo dejó. node universo.js [libre]
const B = require('./base');
const { PeerServer } = require('peer');
(async () => {
  PeerServer({ port: 9931, path: '/', host: '127.0.0.1' });
  await B.server(8301);
  const b = await B.abrir(), libre = process.argv[2] === 'libre', T0 = Date.now(),
    di = (...a) => console.log(((Date.now() - T0) / 1000).toFixed(0).padStart(4) + 's', ...a.map(q => (typeof q === 'string' ? q : JSON.stringify(q))));
  const entra = async nom => {
    const p = await B.pagina(b, { port: 8301, peer: 9931, nom });
    p.cargas = 0;
    p.on('load', () => p.cargas++);
    await p.ir();
    await p.boton('Nueva partida');
    await p.waitForTimeout(500);
    if (libre) await p.evaluate(() => [...document.querySelectorAll('button')].find(b => b.offsetParent && /libre/i.test(b.textContent))?.click());
    await p.boton('Empezar');
    await p.waitForTimeout(4000);
    await p.evaluate(() => {
      window.D_ = [];
      const de = aviso;
      new MutationObserver(() => D_.push(document.getElementById('av')?.textContent)).observe(document.getElementById('av') || document.body, { childList: true, characterData: true, subtree: true });
      setHour(11);
      CONSTRUIR.cambiar([['m|nave1', ['progresion:nave', 0, 10, 3, -600, 0, 0, 0, 0]]]);
    });
    return p;
  };
  const A = await entra('Ana'), C = await entra('Beto');
  await Promise.all([A, C].map(p => p.evaluate(() => PANELES.p2 && document.getElementById('unB').click())));
  for (const p of [A, C]) await p.waitForFunction(() => UNIVERSO.ver().fichas.some(f => f.cod), null, { timeout: 60000 });
  di('se ven', await A.evaluate(() => UNIVERSO.ver()), await C.evaluate(() => UNIVERSO.ver().fichas));
  // Beto deja algo suyo, distinto, y se va
  await C.evaluate(() => { CONSTRUIR.cambiar([['m|mio1', ['sofa', 0, 30, 0, -590, 0, 0, 0, 0]]]); TALAR.cuenta.cred = 777; });
  await C.evaluate(() => { const N = NAVE.todas().find(n => n.clave === 'm|nave1'); NAVE.subirse(N); CAM.fp = false; NAVE.cambiarModo(); });
  await C.waitForTimeout(1500);
  const est = p => p.evaluate(() => { const N = NAVE.mia(), h = N && UNIVERSO.lista()[0], q = h && UNIVERSO.hacia(h); return { sis: UNIVERSO.sistema.id, viaje: UNIVERSO.ver().viaje, on: NET.on, yo: NET.yo, n: JUG.length, nave: N && [N.clave, Math.round(N.y / 1000) + 'km', Math.round(Math.hypot(N.vx, N.vy, N.vz) / 1000) + 'km/s'], cerca: h && [h, Math.round(q.l / 1000) + 'km'], fijo: NAVE.fijo(), cred: TALAR.cuenta.cred, muebles: CONSTRUIR.muebles().length, hora: +HOUR.toFixed(2), naves: NAVE.todas().map(n => n.clave) }; });
  di('Beto', await est(C));
  await C.evaluate(() => { const N = NAVE.mia(); Object.assign(N, { despega: 0, alas: 1, y: 200000, mando: 1 }); NAVE.fijar(UNIVERSO.lista()[0]); K.ShiftLeft = true; K.KeyW = true; K.Space = true; });
  const volar = async (p, hasta, max = 240) => {
    const t = Date.now();
    let n = 0;
    while (Date.now() - t < max * 1000) {
      const e = await est(p);
      if (n++ % 4 === 0) di(' ', e.sis, e.viaje, e.nave, e.cerca, e.fijo);
      if (p.E.length) return di('FALLA', p.E.splice(0, 3));
      if (await p.evaluate(hasta)) return e;
      await p.waitForTimeout(1500);
    }
    di('NO LLEGÓ', await est(p));
  };
  await C.waitForTimeout(3000);
  await C.screenshot({ path: B.foto('uni-1-sale.png') });
  await volar(C, () => UNIVERSO.ver().viaje || UNIVERSO.sistema.id !== 'casa');
  await C.screenshot({ path: B.foto('uni-2-cruce.png') });
  await volar(C, () => UNIVERSO.sistema.id !== 'casa');
  di('llegó', await est(C), await C.evaluate(() => D_.slice(-6)));
  await C.screenshot({ path: B.foto('uni-3-adentro.png') });
  await C.waitForTimeout(3000);
  di('Ana lo ve', await est(A), await A.evaluate(() => NAVE.todas().map(n => [n.clave, n.x | 0, Math.round(n.y / 1000), !!n.piloto])));
  await volar(C, () => NAVE.mia().y < 60000);
  await C.screenshot({ path: B.foto('uni-4-llega.png') });
  await volar(C, () => NAVE.mia().y < 1500);
  await C.screenshot({ path: B.foto('uni-5-aire.png') });
  // al lado de Ana
  const donde = await A.evaluate(() => [P.x + WR.x, P.z + WR.z]);
  await C.evaluate(([x, z]) => { for (const k in K) K[k] = false; Object.assign(NAVE.mia(), { x: x + 8, z: z + 8, y: 12, vel: 0, mando: 0, cab: 0, rollo: 0 }); }, donde);
  await C.waitForTimeout(1500);
  await C.evaluate(() => NAVE.cambiarModo());
  await C.waitForTimeout(6000);
  di('estacionado', await est(C), await C.evaluate(() => [NAVE.mia()?.vuela, NAVE.mia()?.y]), await A.evaluate(() => NAVE.todas().map(n => [n.clave, n.x | 0, n.y | 0, n.z | 0])), donde);
  await A.screenshot({ path: B.foto('uni-6-ana.png') });
  // se muere allá: vuelve a lo suyo, a donde durmió por última vez, y Ana sigue como si nada
  await C.evaluate(() => { NAVE.bajarse(); VIDA.pegar(9, 1, 0, true); });
  await C.waitForFunction(() => window.VIDA && !VIDA.muerto && window.UNIVERSO && !NET.on && UNIVERSO.sistema.id === 'casa' && document.getElementById('prIni')?.hidden !== false, null, { timeout: 60000 });
  await C.waitForTimeout(8000);
  di('despertó en lo suyo', await est(C), 'recargó', C.cargas, await C.evaluate(() => [VIDA.v, Math.round(P.x + WR.x), Math.round(P.z + WR.z), document.getElementById('prIni')?.hidden, location.href, JSON.stringify(Object.keys(sessionStorage)), document.getElementById('prIni')?.innerText.slice(0, 90)]));
  await C.screenshot({ path: B.foto('uni-muerte.png') });
  di('Ana, sin él', await est(A));
  console.log('ERRORES', A.E.slice(0, 5), C.E.slice(0, 5));
  await b.close();
  process.exit();
})().catch(e => { console.log(e); process.exit(1); });
