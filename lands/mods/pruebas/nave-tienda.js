// la nave en la Tienda: su ficha, comprarla, dormir, que amanezca cerca, y que siga después de recargar
const B = require('./base.js'), fs = require('fs'), r = fs.readFileSync;
fs.readFileSync = (f, ...a) => {
  if (!/progresion\.landsmod$/.test(String(f))) return r(f, ...a);
  const t = r(f, 'utf8').replace('function viajesDormido(', 'window.__D={am:()=>amanecer(),c:CUENTA};function viajesDormido(');
  return a[0] ? t : Buffer.from(t);
};
(async () => {
  await B.server(8271);
  const b = await B.abrir(), p = await B.pagina(b, { port: 8271 }), W = ms => p.waitForTimeout(ms);
  await p.ir(); await p.boton('Nueva partida'); await W(800); await p.boton('Empezar'); await W(4000);
  await p.evaluate(() => { __D.c.cred = 120000; PANELES.tienda.abrir(); });
  await W(4000);
  console.log(await p.evaluate(() => { const x = [...document.querySelectorAll('#tiL button')].find(b => /Camioneta/.test(b.textContent)); if (!x) return 'no está'; x.click(); return x.textContent; }));
  await W(900); await p.screenshot({ path: B.foto('tienda-nave.png') });
  console.log(await p.evaluate(() => { const x = [...document.querySelectorAll('#tiV button')].find(b => /omprar/.test(b.textContent)); x.click(); return [x.textContent, __D.c.cred, __D.c.pide.join()]; }));
  await p.evaluate(() => MOTOR.menu(true)); await W(500);
  await p.evaluate(() => { const c = CONSTRUIR.muebles().find(m => m.mueble === 'progresion:carpa'), s = Math.sin(c.giro), k = Math.cos(c.giro); JUG[0].P.x = c.x + 2.6 * s - JUG[0].WR.x; JUG[0].P.z = c.z + 2.6 * k - JUG[0].WR.z; JUG[0].P.yaw = Math.atan2(-s, k); JUG[0].P.pitch = -0.25; CAM.fp = true; CAM.c = 0; setHour(21); });
  await W(1500);
  console.log('dormir:', await p.E1()); await W(12000);
  const ver = () => p.evaluate(() => { const c = CONSTRUIR.muebles().find(m => m.mueble === 'progresion:carpa'); return JSON.stringify({ hora: +HOUR.toFixed(1), pide: __D.c.pide, naves: NAVE.todas().map(N => ['a', +Math.hypot(N.x - c.x, N.z - c.z).toFixed(1), 'm', +N.y.toFixed(2)]) }); });
  console.log(await ver());
  await p.reload(); await p.listo(); await W(2500);
  console.log('menu', await p.evaluate(() => [[...document.querySelectorAll('#prIni button')].filter(b => b.offsetParent).map(b => b.textContent.trim().slice(0, 30)), CONSTRUIR.muebles().map(m => m.mueble).join().slice(0, 300), CONSTRUIR.exportar().includes('progresion:nave')]));
  await p.evaluate(() => [...document.querySelectorAll('#prIni button')].filter(b => b.offsetParent)[0]?.click());
  await W(4000); console.log('recargado', await ver());
  await p.screenshot({ path: B.foto('tienda-despues.png') });
  console.log('ERRORES', p.E.slice(0, 5)); await b.close(); process.exit();
})().catch(e => { console.log(e); process.exit(1); });
