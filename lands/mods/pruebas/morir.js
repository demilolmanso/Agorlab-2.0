// Dormir, hacer algo, morirse: vuelve a como estaba al dormir, sin lo de después. node morir.js
const B = require('./base');
(async () => {
  await B.server(8316); const b = await B.abrir(), p = await B.pagina(b, { port: 8316, nom: 'Ana' });
  await p.ir(); await p.boton('Nueva partida'); await p.waitForTimeout(500); await p.boton('Empezar'); await p.waitForTimeout(4000);
  const pone = k => p.evaluate(k => CONSTRUIR.cambiar([[k, ['progresion:hallado', 0, P.x + WR.x + 3, 1, P.z + WR.z + 3, 0, 0, 0, 0]]]), k), hay = () => p.evaluate(() => ['m|antes1', 'm|despues1'].map(k => CONSTRUIR.muebles().some(m => m.clave === k)));
  await pone('m|antes1'); await p.evaluate(() => { setHour(21); const c = CONSTRUIR.muebles().find(m => m.mueble === 'progresion:carpa'); P.x = c.x - WR.x - 1; P.z = c.z - WR.z + 3; }); await p.waitForTimeout(800);
  for (let i = 0; i < 14; i++) {
    await p.mirar(36.5, 0.4, -645, 40.5, -643.5 + ((i % 5) - 2) * 0.6);
    await p.waitForTimeout(600);
    if (/Dormir/.test((await p.us()) || '')) { await p.E1(); break; }
  }
  await p.waitForTimeout(1500);
  await p.evaluate(() => [...document.querySelectorAll('button')].find(b => b.offsetParent && /mañana/i.test(b.textContent))?.click());
  await p.waitForTimeout(12000);
  const h = await p.evaluate(() => HOUR); await pone('m|despues1'); console.log('D durmió', h, await hay());
  await p.evaluate(() => { window.V = 1; P.x += 200; VIDA.pegar(9, 1, 0, true); });
  await p.waitForFunction(() => !window.V && window.VIDA && document.getElementById('prIni')?.hidden !== false, null, { timeout: 60000 }); await p.waitForTimeout(5000);
  console.log('D al despertar [de antes de dormir, de después]', await hay(), await p.evaluate(() => [HOUR, P.x + WR.x, P.z + WR.z, VIDA.v]), p.E); process.exit();
})().catch(e => { console.log('D', e); process.exit(1); });
