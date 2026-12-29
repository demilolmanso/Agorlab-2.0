// en el teléfono: levantar un mueble y dejarlo en otro lado, copiarlo, una casa entera, y llegar al editor de botones desde la pausa. node dedos-varios.js
const B = require('./base.js');
(async () => {
  const P = 8300 + Math.floor(Math.random() * 500), w = 720, h = 336; await B.server(P);
  const b = await B.abrir(), p = await B.pagina(b, { port: P, cel: { width: w, height: h } }), W = ms => p.waitForTimeout(ms); let n = 0;
  const foto = q => p.screenshot({ path: B.foto(`dedosv-${n++}-${q}.png`) });
  const dedo = (tipo, x, y) => p.evaluate(([t, x, y]) => document.querySelector('canvas').dispatchEvent(new PointerEvent(t, { bubbles: true, cancelable: true, pointerId: 1, pointerType: 'touch', clientX: x, clientY: y, button: 0 })), [tipo, x, y]);
  const toque = async (x, y) => { await dedo('pointerdown', x, y); await W(120); await dedo('pointerup', x, y); await W(700); }, arrastra = async (a, z) => { await dedo('pointerdown', ...a); for (let i = 1; i < 7; i++) { await dedo('pointermove', a[0] + ((z[0] - a[0]) * i) / 6, a[1] + ((z[1] - a[1]) * i) / 6); await W(50); } await W(250); await dedo('pointerup', ...z); await W(600); };
  const est = q => p.evaluate(() => [CONSTRUIR.muebles().filter(m => m.mueble !== 'progresion:nave').map(m => m.mueble + ' ' + m.x.toFixed(1) + ',' + m.z.toFixed(1)).join(' | '), ['obPon', 'obNo', 'obBo', 'obCo'].filter(i => !document.getElementById(i).hidden).join()].join('   botones: ')).then(t => console.log(q.padEnd(22), t));
  const donde = () => p.evaluate(() => { const m = CONSTRUIR.muebles().find(m => m.mueble !== 'progresion:nave'), q = MOTOR.enPantalla(m.x, m.y + 0.35, m.z); return [q.x, q.y]; });
  await p.ir(); await p.evaluate(() => [...document.querySelectorAll('button')].find(b => /Mi mundo/.test(b.textContent))?.click()); await W(5000); await p.evaluate(() => { setHour(11); CONSTRUIR.abrir(); }); await W(1200);
  await p.tap('#obT button[title=Muebles]'); await W(1500); await p.evaluate(() => document.querySelectorAll('#obOp .obC')[0].click()); await W(600); await p.tap('#obPon'); await W(700); await est('puesto');
  await p.tap('#obT button[title=Mover]'); await W(500); await toque(...(await donde())); await est('lo levanta'); await foto('levanta'); await arrastra([w / 2, h / 2], [w * 0.6, h * 0.4]); await foto('llevando'); await p.tap('#obPon'); await W(700); await est('Poner');
  await toque(...(await donde())); await p.tap('#obNo'); await W(500); await est('levanta y Dejar'); 
  await p.tap('#obCo'); await W(300); await toque(...(await donde())); await est('Copiar'); await arrastra([w / 2, h / 2], [w * 0.4, h * 0.45]); await p.tap('#obPon'); await W(700); await est('y Poner'); await foto('copiado');
  await p.tap('#obT button[title=Mover]'); await W(500); await toque(...(await donde())); await p.tap('#obBo'); await W(700); await est('levanta y Borrar');
  await p.tap('#obSa'); await W(700); await p.tap('#bp'); await W(700); await p.evaluate(() => [...document.querySelectorAll('button')].find(b => b.textContent === 'Ajustes' && b.offsetWidth)?.click()); await W(700); await foto('ajustes'); await p.tap('#acAb'); await W(700); await foto('editor'); console.log('el editor desde la pausa:', await p.evaluate(() => !document.getElementById('acC').hidden && document.getElementById('prPau').hidden));
  console.log('ERRORES', p.E.slice(0, 5)); await b.close(); process.exit();
})().catch(e => { console.log(String(e).slice(0, 900)); process.exit(1); });
