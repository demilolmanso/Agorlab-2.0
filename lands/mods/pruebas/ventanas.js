// desde adentro de una casa no se dibuja lo de afuera que no se ve (44-afuera): se compara la imagen con y sin eso, punto por punto, mirando para todos lados. node ventanas.js [giro de la casa]
const B = require('./base.js');
(async () => {
  const P = 8300 + Math.floor(Math.random() * 500); await B.server(P);
  const b = await B.abrir(), p = await B.pagina(b, { port: P, cel: { width: 720, height: 336 } }), W = ms => p.waitForTimeout(ms);
  await p.ir(); await p.evaluate(() => [...document.querySelectorAll('button')].find(b => /Mi mundo/.test(b.textContent))?.click()); await W(5000);
  console.log(await p.evaluate(giro => {
    setHour(11); let X = Math.floor(JUG[0].P.x + JUG[0].WR.x) + 25, Z = Math.floor(JUG[0].P.z + JUG[0].WR.z) - 30; const o = [], [gx, gz] = [X + 7, Z + 3]; window.XZ = (x, z) => [X + x, Z + z];
    if (giro) { const base = 1048576 + 5 * 256, c = Math.cos(giro), n = Math.sin(giro); X = base + 57; Z = 61; CONSTRUIR.cambiar([['g|5', [gx, gz, giro]]], true); window.XZ = (x, z) => { const a = X + x - base - 64, b = Z + z - 64; return [gx + a * c + b * n, gz - a * n + b * c]; }; }
    const pared = (n, x, z, l, t = 'entera') => o.push([['p', n, x, z, l].join('|'), t === 'entera' ? [t, 'liso', '#e8e2d6', 'revoque', '#d8c8a8'] : [t, 'liso', 0, 'liso', 0]]);
    for (let n = 0; n < 2; n++) { for (let i = 0; i < 15; i++) { for (let k = 0; k < 6; k++) o.push([['s', n, X + i, Z + k].join('|'), ['parquet', 0]]); pared(n, X + i, Z, 0, n && i > 10 ? 'cristal' : 'entera'); pared(n, X + i, Z + 6, 0); } for (let k = 0; k < 6; k++) { pared(n, X, Z + k, 1); pared(n, X + 15, Z + k, 1); if (k !== 3) { pared(n, X + 5, Z + k, 1); pared(n, X + 10, Z + k, 1); } } }
    // entre el primero y el segundo, una puerta maciza; entre el segundo y el tercero, un paso abierto
    pared(0, X + 5, Z + 3, 1); pared(0, X + 10, Z + 3, 1); pared(1, X + 5, Z + 3, 1); pared(1, X + 10, Z + 3, 1);
    for (const n of [0, 1]) { o.push([['a', n, X + 5, Z + 3, 1].join('|'), ['simple', 0, 0]]); o.push([['a', n, X + 10, Z + 3, 1].join('|'), ['arco', 0, 0]]); }
    o.push([['a', 0, X + 7, Z, 0].join('|'), ['corrediza', 0, 0]]); o.push([['a', 0, X + 12, Z + 6, 0].join('|'), ['simple', 0, 0]]); o.push([['a', 1, X + 2, Z + 6, 0].join('|'), ['balcon', 0, 0]]);
    o.push([['t', 2, X, Z, X + 15, Z + 6].join('|'), ['aguas2', 'tejas', 0, 0, 0.6]]);
    const no = o.filter(q => CONSTRUIR.cambiar([q], true) === false).map(q => q[0]); return 'puestas ' + (o.length - no.length) + ' de ' + o.length + ' ' + no.slice(0, 5);
  }, +process.argv[2] || 0));
  await p.evaluate(([x, z]) => { const j = JUG[0]; const q = XZ(x, z); j.P.x = q[0] - j.WR.x; j.P.z = q[1] - j.WR.z; }, [7, 3]); await W(4000);
  const R = await p.evaluate(async () => {
    const f = MUNDO.desdeAdentro, O = []; let px = null;
    MOTOR.pase('prueba leer', 300.5, () => { px = new Uint8Array(bw * bh * 4); gl.readPixels(0, 0, bw, bh, gl.RGBA, gl.UNSIGNED_BYTE, px); });
    // el ojo se pone a mano
    const mira = (v, e, w, h = 0) => { const c = Math.cos(h), s = Math.sin(h), F = [Math.sin(w) * c, s, -Math.cos(w) * c], R = [Math.cos(w), 0, Math.sin(w)], U = [-Math.sin(w) * s, c, Math.cos(w) * s], d = q => -(q[0] * e[0] + q[1] * e[1] + q[2] * e[2]), z = -(v.f + v.n) / (v.f - v.n), q = (-2 * v.f * v.n) / (v.f - v.n), M = v.VP; for (let i = 0; i < 4; i++) { const r = i < 3 ? R[i] : d(R), u = i < 3 ? U[i] : d(U), f = i < 3 ? F[i] : d(F); M[i * 4] = r * v.a; M[i * 4 + 1] = u * v.b; M[i * 4 + 2] = -z * f + (i < 3 ? 0 : q); M[i * 4 + 3] = f; } return Object.assign(v, { eye: e, R, U, F }); };
    let sinNada = 0, control = 0, mejor = 0, gana = null, mal = 0, casos = 0, tapo = 0, peor = 0, abiertos = 0;
    for (const [x, y, z] of [[7.5, 1.6, 3], [6, 1.6, 1.2], [8.5, 2.4, 5.2], [12.5, 1.6, 3], [2.5, 1.6, 3], [4.6, 1.5, 3.5], [10.3, 1.6, 3.5], [2.5, 4.6, 3], [12.5, 4.6, 2], [7.5, 4.6, 3], [9.7, 1.6, 3.5], [7.5, 1.2, 0.6]])
      for (let g = 0; g < 8; g++) {
        const yaw = g * Math.PI / 4 + 0.2, pit = [0, -0.5, 0.35, -0.9][g % 4], E = [XZ(x, z)[0] - WR.x, y, XZ(x, z)[1] - WR.z];
        const T = performance.now(), una = q => { MUNDO.desdeAdentro = q; const de = armarVista; armarVista = (...l) => mira(de(...l), E, yaw, pit); try { draw(T); } finally { armarVista = de; } return px; };
        const t0 = una(() => null).slice(), t1 = una(() => null).slice(), a = una(f).slice(), n = una(() => ({ nada: true, ve: () => false })).slice(), r = f(E[0] + WR.x, E[1], E[2] + WR.z);
        let d = 0, r0 = 0, c0 = 0; for (let i = 0; i < a.length; i += 4) { const e = Math.abs(a[i] - t1[i]) + Math.abs(a[i + 1] - t1[i + 1]) + Math.abs(a[i + 2] - t1[i + 2]); if (e > 24) d++; if (Math.abs(n[i] - t1[i]) + Math.abs(n[i + 1] - t1[i + 1]) > 24) c0++; if (Math.abs(t0[i] - t1[i]) + Math.abs(t0[i + 1] - t1[i + 1]) > 24) r0++; }
        casos++; { const de = MUNDO.nadaAfuera; let q; MUNDO.nadaAfuera = v => (q = de(v)); una(f); MUNDO.nadaAfuera = de; if (q) sinNada++; } if (c0 > 40) control++; if (r && !r.nada && c0 > mejor) (mejor = c0), (gana = [x, y, z, yaw]); if (r) (tapo++, r.nada || abiertos++); if (d > r0 + 8) (mal++, O.push([x, y, z, g, 'distintos ' + d, 'solo ' + r0].join(' '))); peor = Math.max(peor, d);
      }
    MUNDO.desdeAdentro = f; return [`${casos} miradas, ${tapo} desde adentro (${abiertos} con algo de afuera a la vista), ${mal} con diferencias, la peor ${peor} puntos; ${sinNada} sin nada de afuera a la vista; en ${control} se veía pasto o mar (la que más: ${gana}, ${mejor} puntos)`, ...O.slice(0, 20)].join('\n');
  });
  console.log(R, '\nERRORES', p.E.slice(0, 5)); await b.close(); process.exit();
})().catch(e => { console.log(String(e).slice(0, 900)); process.exit(1); });
