const B = require('./base');
const { PeerServer } = require('peer');
(async () => {
  PeerServer({ port: 9905, path: '/', host: '127.0.0.1' });
  await B.server(8164);
  const b = await B.abrir();
  const A = await B.pagina(b, { port: 8164, peer: 9905, nom: 'Ana' });
  await A.ir();
  await A.boton('Nueva partida');
  await A.waitForTimeout(200);
  await A.boton('Empezar');
  await A.waitForTimeout(3000);
  await A.listo();
  await A.waitForTimeout(4000);
  const abre = async (p, n) => {
    await p.mirar(39.9, 0.25, -636.4, 40.85, -636.4);
    await p.waitForTimeout(800);
    const t = await p.E1();
    await p.evaluate(() => (document.getElementById('peV').style.opacity = 0));
    await p.waitForTimeout(3500);
    await p.screenshot({ path: B.foto(n) });
    await p.evaluate(() => {
      document.getElementById('peV').style.opacity = '';
      document.querySelector('#peV header button').click();
    });
    return t;
  };
  await A.evaluate(() => {
    setHour(10);
    const q = ['lubina', 2, -0.5, 0.5, 2, 1.05, 2.4, 1, 1];
    PESCA.poner('m|baul', [['salmon', 8], ['lubina', 2], ['corvina', 2], q, q]);
  });
  await A.waitForTimeout(1500);
  await abre(A, 'o1.png');
  await A.evaluate(() => {
    const q = ['lubina', 2, -0.5, 0.5, 2, 1.05, 2.4, 1, 1];
    const f = [q, q];
    for (let i = 0; i < 9; i++) f.push(['negra', 20]);
    PESCA.poner('m|baul', f);
    setHour(11.97);
  });
  await A.waitForTimeout(5000);
  await A.evaluate(() => crear());
  await A.waitForFunction(() => NET.cod);
  const cod = await A.evaluate(() => NET.cod);
  const C = await B.pagina(b, { port: 8164, peer: 9905, nom: 'Beto', mods: [] });
  await C.goto('http://127.0.0.1:8164/lands/#' + cod);
  await C.listo();
  await C.waitForFunction(() => (MODS.oferta && (bajarMods(), true)) || MODS.puestos.length === 4, null, { timeout: 30000 });
  await C.waitForFunction(() => typeof MODS !== 'undefined' && MODS.puestos.length === 4 && NET.on && JUG.length > 1, null, {
    timeout: 60000,
  });
  await C.waitForTimeout(4000);
  console.log(
    'al entrar',
    await A.evaluate(() => PESCA.adentro('m|baul').length),
    await C.evaluate(() => PESCA.adentro('m|baul').length),
  );
  const cama = async p => {
    for (let i = 0; i < 14; i++) {
      await p.mirar(36.5, 0.4, -645, 40.5, -643.5 + ((i % 5) - 2) * 0.6);
      await p.waitForTimeout(600);
      if (/Dormir/.test((await p.us()) || '')) {
        await p.E1();
        return;
      }
    }
    console.log('sin cama');
  };
  await cama(A);
  await cama(C);
  await A.waitForTimeout(5500);
  const e0 = p =>
    p.evaluate(() =>
      PESCA.adentro('m|baul')
        .map(q => q.join('/'))
        .join(),
    );
  console.log('antes de comprar', await e0(A), '|', await e0(C));
  await C.evaluate(() => PANELES.tienda.abrir());
  await C.waitForTimeout(900);
  for (const t of ['Contenedor', 'Comprar']) {
    console.log(
      'Beto',
      await C.evaluate(t => {
        const b = [...PANELES.tienda.el.querySelectorAll('button')].find(b => b.innerText.includes(t));
        b.click();
        return b.innerText.replace(/\n/g, ' ');
      }, t),
    );
    await C.waitForTimeout(700);
  }
  await C.evaluate(() => PANELES.tienda.cerrar());
  await cama(A);
  await cama(C);
  await A.waitForTimeout(5500);
  const e = p =>
    p.evaluate(() => [
      CONSTRUIR.muebles()
        .filter(m => /baul|contenedor|caja/.test(m.mueble))
        .map(m => m.mueble)
        .join(),
      PESCA.adentro('m|baul')
        .map(q => q[0])
        .join(),
    ]);
  console.log('Ana', await e(A), 'Beto', await e(C));
  await A.evaluate(() => {
    setHour(10);
    PESCA.poner('m|baul', [
      ...PESCA.adentro('m|baul'),
      ['salmon', 8],
      ['salmon', 5],
      ['corvina', 2],
      ['negra', 15],
      ['anchoa', 5],
      ['besugo', 2],
      ['pejerrey', 0.4],
      ['lisa', 1],
    ]);
  });
  await A.waitForTimeout(1500);
  console.log('Beto abre', await abre(C, 'o2.png'));
  await A.reload();
  await A.listo();
  await A.boton('Mi planeta');
  await A.waitForTimeout(6000);
  console.log('al volver', await e(A), A.E.slice(0, 3), C.E.slice(0, 3));
  await b.close();
  process.exit();
})().catch(e => {
  console.log(e);
  process.exit();
});
