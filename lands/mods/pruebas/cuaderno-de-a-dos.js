const B = require('./base');
const { PeerServer } = require('peer');
(async () => {
  PeerServer({ port: 9896, path: '/', host: '127.0.0.1' });
  await B.server(8216);
  const b = await B.abrir();
  const A = await B.pagina(b, { port: 8216, peer: 9896, nom: 'Ana' });
  await A.ir();
  await A.boton('Nueva partida');
  await A.waitForTimeout(200);
  await A.boton('Empezar');
  await A.waitForTimeout(3000);
  await A.listo();
  await A.waitForTimeout(3000);
  const libros = p =>
    p.evaluate(() =>
      CONSTRUIR.muebles()
        .filter(m => m.mueble == 'progresion:cuaderno')
        .map(m => m.clave),
    );
  console.log('Ana', await libros(A));
  // desde la pausa
  await A.keyboard.press('Escape');
  await A.waitForTimeout(1500);
  console.log(await A.evaluate(() => [prPau.hidden, prPau.innerText]));
  await A.screenshot({ path: B.foto('l0.png') });
  await A.evaluate(() => [...prPau.querySelectorAll('button')].find(b => b.textContent.includes('Cuaderno')).click());
  await A.waitForTimeout(1500);
  console.log('desde la pausa: libro abierto, pausa cerrada', await A.evaluate(() => [!prLib.hidden, prPau.hidden]));
  await A.screenshot({ path: B.foto('l1.png') });
  await A.keyboard.press('q');
  await A.waitForTimeout(700);
  console.log('cerrado', await A.evaluate(() => [prLib.hidden, prPau.hidden, !!CONSTRUIR.ocupado]));
  // una partida de antes, sin el cuaderno: lo tiene que poner solo
  console.log('se saca', await A.evaluate(() => CONSTRUIR.cambiar([['m|cuaderno', null]])));
  await A.waitForTimeout(3500);
  console.log('después de sacarlo', await libros(A));
  await A.evaluate(() => crear());
  await A.waitForFunction(() => NET.cod);
  const cod = await A.evaluate(() => NET.cod);
  const C = await B.pagina(b, { port: 8216, peer: 9896, nom: 'Beto', mods: [], hash: '#' + cod });
  await C.goto('http://127.0.0.1:8216/lands/#' + cod);
  await C.listo();
  await C.waitForFunction(() => MODS.oferta, null, { timeout: 30000 });
  await C.evaluate(() => bajarMods());
  await C.waitForFunction(() => typeof MODS !== 'undefined' && MODS.puestos.length === 4 && NET.on && JUG.length > 1, null, {
    timeout: 60000,
  });
  await C.waitForTimeout(4000);
  console.log('Beto', await libros(C), 'Ana', await libros(A));
  await C.keyboard.press('q');
  await C.waitForTimeout(1200);
  await C.keyboard.press('d');
  const t0 = await C.evaluate(() => HOUR);
  await C.waitForTimeout(2500);
  console.log(
    'Beto lee, el día sigue',
    await C.evaluate(t => [!prLib.hidden, HOUR > t], t0),
    'a Ana no se le abre',
    await A.evaluate(() => prLib.hidden),
  );
  await C.screenshot({ path: B.foto('l2.png') });
  console.log(A.E.slice(0, 4), C.E.slice(0, 4));
  await b.close();
  process.exit();
})().catch(e => {
  console.log(e);
  process.exit();
});
