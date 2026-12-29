// el inventario del jugador: X lo abre, se guarda y se saca, la ruedita cambia de herramienta, su clic la guarda y la saca, y sigue ahí al recargar. node inventario.js [cel]
const B = require('./base.js');
(async () => {
  const P = 8300 + Math.floor(Math.random() * 400), cel = process.argv[2] === 'cel';
  await B.server(P);
  const b = await B.abrir(), p = await B.pagina(b, { port: P, ...(cel ? { cel: true } : {}) }), W = ms => p.waitForTimeout(ms);
  await p.ir(); await p.boton('Nueva partida'); await W(800); await p.boton('Empezar'); await W(5000);
  const est = n => p.evaluate(() => { const T = PESCA.taller(); return JSON.stringify({ manos: (T.MANOS.get(JUG[0]) || []).map(q => q && q[0]), inv: PESCA.inventario().map(q => q[0]), ventana: !document.getElementById('peV').hidden, tira: document.querySelector('#peH b')?.textContent, vuela: !!window.ICARO?.volando }); }).then(t => console.log(n.padEnd(22), t));
  const tecla = async k => { await p.keyboard.press(k); await W(400); };
  const rueda = async d => { await p.evaluate(d => document.querySelector('canvas').dispatchEvent(new WheelEvent('wheel', { deltaY: d, bubbles: true, cancelable: true })), d); await W(400); };
  const medio = async () => { await p.evaluate(() => document.querySelector('canvas').dispatchEvent(new MouseEvent('mousedown', { button: 1, bubbles: true, cancelable: true }))); await W(400); };
  // en las manos, la caña y el hacha
  console.log(await p.evaluate(() => { const T = PESCA.taller(), t = ['cana', 'hacha', 'azada', 'regadera', 'balde'], l = CONSTRUIR.muebles().filter(m => /cana|hacha|azada|regadera|:balde/.test(m.mueble)); window.LL = l; return l.map(m => m.mueble).join(); }));
  const agarra = q => p.evaluate(q => { const T = PESCA.taller(), m = CONSTRUIR.muebles().find(m => m.mueble.includes(q)); if (m) T.tomar(m); return !!m; }, q);
  const abrir = () => cel ? p.evaluate(() => PESCA.verInventario()) : tecla('x');
  const tocar = i => p.evaluate(i => { const b = document.querySelectorAll('#peV .man>*')[i]; b.click(); }, i);
  await agarra('cana'); await agarra('hacha'); await est('agarró dos');
  await abrir(); await est('abre'); await p.screenshot({ path: B.foto('inv-abierto.png') });
  await tocar(0); await W(300); await tocar(1); await W(300); await est('guardó las dos');
  await p.screenshot({ path: B.foto('inv-guardado.png') });
  await abrir(); await est('cierra');
  await agarra('azada'); await est('agarró la azada'); await abrir(); await tocar((await p.evaluate(() => PESCA.taller().MANOS.get(JUG[0]).findIndex(q => q)))); await abrir(); await W(300);
  await agarra('balde'); await est('con el balde');
  for (let i = 0; i < 4; i++) { await rueda(100); await est('rueda abajo'); }
  await p.screenshot({ path: B.foto('inv-tira.png') });
  await rueda(-100); await est('rueda arriba');
  await medio(); await est('clic del medio'); await medio(); await est('otra vez');
  await abrir(); await p.evaluate(() => document.querySelector('#peV .hue button').click()); await W(300); await est('sacó de la ventana'); await rueda(100); await abrir(); await rueda(100); await est('rueda');
  const zoom = await p.evaluate(() => CAM.c); await p.evaluate(() => { const c = document.querySelector('canvas'); c.dispatchEvent(new MouseEvent('mousedown', { button: 2, bubbles: true })); c.dispatchEvent(new WheelEvent('wheel', { deltaY: 300, bubbles: true })); c.dispatchEvent(new MouseEvent('mouseup', { button: 2, bubbles: true })); }); await W(900); console.log('clic derecho y rueda: cámara', zoom, '→', await p.evaluate(() => CAM.c));
  // en progresión se guarda al dormir, junto con todo lo de Pesca (pesca-cajones)
  await est('al final'); console.log('guardado', await p.evaluate(() => Object.keys(localStorage).filter(k => k.endsWith('pesca-cajones')).map(k => localStorage[k]).join().slice(0, 200)));
  console.log('ERRORES', p.E.slice(0, 5)); await b.close(); process.exit();
})().catch(e => { console.log(String(e).slice(0, 900)); process.exit(1); });
