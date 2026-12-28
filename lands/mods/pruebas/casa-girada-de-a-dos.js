// una casa girada, de a dos: la visita la ve en el mismo lugar, entra, la ve moverse; de noche con luz; y sigue ahí al volver a entrar
const B = require('./base');
const { PeerServer } = require('peer');
(async () => {
  PeerServer({ port: 9931, path: '/', host: '127.0.0.1' });
  await B.server(8231);
  const b = await B.abrir();
  const A = await B.pagina(b, { port: 8231, peer: 9931, nom: 'Ana' });
  await A.ir();
  await A.boton('Nueva partida');
  await A.waitForTimeout(200);
  await A.boton('Empezar');
  await A.listo();
  await A.waitForTimeout(4000);
  await A.evaluate(() => {
    const j = JUG[0];
    const c = [j.P.x + j.WR.x, j.P.z + j.WR.z];
    // un lugar parejo cerca
    window.G = null;
    for (let r = 14; r < 200 && !G; r += 6) for (let a = 0; a < 6.28; a += 0.4) {
      const x = Math.round(c[0] + Math.cos(a) * r), z = Math.round(c[1] + Math.sin(a) * r);
      if (window.AGUA && [0, 1, 2, 3].some(i => Math.abs(AGUA.piso(x + (i & 1) * 10 - 5, z + (i >> 1) * 10 - 5)) > 0.05)) continue;
      window.G = [x, z, 0.5236]; break;
    }
    const X = 1048576 + 5 * 256 + 60, Z = 61, o = [['g|5', G]], D = ['ladrillo', 0], pared = ['liso', '#e8dcc0', 'liso', '#e8dcc0'];
    for (let i = 0; i < 8; i++) for (let k = 0; k < 6; k++) o.push(['s|0|' + (X + i) + '|' + (Z + k), ['espiga', '#8a6a48']]);
    const ej = CONSTRUIR.hay().paredes;
    for (let i = 0; i < 8; i++) for (const z of [Z, Z + 6]) o.push([['p', 0, X + i, z, 0].join('|'), ['entera', ...pared]]);
    for (let k = 0; k < 6; k++) for (const x of [X, X + 8]) o.push([['p', 0, x, Z + k, 1].join('|'), ['entera', ...pared]]);
    o.push([['t', 0, X, Z, X + 8, Z + 6].join('|'), ['aguas2', 'tejas', '#a04a30', 0, 0.6]]);
    o.push(['m|cgmesa1', ['mesa', 0, X + 5, 0.06, Z + 3, 0, '#8a6a48', 0, 0]]);
    o.push([['a', 0, X + 2, Z + 6, 0].join('|'), ['simple', '#3a6a4a', 0]]);
    o.push([['a', 0, X + 5, Z + 6, 0].join('|'), ['simple', '#ffffff', 0]]);
    o.push(['m|cgluz1', ['plafon', 0, X + 4, 2.45, Z + 3, 0, 0, 1, 0]]);
    CONSTRUIR.cambiar(o, true);
    setHour(22.5);
  });
  await A.evaluate(() => crear());
  await A.waitForFunction(() => NET.cod);
  const cod = await A.evaluate(() => NET.cod);
  const Z = await B.pagina(b, { port: 8231, peer: 9931, nom: 'Beto' });
  await Z.goto('http://127.0.0.1:8231/lands/#' + cod);
  await Z.listo();
  await Z.waitForFunction(() => (MODS.oferta && (bajarMods(), true)) || MODS.puestos.length >= 7, null, { timeout: 30000 });
  await Z.waitForFunction(() => MODS.puestos.length >= 7 && NET.on && JUG.length > 1, null, { timeout: 60000 });
  await Z.waitForTimeout(9000);
  const casa = p => p.evaluate(() => { const l = JSON.parse(CONSTRUIR.exportar()), g = l.find(([k]) => k[0] === 'g'); return [g, l.filter(([k]) => +k.split('|')[2] > 1e6).length]; });
  console.log('Ana', await casa(A), 'Beto', await casa(Z));
  await A.evaluate(() => { window.G = JSON.parse(CONSTRUIR.exportar()).find(([k]) => k[0] === 'g')[1]; const j = JUG[0]; j.P.x = G[0] - j.WR.x; j.P.z = G[1] + 1 - j.WR.z; j.P.yaw = 2; });
  const g = await A.evaluate(() => G);
  await Z.evaluate(g => { const j = JUG[0]; j.P.x = g[0] + 5 - j.WR.x; j.P.z = g[1] + 11 - j.WR.z; j.P.yaw = -0.45; }, g);
  await Z.waitForTimeout(6000);
  const alturas = p => p.evaluate(() => JUG.concat(typeof TODOS === 'function' ? TODOS() : []).map(j => +(j.P.y + j.P.g).toFixed(2)));
  console.log('alturas en lo de Ana', await alturas(A), 'en lo de Beto', await alturas(Z));
  await Z.screenshot({ path: '/tmp/lands-fotos/girada-dos-beto.png' });
  await A.screenshot({ path: '/tmp/lands-fotos/girada-dos-ana.png' });
  await A.evaluate(() => CONSTRUIR.cambiar([['g|5', [G[0] + 2, G[1], 1.2]]], true));
  await Z.waitForTimeout(3000);
  console.log('Beto la ve movida', await casa(Z));
  await Z.screenshot({ path: '/tmp/lands-fotos/girada-dos-beto2.png' });
  console.log(A.E, Z.E);
  process.exit();
})();
