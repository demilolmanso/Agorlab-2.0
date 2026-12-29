// la V a la velocidad de una compu de verdad (60 cuadros por segundo): el tiempo del juego va más lento, porque acá dibuja despacio.
// Las tres vistas, con y sin algo en la mano, parado y caminando; y que la ruedita no mueva la cámara. node camara.js
const B = require('./base.js');
(async () => {
  const P = 8900 + Math.floor(Math.random() * 90); await B.server(P); const b = await B.abrir(), p = await B.pagina(b, { port: P }), W = ms => p.waitForTimeout(ms);
  await p.addInitScript(() => { window.LENTO = 1; let u = null, v = 0; const n = performance.now.bind(performance), r = requestAnimationFrame.bind(window); performance.now = () => { const t = n(); v += (u === null ? 0 : t - u) / LENTO; u = t; return v; }; window.requestAnimationFrame = f => r(() => f(performance.now())); });
  await p.ir(); await p.boton('Nueva partida'); await W(800); await p.boton('Empezar'); await W(5000); await p.mouse.click(500, 300); await W(500);
  console.log('ms por cuadro', await p.evaluate(async () => { LENTO = 5; let l = []; await new Promise(ok => { let a = performance.now(), k = 0; const f = t => { l.push(t - a); a = t; ++k < 12 ? requestAnimationFrame(f) : ok(); }; requestAnimationFrame(f); }); return (l.reduce((a, b) => a + b) / 12).toFixed(0); }));
  let mal = 0; const ver = async (n, fp, fr) => { const c = await p.evaluate(() => { const c = JUG[0].CAM; return [c.fp, c.fr, +c.d.toFixed(2), +c.c.toFixed(2)]; }); const ok = c[0] === fp && c[1] === fr && (fp ? c[3] < 0.1 : c[3] > 2.5); mal += !ok; console.log(ok ? 'bien' : 'MAL ', n, c.join(' ')); };
  const V = async (n, fp, fr) => { await p.keyboard.press('v'); await W(4500); await ver(n, fp, fr); };
  await ver('arranca', false, false); await V('de frente', false, true); await V('primera', true, false); await V('atrás', false, false); await p.screenshot({ path: '/tmp/lands-fotos/camara-atras.png' });
  for (let k = 0; k < 14; k++) await p.mouse.wheel(0, -300); await W(1500); await ver('la ruedita no la mueve', false, false);
  await p.evaluate(() => PESCA.taller().cambiarManos(JUG[0], [0, ['revolver', 'm|rev1']])); await W(1500); await V('con el revólver, de frente', false, true); await V('con el revólver, primera', true, false); await V('con el revólver, atrás', false, false); await p.screenshot({ path: '/tmp/lands-fotos/camara-rev.png' });
  await V('de frente', false, true); await V('primera', true, false); await p.keyboard.down('w'); await V('atrás, caminando', false, false); await p.keyboard.up('w');
  console.log(mal ? 'MAL: ' + mal : 'TODO BIEN', p.E.slice(0, 5)); await b.close(); process.exit(mal ? 1 : 0);
})().catch(e => { console.log(String(e).slice(0, 600)); process.exit(1); });
