// el modo libre: la Tienda gratis (la camioneta, el barco, algo en la mano, algo para poner), y volar uno mismo hasta la luna, bajar, y volver. node libre-luna.js [tienda|luna]
const B = require('./base.js'), solo = process.argv[2];
(async () => {
  await B.server(8301);
  const b = await B.abrir(), p = await B.pagina(b, { port: 8301 }), W = ms => p.waitForTimeout(ms), foto = n => p.screenshot({ path: B.foto(`libre-${n}.png`) });
  await p.ir(); await p.boton('Nueva partida'); await W(800); await p.evaluate(() => [...document.querySelectorAll('button')].find(b => b.offsetParent && /libre/i.test(b.textContent))?.click()); await W(500);
  await p.boton('Empezar'); await W(6000); console.log('progresión:', await p.evaluate(() => document.body.classList.contains('progre')));
  if (solo !== 'luna') {
    const abrir = async () => { await p.evaluate(() => PANELES.tienda.abrir()); await W(500); };
    const toca = t => p.evaluate(t => { const q = [...document.querySelectorAll('#tiL button,#tiV button')].filter(b => b.offsetParent && b.textContent.trim().startsWith(t)); q[0]?.click(); return q.length; }, t);
    await abrir(); await W(1500); await foto('1-tienda');
    console.log('se ven', await p.evaluate(() => [document.getElementById('tiC').textContent, document.querySelectorAll('#tiL button').length, document.querySelectorAll('#tiSec button').length, document.querySelectorAll('#tiL small').length].join(' · ')));
    for (const [n, que] of [['Camioneta', 'Traer'], ['Barco', 'Traer'], ['Hacha', 'Agarrar'], ['Azada', 'Agarrar'], ['Contenedor', 'Poner']]) {
      await abrir(); const a = await toca(n); await W(300); if (n === 'Camioneta' || n === 'Azada') await foto('2-' + n);
      console.log(n, a, await p.evaluate(() => document.querySelector('#tiV p')?.textContent.slice(-90)), '·', await toca(que)); await W(1200);
      console.log('   ', await p.evaluate(() => JSON.stringify({ naves: NAVE.todas().length, barcos: CONSTRUIR.muebles().filter(m => m.mueble === 'progresion:barco').length, mano: PESCA.taller().MANOS.get(JUG[0]), obra: document.body.classList.contains('obra'), celular: MOTOR.menuAbierto() })));
      if (n === 'Contenedor') { await foto('3-contenedor'); await p.evaluate(() => CONSTRUIR.abrir && document.body.classList.contains('obra')) && (await p.keyboard.press('KeyB')); }
    }
    await W(500); await foto('4-afuera');
  }
  if (solo !== 'tienda') {
    const est = async t => console.log(t.padEnd(12), await p.evaluate(() => { const j = JUG[0], q = MUNDO.cuerpos(); return JSON.stringify({ x: Math.round(j.P.x + j.WR.x), y: +(j.P.y + j.P.g).toFixed(1), z: Math.round(j.P.z + j.WR.z), v: Math.round(Math.hypot(j.P.vx, j.P.vy, j.P.vz)), luna: +((Math.hypot(...q.uLuna.slice(0, 3)) - 1) * 2.1).toFixed(1), vuela: ICARO.volando }); }));
    await p.evaluate(() => { PESCA.taller().cambiarManos(JUG[0], [0, 0]); setHour(20); window.VA = 'arriba'; MOTOR.cuando('paso', () => { const P = JUG[0].P; if (!VA || !ICARO.volando) return; const d = VA === 'arriba' ? [0, 1, 0] : VA === 'abajo' ? [0, -1, 0] : VA === 'tierra' ? MUNDO.astros()[1] : MUNDO.cuerpos().haciaLuna; P.yaw = Math.atan2(d[0], -d[2]); P.pitch = Math.asin(Math.max(-.99, Math.min(.99, d[1]))); }, 5); });
    await p.keyboard.press('Space'); await W(90); await p.keyboard.press('Space'); await W(900); await est('despega');
    await p.keyboard.down('w'); await p.keyboard.down('Shift');
    for (let i = 0; i < 40; i++) { await W(1000); const y = await p.evaluate(() => JUG[0].P.y); if (i === 12) await foto('5-sube'); if (y > 9000) break; }
    await est('espacio'); await p.evaluate(() => { VA = 'luna'; });
    let llego = false; for (let i = 0; i < 70; i++) { await W(1000); if (i % 10 === 5) await est('viaja'); if (i === 12) await foto('6-viaja'); if (await p.evaluate(() => JUG[0].P.x + JUG[0].WR.x > 1e5)) { llego = true; break; } }
    await est('llega'); await foto('7-llega'); await p.evaluate(() => { VA = 'abajo'; });
    for (let i = 0; i < 25; i++) { await W(700); if (await p.evaluate(() => JUG[0].P.y < 40)) break; }
    await p.keyboard.up('Shift'); for (let i = 0; i < 15; i++) { await W(500); if (!(await p.evaluate(() => ICARO.volando))) break; } await p.keyboard.up('w'); await W(1500); await est('en la luna'); await p.evaluate(() => { VA = null; JUG[0].P.pitch = 0; }); await W(1000); await foto('8-luna');
    await p.evaluate(() => { VA = 'arriba'; }); await p.keyboard.press('Space'); await W(90); await p.keyboard.press('Space'); await W(900); await p.keyboard.down('w'); await p.keyboard.down('Shift');
    for (let i = 0; i < 30; i++) { await W(700); if (await p.evaluate(() => JUG[0].P.x + JUG[0].WR.x < 1e5)) break; } await est('sale'); await p.keyboard.up('w'); await p.keyboard.up('Shift'); await foto('9-sale');
  }
  console.log('ERRORES', p.E.slice(0, 5)); process.exit();
})().catch(e => { console.log(e); process.exit(1); });
