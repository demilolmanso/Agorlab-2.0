// construir con los dedos: el catálogo que se pliega, acomodar y confirmar con Poner, dejar, la palanca, y el editor de los botones. node dedos-construir.js [ancho] [alto]
const B = require('./base.js');
(async () => {
  const P = 8300 + Math.floor(Math.random() * 500), w = +process.argv[2] || 720, h = +process.argv[3] || 336; await B.server(P);
  const b = await B.abrir(), p = await B.pagina(b, { port: P, cel: { width: w, height: h } }), W = ms => p.waitForTimeout(ms); let n = 0, mal = 0;
  const foto = q => p.screenshot({ path: B.foto(`dedosc-${String(n++).padStart(2, '0')}-${q}.png`) });
  const cajas = async q => { const r = await p.evaluate(() => { const l = [...document.querySelectorAll('#bt>button,#peBa,#aro,#obD>button,#obJo,#obPi,#obT,#obOp,#obCh')].filter(e => e.offsetWidth && getComputedStyle(e).visibility !== 'hidden').map(e => [e.id, e.getBoundingClientRect()]), s = []; for (let i = 0; i < l.length; i++) { const a = l[i][1]; if (a.left < 0 || a.top < 0 || a.right > innerWidth + 1 || a.bottom > innerHeight + 1) s.push(l[i][0] + ' afuera'); for (let k = 0; k < i; k++) { const c = l[k][1]; if (Math.min(a.right, c.right) - Math.max(a.left, c.left) > 3 && Math.min(a.bottom, c.bottom) - Math.max(a.top, c.top) > 3) s.push(l[i][0] + '+' + l[k][0]); } } return [l.map(q => q[0]).join(' '), s]; }); mal += r[1].length; console.log(q.padEnd(16), r[0], r[1].length ? 'ENCIMADOS ' + r[1] : ''); };
  const dedo = (id, tipo, x, y, sel) => p.evaluate(([id, t, x, y, sel]) => { const e = sel ? document.querySelector(sel) : document.elementFromPoint(x, y) || document.querySelector('canvas'); e.dispatchEvent(new PointerEvent(t, { bubbles: true, cancelable: true, pointerId: id, pointerType: 'touch', clientX: x, clientY: y, button: 0 })); }, [id, tipo, x, y, sel]);
  const arrastra = async (a, z, id = 1) => { await dedo(id, 'pointerdown', ...a); for (let i = 1; i <= 6; i++) { await dedo(id, 'pointermove', a[0] + ((z[0] - a[0]) * i) / 6, a[1] + ((z[1] - a[1]) * i) / 6); await W(50); } await W(250); await dedo(id, 'pointerup', ...z); await W(500); };
  const cuantos = q => p.evaluate(() => [CONSTRUIR.muebles().filter(m => m.mueble !== 'progresion:nave').length + ' muebles', document.querySelector('#obPon').hidden ? '' : 'Poner', document.querySelector('#obra').className]).then(t => console.log(q.padEnd(24), t.join(' | ')));
  await p.ir(); await W(300);
  // en el mundo libre, que tiene todos los muebles
  await p.evaluate(() => [...document.querySelectorAll('button')].find(b => /Mi mundo/.test(b.textContent))?.click()); await W(5000); await p.evaluate(() => { setHour(11); CONSTRUIR.abrir(); }); await W(1500);
  await cajas('mover'); await foto('mover');
  await p.tap('#obT button[title=Muebles]'); await W(1800); await cajas('muebles'); await foto('muebles'); await cuantos('elige Muebles');
  await p.evaluate(() => [...document.querySelectorAll('#obOp .b')].find(b => /sala|sill|asient|living/i.test(b.textContent))?.click()); await W(900);
  await p.evaluate(() => document.querySelectorAll('#obOp .obC')[1].click()); await W(900); await cuantos('elige uno'); await cajas('elegido'); await foto('elegido');
  await arrastra([w / 2, h * 0.5], [w * 0.42, h * 0.45]); await cuantos('lo arrastra'); await p.tap('#obGi'); await W(300); await foto('corrido'); await p.tap('#obPon'); await W(900); await cuantos('Poner'); await foto('puesto');
  await arrastra([w * 0.4, h * 0.3], [w * 0.6, h * 0.35]); await cuantos('otro, sin poner'); await p.tap('#obNo'); await W(400); await cuantos('Dejar');
  await p.tap('#obDe'); await W(600); await cuantos('Deshacer'); await p.tap('#obRe'); await W(600); await cuantos('Rehacer');
  // la palanca
  const foco = () => p.evaluate(() => { const v = MOTOR.ojo; return [v.F[0].toFixed(2), v.F[2].toFixed(2)].join(); });
  const r = await p.evaluate(() => { const r = document.querySelector('#obJo').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }); await dedo(3, 'pointerdown', ...r, '#obJo'); await dedo(3, 'pointermove', r[0], r[1] - 45, '#obJo'); await W(700); await foto('palanca'); await dedo(3, 'pointerup', r[0], r[1] - 45, '#obJo');
  await p.tap('#obCa'); const f0 = await foco(); await arrastra([w * 0.4, h * 0.3], [w * 0.7, h * 0.4]); console.log('Vista, un dedo:', f0, '->', await foco()); await p.tap('#obCa');
  await p.tap('#obT button[title=Pared]'); await W(900); await cajas('pared'); await foto('pared'); await arrastra([w * 0.38, h * 0.3], [w * 0.6, h * 0.45]); await foto('pared-hecha'); await cajas('pared, plegado'); await p.tap('#obCh'); await W(400); await cajas('la reabre');
  await p.tap('#obSa'); await W(900); await cajas('salió');
  // el editor de botones
  await p.evaluate(() => MOTOR.acomodarBotones()); await W(600); await foto('editor'); const lugar = id => p.evaluate(id => { const r = document.getElementById(id).getBoundingClientRect(); return [r.left, r.top, r.width].map(Math.round).join(); }, id);
  console.log('saltar estaba', await lugar('bsal')); const s = await p.evaluate(() => { const r = document.querySelector('.acB[data-id=bsal]').getBoundingClientRect(); return [r.left + 20, r.top + 20]; }); await arrastra(s, [s[0] - 10, s[1] - 130]); await foto('editor-2');
  await p.evaluate(() => { const r = document.querySelector('#acP input'); r.value = 1.4; r.dispatchEvent(new Event('input', { bubbles: true })); }); await W(200); await p.evaluate(() => [...document.querySelectorAll('#acP .b')].find(b => b.textContent === 'Listo').click()); await W(500); console.log('saltar quedó ', await lugar('bsal')); await foto('acomodado');
  await p.evaluate(() => MOTOR.acomodarBotones()); await W(300); await p.evaluate(() => [...document.querySelectorAll('#acP .b')].find(b => /Construir/.test(b.textContent)).click()); await W(400); await foto('editor-construir'); await p.evaluate(() => [...document.querySelectorAll('#acP .b')].find(b => /Todos/.test(b.textContent)).click()); await p.evaluate(() => [...document.querySelectorAll('#acP .b')].find(b => b.textContent === 'Listo').click()); await W(300); console.log('como estaba  ', await lugar('bsal'));
  console.log('ERRORES', p.E.slice(0, 5), 'encimados', mal); await b.close(); process.exit();
})().catch(e => { console.log(String(e).slice(0, 900)); process.exit(1); });
