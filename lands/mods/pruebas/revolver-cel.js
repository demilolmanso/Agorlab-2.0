// el revólver en el teléfono: los dos botones, tocar los lugares, girarlo con el dedo y los botones de abajo. node revolver-cel.js
const B = require('./base.js');
(async () => {
  const P = 8300 + Math.floor(Math.random() * 400); await B.server(P);
  const b = await B.abrir(), p = await B.pagina(b, { port: P, cel: { width: 800, height: 400 } }), W = ms => p.waitForTimeout(ms), foto = n => p.screenshot({ path: B.foto(`revcel-${n}.png`) });
  await p.ir(); await p.boton('Nueva partida'); await W(800); await p.boton('Empezar'); await W(5000);
  await p.evaluate(() => { setHour(11); PESCA.taller().cambiarManos(JUG[0], [0, ['revolver', 'm|revprueba']]); }); await W(1500); await foto('1');
  const est = async n => console.log(n.padEnd(18), await p.evaluate(() => { const m = REVOLVER.mio, g = REVOLVER.de(JUG[0]); return `${m.cam.join('')} repuesto ${m.ll}/${m.ga} giro ${(g.ang / (Math.PI / 3)).toFixed(2)} w ${g.w.toFixed(1)} abre ${g.abre.toFixed(2)}`; }));
  const cajas = () => p.evaluate(() => { const l = [...document.querySelectorAll('#bt>button')].filter(e => e.offsetWidth && getComputedStyle(e).visibility !== 'hidden').map(e => [e.id, e.getBoundingClientRect()]), s = []; for (let i = 0; i < l.length; i++) for (let k = 0; k < i; k++) { const [a, q] = [l[i][1], l[k][1]]; if (Math.min(a.right, q.right) - Math.max(a.left, q.left) > 1 && Math.min(a.bottom, q.bottom) - Math.max(a.top, q.top) > 1) s.push(l[i][0] + '+' + l[k][0]); } return JSON.stringify([l.map(q => q[0]).join(' '), 'encimados', s]); });
  console.log(await cajas()); await p.tap('#reTi'); await W(900); await est('tiró'); await p.tap('#reAb'); await W(1800); await est('abierto'); await foto('2');
  const L = await p.evaluate(() => REVOLVER.lugares().map(q => [q.x, q.y]));
  await p.touchscreen.tap(...L[1]); await W(900); await est('toca la 1'); await p.touchscreen.tap(...L[1]); await W(900); await est('de nuevo');
  await p.evaluate(L => { const c = L[6], r = Math.hypot(L[0][0] - c[0], L[0][1] - c[1]) * 1.4, e = (t, a) => document.querySelector('canvas').dispatchEvent(new PointerEvent(t, { bubbles: true, pointerId: 9, pointerType: 'touch', clientX: c[0] + Math.cos(a) * r, clientY: c[1] - Math.sin(a) * r })), z = ms => { const t = performance.now(); while (performance.now() - t < ms); }; e('pointerdown', 0); for (let i = 1; i < 8; i++) (z(10), e('pointermove', i * 0.15)); e('pointerup', 1.05); }, L); await W(150); await est('con envión'); await W(6000); await est('frenó');
  for (const q of ['gira', 'vacia', 'llena', 'cierra']) { await p.tap(`#revo [data-q=${q}]`); await W(q === 'gira' ? 300 : 2300); await est(q); if (q === 'gira') await W(6000); }
  await p.setViewportSize({ width: 390, height: 780 }); await W(1200); console.log(await cajas()); await foto('3'); await p.tap('#reAb'); await W(1800); await foto('4');
  console.log('ERRORES', p.E.slice(0, 5)); await b.close(); process.exit();
})().catch(e => { console.log(String(e).slice(0, 900)); process.exit(1); });
