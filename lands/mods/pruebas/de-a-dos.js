const B = require('./base');
const { PeerServer } = require('peer');
const Z = -645;
(async () => {
  PeerServer({ port: 9895, path: '/', host: '127.0.0.1' });
  await B.server(8131);
  const b = await B.abrir();
  const A = await B.pagina(b, { port: 8131, peer: 9895, nom: 'Ana' });
  await A.ir();
  await A.boton('Nueva partida');
  await A.waitForTimeout(200);
  await A.boton('Empezar');
  await A.waitForTimeout(3000);
  await A.listo();
  await A.waitForTimeout(2500);
  await A.evaluate(() => crear());
  await A.waitForFunction(() => NET.cod);
  const cod = await A.evaluate(() => NET.cod);
  console.log('código', cod);
  // Beto no tiene ningún mod: cel
  const C = await B.pagina(b, {
    port: 8131,
    peer: 9895,
    nom: 'Beto',
    mods: [],
    mundo: { 'construir-mundo': '[["m|mio1",["sofa",0,30,0,5,0,0,0,0]]]' },
    hash: '#' + cod,
    cel: { width: 844, height: 390 },
  });
  await C.goto('http://127.0.0.1:8131/lands/#' + cod);
  await C.listo();
  await C.waitForFunction(() => MODS.oferta, null, { timeout: 30000 }).catch(() => console.log('sin oferta'));
  await C.evaluate(() => bajarMods());
  await C.waitForFunction(() => typeof MODS !== 'undefined' && MODS.puestos.length === 4 && NET.on && JUG.length > 1, null, {
    timeout: 60000,
  });
  await C.waitForTimeout(3500);
  const est = p =>
    p.evaluate(() => ({
      n: JUG.length,
      m: CONSTRUIR.muebles()
        .map(m => m.mueble.replace('progresion:', ''))
        .sort()
        .join(),
      H: HOUR.toFixed(1),
      ini: document.getElementById('prIni').hidden,
      cls: document.body.className,
      q: $('prQue').textContent,
    }));
  console.log('Ana', await est(A));
  console.log('Beto', await est(C));
  await C.evaluate(Z => {
    const j = JUG[0];
    j.P.x = 24 - j.WR.x;
    j.P.z = Z + 3 - j.WR.z;
    j.P.yaw = -1.9;
  }, Z);
  // Beto pone leña y prende; Ana lo ve
  await C.mirar(39.1, 0.4, Z - 3.1, 40.5, Z - 2.4);
  await C.waitForTimeout(1000);
  console.log('Beto', await C.E1());
  await C.mirar(40.9, 0.2, Z + 0.7, 42.4, Z + 0.9);
  await C.waitForTimeout(1000);
  console.log('Beto', await C.E1());
  await C.waitForTimeout(600);
  console.log('Beto', await C.E1());
  await C.waitForTimeout(800);
  console.log(
    'a Ana le figura prendido',
    await A.evaluate(() =>
      CONSTRUIR.muebles()
        .filter(m => /fogon|lena/.test(m.mueble))
        .map(m => m.estado),
    ),
  );
  await A.evaluate(() => setHour(21));
  await C.mirar(37, 0.6, Z, 39.7, Z + 0.5);
  await C.waitForTimeout(1200);
  console.log('Beto', await C.E1());
  await C.waitForTimeout(1500);
  await C.screenshot({ path: B.foto('r1.png') });
  await A.mirar(36.8, 0.3, Z, 39.9, Z + 0.6);
  await A.waitForTimeout(1500);
  await A.screenshot({ path: B.foto('r2.png') });
  await A.evaluate(() => {
    const m = CONSTRUIR.muebles().find(m => /carpa/.test(m.mueble));
    for (const c of COSAS) if (Math.hypot(c.x - m.x, c.z - m.z) < 0.6 && c.malla.caja.y1 > 0.5) c.escala = 0.001;
  });
  await A.mirar(36.5, 0.2, Z, 39.5, Z + 1.5);
  await A.evaluate(() => setHour(13));
  await A.waitForTimeout(1500);
  await A.screenshot({ path: B.foto('r5.png') });
  await A.mirar(36.5, 0.2, Z - 0.5, 36.7, Z + 3.2);
  await A.waitForTimeout(900);
  await A.screenshot({ path: B.foto('r6.png') });
  await A.evaluate(() => setHour(21));
  await A.evaluate(() => {
    for (const c of COSAS) if (c.escala === 0.001) c.escala = 1;
  });
  await A.mirar(36.8, 0.3, Z, 39.9, Z + 0.6);
  await A.waitForTimeout(900);
  console.log('Ana', await A.us(), 'hora', await A.evaluate(() => HOUR.toFixed(1)));
  // Beto se levanta
  await C.evaluate(() => {
    K.KeyW = true;
  });
  await C.waitForTimeout(700);
  await C.evaluate(() => {
    K.KeyW = false;
  });
  await C.waitForTimeout(1500);
  console.log('Beto se levantó', await C.evaluate(() => [!!JUG[0].paso, document.getElementById('prNoche').style.opacity]));
  await C.mirar(37, 0.6, Z, 39.7, Z + 0.5);
  await C.waitForTimeout(1200);
  console.log('Beto', await C.E1());
  await A.waitForTimeout(500);
  console.log('Ana', await A.E1());
  await A.waitForTimeout(6000);
  console.log('mañana Ana', await est(A));
  console.log(
    'mañana Beto',
    await est(C),
    await C.evaluate(() => [
      !!JUG[0].paso,
      document.getElementById('prNoche').style.opacity,
      JUG[0].P.x + JUG[0].WR.x,
      localStorage.getItem('ruta-construir-mundo'),
      localStorage.getItem('ruta-partidas'),
    ]),
  );
  await C.screenshot({ path: B.foto('r3.png') });
  await A.screenshot({ path: B.foto('r4.png') });
  await A.evaluate(() => cortar());
  await C.waitForTimeout(6000);
  await C.listo();
  console.log(
    'Beto de vuelta',
    await C.evaluate(() => [MODS.puestos.length, localStorage.getItem('ruta-construir-mundo'), NET.on]),
  );
  console.log('E', A.E.slice(0, 4), C.E.slice(0, 4));
  await b.close();
  process.exit();
})().catch(e => {
  console.log(e);
  process.exit();
});
