// minería: las rocas de un cráter grande, picar una común y una con cristal, juntar, el baúl de la camioneta con su peso, vender en la luna y que no vuelvan. node mineria.js
const B = require('./base.js'), fs = require('fs'), r = fs.readFileSync;
fs.readFileSync = (f, ...a) => {
  if (!/progresion\.landsmod$/.test(String(f))) return r(f, ...a);
  const t = r(f, 'utf8').replace('function viajesDormido(', 'window.__D={am:()=>amanecer(),guarda:()=>guardarDia(),c:CUENTA,vende:()=>vender(filasDe(C.muebles()).flat(),0),get cr(){return CRATERES},filas:()=>filasDe(C.muebles()).length};function viajesDormido(');
  return a[0] ? t : Buffer.from(t);
};
(async () => {
  const P = 8300 + Math.floor(Math.random() * 400); await B.server(P);
  const b = await B.abrir(), p = await B.pagina(b, { port: P }), W = ms => p.waitForTimeout(ms), foto = n => p.screenshot({ path: B.foto(`mina-${n}.png`) });
  await p.ir(); await p.boton('Nueva partida'); await W(800); await p.boton('Empezar'); await W(5000);
  console.log('pico en el campamento', await p.evaluate(() => CONSTRUIR.muebles().filter(m => m.mueble === 'progresion:pico').map(m => m.clave)));
  // los cráteres grandes de media luna, y cuánto hay
  console.log('cuentas', await p.evaluate(() => { const t = { grandes: 0, comunes: 0, raras: 0, rocasPorGrande: [], medianos: 0, chicos: 0 }; window.LOS_GR = []; for (let c = 0; c < 3; c++) { const [C_] = __D.cr[c]; for (let i = 0; i < 16; i++) for (let k = c ? -8 : -4; k < (c ? 8 : 4); k++) { const l = MINERIA.crater(c, i, k); if (!l.length) continue; if (c) t[c === 1 ? 'medianos' : 'chicos']++; else { t.grandes++; t.rocasPorGrande.push(l.length + '/' + l.filter(r => r.raro).length); LOS_GR.push(l); } for (const r of l) t[r.raro ? 'raras' : 'comunes']++; } } const ids = LOS_GR.flat().map(r => r.id); t.repetidos = ids.length - new Set(ids).size; return JSON.stringify(t); }));
  const ir = (raro, d = 1.55) => p.evaluate(([raro, d]) => { const l = (window.EL_CR ||= LOS_GR.filter(l => l.some(r => r.raro)).sort((a, b) => b.length - a.length)[0]); window.LA_RO = l.find(r => r.raro === raro && !TALAR.talados.has(r.id)); const j = JUG[0], W = j.WR, x = LA_RO.x - d, z = LA_RO.z; W.x = Math.round(x / 4096) * 4096; W.z = Math.round(z / 4096) * 4096; j.P.x = x - W.x; j.P.z = z - W.z; j.P.y = 0; j.P.vx = j.P.vz = 0; j.P.yaw = Math.PI / 2; j.P.pitch = d > 3 ? -0.12 : -0.3; j.CAM.fp = true; j.CAM.c = 0; }, [raro, d]);
  const est = async n => console.log(n.padEnd(20), await p.us(), await p.evaluate(() => JSON.stringify({ rota: TALAR.talados.has(LA_RO.id), piso: CONSTRUIR.muebles().filter(m => m.mueble === 'progresion:hallado' && Math.hypot(m.x - LA_RO.x, m.z - LA_RO.z) < 3).map(m => TALAR.cuenta.tro[m.clave]), manos: (PESCA.taller().MANOS.get(JUG[0]) || []).map(q => q && [q[0], TALAR.cuenta.tro[q[1]] || '']) })));
  await ir(false, 14); await W(5000); await foto('1');
  await ir(false); await W(2500); await est('sin pico');
  await p.evaluate(() => PESCA.taller().cambiarManos(JUG[0], [0, ['pico', 'm|picoprueba']])); await W(1200); await est('con pico'); await foto('2');
  await p.E1(); await W(700); await foto('3'); await W(8000); await est('picó'); await foto('4');
  await p.evaluate(() => { JUG[0].P.pitch = -0.75; }); await W(900); await est('mira los pedazos'); await p.E1(); await W(900); await est('agarró');
  await ir(true); await W(2500); await est('el raro'); await foto('5'); await p.evaluate(() => PESCA.taller().cambiarManos(JUG[0], [0, ['pico', 'm|picoprueba']])); await W(700); await p.E1(); await W(14000); await est('picó el raro');
  // la camioneta al lado, y el baúl lleno
  await p.evaluate(() => { const j = JUG[0], x = LA_RO.x + 6, z = LA_RO.z + 5; CONSTRUIR.cambiar([['m|nave1', ['progresion:nave', 0, x, +AGUA.piso(x, z).toFixed(3), z, 0, 0, 0, 0]]]); }); await W(2500);
  console.log('entra', await p.evaluate(() => { const T = PESCA.taller(), m = CONSTRUIR.muebles().find(m => m.clave === 'm|nave1'), s = []; for (let i = 0; i < 11; i++) { TALAR.cuenta.tro['m|prue' + i] = i === 3 ? 'CCCCFFFF' : 'FFFFFFFF'; const q = ['hallado', 'm|prue' + i]; s.push(T.porQueNo(m, q) || 'sí'); if (s.at(-1) === 'sí') { T.cambiarManos(JUG[0], [q, 0]); T.guardarDeMano(m, 0); } } return s.join(', '); }));
  await p.evaluate(() => PESCA.abrir({ ...CONSTRUIR.muebles().find(m => m.clave === 'm|nave1'), nombre: 'Baúl de la camioneta' })); const cerca = await p.evaluate(() => { const N = NAVE.todas()[0], j = JUG[0]; j.P.x = N.x - 2 - j.WR.x; j.P.z = N.z - 2 - j.WR.z; }); await W(2500);
  await p.evaluate(() => PESCA.abrir({ ...CONSTRUIR.muebles().find(m => m.clave === 'm|nave1'), nombre: 'Baúl de la camioneta' })); await W(2500); await foto('6'); console.log('ventana', await p.evaluate(() => document.querySelector('#peV header').textContent)); await p.evaluate(() => document.querySelector('#peV header button').click());
  // un contenedor en la luna, y el Gremio
  await p.evaluate(() => { const x = LA_RO.x - 6, z = LA_RO.z; CONSTRUIR.cambiar([['m|cont1', ['progresion:contenedor', 0, x, +AGUA.piso(x, z).toFixed(3), z, 2, 0, 0, 0]]]); const j = JUG[0]; TALAR.cuenta.tro['m|venta1'] = 'FFFFFFCC'; PESCA.taller().cambiarManos(j, [['hallado', 'm|venta1'], 0]); j.P.x = x + 1.8 - j.WR.x; j.P.z = z - j.WR.z; j.P.yaw = -Math.PI / 2; j.P.pitch = -0.4; }); await W(2500); await est('frente al contenedor'); await p.E1(); await W(1500); await foto('7');
  console.log('guardar el contenedor y volver a ponerlo en la luna', await p.evaluate(() => { const v = JSON.parse(CONSTRUIR.exportar()).find(([k]) => k === 'm|cont1')[1], a = CONSTRUIR.caja.cobrar([['m|cont1', v, null]]), i = __D.c.inv['progresion:contenedor'], b = CONSTRUIR.caja.cobrar([['m|cont2', null, v]]); return JSON.stringify([a, i, b, __D.c.inv['progresion:contenedor'] || 0]); }));
  console.log('vende', await p.evaluate(() => { const a = __D.c.gana; __D.vende(); return [a, __D.c.gana, __D.filas()]; }));
  await p.evaluate(() => { setHour(19.95); }); await W(11000); await foto('8');
  await p.evaluate(() => __D.guarda()); await W(1500); await p.reload(); await p.listo(); await W(2500); await p.evaluate(() => [...document.querySelectorAll('#prIni button')].filter(b => b.offsetParent)[0]?.click()); await W(4000);
  console.log('recargada', await p.evaluate(() => JSON.stringify([[...TALAR.talados.keys()].filter(i => i > 1e9).length, 'rotas'])));
  console.log('ERRORES', p.E.slice(0, 5)); await b.close(); process.exit();
})().catch(e => { console.log(String(e).slice(0, 900)); process.exit(1); });
