// de a tres: Beto está en el mundo de Ana. (1) Ana se va volando a lo de Caro y Beto se queda: sigue jugando, y al volver Ana ve lo que hizo.
// (2) van los dos en la camioneta, de ida y de vuelta. node universo-juntos.js [1|2|3|4] (3: Beto lleva a Ana, la dueña; 4: y la lleva de vuelta a lo de ella)
const B = require('./base');
const { PeerServer } = require('peer');
(async () => {
  PeerServer({ port: 9933, path: '/', host: '127.0.0.1' });
  await B.server(8304);
  const b = await B.abrir(), que = process.argv[2] || '12', T0 = Date.now(),
    di = (...a) => console.log(((Date.now() - T0) / 1000).toFixed(0).padStart(4) + 's', ...a.map(q => (typeof q === 'string' ? q : JSON.stringify(q))));
  const entra = async (nom, publico) => {
    const p = await B.pagina(b, { port: 8304, peer: 9933, nom });
    await p.ir();
    await p.boton('Nueva partida');
    await p.waitForTimeout(500);
    await p.boton('Empezar');
    await p.waitForTimeout(3500);
    await p.evaluate(pu => {
      setHour(11);
      window.D_ = [];
      new MutationObserver(() => D_.push(document.getElementById('av').textContent)).observe(document.getElementById('av'), { childList: true, characterData: true, subtree: true });
      CONSTRUIR.cambiar([['m|nave1', ['progresion:nave', 0, 10, 3, -600, 0, 0, 0, 0]]]);
      if (pu) document.getElementById('unB').click();
    }, publico);
    p.cargas = 0;
    p.on('load', () => p.cargas++);
    return p;
  };
  const A = await entra('Ana', true), C = await entra('Caro', true), D = await entra('Beto', false), L = { A, C, D };
  await A.waitForFunction(() => UNIVERSO.ver().fichas.some(f => f.cod), null, { timeout: 60000 });
  await D.evaluate(() => { TALAR.cuenta.cred = 55; CONSTRUIR.cambiar([['m|debeto', ['sofa', 0, 30, 0, -590, 0, 0, 0, 0]]]); });
  await A.evaluate(() => { TALAR.cuenta.cred = 5000; });
  await D.evaluate(c => unirse(c), await A.evaluate(() => NET.cod));
  await D.waitForFunction(() => NET.on && JUG.length > 1 && document.body.classList.contains('planeta') && TALAR.cuenta.cred === 5000, null, { timeout: 60000 });
  await D.waitForTimeout(3000);
  const est = p => p.evaluate(() => { const N = NAVE.conmigo(); return { sis: UNIVERSO.sistema.nombre || UNIVERSO.sistema.id, on: NET.on, host: NET.host, yo: NET.yo, jug: JUG.map(j => j.nom), nave: N && [N.clave, Math.round(N.y / 1000), NAVE.silla(N) || 'maneja', N.piloto?.nom], cred: TALAR.cuenta.cred, hora: +HOUR.toFixed(2), aus: UNIVERSO.ausente() }; });
  const todos = async t => { for (const k in L) di(t.padEnd(14), k, await est(L[k])); };
  await todos('juntos');
  const falla = async () => { for (const k in L) if (L[k].E.length) di('FALLA', k, L[k].E.splice(0, 3)); };
  const volar = async (p, lista) => p.evaluate(lista => { const N = NAVE.mia(); if (!N.vuela) NAVE.cambiarModo(); CAM.fp = false; Object.assign(N, { despega: 0, alas: 1, y: 3e6, mando: 1, flota: false }); const l = UNIVERSO.lista(); NAVE.fijar(lista === 'casa' ? '*casa' : l.find(n => UNIVERSO.nombre(n).startsWith(lista))); K.ShiftLeft = K.KeyW = true; }, lista);
  const llega = async (p, sis, max = 200) => {
    const t = Date.now();
    while (Date.now() - t < max * 1000) {
      const s = await p.evaluate(() => [UNIVERSO.sistema.nombre || UNIVERSO.sistema.id, UNIVERSO.sistema.id === 'casa', UNIVERSO.ver().viaje]);
      await falla();
      if (!s[2] && (sis === 'casa' ? s[1] : s[0] === sis)) return true;
      await p.waitForTimeout(1000);
    }
    di('NO LLEGÓ a', sis, await est(p), await p.evaluate(() => D_.slice(-6)));
  };
  const subir = (p, k = 'm|nave1') => p.evaluate(k => NAVE.subirse(NAVE.todas().find(n => n.clave === k)), k);
  if (que.includes('1')) {
    await subir(A);
    await volar(A, 'Caro');
    await llega(A, 'Caro');
    await A.waitForTimeout(3000);
    await todos('Ana afuera');
    di('avisos Beto', await D.evaluate(() => D_.slice(-3)));
    // Beto hace cosas en lo de Ana
    const hizo = await D.evaluate(async () => {
      CONSTRUIR.cambiar([['m|sillon', ['sofa', 0, 34, 0, -640, 0, 0, 0, 0]], ['s|0|30|-650', ['parquet', '#aa8855']]]);
      const q = TALAR.matas(P.x + WR.x, P.z + WR.z, 400)[0], antes = CONSTRUIR.muebles().filter(m => m.mueble === 'progresion:atado').length;
      if (q) UNIVERSO.pedir('mata', q[9], q[1], q[2]);
      UNIVERSO.pedir('compra', 'pesca:cuchillo');
      await new Promise(o => setTimeout(o, 1500));
      return { mata: q && q[9], atados: [antes, CONSTRUIR.muebles().filter(m => m.mueble === 'progresion:atado').length], pide: TALAR.cuenta.pide, cred: TALAR.cuenta.cred, on: NET.on };
    });
    di('Beto hizo', hizo, 'anotado', await A.evaluate(() => UNIVERSO.ausente()));
    await A.evaluate(() => { K.ShiftLeft = K.KeyW = false; });
    await volar(A, 'casa');
    await llega(A, 'casa');
    await A.waitForTimeout(8000);
    await todos('Ana volvió');
    di('lo que ve Ana', await A.evaluate(m => [CONSTRUIR.muebles().some(m => m.clave === 'm|sillon'), CONSTRUIR.muebles().filter(m => m.mueble === 'progresion:atado').length, TALAR.talados.has(m), TALAR.cuenta.pide, TALAR.cuenta.cred, NAVE.todas().map(n => n.clave)], hizo.mata), 'Beto recargó', D.cargas, await D.evaluate(() => [D_.slice(-2), NAVE.todas().map(n => [n.clave, !!n.piloto])]));
    await A.evaluate(() => { for (const k in K) K[k] = false; Object.assign(NAVE.mia(), { x: 20, z: -620, y: 8, vel: 0, cab: 0, rollo: 0 }); });
    await A.waitForTimeout(1200);
    await A.evaluate(() => NAVE.cambiarModo());
    await A.waitForTimeout(6000);
  }
  if (/[234]/.test(que)) {
    const [M, R] = /[34]/.test(que) ? [D, A] : [A, D]; // quién maneja, quién va al lado
    if (/[34]/.test(que)) {
      // Beto solo puede irse en una suya: se va y vuelve a entrar volando
      await D.evaluate(() => cortar());
      await D.waitForTimeout(6000);
      await D.evaluate(() => document.getElementById('unB').click());
      await D.waitForFunction(() => UNIVERSO.ver().fichas.length > 1, null, { timeout: 60000 });
      di('Beto en lo suyo', await est(D), await D.evaluate(() => CONSTRUIR.muebles().some(m => m.clave === 'm|debeto')), 'recargó', D.cargas);
      await subir(D);
      await volar(D, 'Ana');
      await llega(D, 'Ana');
      await D.evaluate(() => { for (const k in K) K[k] = false; Object.assign(NAVE.mia(), { x: 20, z: -620, y: 8, vel: 0, cab: 0, rollo: 0 }); });
      await D.waitForTimeout(1500);
      await D.evaluate(() => NAVE.cambiarModo());
      await D.waitForTimeout(6000);
    } else if (!(await A.evaluate(() => !!NAVE.mia()))) await subir(A);
    await M.waitForTimeout(1500);
    const k = await M.evaluate(() => NAVE.mia().clave);
    await R.evaluate(k => { const N = NAVE.todas().find(n => n.clave === k); NAVE.acompañar(N, 'acomp'); }, k);
    await M.waitForTimeout(1500);
    await todos('arriba');
    await volar(M, 'Caro');
    await R.waitForFunction(() => UNIVERSO.sistema.id === 'casa' || UNIVERSO.ver().viaje || /Van al|Volviendo/.test(D_.slice(-3).join()), null, { timeout: 200000 }).catch(() => {});
    await R.waitForTimeout(1500);
    await R.screenshot({ path: B.foto('uj-en-viaje.png') });
    await llega(M, 'Caro');
    await llega(R, 'Caro', 60);
    await M.waitForTimeout(8000);
    await todos('en lo de Caro');
    await R.screenshot({ path: B.foto('uj-llego.png') });
    di('la misma nave', ...(await Promise.all([M, R, C].map(p => p.evaluate(() => NAVE.todas().filter(n => n.piloto).map(n => [n.clave, Math.round(n.y / 1000), n.acomp?.nom || (n.acomp && 'yo'), NAVE.mia() ? 'manejo' : '']))))));
    await M.evaluate(() => { K.ShiftLeft = K.KeyW = false; });
    await volar(M, que.includes('4') ? 'Ana' : 'casa');
    await llega(M, que.includes('4') ? 'Ana' : 'casa');
    await M.waitForTimeout(15000);
    await todos('de vuelta');
    di('avisos', await R.evaluate(() => D_.slice(-8)), 'recargas', M.cargas, R.cargas);
    await R.screenshot({ path: B.foto('uj-vuelta.png') });
    // el que acompañó corta: vuelve a lo suyo
    await R.evaluate(() => cortar());
    await R.waitForTimeout(8000);
    di('el acompañante, solo', await est(R), await R.evaluate(() => [CONSTRUIR.muebles().some(m => m.clave === 'm|debeto'), Math.round(P.x + WR.x), Math.round(P.z + WR.z), NAVE.todas().map(n => n.clave)]), 'recargas', R.cargas);
  }
  await falla();
  console.log('TERMINÓ');
  await b.close();
  process.exit();
})().catch(e => { console.log(e); process.exit(1); });
