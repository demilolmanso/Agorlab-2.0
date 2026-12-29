// en el teléfono: tocar la pantalla no salta, el botón sí; un toque es un salto y dos sueltan el cuerpo; la mano agarra y apoya. node salto-cel.js
const B = require('./base.js');
(async () => {
  const P = 8300 + Math.floor(Math.random() * 400); await B.server(P);
  const b = await B.abrir(), p = await B.pagina(b, { port: P, cel: { width: 800, height: 400 } }), W = ms => p.waitForTimeout(ms), foto = n => p.screenshot({ path: B.foto(`saltocel-${n}.png`) });
  await p.ir(); await p.boton('Nueva partida'); await W(800); await p.boton('Empezar'); await W(5000);
  await p.evaluate(() => { window.MX = 0; MOTOR.cuando('cuadro', () => { MX = Math.max(MX, JUG[0].P.y); }); });
  const mide = async (n, f) => { await p.evaluate(() => { MX = JUG[0].P.y; }); await f(); await W(1300); console.log(n.padEnd(34), await p.evaluate(() => JSON.stringify({ subió: +MX.toFixed(2), espacio: !!K.Space, flojo: !!window.ESCALAR?.flojo }))); };
  await mide('toca la pantalla', () => p.touchscreen.tap(600, 150)); await mide('dos veces', async () => { await p.touchscreen.tap(600, 150); await W(120); await p.touchscreen.tap(600, 150); });
  await mide('botón, un toque', () => p.tap('#bsal')); await W(1000); await mide('botón, otro', () => p.tap('#bsal')); await W(1000);
  // dos toques seguidos, medidos adentro de la página
  await mide('botón, dos toques', () => p.evaluate(() => new Promise(ok => { const b = document.getElementById('bsal'), t = n => b.dispatchEvent(new PointerEvent(n, { bubbles: true, pointerId: 5 })); t('pointerdown'); setTimeout(() => t('pointerup'), 60); setTimeout(() => t('pointerdown'), 260); setTimeout(() => (t('pointerup'), ok()), 320); }))); await W(5000);
  for (let i = 0; i < 5 && (await p.evaluate(() => ESCALAR.flojo || !!JUG[0].paso)); i++) { await p.tap('#bsal'); await W(1500); } console.log('se paró', await p.evaluate(() => !JUG[0].paso));
  // la mano: agarrar, y apoyar mirando al piso
  const est = async n => console.log(n.padEnd(34), await p.evaluate(() => JSON.stringify({ cartel: coUsa.hidden ? null : coUsa.textContent, prendida: busa.classList.contains('ya'), manos: (PESCA.taller().MANOS.get(JUG[0]) || []).map(q => q && q[0]) })));
  await p.evaluate(() => { const m = CONSTRUIR.muebles().find(m => m.mueble === 'pesca:balde'), j = JUG[0]; j.P.x = m.x - 1.1 - j.WR.x; j.P.z = m.z - j.WR.z; j.P.yaw = Math.PI / 2; j.P.pitch = -0.95; j.CAM.fp = true; }); await W(2500); await est('frente al balde');
  await p.tap('#busa'); await W(900); await est('toca la mano'); await foto('4'); await p.tap('#busa'); await W(900); await est('de nuevo, mirando al piso'); await p.tap('#busa'); await W(900); await est('y otra vez'); await p.evaluate(() => { JUG[0].P.pitch = -0.1; }); await W(700); await est('mirando adelante'); await p.tap('#busa'); await W(700); await est('toca igual');
  await p.evaluate(() => { const t = PESCA.taller(), m = q => CONSTRUIR.muebles().find(m => m.mueble.includes(q)); t.tomar(m('cana')); JUG[0].CAM.fp = false; }); await W(1500); await foto('1');
  const cajas = () => p.evaluate(() => { const l = [...document.querySelectorAll('#bt>button')].filter(e => e.offsetWidth && getComputedStyle(e).visibility !== 'hidden').map(e => [e.id, e.getBoundingClientRect()]), s = []; for (let i = 0; i < l.length; i++) for (let k = i + 1; k < l.length; k++) { const a = l[i][1], c = l[k][1], w = Math.min(a.right, c.right) - Math.max(a.left, c.left), h = Math.min(a.bottom, c.bottom) - Math.max(a.top, c.top); if (w > 2 && h > 2) s.push(l[i][0] + '/' + l[k][0] + ' ' + Math.round(w) + 'x' + Math.round(h)); } return l.length + ' botones; encimados: ' + (s.join(', ') || 'ninguno'); });
  console.log('normal ', await cajas()); await p.evaluate(() => MOTOR.cambiar('tam', 1.4)); await W(300); console.log('al 140%', await cajas()); await p.evaluate(() => { MOTOR.cambiar('tam', 1); MOTOR.cambiar('zur', true); }); await W(300); console.log('zurdo  ', await cajas()); await foto('2');
  await p.evaluate(() => MOTOR.cambiar('zur', false)); await p.setViewportSize({ width: 390, height: 780 }); await W(1000); console.log('parado ', await cajas()); await foto('3');
  console.log('ERRORES', p.E.slice(0, 5)); await b.close(); process.exit();
})().catch(e => { console.log(String(e).slice(0, 900)); process.exit(1); });
