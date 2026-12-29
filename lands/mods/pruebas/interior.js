// cuánto cuesta estar adentro de una casa amueblada con luces, en tamaño de celular, contra estar afuera: por pase, y lo que se manda a dibujar. node interior.js [foto]
const B = require('./base.js');
(async () => {
  const P = 8300 + Math.floor(Math.random() * 500); await B.server(P);
  const b = await B.abrir(), p = await B.pagina(b, { port: P, cel: { width: 720, height: 336 } }), W = ms => p.waitForTimeout(ms), tag = process.argv[2] || 'ahora';
  await p.ir(); await p.evaluate(() => [...document.querySelectorAll('button')].find(b => /Mi mundo/.test(b.textContent))?.click()); await W(5000);
  console.log(await p.evaluate(() => {
    setHour(11); const X = Math.floor(JUG[0].P.x + JUG[0].WR.x) + 25, Z = Math.floor(JUG[0].P.z + JUG[0].WR.z) - 30, o = []; window.XZ = [X, Z];
    const pared = (n, x, z, l) => o.push([['p', n, x, z, l].join('|'), ['entera', 'liso', '#e8e2d6', 'revoque', '#d8c8a8']]);
    // tres cuartos en fila y piso de arriba
    for (let n = 0; n < 2; n++) { for (let i = 0; i < 15; i++) { for (let k = 0; k < 6; k++) o.push([['s', n, X + i, Z + k].join('|'), ['parquet', 0]]); pared(n, X + i, Z, 0); pared(n, X + i, Z + 6, 0); } for (let k = 0; k < 6; k++) { pared(n, X, Z + k, 1); pared(n, X + 15, Z + k, 1); if (k !== 3) { pared(n, X + 5, Z + k, 1); pared(n, X + 10, Z + k, 1); } } }
    o.push([['t', 2, X, Z, X + 15, Z + 6].join('|'), ['aguas2', 'tejas', 0, 0, 0.6]]);
    for (const i of [2, 7, 12]) { o.push([['a', 0, X + i, Z, 0].join('|'), ['corrediza', 0]]); o.push([['a', 0, X + i, Z + 6, 0].join('|'), ['corrediza', 0]]); }
    let n = 0; const m = (t, x, z, g = 0, y = 0.06, e = 0) => o.push(['m|in' + n++, [t, 0, x, y, z, g, 0, e, 0]]);
    const ids = CONSTRUIR.catalogo?.muebles?.map?.(q => q.id) || [];
    const L = ['sofa', 'mesa', 'silla', 'cama1', 'biblioteca', 'heladera', 'cocina', 'mesada', 'bajomesada', 'alfombra', 'planta', 'velador', 'escritorio', 'tele'];
    for (let c = 0; c < 3; c++) L.forEach((t, i) => m(t, X + 0.8 + c * 5 + (i % 4) * 1.1, Z + 0.8 + Math.floor(i / 4) * 1.4, i % 8));
    for (const i of [2.5, 7.5, 12.5]) m('plafon', X + i, Z + 3, 0, 2.6, 1);
    let ok = 0, no = {}; for (const q of o) if (CONSTRUIR.cambiar([q], true) !== false && CONSTRUIR.datos?.has?.(q[0]) !== false) ok++; else no[q[0][0] + q[1][0]] = 1; window.IDS = ids; return [ok, o.length, CONSTRUIR.muebles().length, Object.keys(CONSTRUIR).join()].join(' | ');
  }));
  const pon = (x, z, yaw) => p.evaluate(([x, z, yaw]) => { const j = JUG[0]; j.P.x = XZ[0] + x - j.WR.x; j.P.z = XZ[1] + z - j.WR.z; j.P.yaw = yaw; j.P.pitch = -0.1; j.CAM.fp = false; }, [x, z, yaw]);
  const mide = q => p.evaluate(async q => {
    const px = new Uint8Array(4), S = {}, viejos = [], N = { d: 0, t: 0 };
    const de = gl.drawElements, di = gl.drawElementsInstanced, da = gl.drawArrays, dai = gl.drawArraysInstanced;
    gl.drawElements = function (m, n) { N.d++; N.t += n / 3; return de.apply(gl, arguments); }; gl.drawElementsInstanced = function (m, n, t, o, k) { N.d++; N.t += (n / 3) * k; return di.apply(gl, arguments); }; gl.drawArrays = function (m, a, n) { N.d++; N.t += n / 3; return da.apply(gl, arguments); }; gl.drawArraysInstanced = function (m, a, n, k) { N.d++; N.t += (n / 3) * k; return dai.apply(gl, arguments); };
    // primero lo que tarda el procesador solo, y cuánto manda
    const J = []; for (let i = 0; i < 15; i++) { const t = performance.now(); draw(performance.now()); J.push(performance.now() - t); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); await new Promise(r => setTimeout(r, 5)); }
    const D = [Math.round(N.d / 15), Math.round(N.t / 15)];
    for (const h of MOTOR.pases) { const f = h.fn, k = (h.nombre || h.pieza) + ' ' + h.orden; viejos.push([h, f]); h.fn = function (v) { gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); const t = performance.now(), d0 = N.d, t0 = N.t, r = f(v); const c = performance.now() - t; gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); (S[k] ||= []).push([performance.now() - t, c, N.d - d0, N.t - t0]); return r; }; }
    const T = []; for (let i = 0; i < 15; i++) { const t = performance.now(); draw(performance.now()); T.push(performance.now() - t); }
    for (const [h, f] of viejos) h.fn = f; Object.assign(gl, { drawElements: de, drawElementsInstanced: di, drawArrays: da, drawArraysInstanced: dai });
    const med = (l, i) => (i === undefined ? l : l.map(q => q[i])).slice().sort((a, b) => a - b)[l.length >> 1];
    return `${q.padEnd(10)} total ${med(T).toFixed(0)} ms, js ${med(J).toFixed(1)}, dibujos ${D[0]}, triángulos ${D[1]}, imagen ${bw}x${bh}\n   ` + Object.entries(S).map(([k, l]) => [k, med(l, 0), med(l, 1), med(l, 2), med(l, 3)]).sort((a, b) => b[1] - a[1]).slice(0, 14).map(q => `${q[0]}: ${q[1].toFixed(1)} (js ${q[2].toFixed(1)}, ${q[3]} dib, ${Math.round(q[4])} tri)`).join('\n   ');
  }, q);
  for (const [q, x, z, y] of [['afuera', -25, 20, 0.6], ['adentro', 1.5, 3, 1.57], ['puerta', 7, 3, 0]]) { await pon(x, z, y); await W(3500); await p.screenshot({ path: B.foto(`interior-${tag}-${q}.png`) }); console.log(await mide(q)); }
  console.log('ERRORES', p.E.slice(0, 5)); await b.close(); process.exit();
})().catch(e => { console.log(String(e).slice(0, 900)); process.exit(1); });
