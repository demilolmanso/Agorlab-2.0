// el acelerador que queda puesto y en cero flota; que con el turbo no tiemble; y volar al ras del agua. node nave-ras.js
const B = require('./base.js');
(async () => {
  await B.server(8298);
  const b = await B.abrir(), p = await B.pagina(b, { port: 8298 }), W = ms => p.waitForTimeout(ms), foto = n => p.screenshot({ path: B.foto(`ras-${n}.png`) });
  const T = (c, on) => p.evaluate(([c, on]) => dispatchEvent(new KeyboardEvent(on ? 'keydown' : 'keyup', { code: c })), [c, on]);
  await p.ir(); await p.boton('Nueva partida'); await W(800); await p.boton('Empezar'); await W(4000);
  await p.evaluate(() => { setHour(10); CONSTRUIR.cambiar([['m|nave1', ['progresion:nave', 0, 10, 2, -600, 0, 0, 0, 0]]]); });
  await p.waitForFunction(() => window.NAVE?.todas().length);
  await p.evaluate(() => { const N = NAVE.todas()[0]; NAVE.subirse(N); CAM.fp = false; NAVE.cambiarModo(); }); await W(4000);
  const est = async t => console.log(t.padEnd(22), await p.evaluate(() => { const N = NAVE.todas()[0]; return JSON.stringify({ v: +Math.hypot(N.vx, N.vy, N.vz).toFixed(2), mando: +N.mando.toFixed(2), y: +N.y.toFixed(1), hud: document.getElementById('hudNave').innerText.trim() }); }));
  await est('despega y flota'); await foto('0-flota'); await W(2000); await est('sigue ahí');
  await T('KeyW', 1); await W(900); await T('KeyW', 0); await W(1500); await est('un poco de W'); await W(2000); await est('la suelto: igual'); await foto('1-hud');
  await T('KeyW', 1); await W(2500); await T('KeyW', 0); await W(1500); await est('W a fondo');
  // lo que se mueve la nave en la pantalla, cuadro a cuadro, yendo derecho
  const tiembla = t => p.evaluate(t => new Promise(ok => { const N = NAVE.todas()[0], L = []; const f = () => { const e = MOTOR.enPantalla(...N.ve); if (e) L.push([e.x, e.y]); L.length < 90 ? requestAnimationFrame(f) : ok(t + ' ' + JSON.stringify([0, 1].map(i => { let m = 0; for (let k = 2; k < L.length; k++) m = Math.max(m, Math.abs(L[k][i] - 2 * L[k - 1][i] + L[k - 2][i])); return +m.toFixed(2); })) + ' puntos'); }; f(); }), t);
  await p.evaluate(() => { NAVE.todas()[0].y += 300; }); await W(800); console.log(await tiembla('sin turbo, tiembla')); await T('ShiftLeft', 1); await W(2500); console.log(await tiembla('con turbo, tiembla')); await est('turbo'); await foto('2-turbo'); await T('ShiftLeft', 0); await W(2500); await est('suelto el turbo');
  // al ras del agua, mar adentro
  await p.evaluate(() => { const N = NAVE.todas()[0]; let g = 0; const d = [0, 1, 2, 3, 4, 5, 6, 7].map(i => i * .785).find(a => [100, 300, 600, 900, 1300].every(r => AGUA.costa(100 + Math.sin(a) * r * 1 + 200, -645 + Math.cos(a) * r) > 20)) ?? 1.57; Object.assign(N, { x: 300, z: -645, y: 3, giro: d, cab: 0, rollo: 0, mando: 1, gas: 78, vx: Math.sin(d) * 78, vy: 0, vz: Math.cos(d) * 78, miraX: 0.5, miraY: -0.1 }); window.MIN = 99; MOTOR.cuando('paso', () => { MIN = Math.min(MIN, N.y - (AGUA.altura(N.x, N.z) ?? AGUA.nivel)); }, 99); });
  await W(200); await p.evaluate(() => { NAVE.todas()[0].cab = 0.12; }); await W(1500); await foto('3-agua'); await est('al ras'); await W(900); await foto('4-agua'); console.log('a cuánto del agua', await p.evaluate(() => [+MIN.toFixed(2), +(NAVE.todas()[0].y - AGUA.nivel).toFixed(2)]));
  await T('KeyS', 1); await W(2600); await T('KeyS', 0); await W(2000); await est('S hasta cero'); await foto('5-agua-quieta');
  // contra las lomas, a fondo y bajo: no se mete en la tierra
  await p.evaluate(() => { const N = NAVE.todas()[0]; window.BAJO = 99; MOTOR.cuando('paso', () => { if (AGUA.costa(N.x, N.z) < 0) BAJO = Math.min(BAJO, N.y - AGUA.piso(N.x, N.z)); }, 99); Object.assign(N, { x: -200, z: -645, y: AGUA.piso(-200, -645) + 12, giro: -1.57, cab: 0.05, rollo: 0, mando: 1, gas: 78, miraX: 0, miraY: 0 }); });
  await W(9000); await est('sobre las lomas'); console.log('lo más cerca del suelo', await p.evaluate(() => +BAJO.toFixed(2)));
  console.log('ERRORES', p.E.slice(0, 5)); await b.close(); process.exit();
})().catch(e => { console.log(e); process.exit(1); });
