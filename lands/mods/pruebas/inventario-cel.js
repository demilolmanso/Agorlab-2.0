// el inventario en el teléfono: el bolso lo abre, las flechas cambian de herramienta y el nombre la guarda o la saca. node inventario-cel.js
const B = require('./base.js');
(async () => {
  const P = 8300 + Math.floor(Math.random() * 400); await B.server(P);
  const b = await B.abrir(), W = ms => p.waitForTimeout(ms);
  const p = await B.pagina(b, { port: P, cel: { width: 800, height: 400 } });
  await p.ir(); await p.boton('Nueva partida'); await W(800); await p.boton('Empezar'); await W(5000);
  const est = n => p.evaluate(() => JSON.stringify({ manos: (PESCA.taller().MANOS.get(JUG[0]) || []).map(q => q && q[0]), inv: PESCA.inventario().map(q => q[0]), abierta: !document.getElementById('peV').hidden, cambiar: !!document.querySelector('#peBa [data-q=sigue]').offsetWidth })).then(t => console.log(n.padEnd(18), t));
  const foto = n => p.screenshot({ path: B.foto(`invcel-${n}.png`) });
  const mano = q => p.evaluate(q => PESCA.taller().tomar(CONSTRUIR.muebles().find(m => m.mueble.includes(q))), q);
  await est('al empezar'); await mano('cana'); await mano('hacha'); await W(500); await foto(1);
  await p.tap('#peBa [data-q=bolso]'); await W(600); await est('toca la mochila'); await foto(2);
  await p.tap('#peV .man>*:nth-child(1)'); await W(300); await p.tap('#peV .man>*:nth-child(2)'); await W(300); await est('guarda las dos'); await p.tap('#peV header button'); await W(500); await est('cierra');
  for (let i = 0; i < 3; i++) { await p.tap('#peBa [data-q=sigue]'); await W(400); await est('un toque'); } await foto(3);
  const mantener = async () => { await p.tap('#peBa [data-q=nombre]'); await W(400); };
  await mantener(); await est('el nombre'); await mantener(); await est('el nombre otra vez');
  console.log('ERRORES', p.E.slice(0, 5)); await b.close(); process.exit();
})().catch(e => { console.log(String(e).slice(0, 700)); process.exit(1); });
