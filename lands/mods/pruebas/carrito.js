// comprar, mirar el carrito, cancelar; el día en el celular; abrir una caja y ubicar lo que trae
const B = require('./base.js'),
  fs = require('fs');
const r = fs.readFileSync;
fs.readFileSync = (f, ...a) => {
  if (!/progresion\.landsmod$/.test(String(f))) return r(f, ...a);
  let t = r(f, 'utf8');
  t = t.replace('function viajesDormido(', 'window.__D={am:()=>amanecer(),c:CUENTA,DIA,pedir};function viajesDormido(');
  return a[0] ? t : Buffer.from(t);
};
const cel = process.argv[2] === 'cel';
(async () => {
  await B.server(8140);
  const b = await B.abrir();
  const p = await B.pagina(b, { port: 8140, ...(cel ? { cel: { width: 844, height: 390 } } : {}) });
  const W = ms => p.waitForTimeout(ms),
    foto = n => p.screenshot({ path: `./k${cel ? 'c' : ''}${n}.png` });
  await p.ir();
  await p.boton('Nueva partida');
  await W(800);
  await p.boton('Empezar');
  await W(3500);
  await p.evaluate(() => {
    __D.DIA.n = 12;
    setHour(9.5);
    __D.c.cred = 9000;
    MOTOR.menu(false);
  });
  await W(2500);
  await foto(1);
  const c = () => p.evaluate(() => __D.c.cred + ' | ' + __D.c.pide.join());
  await p.evaluate(() => {
    PANELES.tienda.abrir();
  });
  await W(1500);
  const compra = async t => {
    await p.evaluate(t => [...document.querySelectorAll('#tiL button')].find(b => b.textContent.includes(t)).click(), t);
    await W(300);
    await p.evaluate(() => document.querySelector('#tiV .b.g').click());
    await W(300);
  };
  await compra('Panel solar').catch(e => console.log(e.message));
  await compra('Batería');
  await compra('Trampa');
  await compra('Trampa');
  console.log(await c());
  await foto(2);
  await p.evaluate(() => tiCar.click());
  await W(1500);
  await foto(3);
  await p.evaluate(() => [...document.querySelectorAll('#tiV button')].find(b => b.textContent === 'Cancelar uno').click());
  await W(300);
  console.log('cancela una trampa', await c());
  await p.evaluate(() => [...document.querySelectorAll('#tiV button')].find(b => b.textContent === 'Cancelar').click());
  await W(300);
  console.log('cancela lo primero', await c(), '|', await p.evaluate(() => tiCar.textContent));
  await p.evaluate(() => {
    MOTOR.menu(true);
    setHour(6.1);
    __D.am();
  });
  await W(1500);
  console.log('llegaron', await p.evaluate(() => Object.values(__D.c.cajas).join() + ' | ' + __D.c.pide.length));
  await p.evaluate(() => {
    const m = CONSTRUIR.muebles().find(m => m.mueble === 'progresion:caja' && /bateria/.test(__D.c.cajas[m.clave])),
      j = JUG[0];
    j.P.x = m.x - 1.3 - j.WR.x;
    j.P.z = m.z - j.WR.z;
    j.P.yaw = Math.PI / 2;
    j.P.pitch = -0.85;
    j.CAM.fp = true;
  });
  await W(1500);
  console.log(await p.E1());
  await W(700);
  await p.evaluate(() => {
    JUG[0].P.yaw = -Math.PI / 2;
    JUG[0].P.pitch = 0;
  });
  await W(900);
  console.log('cartel', await p.us());
  await foto(4);
  if (cel) await p.evaluate(() => coUsa.click());
  else await p.keyboard.press('b');
  await W(2500);
  await foto(5);
  console.log('construir', await p.evaluate(() => document.body.classList.contains('obra')), p.E.slice(0, 5));
  await b.close();
  process.exit();
})().catch(e => {
  console.log(e);
  process.exit(1);
});
