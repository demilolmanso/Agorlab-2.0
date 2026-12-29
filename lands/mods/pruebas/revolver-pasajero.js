// de a dos: Ana maneja y Beto va al lado, y después en el techo, con el revólver: apuntar, tirar, abrirlo, cargarlo y sacarlo del inventario sin bajarse. node revolver-pasajero.js
const B = require('./base.js');
const { PeerServer } = require('peer');
(async () => {
  const P = 8300 + Math.floor(Math.random() * 400), Q = P + 1500; PeerServer({ port: Q, path: '/', host: '127.0.0.1' }); await B.server(P);
  const b = await B.abrir(), A = await B.pagina(b, { port: P, peer: Q, nom: 'Ana' });
  await A.ir(); await A.boton('Nueva partida'); await A.waitForTimeout(500); await A.boton('Empezar'); await A.waitForTimeout(3500);
  await A.evaluate(() => { setHour(11.7); CONSTRUIR.cambiar([['m|nave7', ['progresion:nave', 0, 10, 3, -600, 0, 0, 0, 0]]]); crear(); });
  await A.waitForFunction(() => NET.cod); const cod = await A.evaluate(() => NET.cod);
  const C = await B.pagina(b, { port: P, peer: Q, nom: 'Beto' }); await C.goto(`http://127.0.0.1:${P}/lands/#` + cod);
  await C.waitForFunction(() => typeof NET !== 'undefined' && NET.on && JUG.length > 1 && window.NAVE?.todas().length, null, { timeout: 90000 }); await C.waitForTimeout(3000);
  const W = ms => C.waitForTimeout(ms), foto = (p, n) => p.screenshot({ path: B.foto(`revpas-${n}.png`) });
  await C.evaluate(() => { PESCA.taller().cambiarManos(JUG[0], [0, ['revolver', 'm|revbeto']]); }); await W(1500);
  const nave = 'NAVE.todas().find(n => n.clave === "m|nave7")';
  await A.evaluate(n => { const N = eval(n), j = JUG[0]; j.P.x = N.x + 2.2 - j.WR.x; j.P.z = N.z - j.WR.z; NAVE.subirse(N); CAM.fp = false; }, nave); await W(1500);
  const est = async n => console.log(n.padEnd(30), await C.evaluate(() => { const m = REVOLVER.mio, g = REVOLVER.de(JUG[0]); return [m ? m.cam.join('') + ' repuesto ' + m.ll + '/' + m.ga : 'sin', 'sube', g && g.sube.toFixed(2), 'fp', CAM.fp, 'abierto', !!REVOLVER.abierto, 'paso', JUG[0].paso?.name].join(' '); }), '| Ana ve', await A.evaluate(() => { const j = JUG.find(j => j !== JUG[0]), g = j && REVOLVER.de(j); return g ? `modo ${g.modo} sube ${g.sube.toFixed(2)} mira ${(g.mira || []).map(v => v.toFixed(2))} rayos ${window.TIROS || 0}` : 'nada'; }));
  await A.evaluate(() => { const r = REVOLVER.rayos.push; REVOLVER.rayos.push = function (q) { window.TIROS = (window.TIROS || 0) + 1; return r.call(this, q); }; });
  await C.mouse.click(500, 300); await W(600);
  for (const silla of ['acomp', 'techo0']) {
    await C.evaluate(([n, s]) => { const N = eval(n); NAVE.acompañar(N, s); CAM.fp = false; }, [nave, silla]); await W(1500); await est(silla + ' sentado'); await foto(C, silla + '-1'); 
    await C.mouse.move(560, 310); await C.mouse.down({ button: 'right' }); await W(1300); await est('apunta'); await foto(C, silla + '-2');
    await A.evaluate(([n, y]) => { const N = eval(n); N.miraX = y; JUG[0].P.pitch = -0.1; CAM.fp = false; }, [nave, silla === 'acomp' ? -1.9 : 2.4]); await W(700); await foto(A, silla + '-3-ana');
    await C.mouse.down(); await C.mouse.up(); await W(700); await est('tira'); await C.mouse.up({ button: 'right' }); await W(1100); await est('suelta');
    await C.keyboard.press('KeyR'); await W(1700); await est('R lo abre'); await foto(C, silla + '-4'); await C.keyboard.press('KeyE'); await W(1800); await est('E llena'); await C.keyboard.press('KeyR'); await W(1400); await est('R lo cierra');
    // andando y en el aire, tirando
    if (silla === 'techo0') { await A.evaluate(() => NAVE.cambiarModo()); await W(3500); await C.mouse.down({ button: 'right' }); await W(900); await C.mouse.down(); await C.mouse.up(); await W(500); await est('en el aire'); await foto(C, 'aire'); await C.mouse.up({ button: 'right' }); await W(700); }
    await C.keyboard.press('KeyF'); await W(800); await est('F guarda'); await C.keyboard.press('KeyF'); await W(900); await est('F saca');
    if (silla === 'acomp') { await C.keyboard.press('KeyE'); await W(1200); await est('E baja'); }
  }
  console.log('ERRORES', A.E.slice(0, 5), C.E.slice(0, 5)); await b.close(); process.exit();
})().catch(e => { console.log(String(e).slice(0, 900)); process.exit(1); });
