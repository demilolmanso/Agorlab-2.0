// cocinar de cerca con la sartén: poner, dar vuelta con un tirón, correr con la espátula y servir; y que nada se queme. node cocinar.js [fogon]
const B = require('./base');
(async () => {
  const fogon = process.argv[2] === 'fogon', s = fogon ? 'fogon' : 'hornalla';
  await B.server(8311);
  const b = await B.abrir(), p = await B.pagina(b, { port: 8311 }), W = ms => p.waitForTimeout(ms), foto = n => p.screenshot({ path: B.foto(`cocinar-${s}-${n}.png`) });
  await p.ir(); await p.boton('Nueva partida'); await W(800); await p.boton('Empezar'); await W(4000);
  await p.evaluate(f => {
    setHour(11); const l = CONSTRUIR.muebles(), F = l.find(m => m.mueble === 'progresion:fogon'), x = f ? F.x : F.x + 5, z = f ? F.z : F.z + 1, y = f ? F.y : AGUA.piso(x, z), sup = f ? 0.25 : 0.9;
    const o = f ? [] : [['m|cocin1', ['cocina', 0, x, y, z, 0, 0, 0, 0]]];
    CONSTRUIR.cambiar(o, true); const S = f ? F : CONSTRUIR.muebles().find(m => m.clave === 'm|cocin1'), sx = f ? 0 : -0.175, sz = f ? 0 : 0.162; window.SX = S;
    CONSTRUIR.cambiar([['m|sarte1', ['cocina:sarten', 0, x + sx, y + S.sup || y + sup, z + sz, 0, 0, 0, 0]], ['m|tabla1', ['pesca:tabla', 0, x + 1, y, z + 0.6, 0, 0, 0, 0]], ['m|plato1', ['cocina:plato', 0, x + 1, y, z + 1.1, 0, 0, 0, 0]]], true);
    if (f) F.cambiar?.(9);
    MOTOR.mensajes['pesca-tabla'].recibir(['pesca-tabla', 'm|tabla1', ['corvina', 1.6, [-0.2, -0.05, 0.1, 0.25]]], 'x');
    const j = JUG[0]; j.P.x = x + sx - j.WR.x; j.P.z = z + sz + 1 - j.WR.z; j.P.yaw = 0; j.P.pitch = f ? -0.9 : -0.6; j.CAM.fp = true; j.CAM.c = 0;
  }, fogon);
  console.log(await p.evaluate(() => CONSTRUIR.muebles().filter(m => /fogon|sarten|^cocina|tabla/.test(m.mueble)).map(m => [m.mueble, m.x, m.y, m.z, m.sup, m.estado, m.caja])));
  await W(1500); console.log('cartel:', await p.us()); await foto('0-antes');
  await p.E1(); await W(700);
  const est = () => p.evaluate(() => { const c = COCINA.cerca; return c && JSON.stringify({ u: +c.u.toFixed(2), v: +c.v.toFixed(2), hay: c.hay.map(h => [h.id, +h.u.toFixed(2), +h.v.toFixed(2)]), lleva: !!c.lleva, plato: c.plato, sarten: COCINA.fuego('m|sarte1').map(q => [q.x, q.z, q.v, ...q.c].map(n => +n.toFixed(2))) }); });
  console.log('entra', await est()); await foto('1-entra');
  // el mouse: va hasta (u, v) en tantos milisegundos, por el mismo lugar que el de verdad
  const ir = (u, v, ms = 350) => p.evaluate(([u, v, ms]) => new Promise(ok => { const t0 = performance.now(), c = COCINA.cerca, a = [c.u, c.v], f = () => { const c = COCINA.cerca; if (!c) return ok(); const k = Math.min(1, (performance.now() - t0) / ms), q = [a[0] + (u - a[0]) * k, a[1] + (v - a[1]) * k]; girar((q[0] - c.u) / 0.4 / 0.0024 / AJ.sen, -(q[1] - c.v) / 0.46 / 0.0024 / AJ.sen, 0.0024); k < 1 ? setTimeout(f, 16) : setTimeout(ok, 60); }; f(); }), [u, v, ms]);
  const clic = on => p.evaluate(on => document.querySelector('canvas').dispatchEvent(new PointerEvent(on ? 'pointerdown' : 'pointerup', { pointerType: 'mouse', button: 0, bubbles: true })), on);
  const poner = async (u, v) => { const h = await p.evaluate(() => { const h = COCINA.cerca.hay[0]; return h && [h.u, h.v]; }); if (!h) return; await ir(...h); await clic(1); await W(150); await ir(u, v); await foto('2-lleva'); await clic(0); await W(500); };
  await poner(-0.05, 0.02); await poner(0.05, -0.02); console.log('puestos', await est()); await foto('3-puestos');
  // correr uno con la espátula
  await ir(-0.13, 0.03); await clic(1); await ir(-0.03, 0.03, 500); await clic(0); await W(500); console.log('corrido', await est());
  await W(9000); await foto('4-se-hace');
  const donde = i => p.evaluate(i => { const c = COCINA.cerca, q = COCINA.fuego('m|sarte1')[i], s = Math.sin(c.m.giro), k = Math.cos(c.m.giro), dx = q.x * k + q.z * s, dz = -q.x * s + q.z * k; return [dx * Math.cos(c.yaw) + dz * Math.sin(c.yaw), dx * Math.sin(c.yaw) - dz * Math.cos(c.yaw)]; }, i);
  // despacio para arriba no lo da vuelta; de un tirón, sí
  for (const i of [0, 1]) { const [u, v] = await donde(i); await ir(u, v - 0.02); await clic(1); await W(200); await foto('5-levanta'); if (!i) { await ir(u, v + 0.05, 700); console.log('despacio', (await est())); await ir(u, v - 0.02, 400); } await ir(u, v + 0.13, 110); await foto('6-tiron-' + i); await clic(0); await W(700); console.log('tirón', await est()); }
  await foto('7-dorado'); await W(14000); console.log('listo', await est());
  const [u, v] = await donde(0); await ir(u, v); await clic(1); await W(150); await ir(0.29, 0, 500); await foto('8-al-plato'); await clic(0); await W(500); console.log('servido', await p.evaluate(() => COCINA.plato('m|plato1').map(q => q.c)), await est()); await foto('9-servido');
  await p.E1(); console.log('sale', await p.evaluate(() => [COCINA.cerca, !!JUG[0].paso])); await foto('10-sale');
  // olvidado cinco minutos
  console.log('olvidado', await p.evaluate(() => new Promise(ok => { const q = COCINA.fuego('m|sarte1')[0]; let n = 0; const f = () => { for (let i = 0; i < 20; i++) MOTOR.avisar('cuadro', 0.1); ++n < 150 ? setTimeout(f, 0) : ok(q.c); }; f(); })));
  console.log('ERRORES', p.E.slice(0, 4), (await p.fallas()).filter(q => q[2] !== 'ok')); await b.close(); process.exit();
})().catch(e => { console.log(e); process.exit(1); });
