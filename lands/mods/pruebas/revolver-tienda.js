// el revólver de punta a punta: comprarlo en la Tienda, que llegue en una caja, sacarlo, agarrarlo, dejarlo en el piso con lo que tiene y volver a agarrarlo. node revolver-tienda.js
const B = require('./base.js'), fs = require('fs'), r = fs.readFileSync;
fs.readFileSync = (f, ...a) => {
  if (!/progresion\.landsmod$/.test(String(f))) return r(f, ...a);
  const t = r(f, 'utf8').replace('function viajesDormido(', 'window.__D={c:CUENTA,am:()=>amanecer()};function viajesDormido(');
  return a[0] ? t : Buffer.from(t);
};
(async () => {
  const P = 8300 + Math.floor(Math.random() * 400); await B.server(P);
  const b = await B.abrir(), p = await B.pagina(b, { port: P }), W = ms => p.waitForTimeout(ms), foto = n => p.screenshot({ path: B.foto(`revti-${n}.png`) });
  await p.ir(); await p.boton('Nueva partida'); await W(800); await p.boton('Empezar'); await W(5000);
  await p.evaluate(() => { __D.c.cred = 9000; PANELES.tienda.abrir(); }); await W(3500); await p.evaluate(() => [...document.querySelectorAll('#tiL button')].find(b => /ev[oó]lver/.test(b.textContent))?.click()); await W(1500); await foto('1');
  console.log('compra', await p.evaluate(() => { const x = [...document.querySelectorAll('#tiV button')].find(b => /omprar/.test(b.textContent)); x?.click(); return [x?.textContent, __D.c.cred, __D.c.pide.join()]; }));
  await p.evaluate(() => { MOTOR.menu(true); __D.am(); }); await W(2500);
  const mira = q => p.evaluate(q => { const m = CONSTRUIR.muebles().find(m => m.mueble === q), j = JUG[0]; if (!m) return CONSTRUIR.muebles().map(m => m.mueble).join(' '); setHour(10); j.CAM.fp = true; j.P.x = m.x + 1.1 - j.WR.x; j.P.z = m.z - j.WR.z; j.P.yaw = -Math.PI / 2; j.P.pitch = -0.95; return 'hay'; }, q);
  console.log('caja', await mira('progresion:caja')); await W(1500); console.log(await p.us()); await p.E1(); await W(1500); console.log('después de la E', await p.us(), await p.evaluate(() => JSON.stringify([PESCA.taller().MANOS.get(JUG[0]), REVOLVER.mio]))); await foto('2');
  for (let i = 0; i < 3 && !(await p.evaluate(() => !!REVOLVER.mio)); i++) { console.log(await mira('progresion:revolver'), await mira('progresion:caja')); await W(1200); console.log(await p.us()); await p.E1(); await W(1200); }
  console.log('en la mano', await p.evaluate(() => JSON.stringify(REVOLVER.mio))); await p.evaluate(() => REVOLVER.tirar()); await W(900); await p.evaluate(() => { JUG[0].P.pitch = -0.95; }); await W(700); console.log(await p.us()); await p.E1(); await W(1200); await foto('3'); console.log('apoyado', await p.us()); await mira('progresion:revolver'); await W(900); await foto('4'); await p.E1(); await W(1200); console.log('de nuevo en la mano', await p.evaluate(() => JSON.stringify(REVOLVER.mio)));
  await p.keyboard.press('KeyF'); await W(900); console.log('guardado con F', await p.evaluate(() => [!!REVOLVER.mio, document.body.classList.contains('conRev')])); await p.keyboard.press('KeyF'); await W(900); console.log('sacado', await p.evaluate(() => JSON.stringify(REVOLVER.mio)));
  console.log('ERRORES', p.E.slice(0, 5)); await b.close(); process.exit();
})().catch(e => { console.log(String(e).slice(0, 900)); process.exit(1); });
