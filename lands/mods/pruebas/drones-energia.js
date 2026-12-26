// 6 drones, 6 contenedores y muchas trampas: cuánto se vende por día durmiendo, y despierto. node drones-energia.js
const B = require('./base'),
  fs = require('fs');
const V = 'nuevo';
(async () => {
  await B.server(V == 'viejo' ? 8221 : 8222);
  const r = fs.readFileSync;
  fs.readFileSync = (f, ...a) => {
    if (!/progresion\.landsmod$/.test(String(f))) return r(f, ...a);
    let t = r(f, 'utf8');
    t = t.replace('function viajesDormido(', 'window.__D={am:()=>amanecer(),V:VIAJES,c:CUENTA,vender};function viajesDormido(');
    return a[0] ? t : Buffer.from(t);
  };
  const b = await B.abrir();
  const p = await B.pagina(b, {
    port: V == 'viejo' ? 8221 : 8222,
    mods: ['construir', 'electrical', 'pesca', 'cocina', 'progresion'],
  });
  await p.ir();
  await p.boton('Nueva partida');
  await p.waitForTimeout(200);
  await p.boton('Empezar');
  await p.waitForTimeout(3000);
  await p.listo();
  await p.waitForTimeout(3000);
  for (const [N, PA, BA] of [
    [60, 0, 0],
    [60, 0, 2],
    [60, 1, 1],
    [60, 3, 1],
    [60, 6, 2],
    [60, 10, 3],
  ]) {
    const o = await p.evaluate(N => {
      const t = [];
      for (const m of CONSTRUIR.muebles())
        if (/dron|trampap|contenedor|electrical/.test(m.mueble)) {
          PESCA.poner(m.clave, []);
          t.push([m.clave, null]);
        }
      let x = 46;
      while (AGUA.nivel - AGUA.piso(x, -630) < 4) x++;
      const bl = CONSTRUIR.muebles().find(m => m.clave == 'm|baul');
      if (bl) window.__bl = bl;
      const L = window.__bl;
      t.push(['m|baul', ['progresion:contenedor', 0, L.x, L.y, L.z, Math.round(L.giro / (Math.PI / 12)) || 0, 0, 0, 0]]);
      CONSTRUIR.cambiar(t);
      return { x, giro: L.giro, L: [L.x, L.y, L.z] };
    }, N);
    await p.waitForTimeout(500);
    const q = await p.evaluate(
      ([N, x, PA, BA]) => {
        const b = CONSTRUIR.muebles().find(m => m.clave == 'm|baul'),
          v = JSON.parse(CONSTRUIR.exportar()).find(q => q[0] == 'm|baul')[1],
          t = [];
        const c = Math.cos(b.giro),
          s = Math.sin(b.giro);
        for (let i = 1; i < 6; i++) {
          const w = v.slice();
          w[2] = b.x - c * i * 1.8;
          w[4] = b.z + s * i * 1.8;
          t.push(['m|conte' + i, w]);
        }
        for (let i = 0; i < 6; i++) {
          const w = v.slice();
          w[0] = 'progresion:dron';
          w[2] = b.x - 2 - i * 1.6;
          w[4] = b.z - 6;
          t.push(['m|drone' + i, w]);
        }
        for (let i = 0; i < PA + BA; i++) {
          const w = v.slice();
          w[0] = 'electrical:' + (i < BA ? 'bateria' : 'solar');
          w[2] = b.x - 4 - (i % 7) * 1.7;
          w[4] = b.z - 9 - Math.floor(i / 7) * 2;
          t.push(['m|energ' + i, w]);
        }
        for (let i = 0; i < N; i++) {
          const w = v.slice();
          w[0] = 'progresion:trampapuesta';
          w[2] = x + (i % 30) * 1.2;
          w[3] = 0.06;
          w[4] = -630 + Math.floor(i / 30) * 4;
          w[5] = 0;
          t.push(['m|tramp' + i, w]);
        }
        for (const q of t) for (const i of [2, 3, 4]) q[1][i] = Math.round(q[1][i] * 100) / 100;
        const mal = t.filter(q => !CONSTRUIR.cambiar([q]));
        if (mal.length) console.error('mal ' + JSON.stringify(mal[0]));
        return CONSTRUIR.muebles().filter(m => /dron|trampap|contenedor/.test(m.mueble)).length;
      },
      [N, o.x, PA, BA],
    );
    await p.waitForTimeout(1500);
    const d = await p.evaluate(() => {
      const o = [];
      setHour(6.1);
      console.log(0);
      const D = CONSTRUIR.muebles().filter(m => m.mueble == 'progresion:dron');
      if (D[0].estado !== 1) D.forEach(m => m.cambiar(1));
      for (let i = 0; i < 4; i++) {
        const a = __D.c.gana;
        let mx = [];
        setHour(6.1);
        const g0 = __D.c.gana,
          c0 = __D.c.cred;
        __D.am();
        o.push(Math.round(__D.c.cred - c0));
      }
      return o;
    });
    if (q < N) console.log(p.E.slice(0, 2));
    console.log(
      V,
      N + ' trampas',
      PA + ' paneles',
      BA + ' baterías',
      await p.evaluate(() =>
        CONSTRUIR.muebles()
          .filter(m => /bateria/.test(m.mueble))
          .map(m => m.estado)
          .join(),
      ),
      q,
      'puestos; créditos por día durmiendo:',
      d.join(' '),
    );
  }
  // despierto: 60 trampas llenas, de 1 a 12. Dónde queda todo
  await p.evaluate(() => {
    for (const m of CONSTRUIR.muebles()) {
      if (/trampap/.test(m.mueble))
        PESCA.poner(m.clave, [
          ['lubina', 3],
          ['lubina', 3],
          ['corvina', 2.5],
          ['lubina', 3],
        ]);
      if (/contenedor/.test(m.mueble)) PESCA.poner(m.clave, []);
    }
    setHour(6.98);
  });
  let max = 0;
  for (let i = 0; i < 60; i++) {
    await p.waitForTimeout(4000);
    const e = await p.evaluate(() => ({
      h: HOUR,
      v: __D.V.size,
      a: [...__D.V.values()].map(v => v.a).join(),
      b: Math.round(ELECTRICAL.hay(CONSTRUIR.muebles().find(m => /bateria/.test(m.mueble)))),
      c: CONSTRUIR.muebles()
        .filter(m => /contenedor/.test(m.mueble))
        .map(m => Math.round(PESCA.adentro(m.clave).reduce((s, q) => s + q[1], 0))),
    }));
    max = Math.max(max, e.v);
    if (i % 8 == 1) console.log(e.h.toFixed(2), 'volando', e.v, 'energía', e.b, '| kilos en cada uno', e.c.join(' '));
    if (i == 3) await p.screenshot({ path: B.foto('d6_' + V + '.png') });
    if (e.h > 9.9) break;
  }
  console.log('máximo volando', max, p.E.slice(0, 4));
  await b.close();
  process.exit();
})().catch(e => {
  console.log(e);
  process.exit();
});
