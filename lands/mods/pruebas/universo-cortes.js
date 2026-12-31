// lo que puede salir mal en el universo: el dueño duerme con alguien de paso, el dueño se va de golpe, y que lo guardado de cada uno quede intacto. node universo-cortes.js
const B = require('./base');
const { PeerServer } = require('peer');
(async () => {
  PeerServer({ port: 9932, path: '/', host: '127.0.0.1' });
  await B.server(8303);
  const b = await B.abrir(), di = (...a) => console.log(...a.map(q => (typeof q === 'string' ? q : JSON.stringify(q))));
  const entra = async nom => {
    const p = await B.pagina(b, { port: 8303, peer: 9932, nom });
    await p.ir();
    await p.boton('Nueva partida');
    await p.waitForTimeout(500);
    await p.boton('Empezar');
    await p.waitForTimeout(3500);
    await p.evaluate(() => { setHour(11); CONSTRUIR.cambiar([['m|nave1', ['progresion:nave', 0, 10, 3, -600, 0, 0, 0, 0]]]); document.getElementById('unB').click(); });
    p.cargas = 0;
    p.on('load', () => p.cargas++);
    return p;
  };
  const A = await entra('Ana'), C = await entra('Beto');
  await C.waitForFunction(() => UNIVERSO.ver().fichas.some(f => f.cod), null, { timeout: 60000 });
  await C.evaluate(() => { CONSTRUIR.cambiar([['m|mio1', ['sofa', 0, 30, 0, -590, 0, 0, 0, 0]]]); TALAR.cuenta.cred = 777; });
  const ir = async () => {
    await C.evaluate(() => { const N = NAVE.todas().find(n => n.clave === 'm|nave1'); if (!NAVE.mia()) NAVE.subirse(N); if (!NAVE.mia().vuela) NAVE.cambiarModo(); CAM.fp = false; Object.assign(NAVE.mia(), { despega: 0, alas: 1, y: 3e6, mando: 1 }); NAVE.fijar(UNIVERSO.lista()[0]); K.ShiftLeft = K.KeyW = true; });
    await C.waitForFunction(() => UNIVERSO.sistema.id !== 'casa', null, { timeout: 200000 });
    await C.waitForTimeout(4000);
  };
  const guardado = p => p.evaluate(() => { const m = JSON.parse(localStorage.getItem('ruta-construir-mundo') || '[]'), g = JSON.parse(localStorage.getItem('ruta-progresion-mundo') || '{}'); return { dia: g.dia, hora: g.hora, cred: g.cuenta?.cred, cosas: m.length, sofa: m.some(q => q[0] === 'm|mio1'), dePaso: m.filter(q => q[0].startsWith('m|v')).length }; });
  di('guardado antes', await guardado(A), await guardado(C));
  await ir();
  await C.evaluate(() => { for (const k in K) K[k] = false; Object.assign(NAVE.mia(), { flota: true, mando: 0 }); });
  const donde = () => C.evaluate(() => { const N = NAVE.mia(); return [N && Math.round(N.y / 1000), UNIVERSO.sistema.nombre, NET.on, CONSTRUIR.ocupado]; });
  di('Beto en lo de Ana', await donde());
  // Ana duerme una siesta en su camioneta, con Beto despierto dando vueltas
  await A.evaluate(() => NAVE.subirse(NAVE.todas().find(n => n.clave === 'm|nave1')));
  await A.waitForTimeout(800);
  await A.evaluate(() => NAVE.dormir());
  await A.waitForTimeout(6000);
  di('Ana durmió', await guardado(A), await A.evaluate(() => +HOUR.toFixed(1)), 'Beto sigue', await donde(), 'negro', await C.evaluate(() => document.getElementById('prNoche').style.opacity));
  // Beto baja y se para; Ana cierra el navegador de golpe
  await C.evaluate(() => { Object.assign(NAVE.mia(), { x: 20, z: -620, y: 12, vel: 0, cab: 0, rollo: 0, flota: false }); });
  await C.waitForTimeout(1500);
  await C.evaluate(() => NAVE.cambiarModo());
  await C.waitForTimeout(6000);
  await C.evaluate(() => NAVE.bajarse());
  await C.waitForTimeout(1500);
  di('Beto a pie', await C.evaluate(() => [!!NAVE.mia(), NAVE.todas().map(n => n.clave), CONSTRUIR.muebles().some(m => m.clave === 'm|mio1'), TALAR.cuenta.cred]));
  await A.close();
  await C.waitForFunction(() => UNIVERSO.sistema.id === 'casa', null, { timeout: 90000 });
  await C.waitForTimeout(7000);
  di('Beto en casa', await C.evaluate(() => [Math.round(P.x + WR.x), Math.round(P.z + WR.z), NAVE.todas().map(n => [n.clave, n.x | 0, n.z | 0]), CONSTRUIR.muebles().some(m => m.clave === 'm|mio1'), TALAR.cuenta.cred, +HOUR.toFixed(1), document.getElementById('av')?.textContent, CONSTRUIR.muebles().filter(m => m.clave.startsWith('m|v')).length]), 'recargas', C.cargas);
  await C.screenshot({ path: B.foto('uc-casa.png') });
  di('sin dormir, lo guardado no cambió', await guardado(C));
  // duerme, y vuelve a abrir
  await C.evaluate(() => NAVE.subirse(NAVE.todas().find(n => n.clave === 'm|nave1')));
  await C.waitForTimeout(800);
  await C.evaluate(() => NAVE.dormir());
  await C.waitForTimeout(6000);
  di('durmió', await guardado(C));
  await C.reload();
  await C.listo();
  await C.evaluate(() => [...document.querySelectorAll('#prIni button')].find(b => /día/.test(b.textContent))?.click());
  await C.waitForTimeout(5000);
  di('abierta de nuevo', await C.evaluate(() => [CONSTRUIR.muebles().some(m => m.clave === 'm|mio1'), TALAR.cuenta.cred, UNIVERSO.ver().publico]));
  console.log('ERRORES', A.E.slice(0, 5), C.E.slice(0, 5));
  await b.close();
  process.exit();
})().catch(e => { console.log(e); process.exit(1); });
