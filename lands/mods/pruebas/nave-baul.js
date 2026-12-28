// el baúl de la camioneta: se abre por atrás, guarda, viaja con ella, queda al recargar y lo ve el otro. node nave-baul.js
const B = require('./base'), { PeerServer } = require('peer');
(async () => {
  PeerServer({ port: 9934, path: '/', host: '127.0.0.1' }); await B.server(8314);
  const b = await B.abrir(), A = await B.pagina(b, { port: 8314, peer: 9934, nom: 'Ana' }), W = ms => A.waitForTimeout(ms);
  await A.ir(); await A.boton('Nueva partida'); await W(500); await A.boton('Empezar'); await W(3500);
  await A.evaluate(() => { setHour(11); const F = CONSTRUIR.muebles().find(m => m.mueble === 'progresion:fogon'), [a, c] = AGUA.haciaElMar(F.x, F.z), x = F.x + a * 9 + c * 14, z = F.z + c * 9 - a * 14; CONSTRUIR.cambiar([['m|nave1', ['progresion:nave', 0, x, AGUA.piso(x, z), z, 0, 0, 900, 0]]], true); PESCA.taller().cambiarManos(JUG[0], [['pez', 'm|zaaaa1', ['salmon', 3, -0.5, 0.5, 3, 0, 0, 0, 1]], ['pez', 'm|zaaaa2', ['corvina', 2, -0.5, 0.5, 2, 0, 0, 0, 1]]]); });
  await A.waitForFunction(() => window.NAVE?.todas().length); await W(800);
  // parado a tanto de la camioneta (en sus medidas), mirando a un punto de ella
  const va = (p, l, z, x, y, zz) => p.evaluate(([l, a, x, y, zz]) => { const N = NAVE.todas()[0], j = JUG[0], s = Math.sin(N.giro), c = Math.cos(N.giro), w = (l, a) => [N.x + l * c + a * s, N.z - l * s + a * c], [X, Z] = w(l, a), [U, V] = w(x, zz); j.P.x = X - j.WR.x; j.P.z = Z - j.WR.z; CAM.fp = true; CAM.c = 0; j.P.yaw = Math.atan2(U - X, Z - V); j.P.pitch = Math.atan2(N.y + y - AGUA.piso(X, Z) - 1.6, Math.hypot(U - X, V - Z)); }, [l, z, x, y, zz]);
  const caso = async (p, n, ...q) => { await va(p, ...q); await p.waitForTimeout(700); console.log(n + ':', await p.us()); };
  await caso(A, 'atrás, abajo', 0.4, -3.3, 0.4, 0.9, -2.05); await caso(A, 'atrás, arriba', 0.4, -3.3, 0.4, 1.6, -1.9); await caso(A, 'lado del volante', 2.2, 0, 0, 1.1, 0); await caso(A, 'del otro lado, bien atrás', -2.2, -1.5, -0.9, 1, -1.5);
  await va(A, 0.4, -3.3, 0.4, 0.9, -2.05); await W(700); await A.E1();
  const ven = p => p.evaluate(() => CONSTRUIR.ocupado && [...document.querySelectorAll('body *')].find(e => /Baúl de la camioneta/.test(e.textContent) && e.children.length > 1 && e.offsetParent)?.innerText.replace(/\s+/g, ' ').slice(0, 220)), hay = p => p.evaluate(() => JSON.stringify(PESCA.adentro('m|nave1')));
  await W(600); console.log('ventana:', await ven(A)); await A.evaluate(() => { const T = PESCA.taller(), m = { ...CONSTRUIR.muebles().find(m => m.clave === 'm|nave1') }; T.guardarDeMano(m, 0); T.guardarDeMano(m, 1); }); await W(1500); console.log('sigue abierta', await A.evaluate(() => CONSTRUIR.ocupado), 'adentro', await hay(A)); await A.screenshot({ path: B.foto('baul-0-ventana.png') });
  await A.evaluate(() => MOTOR.estilo('body.sinv>*:not(canvas){visibility:hidden}')); await A.evaluate(() => document.body.classList.add('sinv')); await W(300); await A.screenshot({ path: B.foto('baul-1-adentro.png') }); await A.evaluate(() => document.body.classList.remove('sinv'));
  await A.E1(); console.log('cerrada', !(await A.evaluate(() => CONSTRUIR.ocupado)));
  // la mueve otro lado y se queda en el volante: el que está afuera puede abrirla ahí
  await A.evaluate(() => crear()); await A.waitForFunction(() => NET.cod); const C = await B.pagina(b, { port: 8314, peer: 9934, nom: 'Beto' }); await C.goto('http://127.0.0.1:8314/lands/#' + (await A.evaluate(() => NET.cod)));
  await C.waitForFunction(() => typeof NET !== 'undefined' && NET.on && JUG.length > 1 && window.NAVE?.todas().length, null, { timeout: 100000 }); await C.waitForTimeout(2500);
  await A.evaluate(() => NAVE.subirse(NAVE.todas()[0])); await W(600); const T = (c, on) => A.evaluate(([c, on]) => dispatchEvent(new KeyboardEvent(on ? 'keydown' : 'keyup', { code: c })), [c, on]);
  const p0 = await A.evaluate(() => [NAVE.todas()[0].x, NAVE.todas()[0].z]); await T('KeyW', 1); await W(2600); await T('KeyW', 0); await T('Space', 1); await W(2500); await T('Space', 0); await W(800);
  console.log('se corrió', await A.evaluate(p => +Math.hypot(NAVE.todas()[0].x - p[0], NAVE.todas()[0].z - p[1]).toFixed(1), p0), 'm, a', await A.evaluate(() => +NAVE.todas()[0].v.toFixed(2)), 'm/s');
  await caso(C, 'Beto, atrás', 0.4, -3.3, 0.4, 0.9, -2.05); await C.E1(); await C.waitForTimeout(1200); console.log('Beto ve:', await ven(C)); await C.E1();
  await caso(C, 'Beto, del lado del volante ocupado', 2.2, 0, 0, 1.1, 0);
  // a la luna: se la lleva, se abre allá y se saca
  await T('KeyE', 1); await T('KeyE', 0); await W(900);
  await A.evaluate(() => { const N = NAVE.todas()[0]; NAVE.subirse(N); }); await W(600); await A.evaluate(() => { const N = NAVE.todas()[0]; Object.assign(N, { x: 204400, z: -120, v: 0, vx: 0, vy: 0, vz: 0 }); }); await W(400); await A.evaluate(() => { const N = NAVE.todas()[0]; N.y = AGUA.piso(N.x, N.z); }); await W(2500); await T('KeyE', 1); await T('KeyE', 0); await W(1200);
  await caso(A, 'en la luna', 0.4, -3.3, 0.4, 0.9, -2.05); await A.E1(); await W(900); console.log('en la luna ve:', await ven(A)); await A.screenshot({ path: B.foto('baul-2-luna.png') });
  await A.evaluate(() => [...document.querySelectorAll('button')].find(b => b.offsetParent && /Salmón/.test(b.textContent)).click()); await W(500); console.log('saca uno: queda', await hay(A), 'en la mano', await A.evaluate(() => PESCA.taller().enLaMano()?.p[0]), '| Beto lo ve igual', await hay(C)); await A.E1();
  console.log('ERRORES', A.E.slice(0, 3), C.E.slice(0, 3)); await b.close(); process.exit();
})().catch(e => { console.log(e); process.exit(1); });
