// los siete dentro del juego: alguien que los tenía instalados a mano, alguien que entra por el enlace, y que lo suyo no cambie. node partes-del-juego.js
const B = require('./base'),
  fs = require('fs');
const { PeerServer } = require('peer');
const R = __dirname + '/../';
(async () => {
  PeerServer({ port: 9899, path: '/', host: '127.0.0.1' });
  await B.server(8283);
  const b = await B.abrir();
  // Ana los tenía puestos a mano, de versiones viejas, y uno apagado; y uno de afuera
  const A = await B.pagina(b, { port: 8283, peer: 9899, nom: 'Ana' });
  const viejos = ['construir', 'pesca', 'cocina', 'progresion', 'electrical'].map(n =>
    fs.readFileSync(R + n + '.landsmod', 'utf8').replace(/@version \d+/, '@version 1'),
  );
  const otro = '// @mod saludo\n// @nombre Saludo\n// @version 1\nwindow.SALUDO=1;';
  await A.addInitScript(
    ([v, o]) => {
      if (!localStorage.getItem('viejo')) {
        localStorage.setItem('viejo', '1');
        localStorage.setItem('ruta-mods', JSON.stringify([...v.map((t, i) => ({ t, on: i < 4 })), { t: o, on: true }]));
      }
    },
    [viejos, otro],
  );
  await A.ir();
  console.log('Ana', JSON.stringify(await A.fallas()));
  console.log(
    'guardados',
    await A.evaluate(() => localStorage.getItem('ruta-mods')),
    'saludo',
    await A.evaluate(() => window.SALUDO),
  );
  await A.boton('Nueva partida');
  await A.waitForTimeout(200);
  await A.boton('Empezar');
  await A.waitForTimeout(3000);
  await A.listo();
  await A.waitForTimeout(3000);
  console.log('carga quitada', await A.evaluate(() => !document.getElementById('carga')));
  await A.evaluate(() => {
    MOTOR.menu(true);
    PANELES.mods.abrir();
  });
  await A.waitForTimeout(900);
  await A.screenshot({ path: B.foto('pm.png') });
  console.log('app Mods:', await A.evaluate(() => PANELES.mods.el.innerText.replace(/\s*\n+/g, ' | ').slice(0, 330)));
  await A.keyboard.press('Escape');
  await A.waitForTimeout(500);
  if (await A.evaluate(() => !prPau.hidden)) await A.keyboard.press('Escape');
  await A.evaluate(() => crear());
  await A.waitForFunction(() => NET.cod);
  const cod = await A.evaluate(() => NET.cod);
  const est = p =>
    p.evaluate(() => ({
      n: JUG.length,
      on: NET.on,
      m: CONSTRUIR.muebles()
        .map(m => m.mueble.replace('progresion:', ''))
        .sort()
        .join()
        .slice(0, 90),
      ini: prIni.hidden,
      q: $('prQue').textContent.slice(0, 60),
      mods: MODS.puestos
        .filter(m => m.prestado)
        .map(m => m.id)
        .join(),
    }));
  // Beto tiene su propio mundo, con un sofá
  const C = await B.pagina(b, {
    port: 8283,
    peer: 9899,
    nom: 'Beto',
    mundo: { 'construir-mundo': '[["m|mio1",["sofa",0,30,0,5,0,0,0,0]]]' },
  });
  await C.goto('http://127.0.0.1:8283/lands/#' + cod);
  await C.listo();
  await C.waitForFunction(() => MODS.oferta || (NET.on && JUG.length > 1), null, { timeout: 30000 });
  await C.waitForTimeout(1500);
  const of = await C.evaluate(() => MODS.oferta && MODS.oferta.lista.map(x => x.nombre));
  console.log('le ofrece solo lo de afuera:', of);
  if (of) {
    await C.evaluate(() => bajarMods());
    await C.waitForFunction(
      () => typeof MODS !== 'undefined' && MODS.puestos.some(m => m.prestado) && NET.on && JUG.length > 1,
      null,
      { timeout: 60000 },
    );
  }
  await C.waitForTimeout(5000);
  console.log('Ana', await est(A));
  console.log('Beto', await est(C));
  await C.screenshot({ path: B.foto('pb.png') });
  console.log('lo de Beto, mientras visita', await C.evaluate(() => localStorage.getItem('ruta-construir-mundo')));
  // Nina entra por primera vez en su vida
  const N = await B.pagina(b, { port: 8283, peer: 9899, nom: 'Nina' });
  await N.goto('http://127.0.0.1:8283/lands/#' + cod);
  await N.listo();
  await N.waitForFunction(() => MODS.oferta || (NET.on && JUG.length > 1), null, { timeout: 30000 });
  await N.evaluate(() => MODS.oferta && sinMods());
  await N.waitForTimeout(5000);
  console.log('Nina', await est(N));
  await A.evaluate(() => cortar());
  await C.waitForTimeout(7000);
  await C.listo().catch(() => {});
  console.log('se cortó. Beto', await est(C));
  await C.screenshot({ path: B.foto('pc.png') });
  console.log('Nina', await est(N));
  await C.goto('http://127.0.0.1:8283/lands/');
  await C.waitForTimeout(500);
  await C.reload();
  await C.listo();
  await C.waitForTimeout(2000);
  console.log('Beto abre de nuevo', await est(C), await C.evaluate(() => localStorage.getItem('ruta-construir-mundo')));
  console.log(A.E.slice(0, 4), C.E.slice(0, 4), N.E.slice(0, 4));
  await b.close();
  process.exit();
})().catch(e => {
  console.log(e);
  process.exit();
});
