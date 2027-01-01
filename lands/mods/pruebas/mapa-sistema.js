// El mapa del espacio: el sistema que se gira, las fichas y la galaxia. node mapa-sistema.js [cel]
const B = require('./base');
(async () => {
  await B.server(8313);
  const cel = process.argv[2] === 'cel', b = await B.abrir(), p = await B.pagina(b, { port: 8313, nom: 'Ana', ...(cel ? { cel: { width: 844, height: 390 } } : {}) }), s = cel ? 'cel-' : '', foto = async n => p.screenshot({ path: B.foto('me-' + s + n + '.png') });
  await p.ir(); await p.boton('Nueva partida'); await p.waitForTimeout(500); await p.boton('Empezar'); await p.waitForTimeout(4000);
  const falla = t => { if (p.E.length) console.log('FALLA', t, p.E.splice(0, 4)); };
  await p.evaluate(() => { setHour(10); PANELES.mapa.abrir(); });
  await p.waitForTimeout(2500); await foto('1-suelo');
  const toca = t => p.evaluate(t => { const b = [...document.querySelectorAll('#mpC button,#mpB button')].find(b => b.textContent === t && !b.hidden); b?.click(); return !!b; }, t);
  console.log('sistema', await toca('Sistema')); await p.waitForTimeout(4000); await foto('2-sistema');
  const caja = await p.evaluate(() => { const r = document.querySelector('#mpC').getBoundingClientRect(); return [r.x, r.y, r.width, r.height]; });
  const ev = (t, x, y) => p.evaluate(([t, x, y]) => document.querySelector('#mpC canvas').dispatchEvent(new PointerEvent(t, { bubbles: true, cancelable: true, pointerId: 7, clientX: x, clientY: y })), [t, x, y]);
  const X = caja[0] + caja[2] / 2, Y = caja[1] + caja[3] / 2;
  await ev('pointerdown', X, Y); for (let i = 1; i < 9; i++) await ev('pointermove', X + i * 14, Y + i * 5); await ev('pointerup', X + 112, Y + 40);
  await p.waitForTimeout(1200); await foto('3-girado');
  await p.evaluate(() => { const c = document.querySelector('#mpC canvas'), r = c.getBoundingClientRect(); window.BUSCA = (n) => { for (let y = r.top; y < r.bottom; y += 6) for (let x = r.left; x < r.right; x += 6) { for (const t of ['pointerdown', 'pointerup']) c.dispatchEvent(new PointerEvent(t, { bubbles: true, cancelable: true, pointerId: 7, clientX: x, clientY: y })); if (document.querySelector('#mpB').textContent.startsWith(n)) return true; } return false; }; });
  console.log('toca Domus', await p.evaluate(() => BUSCA('Domus'))); console.log('ficha', await toca('Ver ficha')); await p.waitForTimeout(900); await foto('4-ficha');
  for (const n of ['Sol', 'Luna', 'Tierra']) { await toca('Cerrar ficha'); console.log(n, await p.evaluate(n => BUSCA(n), n), await toca('Ver ficha'), (await p.evaluate(() => document.querySelector('#mpF').innerText.replace(/\n/g, ' | '))).slice(0, 700)); }
  console.log('ver mapa', await toca('Cerrar ficha'), await p.evaluate(() => BUSCA('Domus')), await toca('Ver mapa')); await p.waitForTimeout(3500); await foto('5-domus');
  falla('sistema');
  // desde la luna y volando: el medio es siempre uno, y la Tierra va alrededor del Sol
  await p.evaluate(() => { P.x = 204500 - WR.x; P.z = 100 - WR.z; P.y = 0; }); await p.waitForTimeout(2500); await toca('Sistema'); await p.waitForTimeout(1500); await foto('8-desde-la-luna');
  await p.evaluate(() => { P.x = 512400 - WR.x; P.z = 100 - WR.z; P.y = 0; }); await p.waitForTimeout(2500); await toca('Sistema'); await p.waitForTimeout(1500); await foto('9-desde-domus');
  await p.evaluate(() => { for (let i = 0; i < 2; i++) [...document.querySelectorAll('#mpC .z button')][1].click(); }); await p.waitForTimeout(900); await foto('10-lejos');
  await p.evaluate(() => { P.x = 46 - WR.x; P.z = -640 - WR.z; P.y = 0; }); await p.waitForTimeout(2500);
  await p.evaluate(() => { const F = UNIVERSO.galaxia.fichas; [['Beto', [-9e6, 3e6, 1e6], '1111'], ['Caro', [-7e6, 1e6, -4e6], '1112'], ['Dani', [-1.6e7, 5e6, 7e6], ''], ['Eva', [6e6, 2e6, 1e6], '1114'], ['Fede', [1e6, -1e6, 8e6], '1115']].forEach(([nombre, lugar, cod], i) => F.set('falsa' + i + 'aa', { id: 'falsa' + i + 'aa', l: 1, c: 1, nombre, salto: 0, color: i % 8, cod, donde: '', n: 2, visto: performance.now() + 1e9, lugar })); });
  await toca('Sistema'); await p.waitForTimeout(500); console.log('galaxia', await toca('Galaxia')); await p.waitForTimeout(1200); await foto('6-galaxia');
  console.log('toca Beto', await p.evaluate(() => BUSCA('Mundo de Beto')), await toca('Ver ficha')); await p.waitForTimeout(700); await foto('7-beto');
  falla('fin');
  await b.close(); process.exit();
})().catch(e => { console.log(e); process.exit(1); });
