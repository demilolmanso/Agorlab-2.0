const B = require('./base');
const { PeerServer } = require('peer');
(async () => {
  PeerServer({ port: 9903, path: '/', host: '127.0.0.1' });
  await B.server(8161);
  const b = await B.abrir();
  const A = await B.pagina(b, { port: 8161, peer: 9903, nom: 'Ana' });
  await A.ir();
  await A.boton('Nueva partida');
  await A.waitForTimeout(200);
  await A.boton('Empezar');
  await A.waitForTimeout(3000);
  await A.listo();
  await A.waitForTimeout(4000);
  const toca = (p, t) =>
      p.evaluate(t => [...document.querySelectorAll('#prPau button')].find(b => b.textContent === t).click(), t),
    hora = p =>
      p.evaluate(async () => {
        const h = HOUR;
        await new Promise(r => setTimeout(r, 1500));
        return +(HOUR - h).toFixed(3);
      });
  await A.keyboard.press('Escape');
  await A.waitForTimeout(400);
  await toca(A, 'Skins');
  await toca(A, 'Crear un personaje');
  await A.waitForTimeout(3000);
  await A.screenshot({ path: B.foto('y1.png') });
  console.log('creador', await A.evaluate(() => document.body.className));
  await A.keyboard.press('Escape');
  await A.waitForTimeout(800);
  console.log(
    'vuelve a la pausa',
    await A.evaluate(() => [document.body.classList.contains('creando'), !document.getElementById('prPau').hidden]),
  );
  await toca(A, 'Multijugador');
  await A.waitForTimeout(300);
  await toca(A, 'Crear partida');
  await A.waitForFunction(() => NET.cod);
  await A.waitForTimeout(1500);
  console.log(
    'con sala, anda',
    await hora(A),
    await A.evaluate(() => [...document.querySelectorAll('#prPau .prC p')].map(e => e.textContent)),
  );
  await A.screenshot({ path: B.foto('y2.png') });
  const cod = await A.evaluate(() => NET.cod);
  // Beto entra desde el inicio con un código
  const C = await B.pagina(b, { port: 8161, peer: 9903, nom: 'Beto' });
  await C.ir();
  await C.boton('Nueva partida');
  await C.waitForTimeout(200);
  await C.boton('Empezar');
  await C.waitForTimeout(3000);
  await C.listo();
  await C.waitForTimeout(3500);
  await C.keyboard.press('Escape');
  await C.waitForTimeout(400);
  await toca(C, 'Multijugador');
  await C.waitForTimeout(400);
  await C.fill('#pi', cod);
  await toca(C, 'Unirme');
  await C.waitForFunction(() => NET.on && JUG.length > 1, null, { timeout: 60000 }).catch(() => console.log('no entró'));
  await C.waitForTimeout(5000);
  console.log(
    'Beto',
    await C.evaluate(() => [
      NET.on,
      NET.host,
      document.getElementById('prPau').hidden,
      document.getElementById('tel').classList.contains('si'),
      CONSTRUIR.ocupado,
    ]),
  );
  await C.screenshot({ path: B.foto('y3.png') });
  await C.evaluate(() => PANELES.ini.cerrar());
  await C.keyboard.press('Escape');
  await C.waitForTimeout(500);
  await C.screenshot({ path: B.foto('y4.png') });
  console.log(await C.evaluate(() => document.getElementById('prPau').innerText.replace(/\n+/g, ' | ').slice(0, 260)));
  await A.keyboard.press('Escape');
  await A.keyboard.press('Escape');
  await A.waitForTimeout(500);
  console.log(
    'Ana sigue',
    await A.evaluate(() => document.getElementById('prPau').hidden),
    await hora(A),
    'celu Ana',
    await A.evaluate(() =>
      Object.keys(PANELES)
        .filter(k => PANELES[k].app && !PANELES[k].app.hidden)
        .join(),
    ),
  );
  // con plata aparece Construir
  await A.evaluate(() => {
    PESCA.poner('m|baul', [['salmon', 5]]);
    togg(true);
    setHour(11.99);
  });
  await A.waitForTimeout(6000);
  console.log(A.E.slice(0, 4), C.E.slice(0, 4));
  await b.close();
  process.exit();
})().catch(e => {
  console.log(e);
  process.exit();
});
