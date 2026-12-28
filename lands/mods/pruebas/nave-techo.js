// los cuatro lugares: se sube al que se señala, y los dos del techo van fijos, mirando para atrás, también en el aire y dada vuelta. node nave-techo.js (tarda unos 2 minutos)
const B = require('./base');
const { PeerServer } = require('peer');
(async () => {
  PeerServer({ port: 9932, path: '/', host: '127.0.0.1' });
  await B.server(8305);
  const b = await B.abrir(), A = await B.pagina(b, { port: 8305, peer: 9932, nom: 'Ana' });
  await A.ir(); await A.boton('Nueva partida'); await A.waitForTimeout(500); await A.boton('Empezar'); await A.waitForTimeout(3500);
  await A.evaluate(() => { setHour(11.7); CONSTRUIR.cambiar([['m|nave1', ['progresion:nave', 0, 10, 3, -600, 0, 0, 0, 0]]]); crear(); });
  await A.waitForFunction(() => NET.cod);
  const cod = await A.evaluate(() => NET.cod), otros = [];
  for (const nom of ['Beto', 'Caro']) {
    const C = await B.pagina(b, { port: 8305, peer: 9932, nom });
    await C.goto('http://127.0.0.1:8305/lands/#' + cod);
    await C.waitForFunction(() => typeof NET !== 'undefined' && NET.on && JUG.length > 1 && window.NAVE?.todas().length, null, { timeout: 120000 });
    otros.push(C);
  }
  const [C, D] = otros, todos = [A, C, D]; await D.waitForTimeout(3000);
  const T = async (p, c) => { for (const on of ['keydown', 'keyup']) await p.evaluate(([c, on]) => dispatchEvent(new KeyboardEvent(on, { code: c })), [c, on]); };
  const va = (p, l, z, alto = 0, pitch = -0.25) => p.evaluate(([l, a, alto, pitch]) => { const N = NAVE.todas()[0], j = JUG[0], s = Math.sin(N.giro), c = Math.cos(N.giro); j.P.x = N.x + l * c + a * s - j.WR.x; j.P.z = N.z - l * s + a * c - j.WR.z; j.P.y = alto; CAM.fp = true; j.P.yaw = Math.atan2(-l * c - a * s, -l * s + a * c); j.P.pitch = pitch; }, [l, z, alto, pitch]);
  const cartel = p => p.evaluate(() => { return [...document.querySelectorAll('body *')].filter(e => !e.children.length && e.offsetParent && /Al techo|A manejar|Al lado/.test(e.textContent)).map(e => e.textContent.trim()).join('|') || 'nada'; });
  const ver = async t => { console.log(t); for (const p of todos) console.log('   ', await p.evaluate(() => { const N = NAVE.todas()[0], Q = [-N.q[0], -N.q[1], -N.q[2], N.q[3]]; return ['piloto', 'acomp', 'techo0', 'techo1'].map(s => { const j = N[s]; if (!j) return s + ': -'; const l = qrot(Q, j.P.x + j.WR.x - N.ve[0], j.P.y + j.P.g - N.ve[1], j.P.z + j.WR.z - N.ve[2]); return s + ': ' + quien(j) + ' ' + l.map(q => q.toFixed(2)).join(','); }).join('  '); })); };
  // cada lado ofrece lo suyo
  for (const [n, l, z] of [['del lado del volante', 2.2, 0], ['del otro lado', -2.2, 0], ['de atrás', 0.4, -3.6]]) { await va(C, l, z); await C.waitForTimeout(700); console.log(n + ':', await cartel(C)); }
  await T(C, 'KeyE'); await C.waitForTimeout(700); await va(A, 2.2, 0); await A.waitForTimeout(700); await T(A, 'KeyE'); await A.waitForTimeout(900);
  await va(D, 2.2, 0); await D.waitForTimeout(700); console.log('con el volante ocupado:', await cartel(D));
  await va(D, 0.4, -3.6); await D.waitForTimeout(700); console.log('con uno ya en el techo:', await cartel(D)); await D.screenshot({ path: B.foto('techo-0-cartel.png') }); await T(D, 'KeyE'); await D.waitForTimeout(1200);
  await ver('sentados'); await C.screenshot({ path: B.foto('techo-1-ojos.png') });
  await A.evaluate(() => { CAM.fp = false; });
  for (const [n, y] of [['atras', Math.PI - 0.5], ['costado', Math.PI / 2], ['frente', 0.5]]) { await A.evaluate(y => { const N = NAVE.todas()[0]; N.miraX = y; JUG[0].P.yaw = N.giro + Math.PI + y; JUG[0].P.pitch = -0.15; }, y); await A.waitForTimeout(700); await A.screenshot({ path: B.foto(`techo-2-${n}.png`) }); }
  await A.evaluate(() => NAVE.cambiarModo()); await A.waitForTimeout(2500); await ver('despegó');
  await T(C, 'KeyE'); await C.waitForTimeout(500); console.log('apretar E en el aire lo deja sentado:', await C.evaluate(() => !!JUG[0].paso));
  await A.evaluate(() => { const N = NAVE.todas()[0]; N.y += 60; window.GIRA = 1; MOTOR.cuando('paso', () => { if (GIRA) { N.rollo = 2.8; N.cab = 0.6; } }, 17); }); await A.waitForTimeout(1500); await ver('dada vuelta'); await A.screenshot({ path: B.foto('techo-3-vuelta.png') }); await C.screenshot({ path: B.foto('techo-3-vuelta-ojos.png') });
  await A.evaluate(() => { GIRA = 0; const N = NAVE.todas()[0]; Object.assign(N, { x: 10, z: -600, y: AGUA.piso(10, -600) + 4, cab: 0, rollo: 0, vx: 0, vy: 0, vz: 0, v: 0, mando: 0, gas: 0 }); }); await A.waitForTimeout(1200); await A.evaluate(() => NAVE.cambiarModo()); await A.waitForTimeout(5000);
  await T(C, 'KeyE'); await C.waitForTimeout(1200); await ver('bajó Beto'); await C.evaluate(() => { CAM.fp = false; }); await C.waitForTimeout(500); await C.screenshot({ path: B.foto('techo-4-baja.png') });
  console.log('ERRORES', todos.map(p => p.E.slice(0, 3))); await b.close(); process.exit();
})().catch(e => { console.log(e); process.exit(1); });
